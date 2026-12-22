import { useId, useState } from 'react'
import type { Facts } from '../../src/engine.ts'
import { assistNumerator, assistRatio } from '../../src/rules/mobility.ts'
import './assist-chart.css'

// Keep the illustration independent of the editable session. Dragging the
// comparison marker must never supply a fact or change the recorded result.
export function AssistChart({ facts, preview = false }: { facts: Facts; preview?: boolean }) {
  const uid = useId()
  const start = typeof facts.assistSpeed === 'number' ? facts.assistSpeed : undefined
  const [at, move] = useState<number>()
  const speed = at ?? start
  const both = !['ordinary', 'trailer'].includes(String(facts.assistKind))
  const observed =
    typeof facts.assistPercent === 'number' && !preview && at === undefined ? facts.assistPercent : undefined
  const peak = facts.assistKind === 'trailer' ? 3 : 2
  const x = (v: number) => 35 + v * 9.2
  const y = (v: number) => 98 - v * 26
  const line = (p: number) =>
    [0, 10, 24, 28].map((v, i) => (i ? 'L' : 'M') + x(v) + ' ' + y(assistNumerator(v, p) / 14)).join(' ')
  const dot = (p: number) =>
    speed !== undefined &&
    speed <= 28 && (
      <circle
        cx={x(speed)}
        cy={y(assistNumerator(speed, p) / 14)}
        r={5}
        fill={p === 2 ? '#006755' : '#8a500a'}
        stroke="white"
        strokeWidth={2}
      />
    )
  const name = (p: number) => (p === 2 ? '一般' : 'けん引の特例')
  const label = (p: number) => (speed === undefined ? '' : assistRatio(assistNumerator(speed, p)))
  return (
    <figure className="assist-plot" aria-label="速度と補助力の上限">
      <figcaption>
        <span>人力を1とした補助力の上限</span>
        {speed !== undefined && (
          <b>
            {at !== undefined ? '比較中　' : ''}時速{speed}km
          </b>
        )}
      </figcaption>
      <div className="assist-plot-key">
        {(both ? [2, 3] : [peak]).map((p) => (
          <span key={p} data-series={p}>
            {name(p)}
            {speed !== undefined && <strong>{label(p)}</strong>}
          </span>
        ))}
        {observed !== undefined && (
          <span data-series="reading">
            実測<strong>{observed}%</strong>
          </span>
        )}
      </div>
      <svg
        viewBox="0 0 312 125"
        role="img"
        aria-label="時速10kmまで上限は一定です。そこから直線的に下がり、時速24kmでゼロになります。"
      >
        <defs>
          <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={peak === 2 ? '#79c9b7' : '#e9b15b'} stopOpacity=".32" />
            <stop offset="100%" stopColor={peak === 2 ? '#79c9b7' : '#e9b15b'} stopOpacity=".06" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((n) => (
          <g key={n}>
            <line
              x1="35"
              x2="293"
              y1={y(n)}
              y2={y(n)}
              stroke={n ? '#ceded8' : '#93ada5'}
              strokeDasharray={n ? '2 3' : undefined}
            />
            <text x="25" y={y(n) + 4} textAnchor="end">
              {n}倍
            </text>
          </g>
        ))}
        {[0, 10, 17, 24].map((n) => (
          <g key={n}>
            <line
              x1={x(n)}
              x2={x(n)}
              y1="14"
              y2="98"
              stroke="#ceded8"
              strokeDasharray={n ? '3 3' : undefined}
            />
            <text x={x(n)} y="116" textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
        <text x="307" y="116" textAnchor="end">
          km/h
        </text>
        <path d={line(peak) + ' H35 Z'} fill={'url(#' + uid + ')'} />
        {speed !== undefined && speed <= 28 && (
          <line x1={x(speed)} x2={x(speed)} y1="10" y2="100" stroke="#4b665e" strokeWidth="1.5" />
        )}
        {(both ? [3, 2] : [peak]).map((p) => (
          <g key={p}>
            <path
              d={line(p)}
              stroke={p === 2 ? '#006755' : '#8a500a'}
              fill="none"
              strokeDasharray={p === 3 && both ? '5 4' : undefined}
              strokeWidth="2.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {dot(p)}
          </g>
        ))}
        {observed !== undefined && speed !== undefined && speed <= 28 && observed <= 300 && (
          <rect
            x="-3.5"
            y="-3.5"
            width="7"
            height="7"
            fill="#893b65"
            stroke="white"
            strokeWidth="1.2"
            transform={'translate(' + x(speed) + ' ' + y(observed / 100) + ') rotate(45)'}
          />
        )}
      </svg>
      {preview ? (
        <p>時速10kmを超えると上限が下がり、24kmで補助はゼロになります。</p>
      ) : (
        <details
          onToggle={(ev) => {
            if (!ev.currentTarget.open) move(undefined)
          }}
        >
          <summary>別の速度と比べる</summary>
          <label>
            比較する時速　<b>{speed ?? 17} km/h</b>
            <input
              type="range"
              min={1}
              max={Math.max(28, start ?? 1)}
              step={1}
              value={speed ?? 17}
              onChange={(e) => move(e.currentTarget.valueAsNumber)}
              aria-valuetext={'時速' + speed + 'km'}
            />
          </label>
          <div aria-live="polite">
            {(both ? [2, 3] : [peak]).map((p) => name(p) + 'は' + label(p)).join('、')}
            。判定の入力値と記録は変わりません。
          </div>
          {at !== undefined && (
            <button type="button" className="text-link" onClick={() => move(undefined)}>
              入力した時速{start}kmに戻す
            </button>
          )}
        </details>
      )}
    </figure>
  )
}
