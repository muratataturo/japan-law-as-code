import { readPublished } from './public-data.ts'
import { memo, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  Download,
  FileCheck2,
  LibraryBig,
  Play,
  RotateCcw,
  ShieldCheck,
  Square,
  SquareTerminal,
} from 'lucide-react'
import { examples } from '../src/examples/index.ts'
import { getRule } from '../src/registry.ts'
import { checkAll, publicMessages, receiptPath } from '../src/audit-public.ts'
import type { LogCheck, PublicationReport } from '../src/audit-public.ts'
import { publicLink } from './published.tsx'
import { ContourLines } from './ornament.tsx'
import {
  AreaChips,
  External,
  Kind,
  github,
  base,
  SearchBox,
  normal,
  Empty,
  downloadJson,
  report,
} from './ui.tsx'
import lock from '../data/sources.lock.json' with { type: 'json' }

const total = examples.length
type Snapshot = { report: PublicationReport; finished: string }
type Phase = 'idle' | 'loading' | 'running' | 'complete' | 'stopped' | 'version' | 'error'
let previous: Snapshot | undefined
const searchable = examples.map((e) => {
  const rule = getRule(e.rule)!
  return { e, rule, text: normal([e.id, e.title, rule.name, e.source?.title].join(' ')) }
})
function verdict(r?: LogCheck) {
  return !r ? 'waiting' : r.result === 'match' ? 'passed' : 'failed'
}
// Files complete out of order. Keep a stable cell per example but reconcile
// only the small blocks that changed during this progress update.
const blockSize = 64
const blocks = Array.from({ length: Math.ceil(total / blockSize) }, (_, index) =>
  examples.slice(index * blockSize, (index + 1) * blockSize).map((e) => e.id),
)
const AuditBlock = memo(function AuditBlock({ states }: { states: string }) {
  return (
    <>
      {Array.from(states, (v, i) => (
        <i key={i} className={v === '+' ? 'passed' : v === '-' ? 'failed' : 'waiting'} />
      ))}
    </>
  )
})
function ReceiptMap({ entries }: { entries: Map<string, LogCheck> }) {
  return (
    <div className="check-squares" aria-hidden="true">
      {blocks.map((ids, i) => (
        <AuditBlock
          key={i}
          states={ids
            .map((id) => {
              const row = entries.get(id)
              return !row ? '.' : row.result === 'match' ? '+' : '-'
            })
            .join('')}
        />
      ))}
    </div>
  )
}
const expectedVersion = {
  format: 'jp-law-site/v1',
  commit: __COMMIT__,
  asOf: lock.asOf,
  ledger: lock.provisionsSha256,
  catalog: lock.catalogSha256,
  engine: __ENGINE__,
  examples: total,
  exampleDigest: report.matrix.exampleDigest,
}
function isVersion(v: unknown) {
  return (
    typeof v === 'object' &&
    v !== null &&
    Object.entries(expectedVersion).every(([k, val]) => (v as Record<string, unknown>)[k] === val)
  )
}
export function AuditLink() {
  return (
    <a className="batch-link" href="#results/audit">
      <span>
        <FileCheck2 size={18} />
        <b>配信中の公開ログを一括照合</b>
      </span>
      <span>
        {total} 件を確認 <ArrowRight size={15} />
      </span>
    </a>
  )
}

export function LiveAudit() {
  const [saved, setSaved] = useState(previous)
  const [phase, setPhase] = useState<Phase>(previous ? 'complete' : 'idle')
  const [rows, setRows] = useState<LogCheck[]>(previous?.report.checks ?? [])
  const controller = useRef<AbortController | undefined>(undefined)
  const [filter, setFilter] = useState(
    previous && !previous.report.ok && previous.report.matched < total ? 'failed' : '',
  )
  const [q, setQ] = useState(''),
    [area, setArea] = useState(''),
    [limit, setLimit] = useState(12)
  useEffect(
    () => () => {
      controller.current?.abort()
      controller.current = undefined
    },
    [],
  )
  const started = phase === 'running' || phase === 'loading'
  const done = phase === 'complete' && !!saved
  const matched = rows.filter((r) => r.result === 'match').length
  const missing = total - rows.length
  const failed = rows.length - matched
  const entries = new Map(rows.map((r) => [r.id, r]))
  const list = searchable.filter(
    ({ e, rule, text }) =>
      (!q || text.includes(normal(q))) &&
      (!filter || verdict(entries.get(e.id)) === filter) &&
      (!area || area === rule.area),
  )
  function reset() {
    setFilter('')
    setArea('')
    setQ('')
    setLimit(12)
  }
  async function run() {
    if (controller.current) return
    const c = new AbortController()
    controller.current = c
    previous = undefined
    setSaved(undefined)
    setPhase('loading')
    setRows([])
    reset()
    const updates: LogCheck[] = []
    let last = 0
    try {
      const version = await readPublished('data/version.json', c.signal)
      c.signal.throwIfAborted()
      if (!isVersion(version)) {
        setPhase('version')
        return
      }
      setPhase('running')
      const result = await checkAll({
        engine: __ENGINE__,
        signal: c.signal,
        read: (e) => readPublished(receiptPath(e.id), c.signal),
        onResult: (r) => {
          updates.push(r)
          const now = performance.now()
          if (now - last >= 200) {
            setRows([...updates])
            last = now
          }
        },
      })
      c.signal.throwIfAborted()
      previous = { report: result, finished: new Date().toISOString() }
      setSaved(previous)
      setRows(result.checks)
      setPhase('complete')
      if (result.matched < total) {
        reset()
        setFilter('failed')
      }
    } catch {
      if (controller.current !== c) return
      setRows([...updates])
      setPhase(c.signal.aborted ? 'stopped' : 'error')
    } finally {
      if (controller.current === c) controller.current = undefined
    }
  }
  const headline =
    phase === 'idle'
      ? '公開ログを再計算'
      : phase === 'loading'
        ? '配信の版を確認中'
        : phase === 'running'
          ? '照合中'
          : phase === 'stopped'
            ? '途中で中止'
            : phase === 'version'
              ? '配信の版が異なります'
              : phase === 'error'
                ? '照合を完了できません'
                : saved?.report.ok
                  ? '全件一致'
                  : failed
                    ? '要確認のログがあります'
                    : '全体の照合に差があります'
  const info =
    phase === 'idle'
      ? '公開されている ' + total + ' 件の JSON を取得し、判定・条文・期待値をこの端末で照合します。'
      : phase === 'stopped'
        ? '中止したため、全件の照合は完了していません。'
        : phase === 'version'
          ? 'この画面と配信データの版が異なります。ページを再読み込みしてから実行してください。'
          : phase === 'error'
            ? '通信状況と公開データの配信を確認し、もう一度お試しください。'
            : started
              ? '同時に4件ずつ取得しています。画面を離れると停止します。'
              : saved?.report.ok
                ? '再計算結果と個別の根拠、全ログのハッシュが検証レポートと一致しました。'
                : failed
                  ? '差分と取得失敗を一覧に表示しています。各ログから再確認できます。'
                  : '確認したログの順序や検証レポートの版を確認してください。'
  return (
    <div className="batch">
      <div className="reading-nav">
        <a className="text-link" href="#results">
          <ArrowLeft size={15} />
          検証レポート
        </a>
        <External href={github('docs/published.md')}>
          <SquareTerminal size={16} />
          CLI での検証手順
        </External>
      </div>
      <div className="batch-heading">
        <h1>公開ログの一括照合</h1>
        <External href={base + '/tree/' + __COMMIT__}>版 {__COMMIT__.slice(0, 7)}</External>
      </div>
      <section className="batch-stage">
        <ContourLines />
        <div className="batch-state">
          <div
            className="batch-state-label"
            data-warn={phase === 'error' || phase === 'version' || (done && !saved?.report.ok)}
          >
            {done && saved?.report.ok ? (
              <CircleCheck size={19} />
            ) : phase === 'error' || phase === 'version' || done ? (
              <CircleAlert size={19} />
            ) : (
              <ShieldCheck size={19} />
            )}
            <h2 aria-live="polite" aria-atomic="true">
              {headline}
            </h2>
          </div>
          <div className="batch-count">
            <strong>{rows.length}</strong>
            <span>/ {total} 件</span>
          </div>
          <p role={phase === 'version' || phase === 'error' ? 'alert' : undefined}>{info}</p>
        </div>
        <div className="batch-map">
          <ReceiptMap entries={entries} />
          <progress max={total} value={rows.length} aria-label="照合した件数" />
          <div className="batch-key">
            <span>
              <Check size={16} />
              一致 <b>{matched}</b>
            </span>
            <span>
              <CircleAlert size={15} />
              要確認 <b>{failed}</b>
            </span>
            <span>
              <CircleDashed size={15} />
              未照合 <b>{missing}</b>
            </span>
          </div>
        </div>
      </section>
      <div className="batch-controls">
        <div className="actions">
          {import.meta.env.DEV ? (
            <p>開発用の画面です。ビルド後のプレビューか公開版で照合できます。</p>
          ) : started ? (
            <button className="button outline" onClick={() => controller.current?.abort()}>
              <Square size={15} />
              照合を中止
            </button>
          ) : (
            <button className="button primary" onClick={() => void run()}>
              {phase === 'idle' ? (
                <>
                  <Play size={15} />
                  照合を開始
                </>
              ) : (
                <>
                  <RotateCcw size={15} />
                  もう一度照合
                </>
              )}
            </button>
          )}
          {phase === 'version' && (
            <button className="button outline" onClick={() => location.reload()}>
              ページを再読み込み
            </button>
          )}
          {saved && (
            <button
              className="button outline"
              onClick={() =>
                downloadJson(
                  { commit: __COMMIT__, finished: saved.finished, ...saved.report },
                  'public-audit-' + __COMMIT__.slice(0, 7),
                )
              }
            >
              <Download size={16} />
              結果を保存
            </button>
          )}
        </div>
        <p>
          {saved
            ? '照合終了　' +
              new Date(saved.finished).toLocaleString('ja-JP', { dateStyle: 'medium', timeStyle: 'medium' })
            : '個人の入力や保存履歴は使用しません。'}
        </p>
      </div>
      {saved && (
        <details className="panel audit-proof">
          <summary>
            <ShieldCheck size={17} />
            全ログのハッシュと照合方法
          </summary>
          <p>
            取得した全件の再計算が一致した場合にだけ、事例 ID と判定のハッシュを登録順に連結して SHA-256
            を計算します。
          </p>
          <dl className="metadata">
            <dt>検証レポート</dt>
            <dd className="mono">{saved.report.expectedDigest}</dd>
            <dt>今回の照合</dt>
            <dd className="mono">{saved.report.digest ?? '全件一致しなかったため未集計'}</dd>
          </dl>
          <p>
            保存用 JSON は集計と事例別の照合結果です。個別の判定 JSON
            は各公開ログから取得できます。法解釈の正しさや事実の真偽については別途確認が必要です。
          </p>
        </details>
      )}
      <section className="panel audit-table">
        <div className="audit-filter">
          <div className="section-line">
            <h2>
              <LibraryBig size={18} />
              事例ごとの照合
            </h2>
            <span>{list.length} 件</span>
          </div>
          <div className="filters-top">
            <SearchBox
              value={q}
              setValue={(q) => {
                setQ(q)
                setLimit(12)
              }}
              placeholder="事例名・出典・ルールで検索"
            />
            <select
              value={filter}
              aria-label="照合結果で絞り込む"
              onChange={(e) => {
                setFilter(e.target.value)
                setLimit(12)
              }}
            >
              <option value="">すべての結果</option>
              <option value="failed">要確認</option>
              <option value="passed">一致</option>
              <option value="waiting">未照合</option>
            </select>
          </div>
          <AreaChips
            area={area}
            onChange={(v) => {
              setArea(v)
              setLimit(12)
            }}
          />
        </div>
        {list.slice(0, limit).map(({ e, rule }) => {
          const row = entries.get(e.id)
          return (
            <a key={e.id} className={'audit-line ' + verdict(row)} href={publicLink(e.id)}>
              <div>
                <div className="audit-meta">
                  <Kind e={e} />
                  <span>{rule.name}</span>
                </div>
                <strong>{e.title}</strong>
                {row && row.result !== 'match' && <p>{publicMessages[row.result]}</p>}
              </div>
              <span className="audit-result">
                {!row ? (
                  <>
                    <CircleDashed size={15} />
                    未照合
                  </>
                ) : row.result === 'match' ? (
                  <>
                    <CircleCheck size={15} />
                    一致
                  </>
                ) : (
                  <>
                    <CircleAlert size={15} />
                    要確認
                  </>
                )}
              </span>
              <ChevronRight size={16} />
            </a>
          )
        })}
        {!list.length && (
          <>
            <Empty title="該当する事例はありません" detail="検索語や照合結果の絞り込みを変えてください。" />
            <div className="empty-action">
              <button className="button soft" onClick={reset}>
                絞り込みを解除
              </button>
            </div>
          </>
        )}
        {list.length > limit && (
          <button className="plain audit-next" onClick={() => setLimit(limit + 24)}>
            続きの{Math.min(24, list.length - limit)}件を表示
          </button>
        )}
      </section>
    </div>
  )
}
