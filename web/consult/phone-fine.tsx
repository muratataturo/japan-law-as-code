import { useState } from 'react'
import { ArrowUpRight, ChevronDown, Check, Info, Smartphone, SlidersHorizontal } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { cash, type ScheduleSelection } from '../../src/rules/traffic-basis.ts'
import { phoneOutline, phoneRows } from '../../src/rules/phone-fine.ts'
import { travelSources } from '../../src/rules/travel.ts'
import {
  vehicleTypes,
  vehicleCodes,
  vehicleHint,
  tariffLink,
  isVehicle,
  type VehicleType,
} from '../../src/traffic-grid.ts'
import { External } from '../ui.tsx'
import { RateMark } from './rate-cues.tsx'
import './phone-fine.css'

export const showPhone = (d: Decision) => d.rule === 'phonefine' && d.status === 'calculated'
export function PhoneBadge() {
  return (
    <span className="badge blue">
      <Smartphone size={16} aria-hidden />
      携帯電話使用等
    </span>
  )
}
export function phoneSummary(d: Decision) {
  if (d.values.holdingYen && d.values.dangerMax)
    return '「保持」は反則金の対象で、「交通の危険」は対象外です。2つの区分を別々に示します。'
  if (d.values.dangerMax)
    return '反則金の対象外でも、刑事手続の対象になります。罰金の額はここでは決まりません。'
  return '保持の区分を通常の1件として示しています。反則金と刑事罰の罰金は別です。'
}

function Category({ row, d }: { row: ScheduleSelection; d: Decision }) {
  const held = !!row.fee
  const months = Number(held ? d.values.holdingMonths : d.values.dangerMonths)
  const max = Number(held ? d.values.holdingMax : d.values.dangerMax)
  return (
    <section className="pf-section" data-kind={held ? 'holding' : 'danger'} aria-label={row.title}>
      <h3>
        <RateMark value={held ? 'holding' : 'danger'} />
        {row.title}
      </h3>
      <p>{held ? phoneOutline.holding : phoneOutline.danger}</p>
      <div className="pf-figures">
        {row.fee && row.fee.yen !== undefined ? (
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={tariffLink(row.fee.entry, row.vehicle)}
            aria-label={row.title + 'の反則金 ' + cash(row.fee.yen) + 'の根拠表'}
          >
            <span>
              反則金 <ArrowUpRight aria-hidden size={15} />
            </span>
            <strong>
              {row.fee.yen.toLocaleString('ja-JP')}
              <small>円</small>
            </strong>
          </a>
        ) : (
          <div>
            <span>反則金</span>
            <strong className="pf-none">適用なし</strong>
          </div>
        )}
        {row.point ? (
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={tariffLink(row.point)}
            aria-label={row.title + 'の基礎点数 ' + row.point.points + '点の根拠表'}
          >
            <span>
              基礎点数 <ArrowUpRight aria-hidden size={15} />
            </span>
            <strong>
              {row.point.points}
              <small>点</small>
            </strong>
          </a>
        ) : (
          <div>
            <span>運転免許の点数</span>
            <strong className="pf-none">対象外</strong>
          </div>
        )}
      </div>
      <dl>
        <dt>法定刑</dt>
        <dd>
          拘禁刑 <b>{months === 12 ? '1年' : months + 'か月'}</b>以下
          <br />
          または罰金 <b>{max / 10000}万円</b>以下
        </dd>
      </dl>
    </section>
  )
}
function PhoneTrial({ start }: { start: VehicleType }) {
  const [v, select] = useState(start)
  const row = phoneRows('holding', v)[0]
  const yen = row.fee!.yen!
  return (
    <details
      className="pf-trial"
      onToggle={(e) => {
        if (!e.currentTarget.open) select(start)
      }}
    >
      <summary>
        <SlidersHorizontal aria-hidden size={17} />
        保持の反則金を車種別に見る
        <ChevronDown size={17} aria-hidden />
      </summary>
      <p>通常の1件で比較します。ここでの変更は判定ログに残りません。</p>
      <div className="pf-picks" role="group" aria-label="比較する車種">
        {vehicleCodes.map((k) => (
          <button key={k} type="button" aria-pressed={v === k} onClick={() => select(k)}>
            {v === k && <Check aria-hidden size={15} />}
            {vehicleTypes[k]}
          </button>
        ))}
      </div>
      <div className="pf-readout" aria-live="polite" aria-atomic="true">
        <span>
          <RateMark value={v} />
          {vehicleTypes[v]}
          {v === 'bike' ? '（16歳以上）' : ''}
        </span>
        <a target="_blank" rel="noopener noreferrer" href={tariffLink(row.fee!.entry, v)}>
          {cash(yen)}
          <ArrowUpRight size={16} aria-hidden />
        </a>
        <p>
          {row.point
            ? '基礎点数は' + row.point.points + '点です。' + vehicleHint[v]
            : '軽車両の欄を参照します。' + phoneOutline.bike}
        </p>
      </div>
    </details>
  )
}
export function PhoneResult({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  const v = f.mobileCar
  if (!showPhone(d) || typeof v !== 'string' || !isVehicle(v)) return null
  const rows = phoneRows(f.mobileKind, v)
  return (
    <section
      key={v + String(f.mobileKind)}
      className="pf-board"
      aria-label="携帯電話使用等の反則金・点数・法定刑"
    >
      <div className="pf-caption">
        <RateMark value={v} />
        <strong>
          {vehicleTypes[v]}
          {v === 'bike' ? '（16歳以上）' : ''}
        </strong>
        <span>{rows.length === 2 ? '区分別の比較' : '通常の1件'}</span>
      </div>
      <div className="pf-set">
        {rows.map((row) => (
          <Category key={row.title} row={row} d={d} />
        ))}
      </div>
      <div className="pf-note">
        <Info aria-hidden size={17} />
        <p>
          {v === 'bike' ? phoneOutline.bike : ''}
          {d.values.holdingYen ? phoneOutline.paid : phoneOutline.limit}
        </p>
      </div>
      {d.values.holdingYen && <PhoneTrial start={v} />}
      <External href={travelSources.phone.url}>警察庁で罰則を確認する</External>
    </section>
  )
}
