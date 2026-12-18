import { useState, type ReactNode } from 'react'
import { metricLabel, metricValue } from './metrics.tsx'
import { ArrowRight, ArrowLeftRight, ChevronDown, FileDown } from 'lucide-react'
import { compareVersions, type VersionComparison } from '../src/compare-versions.ts'
import type { Receipt } from '../src/receipt.ts'
import type { Facts } from '../src/engine.ts'
import { getRule } from '../src/registry.ts'
import { StatusBadge, downloadJson } from './ui.tsx'
import type { Draft } from './work.tsx'
const names = {
  status: '判定区分',
  values: '出力値',
  wording: '説明・手順',
  scope: '適用範囲',
  asOf: '法令基準日',
  citations: '引用条文',
}
export function PreviousVersion({ record, edit }: { record: Receipt; edit: (d: Draft) => void }) {
  const [data, setData] = useState<VersionComparison>()
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)
  async function load() {
    setWorking(true)
    try {
      setData(await compareVersions(record, __ENGINE__))
    } catch (e) {
      setError(e instanceof Error ? e.message : '版の比較を完了できません。')
    } finally {
      setWorking(false)
    }
  }
  if (error)
    return (
      <p className="inline-issue" role="alert">
        {error}
      </p>
    )
  if (!data)
    return (
      <button type="button" className="button outline compare-release" disabled={working} onClick={load}>
        <ArrowLeftRight size={16} />
        現在の版と比較
      </button>
    )
  return <Comparison data={data} edit={edit} />
}

export function Comparison({
  data,
  edit,
  contextual = false,
  children,
}: {
  data: VersionComparison
  edit: (draft: Draft) => void
  contextual?: boolean
  children?: ReactNode
}) {
  const { changes, saved, current } = data
  const result = current.record.decision
  const different = changes.status || changes.values
  const summary = (
    <>
      <p className="release-summary" role="status">
        {different ? '判定区分または出力値に差があります' : '判定区分と出力値は同じです'}
      </p>
      <div className="release-flags">
        {(Object.keys(names) as (keyof typeof names)[]).map((key) => (
          <span key={key} className={changes[key] ? 'different' : ''}>
            {names[key]}　{changes[key] ? '差あり' : '同じ'}
          </span>
        ))}
      </div>
    </>
  )
  return (
    <section className="release-diff" aria-label="版の比較">
      {!contextual && (
        <>
          <h3>
            <ArrowLeftRight size={17} />
            {getRule(data.rule)?.name}
          </h3>
          {summary}
        </>
      )}
      <div className="release-pair">
        {(
          [
            ['保存時の記載', saved],
            ['現在の再計算', result],
          ] as const
        ).map(([title, d]) => (
          <article key={title}>
            <div>
              <strong>
                {title}
                <time dateTime={d.asOf} aria-label={'法令基準日 ' + d.asOf}>
                  {d.asOf}
                </time>
              </strong>
              <StatusBadge value={d.status} />
            </div>
            <b>{d.headline}</b>
            <p>{d.detail}</p>
          </article>
        ))}
      </div>
      {!!data.values.length && (
        <dl className="release-values">
          {data.values.map((v) => (
            <div key={v.key}>
              <dt>{contextual ? metricLabel(data.rule, v.key) : v.key}</dt>
              <dd>
                <span>
                  {v.before === null
                    ? '出力なし'
                    : contextual
                      ? metricValue(data.rule, v.key, v.before)
                      : v.before}
                </span>
                {' → '}
                <strong>
                  {v.after === null ? 'なし' : contextual ? metricValue(data.rule, v.key, v.after) : v.after}
                </strong>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {children}
      <details>
        <summary>
          版・適用範囲・判定手順・引用条文 <ChevronDown size={15} />
        </summary>
        {contextual && summary}
        <div className="release-pair">
          {(
            [
              ['保存時の記載', saved, data.previousCitations],
              [
                '現在の再計算',
                {
                  ...result,
                  engine: current.record.engine,
                  ledger: current.record.ledger,
                  scope: current.record.scope,
                },
                current.record.citations,
              ],
            ] as const
          ).map(([title, d, refs]) => (
            <article key={title}>
              <strong>
                {title}　{d.asOf}
              </strong>
              <p>
                判定コード　<code>{d.engine.slice(0, 12)}</code>
                <br />
                条文台帳　<code>{d.ledger.slice(0, 12)}</code>
              </p>
              <p>{d.scope}</p>
              {d.steps.map((s, index) => (
                <p className="diff-line" key={index}>
                  <strong>
                    {index + 1}　{s.label}
                  </strong>
                  <br />
                  {s.detail}
                  <br />
                  <code>{s.refs.join('、')}</code>
                </p>
              ))}
              {d.issues.map((msg, index) => (
                <p key={index}>{msg}</p>
              ))}
              {!!d.fieldsToCheck?.length && <p>確認する欄　{d.fieldsToCheck.join('、')}</p>}
              <ul>
                {refs.map((c, index) => (
                  <li key={index}>
                    {c.label}　<code>{c.sha256.slice(0, 12)}</code>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="small muted">
          各識別子は先頭12文字です。引用条文の比較は条文の本文・版・リンクなども含みます。
        </p>
      </details>
      <p className="small muted">
        旧版の記録と同じ入力で再計算しました。旧版の正しさや入力の真偽は確認できません。事例の出典と以前のレビューは新しいログに引き継ぎません。
      </p>
      <details>
        <summary>
          比較した入力・現在の判定ログ <ChevronDown size={15} />
        </summary>
        <pre tabIndex={0}>{JSON.stringify(current, null, 2)}</pre>
      </details>
      <div className="actions">
        <button
          className="button primary"
          onClick={() =>
            edit({ id: data.rule, origin: 'record', facts: { ...(current.record.facts as Facts) } })
          }
        >
          現在の版で条件を開く
          <ArrowRight size={15} />
        </button>
        <button
          className="button outline"
          onClick={() => downloadJson(current, 'current-' + current.sha256.slice(0, 10))}
        >
          <FileDown size={16} />
          現在の判定 JSON
        </button>
      </div>
    </section>
  )
}
