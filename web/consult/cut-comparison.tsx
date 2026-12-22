import type { Facts } from '../../src/engine.ts'
import { Check, TriangleAlert } from 'lucide-react'
import './cut-comparison.css'

const yen = (n: number) => n.toLocaleString('ja-JP') + '円'

function Limit({
  label,
  value,
  limit,
  over,
  base,
}: {
  label: string
  value: number
  limit: number
  over: number
  base: string
}) {
  // The tick is the actual threshold on a linear scale. An excess below one
  // screen pixel is still announced in whole yen, even at the largest inputs.
  const span = Math.max(1, value, limit)
  const amount = (100 * value) / span
  const threshold = (100 * limit) / span
  const Icon = over > 0 ? TriangleAlert : Check
  return (
    <li className={over ? 'is-over' : undefined}>
      <div className="cut-comparison-line">
        <div>
          <strong>{label}</strong> <b>{yen(value)}</b>
        </div>
        <span className="cut-difference">
          <Icon size={15} strokeWidth={2.4} aria-hidden="true" />
          {over ? yen(over) + '超過' : value === limit ? '上限と同額' : '上限内'}
        </span>
      </div>
      <svg viewBox="-1 0 102 12" width="100%" height="12" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="6" y="3" rx="1" fill="#e6ece9" />
        <rect width={amount} height="6" y="3" rx="1" fill="currentColor" />
        <line
          x1={threshold}
          x2={threshold}
          y1="0"
          y2="12"
          stroke="#152f2a"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="cut-comparison-base">
        <span>{base}</span>
        <span>
          上限 <strong>{yen(limit)}</strong>
        </span>
      </div>
    </li>
  )
}

export function CutComparison({ facts, values }: { facts: Facts; values: Facts }) {
  const { avgDaily, grossPeriod, largestCut, allCuts } = facts
  const { singleLimit, totalLimit, singleOver, totalOver } = values
  if (
    typeof avgDaily !== 'number' ||
    typeof grossPeriod !== 'number' ||
    typeof largestCut !== 'number' ||
    typeof allCuts !== 'number' ||
    typeof singleLimit !== 'number' ||
    typeof totalLimit !== 'number' ||
    typeof singleOver !== 'number' ||
    typeof totalOver !== 'number'
  )
    return null
  return (
    <figure className="cut-comparison" aria-label="減給額と2つの上限">
      <figcaption>
        <strong>減給額と上限の比較</strong>
        <span>労働基準法91条</span>
      </figcaption>
      <ul>
        <Limit
          label="最大の1件"
          value={largestCut}
          limit={singleLimit}
          over={singleOver}
          base={'平均賃金 ' + yen(avgDaily) + ' の半額'}
        />
        <Limit
          label="支払期の合計"
          value={allCuts}
          limit={totalLimit}
          over={totalOver}
          base={'賃金総額 ' + yen(grossPeriod) + ' の10分の1'}
        />
      </ul>
      <small>縦線は1円単位の上限です。合計には最大の1件も含みます。</small>
    </figure>
  )
}
