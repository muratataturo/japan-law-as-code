import { TaitoLedger } from './print-taito.tsx'
import type { Receipt } from '../src/receipt.ts'
import { statusNames, type Facts } from '../src/engine.ts'
import { kindNames } from '../src/examples/types.ts'
import { getRule } from '../src/registry.ts'
import { describe, base } from './ui.tsx'
import { metricLabel, metricValue } from './metrics.tsx'

type Item = { receipt: Receipt; facts: Facts; suggested?: boolean }

function Sheet({ entry, other, fixed }: { entry: Item; other?: Item; fixed?: boolean }) {
  const { record, sha256 } = entry.receipt
  const { decision: d, example, citations, scope } = record
  const rule = getRule(d.rule)!
  const position = fixed ? '固定した条件' : '現在の条件'
  const values = Object.entries(d.values)
  const otherFacts = other && describe(d.rule, other.facts)
  const laws = new Map<string, string[]>()
  citations.forEach((c, i) => {
    const group = laws.get(c.url) ?? []
    group.push('[' + (i + 1) + '] ' + c.label)
    laws.set(c.url, group)
  })
  const annual = d.rule === 'taitofee' && d.status === 'calculated'
  const licenceCompare =
    d.rule === 'licfine' && d.status === 'calculated' && !!d.values.absentMax && !!d.values.forgotMax
  const split = annual || licenceCompare
  const header = (n: number) => (
    <div className="sheet-folio">
      <b>
        {annual ? '台東区　国保料 2026年度' : '運転免許　3区分の比較'}　{other ? position : '判定記録'}
      </b>
      <span>ログ番号 {sha256.slice(0, 12)}</span>
      <b>{n} / 2</b>
    </div>
  )
  const opening = (
    <>
      <div className="sheet-meta">
        <b>条文ラボ　／　判定記録</b>
        <span>
          法令基準日 {d.asOf}　<a href={base + '/tree/' + __COMMIT__}>版 {__COMMIT__.slice(0, 7)}</a>
        </span>
      </div>
      <div className="sheet-title">
        <h2>{rule.name}</h2>
        {other && <b>{position}</b>}
        <span>{statusNames[d.status]}</span>
      </div>
      <div className="sheet-outcome">
        <strong>{d.headline}</strong>
        <p>{d.detail}</p>
        {annual ? (
          <TaitoLedger values={d.values} />
        ) : (
          values.length > 0 && (
            <div className="sheet-values">
              {values.map(([key, value]) => (
                <span key={key}>
                  {metricLabel(d.rule, key)}　
                  <b data-amount={licenceCompare ? key : undefined}>{metricValue(d.rule, key, value)}</b>
                </span>
              ))}
            </div>
          )
        )}
      </div>
      <h3>判定条件</h3>
      <p className="sheet-case">
        {example ? kindNames[example.kind] + '　' + example.title + '（' + example.id + '）' : '独自の入力'}
        {entry.suggested && '　質問からの仮入力を含みます。適用条件を確認してください。'}
      </p>
      <table>
        {other && (
          <thead>
            <tr>
              <th>項目</th>
              <th>固定した条件</th>
              <th>現在の条件</th>
            </tr>
          </thead>
        )}
        <tbody>
          {describe(d.rule, entry.facts).map(([label, value], i) => {
            const compare = otherFacts?.[i][1]
            return (
              <tr key={label}>
                <th scope="row">{label}</th>
                {compare !== undefined && !fixed && <td>{compare}</td>}
                <td className={compare !== undefined && value !== compare ? 'sheet-change' : ''}>{value}</td>
                {compare !== undefined && fixed && <td>{compare}</td>}
              </tr>
            )
          })}
          {other && (
            <tr>
              <th scope="row">判定</th>
              <td>{fixed ? d.headline : other.receipt.record.decision.headline}</td>
              <td>{fixed ? other.receipt.record.decision.headline : d.headline}</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  )
  const basis = (
    <>
      {d.steps.length > 0 && (
        <>
          <h3>判定の流れ</h3>
          <ol>
            {d.steps.map((step, i) => (
              <li key={i}>
                <b>{step.label}</b>　{step.detail}{' '}
                <span>{step.refs.map((k) => '[' + (d.refs.indexOf(k) + 1) + ']').join(' ')}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      <h3>{d.steps.length ? '根拠条文と適用範囲' : '参考条文と適用範囲'}</h3>
      <p>{scope}</p>
      {[...laws].map(([url, labels]) => (
        <p key={url} className="sheet-law">
          <b>{labels.join('　')}</b>
          <a href={url}>{url}</a>
        </p>
      ))}
      {example?.source && (
        <p className="sheet-source">
          <b>設例の出典　{example.source.title}</b>　{example.source.note}
          <a href={example.source.url}>{example.source.url}</a>
        </p>
      )}
      <div className="sheet-verify">
        <b>判定ログ SHA-256</b>　<code>{sha256}</code>
        <p>学習・検証用です。個別の判断には適用条件と最新の原文を確認してください。</p>
      </div>
    </>
  )
  return (
    <article
      className="print-sheet"
      data-rule={d.rule}
      data-tariff={record.schedule || d.rule === 'speedfine' ? 'yes' : undefined}
      data-folio={split ? 'two' : undefined}
    >
      {split ? (
        <>
          <div className="sheet-page">
            {opening}
            {header(1)}
          </div>
          <div className="sheet-page">
            {header(2)}
            {basis}
          </div>
        </>
      ) : (
        <>
          {opening}
          {basis}
        </>
      )}
    </article>
  )
}

export function PrintRecord({ current, pinned }: { current: Item; pinned?: Item }) {
  const other = pinned?.receipt.sha256 === current.receipt.sha256 ? undefined : pinned
  return (
    <div className="print-document">
      <Sheet entry={current} other={other} />
      {other && <Sheet entry={other} other={current} fixed />}
    </div>
  )
}
