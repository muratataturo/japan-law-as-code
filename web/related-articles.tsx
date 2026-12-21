import { useEffect, useRef, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Download,
  FileCheck2,
  FileSearch,
  LockKeyhole,
  RotateCcw,
  Search,
  Upload,
  X,
} from 'lucide-react'
import { selectScope, searchScopes, outsideCitations, type Scope } from '../src/evidence-scope.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }
import type { EvidenceHit } from '../src/evidence-search.ts'
import type { EvidenceRequest, EvidenceResponse } from './evidence-worker.ts'
import { evidenceRecord, sameEvidence } from '../src/evidence-record.ts'
import { articleLink } from '../src/provision-index.ts'
import { textPath } from '../src/article-search.ts'
import { LawBlock } from './consult/read-article.tsx'
import { downloadJson, External, github, number } from './ui.tsx'
import './related-articles.css'

const volumes = new Map(manifest.entries.map((v) => [v.key, v]))
const ranges = searchScopes.map((id) => selectScope(manifest, id))
const examples = [
  ['道路', '歩行者が横断歩道を渡ろうとしているとき、車は止まる必要がある？'],
  ['住まい', '大家に賃貸アパートの立ち退きを求められた。正当な事由って？'],
  ['医薬品', '医薬品等の誇大広告を規制する条文を教えて'],
  ['金融', '株式を発行する会社が有価証券報告書を提出する期限について'],
]

type Targets = { choose: (id: string) => void; open?: (key: string) => void }
const keyOf = (hit: EvidenceHit) => hit.key + '/' + hit.num

function highlight(text: string, words: string[]) {
  const marked: ReactNode[] = []
  let start = 0
  for (;;) {
    let position = text.length,
      match = ''
    for (const word of words) {
      const at = word ? text.indexOf(word, start) : -1
      if (at >= 0 && (at < position || (at === position && word.length > match.length))) {
        position = at
        match = word
      }
    }
    marked.push(text.slice(start, position))
    if (!match) return marked
    marked.push(<mark key={position}>{match}</mark>)
    start = position + match.length
  }
}

function EvidenceRow({ hit, order, choose, open }: Targets & { hit: EvidenceHit; order: number }) {
  const [expanded, toggle] = useState(false)
  const [whole, showWhole] = useState(false)
  const v = volumes.get(hit.key)!
  const heading = hit.caption.replace(/^（|）$/g, '')
  const label = hit.title + ' 第' + hit.paragraph + '項'
  const exact = hit.heading.filter((word) => !hit.expanded.includes(word) && /[一-龥ァ-ヶー]{2}/.test(word))
  return (
    <li className={'evidence-row' + (expanded ? ' is-open' : '')}>
      <button
        className="evidence-card"
        type="button"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        <span className="ev-number">{String(order).padStart(2, '0')}</span>
        <span className="ev-text">
          <span className="ev-cite">
            {v.title}　{label}
          </span>
          {heading && <strong>{highlight(heading, hit.heading)}</strong>}
          <span className="ev-preview">{highlight(hit.snippet, hit.matches)}</span>
          <span className="ev-reasons">
            {hit.direct ? <span>条番号の指定</span> : hit.named ? <span>法令名が一致</span> : null}
            {!!exact.length && <span>見出し　{exact.join('・')}</span>}
            {!!hit.expanded.length && <span>辞書の関連語を含む</span>}
            {!hit.direct && !hit.heading.length && !hit.expanded.length && <span>本文に一致</span>}
          </span>
          <span className="ev-expand">
            <BookOpen size={15} />
            {expanded ? '本文を閉じる' : '第' + hit.paragraph + '項を読む'}
            <ChevronDown size={16} />
          </span>
        </span>
      </button>
      {expanded && (
        <div className="ev-article article-answers">
          <div className="ev-passage">
            <button type="button" aria-pressed={!whole} onClick={() => showWhole(false)}>
              第{hit.paragraph}項
            </button>
            <button type="button" aria-pressed={whole} onClick={() => showWhole(true)}>
              条の全体
            </button>
          </div>
          <LawBlock
            key={String(whole)}
            act={{ ...v, volume: v }}
            q={{
              num: hit.num,
              paragraph: whole ? undefined : hit.paragraph,
              appendix: false,
              prefix: v.title,
              title: whole ? hit.title : label,
            }}
            choose={choose}
            open={
              open ??
              ((key) => {
                location.hash = articleLink(key)
              })
            }
          />
          <a
            className="text-link"
            href={textPath({ key: hit.key, num: hit.num })}
            target="_blank"
            rel="noopener noreferrer"
          >
            条の全体と前後を別タブで読む
            <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </li>
  )
}

function RecordTools({ hits, scope }: { hits: EvidenceHit[]; scope: Scope }) {
  const record = evidenceRecord(manifest, __EVIDENCE__, hits, scope.id)
  const [matched, setMatched] = useState<boolean>()
  const seq = useRef(0)
  async function check(file?: File) {
    const id = ++seq.current
    setMatched(undefined)
    if (!file) return
    try {
      const pass = file.size <= 128000 && sameEvidence(await file.text(), record)
      if (id === seq.current) setMatched(pass)
    } catch {
      if (id === seq.current) setMatched(false)
    }
  }
  return (
    <details className="ev-log">
      <summary>
        <FileCheck2 size={17} />
        検索の根拠・記録
        <ChevronDown size={15} />
      </summary>
      <p>
        条ごとに文字の並びを比べ、見出しや同じ項にまとまって現れる語を重く扱います。「関連語」は辞書で補った検索語です。抜粋は句読点などを整えています。
      </p>
      <p>
        記録には法令の版、順位、一致した語と抜粋を含みます。入力欄の文章は保存しません。共有前に内容を確認してください。
      </p>
      <div className="ev-log-actions">
        <button
          type="button"
          className="button outline"
          onClick={() => downloadJson(record, 'law-search-' + __EVIDENCE__.slice(0, 8))}
        >
          <Download size={16} />
          検索記録を保存
        </button>
        <label className="ev-upload button outline">
          <Upload size={16} />
          前の記録と照合
          <input
            type="file"
            accept="application/json,.json"
            aria-label="前の検索記録を選ぶ"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0]
              e.currentTarget.value = ''
              void check(file)
            }}
          />
        </label>
      </div>
      <p className="ev-verdict" role="status">
        {matched === true
          ? '版・候補の順位・抜粋がすべて一致しました。'
          : matched === false
            ? '今回の結果と一致しません。入力・検索の版・ファイルを確認してください。'
            : ''}
      </p>
      <p>比較するのは検索結果です。違う質問でも同じ結果になることがあります。</p>
      <span className="ev-meta">
        {scope.title}　{scope.manifest.entries.length}法令　検索版 {__EVIDENCE__.slice(0, 12)}　法令基準日{' '}
        {manifest.asOf}
      </span>
      <div className="ev-log-actions">
        <External href={github('docs/evidence-search.md')}>検索方法</External>
        <a className="text-link" href="#results/unknown/retrieval">
          初回140問の検査
          <ArrowUpRight size={14} />
        </a>
      </div>
    </details>
  )
}

export function SearchMode({ question = false }: { question?: boolean }) {
  return (
    <nav aria-label="本則の検索方法" className="ev-mode">
      <a href="#laws/text" aria-current={question ? undefined : 'page'}>
        <Search size={16} />
        語句・条番号
      </a>
      <a href="#laws/find" aria-current={question ? 'page' : undefined}>
        <FileSearch size={16} />
        質問文から
      </a>
    </nav>
  )
}

function ScopePicker({
  scope,
  busy,
  change,
  conflicts,
}: {
  scope: Scope
  busy: boolean
  change: (s: Scope) => void
  conflicts: string[]
}) {
  return (
    <div className="ev-bounds">
      <div className="ev-pick">
        <label>
          検索範囲
          <select
            aria-label="条文を探す範囲"
            disabled={busy}
            value={scope.id}
            onChange={(e) => change(ranges.find((s) => s.id === e.target.value)!)}
          >
            {ranges.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}　{s.manifest.entries.length}法令
              </option>
            ))}
          </select>
        </label>
        <details key={scope.id}>
          <summary>
            対象を見る <ChevronDown size={14} aria-hidden />
          </summary>
          <div>
            <p>対象の法令　最大 {scope.mb} MB（圧縮前）</p>
            <ul>
              {scope.manifest.entries.map((v) => (
                <li key={v.key}>{v.title}</li>
              ))}
            </ul>
          </div>
        </details>
      </div>
      <div className="ev-cost">
        <LockKeyhole size={14} />
        <span>
          初回は最大 {scope.mb} MB。質問は送信しません。
          {scope.id !== 'all' && '配信元には取得した法令が分かります。'}
        </span>
      </div>
      {conflicts.length > 0 && (
        <div role="status" className="ev-outside">
          指定された{conflicts.join('、')}は範囲外です。
          <button type="button" className="text-link" onClick={() => change(ranges[0])}>
            すべての法令に切り替える
          </button>
        </div>
      )}
    </div>
  )
}
type State = { phase: 'idle' } | EvidenceResponse
export function EvidenceSearch({ question, choose, open }: Targets & { question?: string }) {
  const inline = question !== undefined
  const [text, setText] = useState(question ?? '')
  const [state, set] = useState<State>({ phase: 'idle' })
  const worker = useRef<Worker | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const busy = state.phase === 'loading'
  const count = Array.from(text).length
  const [scope, select] = useState(ranges[0])
  const conflicts = useMemo(
    () => (count > 300 ? [] : outsideCitations(manifest, scope, text)),
    [scope, text, count],
  )
  const books = scope.manifest.totals.laws
  const valid = text.trim().length > 0 && count <= 300 && !conflicts.length
  function stop() {
    worker.current?.terminate()
    worker.current = null
  }
  useEffect(() => () => stop(), [])
  useEffect(() => {
    if (state.phase !== 'ready' && state.phase !== 'error') return
    const node = heading.current
    node?.focus({ preventScroll: true })
    const box = feedback.current?.getBoundingClientRect()
    if (box && (box.top < 82 || box.top > window.innerHeight * 0.55))
      feedback.current?.scrollIntoView({ block: 'start' })
  }, [state.phase])
  function reset(value: string) {
    if (busy) stop()
    setText(value)
    set({ phase: 'idle' })
  }
  function cancel() {
    stop()
    set({ phase: 'idle' })
  }
  function changeScope(value: Scope) {
    stop()
    select(value)
    set({ phase: 'idle' })
  }
  const picker = <ScopePicker scope={scope} busy={busy} change={changeScope} conflicts={conflicts} />
  function search() {
    if (!valid || busy) return
    set({ phase: 'loading', count: worker.current ? books : 0 })
    try {
      const w = (worker.current ??= new Worker(new URL('./evidence-worker.ts', import.meta.url), {
        type: 'module',
      }))
      function fail(key = '') {
        if (worker.current !== w) return
        stop()
        set({ phase: 'error', key })
      }
      w.onmessage = ({ data }: MessageEvent<EvidenceResponse>) => {
        if (worker.current !== w) return
        if (data.phase === 'error') fail(data.key)
        else set(data)
      }
      w.onerror = () => fail()
      w.onmessageerror = () => fail()
      w.postMessage({
        root: new URL('.', location.href).href,
        question: text.trim(),
        scope: scope.id,
      } satisfies EvidenceRequest)
    } catch {
      stop()
      set({ phase: 'error', key: '' })
    }
  }
  const title = state.phase === 'error' ? volumes.get(state.key)?.title : undefined
  return (
    <section className={'evidence' + (inline ? ' inline-evidence' : '')} aria-label="質問から条文を探す">
      {inline && picker}
      {inline ? (
        state.phase === 'idle' && (
          <div className="ev-try">
            <button type="button" className="button primary" onClick={search} disabled={!valid}>
              <FileSearch size={18} />
              この質問で条文を探す
              <ArrowRight size={16} />
            </button>
          </div>
        )
      ) : (
        <form
          className="panel ev-composer"
          onSubmit={(e) => {
            e.preventDefault()
            search()
          }}
        >
          <div className="ev-top">
            <h2>質問から条文を探す</h2>
            <SearchMode question />
          </div>
          <p>法令名が分からなくても、知りたいことをそのまま入力できます。</p>
          <div className="ev-box">
            <textarea
              ref={input}
              rows={2}
              aria-label="条文を探す質問"
              aria-invalid={count > 300}
              value={text}
              placeholder="例　横断歩道を渡ろうとする人がいたら、車は止まる必要がある？"
              onChange={(e) => reset(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing && !e.shiftKey) {
                  e.preventDefault()
                  search()
                }
              }}
            />
            <div className="ev-box-bottom">
              <span className={count > 300 ? 'too-long' : ''}>
                {count > 300 ? '300文字以内にしてください' : count + ' / 300'}
              </span>
              {!busy && (
                <button type="submit" disabled={!valid} className="button primary">
                  <Search size={16} />
                  条文を探す
                </button>
              )}
            </div>
          </div>
          <div className="ev-samples">
            <span>例文</span>
            {examples.map(([label, q]) => (
              <button
                type="button"
                key={label}
                onClick={() => {
                  reset(q)
                  input.current?.focus()
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {picker}
        </form>
      )}
      <div ref={feedback} className="ev-feedback">
        {state.phase === 'loading' && (
          <div className="ev-wait">
            <div>
              <div role="status">
                {state.count === books ? '一致する条を探しています' : '本文と版を照合中'}　{state.count} /{' '}
                {books} 法令
              </div>
              <button type="button" onClick={cancel} className="plain">
                <X size={15} />
                中止
              </button>
            </div>
            <progress max={books} value={state.count} aria-label="照合済みの法令数" />
          </div>
        )}
        {state.phase === 'error' && (
          <div role="alert" className="ev-failed">
            <h3 tabIndex={-1} ref={heading}>
              検索を完了できませんでした
            </h3>
            <p>
              {title
                ? title + 'の本文を取得または照合できませんでした。'
                : '検索を開始できませんでした。通信とブラウザの対応状況をご確認ください。'}
              確認できた一部の法令だけでの候補は表示していません。
            </p>
            <button type="button" className="button outline" onClick={search}>
              <RotateCcw size={15} />
              もう一度検索
            </button>
          </div>
        )}
        {state.phase === 'ready' && (
          <div className="ev-answer">
            <div className="ev-summary">
              <h3 ref={heading} tabIndex={-1}>
                {state.hits.length ? '条文の候補　' + state.hits.length + '件' : '候補を絞れませんでした'}
              </h3>
              <span>
                <Check size={15} />
                {scope.id !== 'all' ? scope.title + '　' : ''}
                {books}法令を照合
              </span>
            </div>
            <p className="ev-note">
              {state.hits.length
                ? '語句が近い順に最大5件を表示します。個別の適用は判定していません。'
                : '法令名や具体的な行為を加えてみてください。候補がなくても、適用される法律がないとは限りません。'}
            </p>
            {state.hits.length > 0 && (
              <ol className="ev-list">
                {state.hits.map((hit, i) => (
                  <EvidenceRow key={keyOf(hit)} hit={hit} order={i + 1} choose={choose} open={open} />
                ))}
              </ol>
            )}
            <RecordTools hits={state.hits} scope={scope} />
            {inline && (
              <a className="text-link" href="#laws/find">
                別の文章で探す
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        )}
      </div>
      {!inline && state.phase === 'idle' && (
        <aside className="ev-hint">
          <BookOpen size={21} />
          <div>
            <h3>検索と相談の使い分け</h3>
            <p>
              本則{number(scope.manifest.totals.paragraphs)}
              項のうち、近い表現を含む条を最大5件表示します。金額や日数の試算、条件に応じた判定は
              <a href="#ask">相談する</a>から始められます。
            </p>
          </div>
        </aside>
      )}
    </section>
  )
}
