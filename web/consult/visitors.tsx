import {
  ArrowRight,
  CalendarDays,
  CarFront,
  Check,
  CircleAlert,
  CircleCheck,
  CircleMinus,
  FileBadge,
  Files,
  Globe2,
  Languages,
  Plus,
} from 'lucide-react'
import { validDate, type Decision, type Facts } from '../../src/engine.ts'
import { displayDate } from '../../src/rules/dates.ts'
import { progress } from '../../src/consult/dialog.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import { visitorLabels, visitorSummary, type VisitorSummary } from '../../src/consult/plan/visitor-summary.ts'
import { getRule } from '../../src/registry.ts'
import './visitors.css'

const icons = { visitdocs: FileBadge, visitperiod: CalendarDays, visituse: CarFront }
const states = {
  unmet: '条件外',
  met: '該当',
  calculated: '計算済み',
  review: '要確認',
  pending: '未確認',
  absent: '未選択',
}
type Status = keyof typeof states
type Select = (id: string) => void

export function VisitorSummaryView({ value, choose }: { value: VisitorSummary; choose?: Select }) {
  const concerning = ['excluded', 'mismatch', 'review'].includes(value.state)
  const Mark = concerning ? CircleAlert : value.state === 'checked' ? CircleCheck : Files
  return (
    <section
      className="visit-box visit-checks"
      data-visit={value.state}
      aria-label="日本での運転条件のまとめ"
    >
      <div className="visit-kicker">
        <Mark size={18} aria-hidden />
        {value.headline}
      </div>
      <div className="visit-trio">
        {value.checks.map(({ id, status }) => {
          const Icon = icons[id]
          const summary = (
            <>
              <Icon aria-hidden size={18} />
              <b>{visitorLabels[id]}</b>
              <span>{states[status as Status]}</span>
            </>
          )
          return choose && status !== 'absent' ? (
            <button type="button" key={id} data-state={status} onClick={() => choose(id)}>
              {summary}
            </button>
          ) : (
            <div key={id} data-state={status}>
              {summary}
            </div>
          )
        })}
      </div>
      <div className="visit-hint">{value.note}</div>
    </section>
  )
}

export function VisitorPlan({ plan, choose }: { plan: Plan; choose: Select }) {
  const parts = plan.items.filter((p) => Object.hasOwn(visitorLabels, p.session.rule.id))
  if (parts.length < 2) return null
  const rows = parts.map((p) => ({
    id: p.session.rule.id,
    ...(isComplete(p) ? { decision: progress(p.session).decision, facts: p.session.facts } : {}),
  }))
  const value = visitorSummary(rows, rows)
  return value ? <VisitorSummaryView value={value} choose={choose} /> : null
}

const abbr = (day: string) => day.replaceAll('-', '.')
const stamp = (day: string) => Date.parse(day + 'T00:00:00Z') / 86400000
function Limits({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  const { first, landEnd, paperEnd, through } = d.values
  const { arrived } = facts
  if (
    !validDate(first) ||
    !validDate(landEnd) ||
    !validDate(paperEnd) ||
    !validDate(through) ||
    !validDate(arrived)
  )
    return null
  const past = d.status === 'unmet'
  const tie = landEnd === paperEnd
  const previous = first !== arrived
  // Align both deadlines to a single calendar. A national licence gives
  // us only the last day, so draw a dot rather than inventing a start.
  const paperStart =
    facts.termPaper === 'idp' && validDate(facts.issuedAbroad) ? facts.issuedAbroad : paperEnd
  const from = Math.min(stamp(first), stamp(paperStart), stamp(arrived))
  const until = Math.max(stamp(landEnd), stamp(paperEnd), stamp(arrived))
  const percent = (day: string, start = from) => (100 * (stamp(day) - start)) / (until - from) + '%'
  const earlier = tie ? '同じ日に満了' : landEnd === through ? '上陸からの期限が先' : '証書の期限が先'
  return (
    <section
      aria-label="上陸日と証書の期限を比較"
      className="visit-box visit-limits"
      data-visit={past ? 'excluded' : 'dates'}
    >
      <div className="visit-kicker">
        <CalendarDays size={17} aria-hidden />
        {past ? '今回の上陸前に満了' : '2つの期限を比較'}
      </div>
      <div className="visit-emphasis">
        <time dateTime={through}>{displayDate(through)}</time>
        <span>{past ? '満了日' : '期間の上限'}</span>
      </div>
      <div className="visit-axis">
        <div className="visit-time">
          <span>{previous ? '以前の起算日' : '今回の上陸日'}</span>
          <time dateTime={first}>{displayDate(first)}</time>
        </div>
        {previous && (
          <div className="visit-time">
            <span>今回の再上陸日</span>
            <time dateTime={arrived}>{displayDate(arrived)}</time>
          </div>
        )}
        {facts.termPaper === 'idp' && validDate(facts.issuedAbroad) && (
          <div className="visit-time">
            <span>国際免許の発給日</span>
            <time dateTime={facts.issuedAbroad}>{displayDate(facts.issuedAbroad)}</time>
          </div>
        )}
      </div>
      <div className="visit-lines">
        {[
          [previous ? '前の起算日から1年' : '上陸から1年', landEnd, first],
          [
            facts.termPaper === 'idp'
              ? '発給から1年'
              : facts.termPaper === 'annex9'
                ? '附属書9の期限'
                : '現地免許の期限',
            paperEnd,
            paperStart,
          ],
        ].map(([name, end, start]) => (
          <div className="visit-row" key={name} data-first={through === end}>
            <div>
              <span>{name}</span>
              <time dateTime={end}>{abbr(end)}</time>
            </div>
            <div className="visit-track" aria-hidden>
              <i style={{ left: percent(start), width: percent(end, stamp(start)) }} />
              <b style={{ left: percent(arrived) }} />
            </div>
          </div>
        ))}
        <div className="visit-legend">
          <span>今回の上陸</span>
          <strong>{earlier}</strong>
        </div>
      </div>
      {previous && (
        <div className="visit-hint">直前の出国は3か月未満です。今回の上陸では起算日が変わりません。</div>
      )}
      {past && <div className="visit-hint">この証書で今回の上陸後に使える期間はありません。</div>}
    </section>
  )
}

const label = (key: string, facts: Facts) => {
  const field = getRule('visitdocs')!.fields[key]
  return field.type === 'choice' ? field.choices[facts[key]] : undefined
}
export function VisitorResult({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  if (d.rule === 'visitperiod' && (d.status === 'calculated' || d.status === 'unmet'))
    return <Limits decision={d} facts={facts} />
  if (d.rule !== 'visitdocs' || (d.status !== 'met' && d.status !== 'unmet')) return null
  const accepted = d.status === 'met'
  const local = facts.visitorPaper === 'foreign'
  const place = label('visitorState', facts)
  const left =
    local && place && facts.visitorState !== 'other' ? place + 'の免許原本' : label('visitorPaper', facts)
  const right = local ? label('translator', facts) : label('visitorForm', facts)
  const Icon = local ? Languages : Globe2
  const Mark = accepted ? Check : CircleMinus
  return (
    <section
      aria-label="証書の組み合わせ"
      className="visit-box visit-docs"
      data-visit={accepted ? 'documents' : 'excluded'}
    >
      <div className="visit-kicker">
        <Mark size={18} aria-hidden />
        {accepted ? '証書の条件に該当' : 'この組み合わせは対象外'}
      </div>
      <div className="visit-proof">
        <div>
          <FileBadge size={21} aria-hidden />
          <span>
            <small>提示する証書</small>
            <b>{left}</b>
          </span>
        </div>
        {right && (
          <>
            <Plus size={16} aria-hidden />
            <div>
              <Icon size={21} aria-hidden />
              <span>
                <small>{local ? '日本語訳' : '発給元・様式'}</small>
                <b>{right}</b>
              </span>
            </div>
          </>
        )}
      </div>
      {accepted && <div className="visit-hint">期間・用途・携帯などの条件も別に確認してください。</div>}
    </section>
  )
}

export function VisitorNext({
  guides,
  choose,
  ask,
}: {
  guides: { id: string }[]
  choose: Select
  ask: (q: string) => void
}) {
  if (guides.length !== 1 || !/^(visitor-|idp-arrival$)/.test(guides[0].id)) return null
  const routes = ['visitdocs', 'visitperiod', 'visituse'] as const
  return (
    <section className="visit-box visit-next" aria-label="日本での運転条件を調べる">
      <div className="visit-kicker">お持ちの免許で確認</div>
      <div className="visit-trio">
        {routes.map((id) => {
          const Icon = icons[id]
          return (
            <button key={id} onClick={() => choose(id)} type="button">
              <Icon size={19} aria-hidden />
              <b>{visitorLabels[id]}</b>
            </button>
          )
        })}
      </div>
      <button
        type="button"
        className="visit-all"
        onClick={() =>
          ask(
            '現地の免許か国際免許で日本を運転するとき、証書の種類と上陸後の運転期間と携帯の条件を確認したい',
          )
        }
      >
        3項目をまとめて確認
        <ArrowRight size={17} aria-hidden />
      </button>
    </section>
  )
}
