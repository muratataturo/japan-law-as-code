import { ArrowRight, ChevronRight } from 'lucide-react'
import { statusNames } from '../src/engine.ts'
import type { Status } from '../src/engine.ts'
import { number, report } from './ui.tsx'
import type { checkMeta } from '../src/check-log.ts'
import { getRule } from '../src/registry.ts'

type Counts = Partial<Record<Status, number>>
type Meta = NonNullable<ReturnType<typeof checkMeta>>
const order: Status[] = ['met', 'unmet', 'calculated', 'review', 'missing', 'invalid', 'unsupported']
export const statusEntries = (values: Counts): [Status, number][] =>
  order.flatMap((s) => {
    const value = values[s]
    return value ? [[s, value] as [Status, number]] : []
  })
export function rowLink(meta: Meta, index: number) {
  return '#probe/' + meta.rule + '/' + index + '/' + meta.sequenceHash.slice(0, 16)
}

export function Segments({ values }: { values: Counts }) {
  const entries = statusEntries(values)
  return (
    <span className="ribbon" aria-hidden="true">
      {entries.map(([s, n]) => (
        <i
          key={s}
          className={'part part-' + s}
          style={{ flexGrow: n }}
          title={statusNames[s] + '　' + number(n) + '件'}
        />
      ))}
    </span>
  )
}
export function Breakdown({ rows }: { rows: Meta[] }) {
  const total: Counts = {}
  let sum = 0
  for (const row of rows) {
    sum += row.rows
    for (const [s, n] of statusEntries(row.counts)) total[s] = (total[s] ?? 0) + n
  }
  return (
    <section className="distribution" aria-label="選択したルールの判定別件数">
      <div className="section-line">
        <h3>
          {rows.length === report.matrix.results.length ? '全ルール' : rows.length + 'ルール'}の内訳{' '}
          <strong>{number(sum)}</strong> 件
        </h3>
        <span>判定結果の構成比</span>
      </div>
      <Segments values={total} />
      <dl>
        {statusEntries(total).map(([s, n]) => (
          <div key={s}>
            <dt>
              <i className={'part part-' + s} />
              {statusNames[s]}
            </dt>
            <dd>{number(n)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
export function StatusLinks({ meta }: { meta: Meta }) {
  const first: Counts = meta.firstByStatus
  return (
    <div className="status-links">
      <p>判定の種類を選ぶと、その最初の行を再現できます。</p>
      <div>
        {statusEntries(meta.counts).map(([s, n]) => (
          <a key={s} href={rowLink(meta, first[s]!)}>
            <span>
              <i className={'part part-' + s} />
              {statusNames[s]}
            </span>
            <strong>
              {number(n)} 件<ChevronRight size={15} />
            </strong>
          </a>
        ))}
      </div>
    </div>
  )
}
export function Spotlight() {
  const meta = report.matrix.results.find((r) => r.rule === 'income')!
  return (
    <a className="spotlight" href={rowLink(meta, 7001)}>
      <span>再計算を試す</span>
      <strong>{getRule(meta.rule)!.name}　7,001 行目</strong>
      <ArrowRight size={16} />
    </a>
  )
}
