import {
  CalendarClock,
  UsersRound,
  CalendarRange,
  ArrowRight,
  BookOpen,
  Info,
  CalendarCheck2,
  Files,
  Check,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { pensionReliefIds } from '../../src/router/pension-relief.ts'
import { lossIds } from '../../src/router/nhi-loss.ts'
import { reliefYear } from '../../src/rules/pension-relief.ts'
import { afterMonth, displayDate, month, weekday, ym } from '../../src/rules/dates.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import { progress } from '../../src/consult/dialog.ts'
import './pension-relief.css'

type Props = { decision: Decision; facts: Facts }
const guideIds = new Set([
  'pension-docs',
  'pension-study-docs',
  'pension-repeat',
  'pension-retro',
  'pension-impact',
  'pension-threshold',
])
const choices = [
  ['penrelief', '誰の所得？', '世帯主と配偶者', UsersRound],
  ['penwindow', '失業の特例', '離職した日から確認', CalendarRange],
  ['penyear', '所得は何年分？', '申請書の年度', BookOpen],
  ['penlimit', '申請期限は？', '窓口・郵送の受理日', CalendarClock],
] as const
export function ReliefNext({
  guides,
  choose,
  ask,
}: {
  guides: { id: string }[]
  choose: (id: string) => void
  ask: (q: string) => void
}) {
  const pension = guides.some((g) => guideIds.has(g.id))
  const mixed = guides.some((g) => g.id.startsWith('nhi-loss-'))
  if (!pension || !guides.every((g) => guideIds.has(g.id) || g.id.startsWith('nhi-loss-'))) return null
  const study = guides.some((g) => g.id === 'pension-study-docs')
  return (
    <section className="visit-box pr-card pr-next" aria-label="年金の申請を条件から確認">
      <div className="visit-kicker">
        <Files size={18} aria-hidden />
        国民年金の申請前に確認
      </div>
      <div className="pr-choices">
        {choices.map(([id, title, desc, Icon]) => (
          <button key={id} type="button" onClick={() => choose(id)}>
            <Icon aria-hidden size={18} />
            <span>
              <strong>{title}</strong>
              <small>{desc}</small>
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="visit-all"
        onClick={() =>
          ask(
            mixed
              ? '退職して国民年金の免除と国保料の軽減は両方できますか？'
              : study
                ? '学生納付特例は誰の所得を審査するの？何年の所得？'
                : '国民年金の免除について、何年の所得が対象で、誰の所得を審査しますか？',
          )
        }
      >
        {mixed ? '国保と年金をまとめて確認' : '誰の何年分かをまとめて確認'}
        <ArrowRight size={17} aria-hidden />
      </button>
    </section>
  )
}

export function ReliefNotice({ plan }: { plan: Plan }) {
  const items = plan.items.filter((i) => pensionReliefIds.has(i.session.rule.id))
  const mixed = plan.items.some((i) => lossIds.has(i.session.rule.id))
  if (!items.length || (!mixed && items.length < 2)) return null
  const ready = items.filter(isComplete)
  const member = ready.find((i) => i.session.rule.id === 'penrelief')
  const blocked = member && progress(member.session).decision.status === 'unmet'
  const windows = ready.filter((i) => i.session.rule.id !== 'penrelief')
  const months = new Set(
    windows
      .map((i) => i.session.facts.coveredDay)
      .filter(Boolean)
      .map((v) => month(String(v))),
  )
  const schemes = new Set(windows.map((i) => i.session.facts.reliefScheme).filter(Boolean))
  if (member?.session.facts.reliefClass === 'study') schemes.add('study')
  if (member?.session.facts.reliefClass === 'first') schemes.add('regular')
  const mismatch = months.size > 1 || schemes.size > 1
  if (!mixed && !blocked && !mismatch && !windows.length) return null
  return (
    <aside
      className={'nl-alert pr-message' + (blocked || mismatch ? ' nl-exception' : '')}
      aria-label="年金の試算の見方"
    >
      <Info aria-hidden size={19} />
      <div>
        <strong>
          {blocked
            ? '選んだ月は免除等の申請対象外です'
            : mismatch
              ? '回答ごとに対象月や制度が異なります'
              : mixed
                ? '国保と年金は別々に申請します'
                : '試算した期間のすべてが免除されるとは限りません'}
        </strong>
        <p>
          {blocked
            ? '他の項目の日付は参考としてご覧ください。'
            : mismatch
              ? '同じ条件で確認する場合は、各項目の回答を見直してください。'
              : mixed
                ? '年金の失業特例では離職票の写しなどが使えます。国保の離職軽減には、受給資格者証や受給資格通知の離職理由も確認します。'
                : '第1号の未納付の月ごとに、加入状況や所得、書類を確認して審査します。'}
        </p>
      </div>
    </aside>
  )
}
function Who({ decision: { values: v } }: Props) {
  const student = v.path === 'study'
  const wait = v.path === 'both'
  const employed = v.evidence === 'job'
  const people = [
    '本人',
    ...(['pair', 'three'].includes(String(v.familyKey)) ? ['配偶者'] : []),
    ...(['head', 'three'].includes(String(v.familyKey)) ? ['世帯主'] : []),
  ]
  const subject = (p: string) => (p === '本人' && employed ? '失業特例' : '審査あり')
  return (
    <section className="visit-box pr-card" aria-label="所得を確認する人の比較">
      <div className="visit-kicker">
        <UsersRound aria-hidden size={18} />
        審査する人を比べる
      </div>
      <table className="pr-people" aria-label="制度ごとの所得の審査">
        <thead>
          <tr>
            <th scope="col">対象者</th>
            <th scope="col">{student ? '学生納付特例' : '免除'}</th>
            {wait && <th scope="col">納付猶予</th>}
          </tr>
        </thead>
        <tbody>
          {people.map((p, i) => (
            <tr key={p}>
              <th scope="row">{p}</th>
              <td data-role={i === 0 && employed ? 'loss' : 'check'}>{subject(p)}</td>
              {wait && (
                <td data-role={p === '世帯主' ? 'skip' : i === 0 && employed ? 'loss' : 'check'}>
                  {p === '世帯主' ? '対象外' : subject(p)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pr-foot">
        {employed && (
          <p>
            <strong>失業特例</strong>　失業等の事実が認められた場合に、本人の前年所得を問わずに審査します。
          </p>
        )}
        {v.evidence === 'pending' && (
          <p>
            <strong>書類を確認</strong>　離職票や雇用保険受給資格者証などの写しを用意します。
          </p>
        )}
        <p>
          {student
            ? '配偶者や世帯主の所得は審査に含めません。'
            : v.path === 'exempt'
              ? '50歳に達する月以降は納付猶予を利用できません。'
              : '配偶者が世帯主の場合も、納付猶予では配偶者として所得を確認します。'}
        </p>
      </div>
    </section>
  )
}
function Band({ start, from, until }: { start: string; from: string; until: string }) {
  const months = Array.from({ length: 12 }, (_, i) => afterMonth(start, i))
  const first = months.find((s) => s >= from)!
  const last = months.filter((s) => s <= until).at(-1)!
  const count = months.filter((s) => s >= first && s <= last).length
  return (
    <li>
      <div>
        <strong>{start.slice(0, 4)}年度</strong>
        <span>{count}か月</span>
      </div>
      <ol className="pr-band" aria-label={ym(first) + '分～' + ym(last) + '分'}>
        {months.map((m) => (
          <li
            key={m}
            data-active={m >= first && m <= last}
            aria-label={ym(m) + '分' + (m >= first && m <= last ? '・期間内' : '・期間外')}
          >
            <span aria-hidden>{Number(m.slice(5, 7))}</span>
          </li>
        ))}
      </ol>
    </li>
  )
}
function Window({ decision: { values: v }, facts }: Props) {
  const student = facts.reliefScheme === 'study'
  const initial = reliefYear(String(v.from), student)
  return (
    <section className="visit-box pr-card" aria-label="失業特例の年度別カレンダー">
      <div className="visit-kicker">
        <CalendarRange size={18} aria-hidden />
        {student ? '学生納付特例' : '免除・納付猶予'}の期間
      </div>
      <div className="pr-stats">
        <div>
          <span>最長</span>
          <strong>{v.months}</strong>か月
        </div>
        <div>
          <span>申請の区切り</span>
          <strong>{v.years}</strong>年度分
        </div>
      </div>
      <ol className="pr-periods" aria-label="年度ごとの最長期間">
        {Array.from({ length: Number(v.years) }, (_, i) => (
          <Band
            key={i}
            start={afterMonth(initial.from, 12 * i)}
            from={String(v.from)}
            until={String(v.until)}
          />
        ))}
      </ol>
      <div className="pr-foot">
        <p>
          <span className="pr-key" aria-hidden />
          数字は月です。色の濃い月が特例を検討できる期間です。
        </p>
        <p>
          離職翌日の<strong>{displayDate(String(v.lost))}</strong>を失業日とし、その前月から数えます。
          {student ? '在学期間中の' : ''}未納付の第1号の月を、年度ごとに分けて申請します。
        </p>
      </div>
    </section>
  )
}
function Year({ decision: { values: v }, facts }: Props) {
  const student = facts.reliefScheme === 'study'
  return (
    <section className="visit-box pr-card" aria-label="保険料の対象月と所得の年">
      <div className="visit-kicker">
        <BookOpen size={18} aria-hidden /> {student ? '学生納付特例' : '免除・納付猶予'}の申請年度
      </div>
      <dl className="pr-year">
        <div>
          <dt>保険料の対象月</dt>
          <dd>{ym(String(facts.coveredDay))}分</dd>
        </div>
        <div>
          <dt>同じ申請書の範囲</dt>
          <dd>
            {ym(String(v.from))}～{ym(String(v.until))}
          </dd>
        </div>
        <div>
          <dt>審査する所得</dt>
          <dd>{v.incomeYear}年1月～12月</dd>
        </div>
      </dl>
      <div className="pr-foot">
        <p>申請年度は{student ? '4月' : '7月'}始まりです。所得は、その年度が始まる年の前年分を確認します。</p>
      </div>
    </section>
  )
}
function Limit({ decision: { values: v }, facts }: Props) {
  const moved = v.receipt !== v.anniversary
  const rows = [
    ['保険料の納付期限', v.due],
    ['納付期限の2年後', v.anniversary],
    ['窓口・郵送の受理期限', v.receipt],
  ]
  return (
    <section className="visit-box pr-card" aria-label="免除申請の期限の求め方">
      <div className="visit-kicker">
        <CalendarCheck2 aria-hidden size={18} />
        {ym(String(facts.coveredDay))}分の受理期限
      </div>
      <ol className="pr-deadline">
        {rows.map(([key, value], i) => (
          <li key={key}>
            <span className="pr-number" aria-hidden>
              {i === 2 ? <Check size={15} /> : i + 1}
            </span>
            <div>
              <span>{key}</span>
              <time dateTime={String(value)}>
                {displayDate(String(value))}（{'日月火水木金土'[weekday(String(value))]}）
              </time>
            </div>
          </li>
        ))}
      </ol>
      <div className="pr-foot">
        {moved && (
          <p>
            <strong>休日分を繰り上げ</strong>
            　納付期限の2年後が休日に当たるため、直前の営業日までに受理される必要があります。
          </p>
        )}
        <p>郵送は窓口への到着に余裕を持ってください。電子申請の締切時刻は別に確認してください。</p>
      </div>
    </section>
  )
}
export const showRelief = (d: Decision) => pensionReliefIds.has(d.rule) && d.status === 'calculated'
export function ReliefResult(p: Props) {
  if (!showRelief(p.decision)) return null
  switch (p.decision.rule) {
    case 'penrelief':
      return <Who {...p} />
    case 'penwindow':
      return <Window {...p} />
    case 'penyear':
      return <Year {...p} />
    case 'penlimit':
      return <Limit {...p} />
    default:
      return null
  }
}
