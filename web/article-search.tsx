import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpenText, ChevronRight, ChevronLeft, Search, X } from 'lucide-react'
import { volumes } from '../src/consult/articles.ts'
import { searchVolumes, textPath, type TextHit } from '../src/article-search.ts'
import type { VolumeEntry } from '../src/law-volume.ts'
import { articleLink } from '../src/provision-index.ts'
import { number } from './ui.tsx'
import { loadVolume } from './volume-loader.ts'
import { LawBlock } from './consult/read-article.tsx'
import { EvidenceSearch, SearchMode } from './related-articles.tsx'
import './article-search.css'

const index = new Map(volumes.map((v) => [v.key, v]))
const samples = [
  { v: 'civil', term: '不法行為' },
  { v: 'traffic', term: '横断歩道' },
  { v: 'labor', term: '休憩' },
  { v: 'familycare', term: '子の看護等休暇' },
]
const heading = (num: string) =>
  num === 'body'
    ? '本則'
    : '第' +
      num
        .split('_')
        .map((v, i) => v + (i ? '' : '条'))
        .join('の')
type Props = { fragment: string; choose: (id: string) => void }
function Reading({ fragment, choose, back }: { back: string } & Props) {
  const [, , key, num, p, ...extra] = fragment.split('/')
  const v = index.get(key)
  const [neighbors, setNeighbors] = useState<(string | undefined)[]>([])
  useEffect(() => {
    if (!v) return
    let active = true
    loadVolume(v)
      .then((rows) => {
        if (!active) return
        const at = rows.findIndex((a) => a.num.split(':')[0] === num)
        if (at !== -1) setNeighbors([rows[at - 1]?.num.split(':')[0], rows[at + 1]?.num.split(':')[0]])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [v, num])
  const valid =
    v &&
    num &&
    /^(?:body|[1-9]\d{0,5}(?:_[1-9]\d{0,5}){0,6})$/.test(num) &&
    !extra.length &&
    (p === undefined || /^[1-9]\d{0,5}$/.test(p))
  return (
    <section className="reading-body article-answers ask-body">
      <a className="plain" href="#laws/text">
        <ArrowLeft size={16} />
        {back}
      </a>
      {valid ? (
        <>
          <LawBlock
            q={{
              num,
              paragraph: p ? Number(p) : undefined,
              appendix: false,
              prefix: v.title,
              title: heading(num) + (p ? ' 第' + p + '項' : ''),
            }}
            act={{ ...v, volume: v }}
            choose={choose}
            open={(key) => {
              location.hash = articleLink(key)
            }}
          />
          <nav aria-label="前後の条文">
            {neighbors[0] && (
              <a href={textPath({ key, num: neighbors[0] })}>
                <ChevronLeft size={16} />
                {heading(neighbors[0])}
              </a>
            )}
            {p && <a href={textPath({ key, num })}>条文の全体</a>}
            {neighbors[1] && (
              <a href={textPath({ key, num: neighbors[1] })}>
                {heading(neighbors[1])}
                <ChevronRight size={16} />
              </a>
            )}
          </nav>
        </>
      ) : (
        <p className="law-attention">条文のリンクを確認できませんでした。</p>
      )}
    </section>
  )
}

const limit = 18
function Hit({ hit }: { hit: TextHit }) {
  const { key, title, caption, paragraph, snippet, term } = hit
  const at = term ? snippet.indexOf(term) : -1
  return (
    <a className="text-hit" href={textPath(hit)}>
      <div>
        <div className="hit-outline">
          <strong>{index.get(key)!.title}</strong>
          <b>
            {title}
            {paragraph ? ' 第' + paragraph + '項' : ''}
          </b>
          {caption && <span>{caption}</span>}
        </div>
        <p>
          {term && at !== -1 ? (
            <>
              {snippet.slice(0, at)}
              <mark>{term}</mark>
              {snippet.slice(at + term.length)}
            </>
          ) : (
            snippet
          )}
        </p>
      </div>
      <ChevronRight size={17} />
    </a>
  )
}

type SearchResult = { query: string; key: string; hits: TextHit[]; failed: VolumeEntry[] }
export function ArticleSearch({ fragment, choose }: Props) {
  const [term, setTerm] = useState('')
  const [law, setLaw] = useState('')
  const [result, setResult] = useState<SearchResult>()
  const [done, setDone] = useState<number>()
  const [page, setPage] = useState(0)
  const first = useRef<HTMLHeadingElement>(null)
  const seq = useRef(0)
  const scope = law ? [index.get(law)!] : volumes
  const busy = done !== undefined
  const size = Math.ceil(scope.reduce((t, v) => t + v.bytes, 0) / 100000) / 10
  function reset() {
    seq.current++
    setDone(undefined)
    setResult(undefined)
    setPage(0)
  }
  useEffect(
    () => () => {
      seq.current++
    },
    [],
  )
  async function search(key: string, q: string) {
    reset()
    setLaw(key)
    setTerm(q)
    if (!key && !q.trim()) return
    const token = seq.current
    const active = () => token === seq.current
    const all = key ? [index.get(key)!] : volumes
    setDone(0)
    const rows = await searchVolumes(q.trim(), all, loadVolume, setDone, active)
    if (!active()) return
    setResult({ ...rows, key, query: q.trim() })
    setDone(undefined)
  }
  function move(delta: number) {
    setPage(page + delta)
    first.current?.focus()
    first.current?.scrollIntoView({ block: 'start' })
  }
  if (fragment === '#laws/find') return <EvidenceSearch choose={choose} />
  if (fragment !== '#laws/text')
    return (
      <Reading
        key={fragment}
        fragment={fragment}
        back={result ? '検索結果に戻る' : '本則を検索'}
        choose={choose}
      />
    )
  return (
    <section className="article-search">
      <form
        className="panel text-search"
        onSubmit={(e) => {
          e.preventDefault()
          void search(law, term)
        }}
      >
        <div className="ev-top">
          <h2>本則から条文を探す</h2>
          <SearchMode />
        </div>
        <p>条番号・見出し・本文を検索できます。空白で区切った語をすべて含む条文を表示します。</p>
        <div className="text-seek">
          <label>
            法令
            <select
              value={law}
              onChange={(e) => {
                reset()
                setLaw(e.target.value)
              }}
            >
              <option value="">収録した全{volumes.length}法令</option>
              {volumes.map((v) => (
                <option key={v.key} value={v.key}>
                  {v.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            条番号・キーワード
            <span>
              <Search size={17} />
              <input
                type="search"
                value={term}
                maxLength={120}
                placeholder={law ? '空欄でこの法令の全条文' : '例　民法709条、横断歩道'}
                onChange={(e) => {
                  reset()
                  setTerm(e.target.value)
                }}
              />
            </span>
          </label>
          {busy ? (
            <button type="button" className="button outline" onClick={reset}>
              <X size={17} />
              中止
            </button>
          ) : (
            <button type="submit" className="button primary" disabled={!law && !term.trim()}>
              検索
              <ArrowUpRight size={16} />
            </button>
          )}
        </div>
        <div className="text-samples">
          <span>入力例</span>
          {samples.map(({ v, term: t }) => (
            <button type="button" key={v} onClick={() => void search(v, t)}>
              {t}
            </button>
          ))}
        </div>
        <p className="text-cost">
          検索時に本文を取得します（最大 {size.toFixed(1)} MB）。検索語は送信しません。
        </p>
      </form>
      {busy ? (
        <div className="text-progress" role="status">
          本則を照合中　{done} / {scope.length} 法令
          <progress max={scope.length} value={done} />
        </div>
      ) : result ? (
        <div className="text-results">
          {result.failed.length > 0 && (
            <div role="alert" className="law-attention">
              <p>{result.failed.length}法令を取得・照合できなかったため、結果に含めていません。</p>
              <details>
                <summary>確認できなかった法令</summary>
                {result.failed.map((v) => (
                  <p key={v.id}>{v.title}</p>
                ))}
              </details>
              <button className="plain" onClick={() => void search(result.key, result.query)}>
                再検索
              </button>
            </div>
          )}
          <h2 ref={first} tabIndex={-1} aria-live="polite">
            {result.failed.length === scope.length ? (
              '検索を完了できませんでした'
            ) : (
              <>
                {result.failed.length ? '確認できた範囲での一致' : '検索結果'}　{number(result.hits.length)}件
              </>
            )}
            {result.hits.length > limit && (
              <small>
                {number(page * limit + 1)}〜{number(Math.min(result.hits.length, (page + 1) * limit))}件を表示
              </small>
            )}
          </h2>
          {result.hits.length ? (
            <div className="panel">
              {result.hits.slice(page * limit, (page + 1) * limit).map((hit) => (
                <Hit key={hit.key + ':' + hit.num} hit={hit} />
              ))}
            </div>
          ) : (
            result.failed.length < scope.length && (
              <p>
                指定した範囲で見つかりません。別の表現や正式な法令名をお試しください。附則や別表はこの検索の対象外です。
              </p>
            )
          )}
          {result.hits.length > limit && (
            <nav aria-label="本文の検索結果">
              <button className="button outline" onClick={() => move(-1)} disabled={!page}>
                前へ
              </button>
              {page + 1} / {Math.ceil(result.hits.length / limit)}
              <button
                className="button outline"
                onClick={() => move(1)}
                disabled={(page + 1) * limit >= result.hits.length}
              >
                次へ
              </button>
            </nav>
          )}
        </div>
      ) : (
        <div className="text-help">
          <BookOpenText size={21} />
          <div>
            <h3>条文を読み、根拠をたどる</h3>
            <p>
              法令を一つ選ぶと、キーワードなしで本則を順番に読めます。附則や別表は各条文のリンクからe-Govでご確認ください。自動判定に使う条文には、事例へのリンクがあります。
            </p>
            <a className="text-link" href="#ask">
              条文や個別の条件を相談する
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      )}
    </section>
  )
}
