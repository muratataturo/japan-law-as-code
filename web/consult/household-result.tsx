import {
  CalendarDays,
  ArrowRight,
  ChevronDown,
  BookOpenText,
  Check,
  Minus,
  UsersRound,
  CalendarRange,
} from 'lucide-react'
import type { Decision, Facts, Rule, Scalar } from '../../src/engine.ts'
import { displayDate, ym } from '../../src/rules/dates.ts'
import { baseline, External, RefLink } from '../ui.tsx'
import './household-result.css'

type Props = { decision: Decision; facts: Facts }
type Entry = [string, Scalar, ('month' | 'emphasis')?]
const months = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3]
const date = (v: Scalar) => displayDate(String(v))
const month = (v: Scalar) => ym(String(v))
function FiscalYear({ values: v }: { values: Facts }) {
  const first = Number(v.start.toString().slice(5, 7))
  const year = Number(String(v.end).slice(0, 4)) - 1
  return (
    <section className="fiscal-year" aria-label="最初の年度の算定対象月">
      <header>
        <h3>
          <CalendarRange size={18} aria-hidden />
          {year}年度
        </h3>
        <strong>対象 {v.months}か月</strong>
      </header>
      <ol className="premium-months">
        {months.map((m, i) => {
          const active = i >= 12 - Number(v.months)
          return (
            <li
              key={m}
              data-included={active}
              aria-label={`${year + Number(m < 4)}年${m}月${active ? '分を含む' : '分は対象前'}`}
            >
              <span>
                {m}
                <small>月</small>
              </span>
              <i aria-hidden>{m === first && <b />}</i>
            </li>
          )
        })}
      </ol>
      <p>
        <i aria-hidden />
        65歳に達する日<time dateTime={String(v.reached)}>{date(v.reached)}</time>
      </p>
    </section>
  )
}
function DayPair({ before, after, annotation }: { before: Entry; after: Entry; annotation: string }) {
  return (
    <section className="policy-switch" aria-label="保険の切り替わり">
      <div>
        {[before, after].map(([label, d], i) => (
          <div key={label}>
            {i === 1 && (
              <span className="policy-arrow" aria-hidden>
                <ArrowRight size={16} />
              </span>
            )}
            <small>{label}</small>
            <time dateTime={String(d)}>
              {String(d).slice(0, 4)}年
              <b>
                {Number(String(d).slice(5, 7))}月{Number(String(d).slice(8))}日
              </b>
            </time>
          </div>
        ))}
      </div>
      <p>{annotation}</p>
    </section>
  )
}
function Dates({ name, items, note }: { name: string; items: Entry[]; note?: string }) {
  return (
    <section className="household-dates" aria-label={name}>
      <h3>
        <CalendarDays size={17} aria-hidden />
        {name}
      </h3>
      <dl>
        {items.map(([label, value, kind]) => (
          <div key={label} data-point={kind !== undefined}>
            <dt>{label}</dt>
            <dd>
              <time dateTime={kind === 'month' ? String(value).slice(0, 7) : String(value)}>
                {kind === 'month' ? month(value) + '分' : date(value)}
              </time>
            </dd>
          </div>
        ))}
      </dl>
      {note && <p>{note}</p>}
    </section>
  )
}
function Rank({ decision: { values: v }, facts: f }: Props) {
  const field = v.paidChild ? '本人分を受ける児童' : v.sibling ? '年長のきょうだい' : 'どちらにも含めない'
  const beyond = String(f.coveredDay) > String(v.siblingEnd)
  return (
    <section className="household-rank" aria-label="上の子の数え方">
      <h3>
        <UsersRound size={18} aria-hidden />
        {month(f.coveredDay)}分の数え方
      </h3>
      <strong>{field}</strong>
      <dl>
        {(
          [
            ['上の子本人の支給', v.paidChild],
            ['下の子の順位に含む', v.counted],
          ] as const
        ).map(([title, value]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd data-applies={Boolean(value)}>
              {value ? <Check size={16} aria-hidden /> : <Minus size={16} aria-hidden />}
              {value ? 'はい' : 'いいえ'}
            </dd>
          </div>
        ))}
      </dl>
      <p>
        {beyond
          ? '年齢の上限を過ぎています。'
          : v.paidChild
            ? '本人分と年長者枠に重ねて数えません。'
            : '世話と生計費の両方が必要です。'}
      </p>
      <div className="rank-age">
        <span>
          18歳の年度末<strong>{month(v.last)}</strong>
        </span>
        <span>
          22歳の年度末<strong>{month(v.siblingEnd)}</strong>
        </span>
      </div>
    </section>
  )
}
// Keep a date and its unit together on small screens while preserving the
// exact headline used in the calculation and in the text log.
export function HouseholdHeadline({ title }: { title: string }) {
  return (
    <>
      {title
        .split(/([0-9]{4}年[0-9]{1,2}月(?:[0-9]{1,2}日|分)?|順位に|増額は|15日目|申請の)/)
        .map((part, i) =>
          i % 2 ? (
            <span className="household-unit" key={i}>
              {part}
            </span>
          ) : (
            part
          ),
        )}
    </>
  )
}

export function HouseholdResult({ decision: d, facts: f }: Props) {
  if (!['calculated', 'met', 'unmet'].includes(d.status)) return null
  const v = d.values
  switch (d.rule) {
    case 'careturn':
      return <FiscalYear values={v} />
    case 'nhiexit':
      return (
        <DayPair
          before={['国保の最終日', v.lastUse]}
          after={['職場の保険で受診', v.switchOn]}
          annotation={`国保法8条の「翌日」は${date(v.statutoryLoss)}です。受診先では新しい保険の取得日から切り替えます。`}
        />
      )
    case 'volend':
      return (
        <DayPair
          before={['任意継続の最終日', v.lastUse]}
          after={['資格喪失日', v.lostOn]}
          annotation={
            f.applicability === 'expires'
              ? `${date(f.volFrom)}から2年で満了します。`
              : f.applicability === 'request'
                ? `${date(f.acceptedOn)}に受理。受理月の末日まで加入します。`
                : '再就職先で健康保険に入った日から切り替わります。'
          }
        />
      )
    case 'nhistart':
      return (
        <Dates
          name="国保の14日間"
          items={[
            ['資格取得・1日目', v.start],
            ['届出の14日目', v.day14, 'emphasis'],
          ]}
          note="資格を失った日の午前0時から数えます。"
        />
      )
    case 'childmore': {
      const days: Entry[] = [
        ['出生日', f.born],
        ['翌日から15日目', v.fifteenth, 'emphasis'],
      ]
      if (v.first) days.splice(f.applied < v.fifteenth ? 1 : 2, 0, ['請求の受理日', f.applied])
      if (v.first) days.push(['増額が始まる月', v.first, 'month'])
      return (
        <Dates
          name="児童手当の額改定"
          items={days}
          note={
            v.first
              ? '月分は手当の対象月です。振込の時期は別に確認してください。'
              : '受理日が決まるまでは増額月を確定しません。'
          }
        />
      )
    }
    case 'childdrop':
      return (
        <Dates
          name="児童手当の額改定"
          items={[
            ['事由が生じた日', f.changedOn],
            ['減額が始まる月', v.first, 'month'],
          ]}
          note="届出の日ではなく、支給元が確認した事由発生日を使います。"
        />
      )
    case 'childrank':
      return <Rank decision={d} facts={f} />
    default:
      return null
  }
}
export function HouseholdSources({
  decision: d,
  rule,
  open,
}: {
  decision: Decision
  rule: Rule
  open: (id: string) => void
}) {
  const first = d.refs.includes(rule.primary) ? rule.primary : d.refs[0],
    more = d.refs.filter((x) => x !== first)
  return (
    <section className="ask-references household-law" aria-label="根拠条文と公的な案内">
      <div>
        根拠条文<span>{baseline} 時点</span>
      </div>
      <div className="ref-list">
        <RefLink id={first} open={open} />
      </div>
      <details>
        <summary>
          <BookOpenText size={16} aria-hidden />
          <span>
            条文{d.refs.length}項と公的な案内{rule.reading?.length ?? 0}件
          </span>
          <ChevronDown size={16} aria-hidden />
        </summary>
        {more.length > 0 && (
          <div className="ref-list">
            {more.map((id) => (
              <RefLink id={id} key={id} open={open} />
            ))}
          </div>
        )}
        {rule.reading?.map((r) => (
          <External key={r.url} href={r.url}>
            {r.title}
          </External>
        ))}
      </details>
    </section>
  )
}
