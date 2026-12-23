import { Check, Ruler, Scale, TriangleAlert } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { cargoIds } from '../../src/router/cargo.ts'
import './cargo.css'

type AxisKey = 'first' | 'second' | 'base' | 'extent'
// The diagram explains what to measure, without assuming the two sides are equal.
export function CargoMeasure({ id, field, facts }: { id: string; field: string; facts: Facts }) {
  if (!['loadlength', 'loadwidth'].includes(id) || !['base', 'extent', 'first', 'second'].includes(field))
    return null
  const wide = id === 'loadwidth'
  const centre = facts.vehicle === 'car' ? '車体' : '装置'
  const names = { first: wide ? '左' : '前', second: wide ? '右' : '後', base: centre, extent: '荷物全体' }
  const section = (key: AxisKey, from: number, to: number, y: number) => {
    const selected = field === key
    const x = (from + to) / 2
    return (
      <g fill={selected ? '#005e50' : '#47605d'}>
        <path
          d={`M${from} ${y}H${to}M${from} ${y - 4}v8 M${to} ${y - 4}v8`}
          stroke={selected ? '#00705a' : '#91a8a4'}
          strokeWidth={selected ? 2.6 : 1.25}
        />
        <text
          x={x}
          y={y < 40 ? y - 7 : y + 17}
          textAnchor="middle"
          fontSize="14"
          fontWeight={selected ? 800 : 500}
        >
          {names[key]}
        </text>
      </g>
    )
  }
  const label = names[field as AxisKey]
  const dimension = wide ? '幅' : '長さ'
  const over = field === 'first' || field === 'second'
  const description = over ? centre + 'の端から' + label + 'に出る部分' : label + 'の' + dimension
  return (
    <figure className="cargo-sketch">
      <svg
        role="img"
        aria-label={
          names.first +
          'を左側、' +
          names.second +
          'を右側に描いた測定位置の例。' +
          description +
          'を測ります。'
        }
        viewBox="0 0 300 101"
      >
        <rect x="70" y="34" width="169" height="33" rx="8" fill={field === 'base' ? '#00846d' : '#b7cac7'} />
        <rect x="10" y="41" width="280" height="19" rx="3" fill="#dae5df" stroke="#96aaa3" />
        <rect
          x={field === 'second' ? 239 : 10}
          y="41"
          width={field === 'extent' ? 280 : field === 'first' ? 60 : 51}
          height="19"
          rx="3"
          fill={field === 'base' ? 'none' : '#006856'}
        />
        {[10, 70, 239, 290].map((x) => (
          <path key={x} stroke="#637f76" strokeDasharray="2 3" d={`M${x} 28V77`} />
        ))}
        {section('extent', 10, 290, 23)}
        {section('first', 10, 70, 76)}
        {section('base', 70, 239, 76)}
        {section('second', 239, 290, 76)}
      </svg>
      <figcaption>
        <Ruler size={15} aria-hidden="true" />
        {description}を測る例です
      </figcaption>
    </figure>
  )
}

type Metric = { label: string; limit: number; value?: number }
export function CargoResult({ d, facts }: { d: Decision; facts: Facts }) {
  if (!cargoIds.has(d.rule) || !['met', 'unmet', 'calculated'].includes(d.status)) return null
  const mass = d.rule === 'loadmass',
    tall = d.rule === 'loadheight',
    wide = d.rule === 'loadwidth'
  const only = d.status === 'calculated'
  const v = d.values
  const fmt = (n: number) =>
    mass
      ? (n / 1000).toLocaleString('ja-JP', { maximumFractionDigits: 3 }) + 'kg'
      : n.toLocaleString('ja-JP') + 'mm'
  const rows: Metric[] = mass
    ? [{ label: '荷物の合計', limit: Number(v.weightLimit), value: Number(facts.weight) }]
    : tall
      ? [
          { label: '荷物自体', limit: Number(v.loadLimit), value: Number(facts.height) },
          { label: '地上から', limit: Number(v.totalLimit), value: Number(v.overall) },
        ]
      : [
          {
            label: wide ? '荷物の幅' : '荷物の長さ',
            limit: Number(v.sizeLimit),
            value: Number(facts.extent),
          },
          { label: wide ? '左側' : '前方', limit: Number(v.protrusionLimit), value: Number(facts.first) },
          { label: wide ? '右側' : '後方', limit: Number(v.protrusionLimit), value: Number(facts.second) },
        ]
  const name = only ? '積載の上限' : '上限と実測値の比較'
  return (
    <section className="cargo-output" aria-label={name}>
      <div className="cargo-heading">
        {mass ? <Scale size={18} /> : <Ruler size={18} />}
        {name}
      </div>
      <ul>
        {rows.map(({ label, limit, value }) => {
          const amount = Number(value)
          const out = !only && amount > limit
          const diff = amount - limit
          const delta = mass && diff < 1000 ? diff + 'g' : fmt(diff)
          return (
            <li key={label} className={out ? 'cargo-over' : ''}>
              <div className="cargo-key">
                <span>{label}</span>
                {!only && (
                  <b>
                    {out ? <TriangleAlert size={14} /> : <Check size={15} />}
                    {out ? delta + '超過' : diff === 0 ? '上限と同じ' : '上限以内'}
                  </b>
                )}
              </div>
              <div className="cargo-reading">
                {!only && <strong>{fmt(amount)}</strong>}
                <span>上限 {fmt(limit)}</span>
              </div>
              {!only && (
                <div aria-hidden="true" className="cargo-bar">
                  <i style={{ width: Math.min(100, limit ? (amount * 100) / limit : 100) + '%' }} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {tall ? (
        <p>地上から積載面までの高さは{fmt(Number(facts.bed))}です。荷物の高さを足して確認します。</p>
      ) : (
        !mass && <p>{wide ? '左右' : '前後'}は片側ごとに判定します。反対側の余りは足せません。</p>
      )}
    </section>
  )
}
