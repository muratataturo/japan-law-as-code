import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownToLine,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FileSearch,
  Filter,
  Link2,
  Search,
  Upload,
} from 'lucide-react'
import { External, base, downloadJson, github } from '../ui.tsx'
import { textPath } from '../../src/article-search.ts'
import type { Condition, LookupRow } from '../../checks/retrieval/report.ts'
import type { Witness, WitnessRow } from '../../checks/retrieval/witness.ts'
import report from '../../checks/retrieval/first.json' with { type: 'json' }
import post from '../../checks/retrieval/diagnostics.json' with { type: 'json' }
import plan from '../../checks/retrieval/plan.json' with { type: 'json' }
import manifest from '../../data/articles.lock.json' with { type: 'json' }
import expanded from '../../checks/retrieval/expanded.json' with { type: 'json' }
import extra from '../../checks/retrieval/expanded.jsonl?raw'
import type { ExpandedRow, Method } from '../../checks/retrieval/expanded.ts'
import raw from '../../checks/retrieval/first.jsonl?raw'
import marks from '../../checks/retrieval/witness.jsonl?raw'
import {
  checkSource,
  checkedPart,
  passagePart,
  sourcePage,
  sourceURL,
  limit,
  type Sample,
} from './retrieval-data.ts'
import { loadVolume } from '../volume-loader.ts'
import './retrieval.css'

const root = '#results/unknown/retrieval'
const rows: LookupRow[] = raw
  .trim()
  .split('\n')
  .map((s) => JSON.parse(s))
const after = extra
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s) as ExpandedRow)
const paired = new Map(after.map((r) => [r.id, r]))
const afterScore = expanded.originalReferences
const witnesses: WitnessRow[] = marks
  .trim()
  .split('\n')
  .map((s) => JSON.parse(s))
const positions = new Map(witnesses.map((m) => [m.id, m.matches]))
const names = new Map(manifest.entries.map((v) => [v.key, v]))
type View = Condition | Method
const headings: Record<View, string> = {
  same69: '69法令・再検査',
  expanded146: '146法令・再検査',
  bigram146: '146法令・BM25',
  bigram57: '57法令・BM25',
  candidate57: '57法令・新方式',
  bigram69: '69法令・BM25',
  candidate69: '69法令・新方式',
}
const methods: Condition[] = ['candidate69', 'bigram69', 'candidate57', 'bigram57']
const score = report.scores.candidate69
const pct = (n: number, d: number) => (d ? ((100 * n) / d).toFixed(1) + '%' : '—')
const compared: Method[] = ['same69', 'expanded146', 'bigram146']
const values = (r: LookupRow, k: View): string[] =>
  'same69' === k || k === 'expanded146' || k === 'bigram146' ? paired.get(r.id)![k] : r.results[k]
const rank = (r: LookupRow, k: View = 'candidate69') =>
  values(r, k).findIndex((v) => r.references.includes(v)) + 1
const outcome = (r: LookupRow) =>
  !r.references.length ? 'none' : !rank(r) ? 'miss' : rank(r) === 1 ? 'first' : 'later'
const legend = {
  first: { label: '先頭で一致', n: score.top1 },
  later: { label: '2〜5位で一致', n: score.top5 - score.top1 },
  miss: { label: '5位内にない', n: report.missed.length },
  none: { label: '照合先なし', n: report.missing.length },
}
const flags = Object.keys(legend) as (keyof typeof legend)[]
const filters: [string, string, (row: LookupRow) => boolean][] = [
  ['all', '全問', () => true],
  ...flags.map((key): [string, string, (row: LookupRow) => boolean] => [
    key,
    legend[key].label,
    (r) => outcome(r) === key,
  ]),
  ['gain', '新方式だけ一致', (r) => post.gained.includes(r.id)],
  ['loss', 'BM25だけ一致', (r) => post.lost.includes(r.id)],
  ['expanded-loss', '収録拡大で圏外', (r) => expanded.corpus.lost.includes(r.id)],
  ['expanded-change', '収録拡大で順位・候補が変化', (r) => expanded.corpus.changed.includes(r.id)],
  ['empty', '候補が空', (r) => !r.results.candidate69.length],
  ['unnumbered', '条番号の表記なし', (r) => !post.number.includes(r.id)],
  ['choice', '定型句だけの設問', (r) => post.choiceOnly.includes(r.id)],
]
const title = (ref: string) => {
  const [key, num] = ref.split('/')
  const v = names.get(key)
  const label =
    v && v.title.length > 18 && v.aliases.length && !['medicines', 'medicinesOrder'].includes(key)
      ? v.aliases.at(-1)
      : v?.title
  return (
    (label || key) +
    '　' +
    (num === 'body'
      ? '本則'
      : '第' +
        num
          .split('_')
          .map((n, i) => (i ? n : n + '条'))
          .join('の'))
  )
}
function RefLink({ id, paragraph }: { id: string; paragraph?: number }) {
  const [key, num] = id.split('/')
  return (
    <a className="qa-ref" href={textPath({ key, num, paragraph })} target="_blank" rel="noopener noreferrer">
      {title(id)}
      {paragraph ? ' 第' + paragraph + '項' : ''}
      <ArrowUpRight size={14} />
    </a>
  )
}

function Overview({ pick }: { pick: (key: string) => void }) {
  return (
    <>
      <div className="qa-overview">
        <section className="panel qa-score">
          <h2>上位5条で本文が一致</h2>
          <div className="qa-number">
            <strong>{score.top5}</strong>
            <span>/ {score.all}問</span>
            <b>{pct(score.top5, score.all)}</b>
          </div>
          <div className="qa-bar" aria-hidden="true">
            {flags.map((k) => (
              <i key={k} className={k} style={{ flex: legend[k].n }} />
            ))}
          </div>
          <div className="qa-legend">
            {flags.map((k) => (
              <button key={k} onClick={() => pick(k)}>
                <i className={k} />
                <span>{legend[k].label}</span>
                <b>{legend[k].n}問</b>
                <ChevronRight size={14} />
              </button>
            ))}
          </div>
          <p>69法令での初回測定。照合先のない15問も分母に含みます。法律相談の正答率は測っていません。</p>
        </section>
        <section className="panel qa-compare">
          <h2>収録範囲と検索方法の比較</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">対象・方法</th>
                <th scope="col">先頭</th>
                <th scope="col">上位5条</th>
              </tr>
            </thead>
            <tbody>
              {methods.map((k) => (
                <tr key={k}>
                  <th scope="row">{headings[k]}</th>
                  <td>{report.scores[k].top1}問</td>
                  <td>{report.scores[k].top5}問</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>BM25は連続した2文字の出現頻度などを利用。新方式は見出し、法令名、同じ項での一致も使います。</p>
        </section>
      </div>
      <section className="qa-expanded panel">
        <div>
          <h2>収録範囲を広げた後の再検査</h2>
          <p>
            初回と同じ140問、同じ照合先で比較しています。検索方法を更新した69法令では全問で候補と順序が同じでした。146法令では
            {expanded.corpus.changed.length}問で順位や候補が変わりました。
          </p>
          <div className="qa-expanded-tools">
            <button className="text-link" onClick={() => pick('expanded-loss')}>
              上位5条から外れた{expanded.corpus.lost.length}問 <ChevronRight size={14} aria-hidden />
            </button>
            <button className="text-link" onClick={() => pick('expanded-change')}>
              変化した{expanded.corpus.changed.length}問 <ChevronRight size={14} aria-hidden />
            </button>
            <button
              className="text-link"
              onClick={() => downloadJson({ report: expanded, initial: rows, rows: after }, 'law-search-146')}
            >
              <ArrowDownToLine size={14} aria-hidden />
              再検査を保存
            </button>
          </div>
        </div>
        <div>
          <table>
            <thead>
              <tr>
                <th scope="col">再検査</th>
                <th scope="col">先頭</th>
                <th scope="col">上位5条</th>
              </tr>
            </thead>
            <tbody>
              {compared.map((k) => (
                <tr key={k}>
                  <th scope="row">{headings[k]}</th>
                  <td>{afterScore[k].top1}問</td>
                  <td>{afterScore[k].top5}問</td>
                </tr>
              ))}
            </tbody>
          </table>
          <External href={github('docs/retrieval-expanded.md')}>既知の質問での検査方法と限界</External>
        </div>
      </section>
      <details className="qa-method panel">
        <summary>
          <FileCheck2 size={18} />
          判定の基準・照合の限界・再現手順
          <ChevronDown size={17} />
        </summary>
        <div>
          <h3>照合先の決め方</h3>
          <p>
            各問題文の先頭300文字だけで検索。正解・選択肢・参照文は渡していません。採点時に、配布資料と同じ連続48文字が一つの項にあり、69法令のうち一つの条だけに現れる場合にその条を照合先にしました。英数字・漢字などの幅をそろえ、英字を小文字にして句読点などを除きます。
          </p>
          <p>
            上位5条との一致は照合できる{score.covered}問に限ると{score.top5}問（
            {pct(score.top5, score.covered)}）。新方式は{score.returned}問に候補を返し、延べ{score.available}
            条の照合先のうち{score.matched}条が{score.retrieved}
            件の候補に含まれました。周辺条文まで一致する場合があり、適用可否は判定できません。
          </p>
          <h3>結果を見た後で分けた内訳</h3>
          <p>
            問題文に「数字＋条」の表記がある設問は{post.withNumber.top5}/{post.withNumber.all}問、ない場合は
            {post.withoutNumber.top5}/{post.withoutNumber.all}
            問で一致。法令名の一部が表記に含まれることがあります。
          </p>
          <p>
            同じ69法令で両方式とも一致したのは{post.both.length}問。新方式だけで{post.gained.length}
            問、BM25だけで{post.lost.length}問が一致しました。設問を下の一覧で絞り込めます。
          </p>
          <div className="qa-tools">
            <External href={base + '/tree/' + report.protocol + '/checks/retrieval'}>事前規約と採点</External>
            <External href={base + '/blob/' + report.candidate + '/src/evidence-search.ts'}>
              検索コード
            </External>
            <External href={github('docs/retrieval-results.md')}>再現手順</External>
            <button
              type="button"
              className="plain"
              onClick={() => downloadJson({ report, post, rows, witnesses }, 'law-retrieval-first')}
            >
              <ArrowDownToLine size={15} />
              全問を保存
            </button>
          </div>
        </div>
      </details>
    </>
  )
}

function Original({ onLoad, loaded }: { onLoad: (data?: Map<string, Sample>) => void; loaded: boolean }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])
  async function read(file?: File) {
    if (loading) return
    setLoading(true)
    setError(false)
    const controller = new AbortController()
    abort.current = controller
    try {
      let raw: ArrayBuffer
      if (file) {
        if (file.size !== limit) throw Error()
        raw = await file.arrayBuffer()
      } else {
        const r = await fetch(sourceURL, {
          redirect: 'error',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(18000)]),
        })
        if (!r.ok) throw Error()
        raw = await r.arrayBuffer()
      }
      const values = await checkSource(raw, rows, witnesses)
      if (!controller.signal.aborted) onLoad(values)
    } catch {
      if (!controller.signal.aborted) setError(true)
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }
  return (
    <aside className="qa-source">
      <BookOpen size={20} />
      <div>
        <strong>{loaded ? '配布版と全140問を照合済み' : '問題文も一緒に読む'}</strong>
        <p>
          {loaded
            ? '問題文と参照文の一致箇所を表示しています。ページを離れると読み込んだデータは破棄します。'
            : '必要なときだけGitHubから固定版を読み込みます（約381 KB）。相談内容や検索語は送信しません。'}
        </p>
        {error && (
          <p role="alert">
            固定版を確認できませんでした。配布元の selection.json を選ぶか、もう一度お試しください。
          </p>
        )}
      </div>
      {loaded ? (
        <button className="plain" onClick={() => onLoad(undefined)}>
          表示を解除
        </button>
      ) : (
        <div className="qa-source-buttons">
          <button className="button outline" disabled={loading} onClick={() => void read()}>
            <FileSearch size={15} />
            {loading ? '照合中…' : '設問を読み込む'}
          </button>
          <label className="qa-upload">
            <Upload size={14} />
            ファイルから
            <input
              type="file"
              accept=".json,application/json"
              aria-label="設問の原本ファイルを選ぶ"
              disabled={loading}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0]
                e.currentTarget.value = ''
                if (f) void read(f)
              }}
            />
          </label>
        </div>
      )}
    </aside>
  )
}

function Passage({ part }: { part: ReturnType<typeof passagePart> }) {
  return (
    <p className="qa-passage">
      {part.before}
      <mark>{part.match}</mark>
      {part.after}
    </p>
  )
}

function CheckMatch({ item, sample }: { item: Witness; sample?: Sample }) {
  const [part, show] = useState<ReturnType<typeof passagePart>>()
  const [error, failed] = useState(false)
  useEffect(() => {
    let current = true
    const v = names.get(item.ref.split('/')[0])
    async function verify() {
      try {
        if (!v) throw Error()
        const slice = await checkedPart(item, await loadVolume(v))
        if (current) show(slice)
      } catch {
        if (current) failed(true)
      }
    }
    void verify()
    return () => {
      current = false
    }
  }, [item])
  return (
    <section className="qa-verify">
      <RefLink id={item.ref} paragraph={item.paragraph} />
      {error ? (
        <p role="alert">保存した一致箇所を確認できません。通信と収録版をご確認ください。</p>
      ) : part ? (
        <>
          <h5>条文　第{item.offset + 1}文字から</h5>
          <Passage part={part} />
          {sample && (
            <>
              <h5>配布元の参照文　第{item.contextOffset + 1}文字から</h5>
              <Passage part={passagePart(sample.passage, item.contextOffset)} />
            </>
          )}
          <span className="qa-check">
            <Check size={14} />
            48文字と初回のSHA-256が一致
          </span>
        </>
      ) : (
        <p role="status">本文を照合中…</p>
      )}
    </section>
  )
}

function Study({ row, sample }: { row: LookupRow; sample?: Sample }) {
  const [method, select] = useState<View>('candidate69')
  const found = values(row, method)
  const revised = paired.get(row.id)!
  const changed = expanded.corpus.changed.includes(row.id)
  const position = (k: View) => (rank(row, k) ? rank(row, k) + '位' : '圏外')
  const [show, setShow] = useState(false)
  const refs = positions.get(row.id)!
  const rating = rank(row, method)
  return (
    <div className="qa-study">
      {sample && <p className="qa-question">{sample.question}</p>}
      {post.choiceOnly.includes(row.id) && (
        <p>問題文は選択肢の正誤を尋ねる定型句だけでした。検索には選択肢を渡していません。</p>
      )}
      {!refs.length ? (
        <p>
          この参照文から、一つの条だけに対応する48文字は見つかりませんでした。候補の有無にかかわらず主指標では不一致です。
        </p>
      ) : (
        <>
          <h4>照合先　{row.references.length}条</h4>
          <div className="qa-refs">
            {row.references.map((id) => (
              <RefLink key={id} id={id} />
            ))}
          </div>
          <button
            className="plain qa-check-button"
            type="button"
            aria-expanded={show}
            onClick={() => setShow(!show)}
          >
            <BookOpen size={15} />
            {show ? '一致箇所を閉じる' : '一致した48文字を確認'}
            <ChevronDown size={15} />
          </button>
          {show && (
            <div className="qa-passages">
              <p>最初に一致した箇所を表示します。位置は表記をそろえた後の文字数で数えています。</p>
              {refs.map((item) => (
                <CheckMatch key={item.ref} item={item} sample={sample} />
              ))}
            </div>
          )}
        </>
      )}
      {changed && (
        <div className="qa-change">
          <strong>{row.references.length ? '収録範囲と最初の一致' : '候補が変化・照合先なし'}</strong>
          {row.references.length > 0 && (
            <span>
              69法令　{position('same69')}　→　146法令　{position('expanded146')}
            </span>
          )}
          <button
            className="text-link"
            onClick={() => select(method === 'expanded146' ? 'candidate69' : 'expanded146')}
          >
            {method === 'expanded146' ? '初回の候補に戻る' : '拡張後の候補を見る'}
          </button>
        </div>
      )}
      <div className="qa-switch">
        <h4>検索候補　{found.length}件</h4>
        <select aria-label="比較する検索方法" value={method} onChange={(e) => select(e.target.value as View)}>
          {[...methods, ...compared].map((k) => (
            <option key={k} value={k}>
              {headings[k]}
            </option>
          ))}
        </select>
      </div>
      {!found.length ? (
        <p>この方法は候補を返しませんでした。</p>
      ) : (
        <ol>
          {found.map((ref, i) => (
            <li key={ref} className={row.references.includes(ref) ? 'is-match' : ''}>
              <b>{i + 1}位</b>
              <RefLink id={ref} />
              {row.references.includes(ref) && (
                <span>
                  <Check size={14} />
                  一致
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
      <div className="qa-tools">
        <span>
          {rating ? '先頭の一致は' + rating + '位' : refs.length ? '上位5条に一致なし' : '照合先なし'}
        </span>
        <a className="text-link" href={root + '/' + row.id}>
          <Link2 size={15} />
          この問のリンク
        </a>
        <button
          type="button"
          className="plain"
          onClick={() =>
            downloadJson(
              {
                version: report.candidate,
                recheck: { version: expanded.pins.expanded, row: revised },
                selected: method,
                protocol: report.protocol,
                source: report.source,
                row,
                witnesses: refs,
              },
              row.id,
            )
          }
        >
          <ArrowDownToLine size={15} />
          この問を保存
        </button>
      </div>
    </div>
  )
}
const pageSize = 10
const normal = (s: string) => s.normalize('NFKC').toLowerCase().replace(/\s/g, '')
export default function Retrieval({ initial }: { initial?: string }) {
  const [samples, setSamples] = useState<Map<string, Sample>>()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(0)
  const [opened, open] = useState<string>()
  const list = useRef<HTMLElement>(null)
  const key = normal(query)
  const predicate = filters.find(([id]) => id === filter)![2]
  const found = rows.filter(
    (r) =>
      predicate(r) &&
      (!key ||
        normal(
          [
            r.id,
            ...r.references.map(title),
            ...r.results.candidate69.map(title),
            ...paired.get(r.id)!.expanded146.map(title),
            samples?.get(r.id)?.question ?? '',
          ].join(' '),
        ).includes(key)),
  )
  const offset = page * pageSize
  function goToList() {
    requestAnimationFrame(() => {
      list.current?.focus({ preventScroll: true })
      list.current?.scrollIntoView({ block: 'start' })
    })
  }
  function choose(k: string) {
    setFilter(k)
    setQuery('')
    setPage(0)
    open(undefined)
    goToList()
  }
  const valid = rows.some((r) => r.id === initial)
  useEffect(() => {
    if (!initial || !valid) return
    setQuery(initial)
    setFilter('all')
    setPage(0)
    open(initial)
    goToList()
  }, [initial, valid])
  function move(n: number) {
    setPage(n)
    open(undefined)
    goToList()
  }
  return (
    <div className="qa">
      <Overview pick={choose} />
      <section className="qa-review" ref={list} tabIndex={-1} aria-label="問ごとの検索記録">
        <h2>問ごとの検索記録</h2>
        <p>設問の行を開くと、候補の順位と照合先を見比べられます。条文は新しいタブで開きます。</p>
        {initial && !valid && <p role="alert">該当する問番号がありません。全問から探してください。</p>}
        <Original
          loaded={!!samples}
          onLoad={(data) => {
            setSamples(data)
            if (!data) {
              setPage(0)
              setQuery('')
              open(undefined)
            }
          }}
        />
        <div className="qa-filters">
          <label>
            <Filter size={16} />
            <select
              aria-label="初回検索の結果を絞り込む"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                setPage(0)
                open(undefined)
              }}
            >
              {filters.map(([k, name, m]) => (
                <option key={k} value={k}>
                  {name}（{rows.filter(m).length}問）
                </option>
              ))}
            </select>
          </label>
          <label>
            <Search size={16} />
            <input
              type="search"
              value={query}
              maxLength={120}
              aria-label="問番号・条文で検索"
              placeholder={samples ? '問番号・条文・問題文' : '問番号・条文　例　DA-031'}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(0)
                open(undefined)
              }}
            />
          </label>
          <button className="plain" onClick={() => choose('all')}>
            条件を解除
          </button>
        </div>
        <div className="qa-pager">
          <span role="status">
            {found.length
              ? '全' +
                found.length +
                '問中 ' +
                (offset + 1) +
                '〜' +
                Math.min(offset + pageSize, found.length) +
                '問'
              : '該当する設問はありません'}
          </span>
          <div>
            <button type="button" className="plain" disabled={page === 0} onClick={() => move(page - 1)}>
              <ChevronLeft size={15} />
              前へ
            </button>
            <button
              type="button"
              className="plain"
              disabled={offset + pageSize >= found.length}
              onClick={() => move(page + 1)}
            >
              次へ
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
        {!!found.length && (
          <div className="panel qa-list">
            {found.slice(offset, offset + pageSize).map((r) => {
              const sample = samples?.get(r.id)
              const kind = outcome(r)
              const first = r.results.candidate69[0]
              const label = sample?.question ?? (first ? '先頭候補　' + title(first) : '候補を返さず')
              return (
                <article key={r.id}>
                  <h3>
                    <button
                      className="qa-item"
                      type="button"
                      onClick={() => open(opened === r.id ? undefined : r.id)}
                      aria-expanded={opened === r.id}
                    >
                      <strong>{r.id}</strong>
                      <span className={'qa-status ' + kind}>
                        {rank(r) ? rank(r) + '位で一致' : legend[kind].label}
                      </span>
                      <span className="qa-item-label">{label}</span>
                      <ChevronDown size={16} />
                    </button>
                  </h3>
                  {opened === r.id && <Study row={r} sample={sample} />}
                </article>
              )
            })}
          </div>
        )}
      </section>
      <div className="qa-about">
        <h3>原本と利用条件</h3>
        <p>
          デジタル庁が試験公開した法令QAを加工・集計しました。言語モデルで作られた四択設問で、実際の相談とは分布が異なります。配布元の資料一覧を使って12法令を追加しました。資料のうちPDF11件は対象外です。デジタル庁による本ツールの評価や推薦はありません。
        </p>
        <div className="qa-tools">
          <External href={plan.dataset.source}>デジタル庁の発表</External>
          <External href={sourcePage}>配布元の固定版</External>
          <External href={plan.dataset.license}>公共データ利用規約 第1.0版</External>
        </div>
      </div>
    </div>
  )
}
