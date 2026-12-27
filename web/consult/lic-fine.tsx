import { useState } from 'react'
import { ArrowUpRight, BadgeCheck, Check, ChevronDown, IdCard, Info, SlidersHorizontal } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { cash, type ScheduleSelection } from '../../src/rules/traffic-basis.ts'
import { licenceRows, licenceOutline } from '../../src/rules/lic-fine.ts'
import { licenceSources } from '../../src/rules/licence.ts'
import {
  isVehicle,
  vehicleTypes,
  vehicleCodes,
  tariffLink,
  type VehicleType,
} from '../../src/traffic-grid.ts'
import { External } from '../ui.tsx'
import { RateMark } from './rate-cues.tsx'
import './phone-fine.css'
import './lic-fine.css'

export const showLicenceFine = (d: Decision) => d.rule === 'licfine' && d.status === 'calculated'
export function LicenceFineBadge() {
  return (
    <span className="badge blue">
      <IdCard size={16} aria-hidden />
      運転免許
    </span>
  )
}
export function licenceSummary(d: Decision) {
  if (d.values.forgotYen && d.values.absentMax)
    return '運転する資格があるか、免許の条件に従っているか、現物を携帯しているかで区分が変わります。別々の例を比較します。'
  if (d.values.forgotYen) return '免許は有効で、現物を携帯しなかった場合です。無免許運転とは区別します。'
  if (d.values.absentMax) return '無免許運転は反則金を納めて終わる手続の対象外です。'
  return 'その車の免許を受けていても、公安委員会が付けた条件を満たす必要があります。'
}
function Entry({ row, d }: { row: ScheduleSelection; d: Decision }) {
  const k = row.title === '不携帯' ? 'forgot' : row.title === '条件違反' ? 'condition' : 'absent'
  const name = { forgot: '免許証不携帯', condition: '免許条件違反', absent: '無免許運転' }[k]
  const months = Number(d.values[k + 'Months'])
  const max = Number(d.values[k + 'Max'])
  return (
    <section className="lf-entry" aria-label={name} data-case={k}>
      <div className="lf-name">
        <h3>
          <RateMark value={k} />
          {name}
        </h3>
        <p>{licenceOutline[k]}</p>
      </div>
      <dl className="lf-data">
        <div>
          <dt>反則金</dt>
          <dd>
            {row.fee?.yen ? (
              <a
                href={tariffLink(row.fee.entry, row.vehicle)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name + 'の反則金 ' + cash(row.fee.yen) + 'の根拠表'}
              >
                <strong>{row.fee.yen.toLocaleString('ja-JP')}</strong>円<ArrowUpRight aria-hidden size={15} />
              </a>
            ) : (
              <span>適用なし</span>
            )}
          </dd>
        </div>
        <div>
          <dt>基礎点数</dt>
          <dd>
            {row.point ? (
              <a
                href={tariffLink(row.point)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name + 'の基礎点数 ' + row.point.points + '点の根拠表'}
              >
                <strong>{row.point.points}</strong>点<ArrowUpRight aria-hidden size={15} />
              </a>
            ) : (
              <span>記載なし</span>
            )}
          </dd>
        </div>
        <div className="lf-penalty">
          <dt>法定刑</dt>
          <dd>
            {months > 0 && (
              <>
                拘禁刑 <b>{months === 36 ? '3年' : months + 'か月'}</b>以下 または{' '}
              </>
            )}
            罰金 <b>{max / 10000}万円</b>以下{k === 'forgot' && ' または科料'}
          </dd>
        </div>
      </dl>
    </section>
  )
}
function LicenceTrial({ start }: { start: VehicleType }) {
  const [v, pick] = useState(start)
  const [a, b] = licenceRows('compare', v)
  return (
    <details
      className="pf-trial lf-trial"
      onToggle={(e) => {
        if (!e.currentTarget.open) pick(start)
      }}
    >
      <summary>
        <SlidersHorizontal size={17} aria-hidden />
        車種を変えて比べる
        <ChevronDown size={17} aria-hidden />
      </summary>
      <p>通常の1件の反則金だけを比較します。判定ログは変わりません。</p>
      <div className="pf-picks" role="group" aria-label="比較する車種">
        {vehicleCodes
          .filter((k) => k !== 'bike')
          .map((k) => (
            <button key={k} type="button" aria-pressed={v === k} onClick={() => pick(k)}>
              {v === k && <Check aria-hidden size={15} />}
              {vehicleTypes[k]}
            </button>
          ))}
      </div>
      <div className="lf-demo" aria-live="polite" aria-atomic="true">
        <b>
          <BadgeCheck aria-hidden size={17} />
          {vehicleTypes[v]}での反則金
        </b>
        <dl>
          {[a, b].map((r) => (
            <div key={r.title}>
              <dt>{r.title}</dt>
              <dd>{cash(r.fee!.yen!)}</dd>
            </div>
          ))}
          <div>
            <dt>無免許</dt>
            <dd>適用なし</dd>
          </div>
        </dl>
      </div>
    </details>
  )
}
export function LicenceFineResult({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  const v = f.licenceCar
  if (!showLicenceFine(d) || typeof v !== 'string' || !isVehicle(v) || v === 'bike') return null
  const rows = licenceRows(f.licenceIssue, v)
  return (
    <section
      key={v + String(f.licenceIssue)}
      className="pf-board lf-board"
      aria-label="免許違反の反則金・基礎点数・法定刑"
    >
      <div className="pf-caption">
        <RateMark value={v} />
        <strong>{vehicleTypes[v]}</strong>
        <span>{rows.length === 3 ? '3つの区分を比較' : '通常の1件'}</span>
      </div>
      {rows.map((row) => (
        <Entry key={row.title} row={row} d={d} />
      ))}
      <div className="pf-note">
        <Info aria-hidden size={17} />
        <p>
          {d.values.forgotYen && '不携帯は基礎点数の一覧に項目がありません。'}
          {d.values.forgotYen || d.values.conditionYen ? licenceOutline.payment : ''}
          {licenceOutline.limit}
        </p>
      </div>
      <LicenceTrial start={v} />
      {!!d.values.forgotYen && (
        <External href={licenceSources.card.url}>警視庁でマイナ免許証の携帯を確認</External>
      )}
    </section>
  )
}
