import { ArrowRight, CalendarDays, Check, ChevronDown, MapPin } from 'lucide-react'
import type { Plan } from '../../src/consult/plan/index.ts'
import { CollectionResult } from './collection-result.tsx'
import { collectionIds } from '../../src/router/collection.ts'
import { progress } from '../../src/consult/dialog.ts'
import type { Decision, Facts } from '../../src/engine.ts'
import { displayDate } from '../../src/rules/dates.ts'
import './resident.css'

const yen = (n: number) => n.toLocaleString('ja-JP') + '円'
const periods = {
  resbill: {
    name: '普通徴収',
    labels: ['第1期', '第2期', '第3期', '第4期'],
    rest: '第2〜4期',
    due: '各期の納期限は市区町村の納付書で確認してください。',
  },
  respay: {
    name: '給与天引き',
    labels: ['6月', '7月', '8月', '9月', '10月', '11月', '12月', '翌1月', '翌2月', '翌3月', '翌4月', '翌5月'],
    rest: '7月〜翌5月',
    due: '当初の特別徴収税額通知書と照らし合わせてください。',
  },
  respension: {
    name: '年金の本徴収',
    labels: ['10月', '12月', '翌2月'],
    rest: '12月・翌2月',
    due: '本徴収の合計に、4・6・8月の仮徴収分は含みません。',
  },
}
type Props = { decision: Decision; facts: Facts }
export function ResidentResult({ decision: d, facts }: Props) {
  if (collectionIds.has(d.rule)) return <CollectionResult decision={d} facts={facts} />
  if (d.status !== 'calculated') return null
  const { rule, values: v } = d
  if (rule === 'resplace') {
    if (typeof facts.moved !== 'string' || typeof v.cutoff !== 'string') return null
    return (
      <section className="municipal-card" aria-label="課税先を決める日付">
        <header>
          <span>
            <MapPin size={16} />
            課税の基準日
          </span>
          <b>{displayDate(v.cutoff)}</b>
        </header>
        <div className="municipal-move">
          <div data-active={v.current === 0}>
            <span>転居前</span>
            <strong>{v.current === 0 ? 'こちらに納付' : '旧住所'}</strong>
          </div>
          <ArrowRight aria-hidden size={18} />
          <div data-active={v.current === 1}>
            <span>転居先</span>
            <strong>{v.current === 1 ? 'こちらに納付' : '新住所'}</strong>
          </div>
        </div>
        <p>
          転居日は{displayDate(facts.moved)}。{v.incomeYear}年中の所得に対する{facts.fiscal}年度の課税先です。
        </p>
      </section>
    )
  }
  if (rule === 'resexit') {
    if (typeof facts.balance !== 'number' || typeof facts.payable !== 'number') return null
    const diff = facts.payable - facts.balance
    return (
      <section className="municipal-card" aria-label="一括徴収の支払条件">
        <header>
          <span>残額を超えるか</span>
          <b>{diff === 0 ? '同額' : yen(Math.abs(diff)) + (diff > 0 ? '多い' : '少ない')}</b>
        </header>
        <dl className="municipal-lines">
          <div>
            <dt>5月末までの給与等</dt>
            <dd>{yen(facts.payable)}</dd>
          </div>
          <div>
            <dt>翌月からの残額</dt>
            <dd>{yen(facts.balance)}</dd>
          </div>
        </dl>
        <p>
          {diff === 0 ? '同額は「超える」に含みません。' : ''}
          一括徴収されない残額も、納付方法を確認してください。
        </p>
      </section>
    )
  }
  if (!Object.hasOwn(periods, rule)) return null
  const schedule = periods[rule as keyof typeof periods]
  const { first, later, total, periods: count } = v
  if (
    typeof first !== 'number' ||
    typeof later !== 'number' ||
    typeof total !== 'number' ||
    count !== schedule.labels.length
  )
    return null
  const extra = first - later
  return (
    <section className="municipal-card" aria-label={schedule.name + 'の内訳'}>
      <header>
        <span>
          <CalendarDays size={16} aria-hidden />
          {schedule.name} · {count}回
        </span>
        <b>{yen(total)}</b>
      </header>
      {rule === 'respension' && typeof facts.annual === 'number' && typeof facts.provisional === 'number' && (
        <p>
          年税額 {yen(facts.annual)} − 仮徴収済み {yen(facts.provisional)}
        </p>
      )}
      <div className="municipal-strip" aria-hidden>
        {schedule.labels.map((month) => (
          <span key={month} />
        ))}
      </div>
      <dl className="municipal-lines">
        <div>
          <dt>
            <i />
            {schedule.labels[0]}
            <small>初回</small>
          </dt>
          <dd>{yen(first)}</dd>
        </div>
        <div>
          <dt>
            <i />
            {schedule.rest}
            <small>{count - 1}回</small>
          </dt>
          <dd>各 {yen(later)}</dd>
        </div>
      </dl>
      <p className="municipal-note">
        {extra > 0 ? (
          <>
            端数<b>{yen(extra)}</b>は{schedule.labels[0]}に含みます。
          </>
        ) : (
          '端数はなく、全回同じ金額です。'
        )}
      </p>
      <details>
        <summary>
          {count}回分を順に確認
          <ChevronDown size={16} aria-hidden />
        </summary>
        <ol>
          {schedule.labels.map((label, i) => (
            <li key={label}>
              <span>{label}</span>
              <b>{yen(i === 0 ? first : later)}</b>
            </li>
          ))}
        </ol>
        <div className="municipal-sum">
          <span>
            <Check size={16} aria-hidden />
            合計
          </span>
          <b>{yen(total)}</b>
        </div>
        <p>{schedule.due}</p>
      </details>
    </section>
  )
}

const links: Record<string, [string, string]> = {
  'resident-direct': ['resbill', '普通徴収の4期分を計算'],
  'resident-salary': ['respay', '給与から引かれる各月の額を計算'],
  'resident-location': ['resplace', '転居日から課税先を確認'],
  'resident-pension': ['respension', '仮徴収後の3回分を計算'],
  'resident-retirement': ['resexit', '退職月から一括徴収の条件を確認'],
}
export function ResidentNext({
  guides,
  choose,
}: {
  guides: { id: string; view?: string }[]
  choose: (id: string) => void
}) {
  // A split first year can have two direct instalments and a new employer
  // can take over mid-year. Full-year default schedules do not apply.
  const next = guides
    .filter((g) => !g.view?.match(/^tax-(?:bill-share|payroll-share|annuity-share|job-change)$/))
    .flatMap((g) => (Object.hasOwn(links, g.id) ? [links[g.id]] : []))
  if (guides.some((g) => g.view?.match(/^tax-(?:bill|payroll|annuity)-share$/)))
    next.unshift(['resmatch', '通知の年額を照合する'])
  if (guides.some((g) => g.view === 'tax-bill-share'))
    next.push(['resstart', '年金天引き初年度の5回分を計算'])
  if (guides.some((g) => g.id === 'resident-pension' && !g.view)) {
    next.unshift(['resqual', '対象になる条件を確認'])
    next.push(['resstart', '初年度の5回分を計算'], ['resprior', '4・6・8月の仮徴収を計算'])
  }
  if (!next.length) return null
  return (
    <div className="municipal-next" role="group" aria-label="条件を入力して確認">
      {next.map(([id, title]) => (
        <button type="button" key={id} onClick={() => choose(id)}>
          {title}
          <ArrowRight size={16} aria-hidden />
        </button>
      ))}
    </div>
  )
}

export function matchesResidentGuide(guide: string, rule: string) {
  if (guide === 'resident-pension' && collectionIds.has(rule)) return true
  if (rule === 'resmatch' && (guide === 'resident-direct' || guide === 'resident-salary')) return true
  return Object.hasOwn(links, guide) && links[guide][0] === rule
}

export function ResidentComparison({ plan, choose }: { plan: Plan; choose: (id: string) => void }) {
  const rows = (['resbill', 'respay'] as const).flatMap((id) => {
    const item = plan.items.find((i) => i.session.rule.id === id)
    if (!item?.confirmed || item.session.editing) return []
    const d = progress(item.session).decision
    const { first, later, total } = d.values
    if (
      d.status !== 'calculated' ||
      typeof first !== 'number' ||
      typeof later !== 'number' ||
      typeof total !== 'number'
    )
      return []
    return [{ id, first, later, total, scheme: periods[id] }]
  })
  if (rows.length !== 2) return null
  const same = rows[0].total === rows[1].total
  return (
    <section className="municipal-card" aria-label="普通徴収と給与天引きの比較">
      <header>
        <span>
          <CalendarDays size={16} aria-hidden />
          納め方による違い
        </span>
        {same && <b>年額 {yen(rows[0].total)}</b>}
      </header>
      <div className="municipal-pair">
        {rows.map(({ id, scheme, first, later, total }) => (
          <div key={id}>
            <strong>
              {scheme.name} · {scheme.labels.length}回
            </strong>
            <dl className="municipal-lines">
              <div>
                <dt>{scheme.labels[0]}</dt>
                <dd>{yen(first)}</dd>
              </div>
              <div>
                <dt>{scheme.rest}</dt>
                <dd>各 {yen(later)}</dd>
              </div>
              {!same && (
                <div>
                  <dt>年額</dt>
                  <dd>{yen(total)}</dd>
                </div>
              )}
            </dl>
            <button className="text-link" type="button" onClick={() => choose(id)}>
              {scheme.name}の根拠
              <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </div>
      <p>
        {same
          ? '同じ年税額を別々の方法で分けた例です。2つを足す必要はありません。'
          : '比較した年税額が違います。納め方だけで比較するには、同じ年税額にそろえてください。'}
      </p>
    </section>
  )
}
