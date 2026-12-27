import { laneSets } from './lanes.tsx'
import { useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, ClipboardCheck, Scale, TableProperties } from 'lucide-react'
import { progress } from '../../src/consult/dialog.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import { type Decision, type Facts } from '../../src/engine.ts'
import {
  offenceIds,
  offenceById,
  lanePenalty,
  offenceSelections,
  listedVariants,
  type Offence,
  type OffenceVariant,
} from '../../src/rules/offences.ts'
import { cash, rateSelection } from '../../src/rules/traffic-basis.ts'
import {
  vehicleTypes,
  vehicleHint,
  vehicleCodes,
  isVehicle,
  tariffLink,
  type VehicleType,
} from '../../src/traffic-grid.ts'
import { RateMark } from './rate-cues.tsx'
import { RateCards } from './velocity.tsx'
import './offences.css'

export const showOffence = (d: Decision) => offenceIds.has(d.rule) && d.status === 'calculated'
export function OffenceBadge() {
  return (
    <span className="badge blue">
      <ClipboardCheck size={16} aria-hidden />
      反則金と基礎点数
    </span>
  )
}

// Browse only a supplied, in-scope table. No simulated fact is saved.
// In the expressway row, a dash must never look like a zero-yen ticket.
function Comparison({ entry, original }: { entry: OffenceVariant; original: VehicleType }) {
  const allowed = vehicleCodes.filter((v) =>
    entry.applicable
      ? entry.applicable.includes(v)
      : entry.key !== 'express' || (v !== 'bike' && v !== 'moped'),
  )
  const rows = allowed.map((v) => rateSelection(entry.title, entry.name, v))
  const max = Math.max(...rows.map((r) => r.fee!.yen!))
  const [pick, setPick] = useState<VehicleType>(allowed.includes(original) ? original : 'car')
  const current = rows.find((r) => r.vehicle === pick)!
  const base = rows.find((r) => r.vehicle === original)?.fee?.yen
  const diff = base === undefined ? undefined : current.fee!.yen! - base
  return (
    <div className="of-comparison">
      <div className="of-legend">
        反則金の比較<span>{rows.length}車種</span>
      </div>
      <div role="group" aria-label="比較する車種" className="of-bars">
        {rows.map((r) => (
          <button
            type="button"
            key={r.vehicle}
            aria-pressed={r.vehicle === pick}
            onClick={() => setPick(r.vehicle)}
          >
            <span>{vehicleTypes[r.vehicle]}</span>
            <span aria-hidden>
              <i style={{ width: (100 * r.fee!.yen!) / max + '%' }} />
            </span>
            <strong>{cash(r.fee!.yen!)}</strong>
          </button>
        ))}
      </div>
      {entry.applicable && (
        <p className="of-help">
          {vehicleCodes
            .filter((v) => !allowed.includes(v))
            .map((v) => vehicleTypes[v])
            .join('・')}
          は警視庁の一覧に金額の記載がないため、比較から外しています。
        </p>
      )}
      {entry.key === 'express' && (
        <div className="of-help">一般原付と自転車は、高速道路の比較から外しています。</div>
      )}
      <div className="of-readout" role="status" aria-live="polite" aria-atomic="true">
        <div>
          <RateMark value={pick} />
          <div>
            <b>{vehicleTypes[pick]}</b>
            <small>{current.point ? '基礎' + current.point.points + '点' : '免許点数なし'}</small>
          </div>
          <strong>{cash(current.fee!.yen!)}</strong>
        </div>
        <span>{vehicleHint[pick]}</span>
        <span>
          {pick === original
            ? '判定と同じ車種です。'
            : diff === undefined
              ? '判定時の車種は、この表では比較できません。'
              : vehicleTypes[original] +
                'と比べて' +
                (diff === 0
                  ? '同額です。'
                  : cash(Math.abs(diff)) + (diff > 0 ? '高くなります。' : '低くなります。'))}
        </span>
        <a href={tariffLink(current.fee!.entry, pick)} target="_blank" rel="noopener noreferrer">
          {vehicleTypes[pick]}の該当欄を開く
          <ArrowUpRight size={15} aria-hidden />
          <span className="sr-only">別タブ</span>
        </a>
      </div>
    </div>
  )
}
function Explorer({ o, selected, vehicle }: { o: Offence; selected: OffenceVariant; vehicle: VehicleType }) {
  const [entry, setEntry] = useState(selected)
  return (
    <details className="of-explorer">
      <summary>
        <TableProperties size={17} aria-hidden />
        <span>{o.rows.length > 1 ? '区分・車種別に比べる' : '車種別に比べる'}</span>
        <ChevronDown size={17} aria-hidden />
      </summary>
      <div className="of-help">比較用の表示です。判定結果とログは変わりません。</div>
      {o.rows.length > 1 ? (
        <div className="of-switch" role="group" aria-label="比較する区分">
          {o.rows.map((r) => (
            <button key={r.key} type="button" aria-pressed={r.key === entry.key} onClick={() => setEntry(r)}>
              {r.title}
            </button>
          ))}
        </div>
      ) : null}
      <Comparison entry={entry} key={entry.key} original={vehicle} />
    </details>
  )
}

export function offenceSummary(d: Decision, f: Facts) {
  const rows = offenceSelections(d, f)
  if (rows.length === 1) {
    const r = rows[0]
    return (
      vehicleTypes[r.vehicle] +
      'の「' +
      r.title +
      '」を、通常の1件として照合しました。' +
      (r.vehicle === 'bike'
        ? '16歳以上が対象です。危険な違反による免許停止の可能性は別に確認してください。'
        : '')
    )
  }
  if (!rows.length) return d.detail
  const values = rows.map((r) => r.fee!.yen!)
  const diff = Math.max(...values) - Math.min(...values)
  const points = rows.map((r) => r.point?.points)
  const result =
    points[0] === undefined
      ? '16歳以上の自転車には免許の点数は付きません。危険な違反による免許停止は別に確認してください。'
      : new Set(points).size === 1
        ? '基礎点数はすべて' + points[0] + '点です。'
        : '基礎点数も区分で異なります。'
  return (
    (diff === 0
      ? '反則金は同額です。'
      : (values.length === 2 ? '反則金の差は' : '反則金の最大差は') + cash(diff) + 'です。') + result
  )
}
export function OffenceResult({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  const o = offenceById.get(d.rule)
  const vehicle = f.rateCar
  if (!o || !showOffence(d) || typeof vehicle !== 'string' || !isVehicle(vehicle)) return null
  const rows = offenceSelections(d, f)
  const options = listedVariants(o, f.rateScene)
  if (!rows.length) return null
  return (
    <section
      className="vt-board of-board"
      aria-label={o.short + 'の金額と点数'}
      key={o.id + '-' + options[0].key + '-' + vehicle}
    >
      <div className="of-head">
        <RateMark value={options.length > 1 ? o.id : options[0].key} />
        <div>
          <b>{vehicleTypes[vehicle]}</b>
          <span>{options.length > 1 ? options.length + '区分を別々に照合' : '通常の違反 1件'}</span>
        </div>
      </div>
      <RateCards rows={rows} />
      {lanePenalty(o.id) && (
        <details className="of-explorer">
          <summary>
            反則金と罰金はどう違う？
            <ChevronDown size={16} aria-hidden />
          </summary>
          <p className="of-help">{lanePenalty(o.id)}実際に科される金額はここでは判断しません。</p>
        </details>
      )}
      {rows.length > 1 ? (
        <div className="of-help">各区分は独立した例です。実際に同時に起きた場合の合計は示していません。</div>
      ) : null}
      <Explorer o={o} selected={options[0]} vehicle={vehicle} />
      <div className="vt-sub">
        反則金は刑事罰の罰金とは異なります。違反の成否や実際の処分は個別に確認してください。
      </div>
    </section>
  )
}
export function OffenceNotice({ plan, choose }: { plan: Plan; choose: (id: string) => void }) {
  const items = plan.items.filter((item) => offenceIds.has(item.session.rule.id))
  if (!items.length || plan.items.length < 2) return null
  const multiple = items.length > 1 || plan.items.some((i) => i.session.rule.id === 'speedfine')
  const combined = plan.items.some(
    (i) => i.session.facts.rateUse === 'combined' || i.session.facts.paceUse === 'combined',
  )
  const income = plan.items.some((i) => i.session.rule.id === 'salary') && !laneSets(plan).length
  const payment = plan.items.some((i) =>
    ['ticketpay', 'ticketdays', 'ticketslip'].includes(i.session.rule.id),
  )
  if (!multiple && !income && !payment && !combined) return null
  return (
    <aside className="of-notice" data-review={combined} aria-label="違反ごとの確認">
      <div>
        <Scale size={19} aria-hidden />
        <b>
          {combined
            ? '同時に起きた違反は個別確認です'
            : multiple
              ? '違反ごとに分けて確認します'
              : '反則金の表とほかの回答の関係'}
        </b>
      </div>
      <p>
        {combined
          ? '違反の件数だけで、処分や累積点数を決めることはできません。'
          : multiple
            ? '計算するのはそれぞれ単独の場合の金額と点数です。合計はしません。'
            : ''}
        {income ? '年収や税額は反則金に影響しません。' : ''}
        {payment ? '支払いの条件は受け取った書面で確認します。' : ''}
      </p>
      {multiple && items.length > 1 ? (
        <div className="of-preview">
          {items.map((i) => {
            const s = i.session
            const o = offenceById.get(s.rule.id)!
            const decision = progress(s).decision
            const vehicle = s.facts.rateCar
            const label = typeof vehicle === 'string' && isVehicle(vehicle) ? vehicleTypes[vehicle] : ''
            const rows = isComplete(i) ? offenceSelections(decision, s.facts) : []
            const status = !isComplete(i)
              ? '条件を確認'
              : !rows.length
                ? '個別確認'
                : rows.length > 1
                  ? rows.length + '区分'
                  : cash(rows[0].fee!.yen!)
            return (
              <button type="button" key={o.id} onClick={() => choose(o.id)}>
                <span>
                  {o.short}
                  {label ? <small>{label}</small> : null}
                </span>
                <b>{status}</b>
                <ArrowRight size={15} aria-hidden />
              </button>
            )
          })}
        </div>
      ) : null}
    </aside>
  )
}
