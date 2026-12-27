import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import { progress } from '../../src/consult/dialog.ts'
import { speedConflict } from '../../src/consult/velocity.ts'
import { useState } from 'react'
import {
  ArrowUpRight,
  CarFront,
  ChevronDown,
  Gauge,
  Minus,
  Plus,
  RotateCcw,
  TableProperties,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { speedBands, speedSelections, speedRow } from '../../src/rules/velocity.ts'
import { cash, type ScheduleSelection } from '../../src/rules/traffic-basis.ts'
import { tariffLink, vehicleTypes, type VehicleType } from '../../src/traffic-grid.ts'
import './velocity.css'

type Road = 'express' | 'street'
const roads = (road: Facts[string]): Road[] =>
  road === 'compare' ? ['street', 'express'] : [road === 'express' ? 'express' : 'street']
const money = (r: ScheduleSelection) => (r.fee?.yen !== undefined ? cash(r.fee.yen) : '対象外')
const pts = (r: ScheduleSelection) =>
  r.point ? r.point.points + '点' : r.vehicle === 'bike' ? '免許点数なし' : '—'
function entryUrl(row: ScheduleSelection, forPoints = false) {
  if (!forPoints && row.fee) return tariffLink(row.fee.entry, row.vehicle)
  if (row.point) return tariffLink(row.point)
}
function link(row: ScheduleSelection, label: string, forPoints: boolean) {
  const href = entryUrl(row, forPoints)
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {label}
      <ArrowUpRight size={15} aria-hidden />
      <span className="sr-only">（別タブ）</span>
    </a>
  ) : null
}
export const showVelocity = (d: Decision) =>
  d.rule === 'speedfine' && (d.status === 'calculated' || d.status === 'unmet')
export function VelocityBadge({ d }: { d: Decision }) {
  return (
    <span className="badge blue">
      <Gauge size={16} aria-hidden />
      {d.status === 'unmet' ? '超過なし' : '反則金と基礎点数'}
    </span>
  )
}
export function RateCards({ rows }: { rows: ScheduleSelection[] }) {
  return (
    <div className="vt-cards">
      {rows.map((row) => (
        <section key={row.title} className="vt-summary" data-outside={!row.fee}>
          <div className="vt-road">{row.title}</div>
          <div className="vt-pair">
            <div>
              <span>反則金</span>
              <strong>{money(row)}</strong>
            </div>
            <div>
              <span>基礎点数</span>
              <strong>{pts(row)}</strong>
            </div>
          </div>
          <div className="vt-links">
            {row.fee && link(row, '反則金表', false)}
            {link(row, '点数表', true)}
            {!row.fee && <span>刑事手続は別途確認</span>}
          </div>
        </section>
      ))}
    </div>
  )
}
function bandTitle({ interval: i }: ScheduleSelection) {
  if (!i) return ''
  return i.upperExclusive ? i.lower + '〜' + (i.upperExclusive - 1) : i.lower + '以上'
}
function Bands({ v, road, km }: { v: VehicleType; road: Road; km?: number }) {
  const rows = speedBands(road, v)
  return (
    <table className="vt-band">
      <caption>
        <TableProperties size={15} aria-hidden />
        {rows[0].title}・{vehicleTypes[v]}
      </caption>
      <thead>
        <tr>
          <th scope="col">超過 km/h</th>
          <th scope="col">反則金</th>
          <th scope="col">基礎点数</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const i = row.interval!
          const selected =
            km !== undefined && i.lower <= km && (i.upperExclusive === undefined || km < i.upperExclusive)
          const href = entryUrl(row)
          const label = bandTitle(row)
          return (
            <tr key={label} aria-current={selected ? 'true' : undefined} data-outside={!row.fee}>
              <th scope="row">
                {selected && <span className="sr-only">選択中 </span>}
                {label}
              </th>
              <td>
                {href ? (
                  <a
                    href={href}
                    aria-label={
                      money(row) +
                      '、' +
                      row.title +
                      ' ' +
                      label +
                      'km/h超過の' +
                      (row.fee ? '反則金' : '点数') +
                      '表を開く（別タブ）'
                    }
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {money(row)}
                    <ArrowUpRight size={13} aria-hidden />
                  </a>
                ) : (
                  money(row)
                )}
              </td>
              <td>{pts(row)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
function Explore({ initial, types, v }: { initial?: number; types: Road[]; v: VehicleType }) {
  const [trial, setTrial] = useState(initial ?? 30)
  const upper = Math.max(60, initial ?? 0)
  const rows = types.map((r) => speedRow(r, trial, v))
  return (
    <div className="vt-explore">
      <div className="vt-toolbar">
        <button
          type="button"
          onClick={() => setTrial(trial - 1)}
          aria-label="超過幅を1キロ減らす"
          disabled={trial <= 1}
        >
          <Minus size={17} aria-hidden />
        </button>
        <label>
          <span>
            超過幅 <strong>{trial}</strong> km/h
          </span>
          <input
            aria-label="試す超過幅"
            type="range"
            value={trial}
            min={1}
            max={upper}
            aria-valuetext={trial + ' km/h'}
            onChange={(e) => setTrial(Number(e.currentTarget.value))}
          />
        </label>
        <button
          type="button"
          onClick={() => setTrial(trial + 1)}
          aria-label="超過幅を1キロ増やす"
          disabled={trial >= upper}
        >
          <Plus size={17} aria-hidden />
        </button>
      </div>
      <div className="vt-presets">
        {[15, 20, 25, 30, ...(types.includes('express') ? [35, 40] : []), 50].map((n) => (
          <button type="button" key={n} aria-pressed={n === trial} onClick={() => setTrial(n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="vt-try" aria-live="polite" aria-atomic="true">
        <span>{trial} km/h 超過の試算</span>
        {rows.map((r) => (
          <div key={r.title}>
            <b>{r.title}</b>
            <span>
              {money(r)} ・ {pts(r)}
            </span>
          </div>
        ))}
      </div>
      {initial !== undefined && (
        <div className="vt-note">
          <span>判定ログは {initial} km/h 超過のままです。</span>
          <button type="button" disabled={trial === initial} onClick={() => setTrial(initial)}>
            <RotateCcw size={14} aria-hidden />
            元に戻す
          </button>
        </div>
      )}
      <div className="vt-tables">
        {types.map((r) => (
          <Bands key={r} road={r} v={v} km={trial} />
        ))}
      </div>
    </div>
  )
}
export function VelocityResult({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  if (!showVelocity(d)) return null
  const rows = speedSelections(d, f)
  const km = typeof d.values.excess === 'number' ? d.values.excess : undefined
  const v = rows[0]?.vehicle
  const pair = f.paceMode === 'pair'
  const formula = pair ? (
    <div className="vt-equation">
      <div>
        <span>走行速度</span>
        <strong>{f.paceActual}</strong>
      </div>
      <b aria-hidden>−</b>
      <div>
        <span>最高速度</span>
        <strong>{f.paceLimit}</strong>
      </div>
      <b aria-hidden>=</b>
      <div>
        <span>差（km/h）</span>
        <strong>{Number(f.paceActual) - Number(f.paceLimit)}</strong>
      </div>
    </div>
  ) : null
  if (d.status === 'unmet')
    return (
      <section className="vt-board" aria-label="走行速度と最高速度">
        {formula ?? <span>超過幅 0 km/h</span>}
      </section>
    )
  if (!v) return null
  const types = roads(f.paceRoad)
  return (
    <section className="vt-board" aria-label="速度超過の区分と内訳" key={[v, km, ...types].join('/')}>
      {formula}
      {km !== undefined ? (
        <>
          <div className="vt-head">
            <span>
              <CarFront size={17} aria-hidden />
              {vehicleTypes[v]}
            </span>
            <span>
              <b>{km}</b> km/h 超過
            </span>
          </div>
          <RateCards rows={rows} />
        </>
      ) : (
        <div className="vt-sub">
          整数の超過幅を選ぶと、該当する行を強調します。試算は判定ログに残りません。
        </div>
      )}
      {km === undefined ? (
        <Explore types={types} v={v} />
      ) : (
        <details>
          <summary>
            <TableProperties size={17} aria-hidden />
            <span>一覧で境界を確かめる</span>
            <ChevronDown size={17} aria-hidden />
          </summary>
          <Explore types={types} v={v} initial={km} />
        </details>
      )}
      <div className="vt-sub">
        対象外は、反則金の手続を使えない区分です。罰金や処分の有無は個別に確認してください。
      </div>
    </section>
  )
}

export function VelocityConflict({
  field,
  text,
  reply,
}: {
  field: string
  text: string
  reply: (answer: string | number) => void
}) {
  if (!['paceMode', 'paceLimit', 'paceOver', 'paceActual'].includes(field)) return null
  const x = speedConflict(text)
  if (!x) return null
  const delta = x.paceActual - x.paceLimit
  const active = field === 'paceOver' ? 'paceOver' : field === 'paceActual' ? 'paceActual' : 'paceLimit'
  const label = active === 'paceOver' ? '超過幅' : active === 'paceActual' ? '走行速度' : '最高速度'
  return (
    <aside className="vt-conflict" aria-label="速度の食い違い">
      <strong>質問にある3つの数値が合いません</strong>
      <div>
        <span>走行速度 − 最高速度</span>
        <b>
          {x.paceActual} − {x.paceLimit} ＝ {delta} km/h
        </b>
      </div>
      <div>
        <span>記載された超過幅</span>
        <b>{x.paceOver} km/h</b>
      </div>
      {field === 'paceMode' ? (
        <>
          <p>どちらを使いますか。次に数値を一つずつ確認します。</p>
          <div className="vt-correct">
            <button type="button" onClick={() => reply('pair')}>
              2つの速度から計算
            </button>
            <button type="button" onClick={() => reply('over')}>
              超過幅を指定
            </button>
          </div>
        </>
      ) : (
        <>
          <p>質問の値が正しければ選べます。訂正する場合は下から入力してください。</p>
          <button type="button" onClick={() => reply(x[active])}>
            {label} {x[active]} km/h を使う
          </button>
        </>
      )}
    </aside>
  )
}

export function VelocityNotice({ plan }: { plan: Plan }) {
  const part = plan.items.find((i) => i.session.rule.id === 'speedfine')
  const pay = plan.items.some((i) => ['ticketdays', 'ticketpay', 'ticketslip'].includes(i.session.rule.id))
  const income = plan.items.some((i) => i.session.rule.id === 'salary')
  if (!part || (!pay && !income)) return null
  const done = isComplete(part)
  const d = progress(part.session).decision
  const rows = done ? speedSelections(d, part.session.facts) : []
  const chart = part.session.facts.paceMode === 'bands'
  const outside = chart ? [] : rows.filter((r) => !r.fee)
  const names = outside.map((x) => x.title).join('・')
  const text = !pay
    ? '年収や税額は、速度超過の表を引く条件には使いません。'
    : !done
      ? '違反の条件と、受け取った書面を別々に確認します。'
      : outside.length
        ? names + 'でのこの超過幅には、反則金の納付期限や分割の回答は適用できません。'
        : d.status === 'unmet'
          ? '入力した速度は最高速度以下です。この速度だけを理由に納付の案内を適用しないでください。'
          : d.status !== 'calculated'
            ? '個別の確認が必要です。納付の案内だけで支払いが必要とは判断できません。'
            : chart
              ? '一覧の「対象外」の行に納付の案内は適用できません。手元の書面を確認してください。'
              : '表で金額が分かっても、納付期限は書面の種類や日付で変わります。'
  const alert = pay && done && (!!names || d.status !== 'calculated')
  return (
    <section className="vt-notice" aria-label="速度とほかの回答の関係" data-caution={alert}>
      <Gauge size={19} aria-hidden />
      <div>
        <h3>{alert ? '納付の回答を使う前に' : pay ? '反則金の表と納付手続' : '税額と反則金を区別します'}</h3>
        <p>
          {text}
          {pay && income ? ' 税額とも合算しません。' : ''}
        </p>
      </div>
    </section>
  )
}
