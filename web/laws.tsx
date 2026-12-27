import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  TextSearch,
  BookText,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowUpLeft,
  ListFilter,
  LibraryBig,
} from 'lucide-react'
import manifest from '../data/articles.lock.json' with { type: 'json' }
import { TrafficGrid, TrafficEntrance } from './traffic-grid.tsx'
import { ArticleSearch } from './article-search.tsx'
import { cache, getCatalog } from './catalog-loader.ts'
import type { CatalogRow } from '../src/catalog.ts'
import { getRule } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { provisionIndex, articleLink, actLink, paragraphMatcher } from '../src/provision-index.ts'
import type { ActIndex, IndexedParagraph } from '../src/provision-index.ts'
import { Reader, NotHere } from './law-reader.tsx'
import { External, PageTitle, Empty, github, SearchBox, normal, number } from './ui.tsx'
import lock from '../data/sources.lock.json' with { type: 'json' }
const lawStatus: Record<string, string> = {
  CurrentEnforced: '施行中',
  Repeal: '廃止',
  PreviousEnforced: '過去の版',
  UnEnforced: '未施行',
  unknown: '状態未記載',
}
const limit = 20
function Volumes() {
  return (
    <svg
      className="volumes"
      viewBox="0 0 200 94"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 84h174M1 78h197M58 89h81" opacity=".48" />
      <circle cx="116" cy="41" r="36" fill="#f9dfaf" stroke="none" />
      <path d="M26 17h21v61H26z" fill="#9ebfaf" />
      <path d="M30 21h13v31H30z" fill="#fffcf2" />
      <path d="M33 25v20m6-20v17M26 63h21m-21 4h21" />
      <path d="M49 5h27v73H49z" fill="#275e53" />
      <path d="M49 11h27m-27 3h27M49 68h27m-27 3h27" stroke="#efc480" />
      <path d="M55 22h15v37H55z" fill="#fffbea" />
      <path d="M60 27v24m5-24v19" />
      <path d="M78 21h15v57H78z" fill="#f2be83" />
      <path d="M82 26h7m-7 4h7m-7 34h7M82 68h7" />
      <path d="M95 25l20-5 14 53-20 5z" fill="#f9f8e9" />
      <path d="M97 32l19-5m-18 9 19-5m-10 39 20-5m-20 8 20-5" />
      <path d="M165 61h-31v17h31q7 0 7-9t-7-8Z" fill="#a7cab7" />
      <path d="M163 64h-28q-4 6 0 11h28q5 0 5-6t-5-5Z" fill="#fffdf4" />
      <path d="M136 68h21m-21 3h24" />
      <g transform="rotate(12 149 36)">
        <circle cx="149" cy="36" r="18" fill="#f7f8ee" />
        <circle cx="149" cy="36" r="14" fill="#f0f8f4" />
        <path d="M141 36a9 9 0 0 1 8-9m14 22 5 5M159 52l6 6" />
        <rect x="164" y="57" width="8" height="23" rx="3" transform="rotate(-45 164 57)" fill="#387466" />
      </g>
    </svg>
  )
}
function CatalogEntry({ row, indexed }: { row: CatalogRow; indexed?: ActIndex }) {
  const [id, name, num, group, status, rev, alias] = row
  const related = indexed?.rules ?? []
  const readable = !indexed && manifest.entries.find((item) => item.id === id)
  const url = 'https://laws.e-gov.go.jp/law/' + id + '/' + rev.slice(id.length + 1)
  const tone = group === '労働' ? 'pine' : group === '民事' ? 'clay' : group === '国税' ? 'blue' : 'honey'
  return (
    <article className={'law-row ' + (indexed ? 'indexed ' : 'external-only ') + tone}>
      {indexed && (
        <span className="volume-spine" aria-hidden="true">
          <i />
          <i />
        </span>
      )}
      <div className="law-info">
        <div className="law-meta">
          <span>{group}</span>
          <span>{lawStatus[status ?? ''] ?? '状態未記載'}</span>
          <External href={url}>e-Gov</External>
        </div>
        <h2>
          {indexed ? (
            <a href={actLink(indexed)}>
              {name}
              <ChevronRight size={17} />
            </a>
          ) : (
            name
          )}
        </h2>
        <p className="law-num">
          {num}
          {alias && alias !== name ? '　略称 ' + alias.split(',').join('、') : ''}
        </p>
        {indexed ? (
          <>
            <div className="volume-links">
              <a className="text-link" href={actLink(indexed)}>
                <BookOpen size={16} />
                収録 {indexed.paragraphs.length} 項を読む
                <ChevronRight size={14} />
              </a>
              <span>{related.length} ルール</span>
            </div>
            <div className="ref-list">
              {related.map((k) => (
                <a key={k} className="ref-link" href={'#case/' + examples.find((e) => e.rule === k)!.id}>
                  {getRule(k)!.name}
                  <ChevronRight size={14} />
                </a>
              ))}
            </div>
          </>
        ) : readable ? (
          <div className="volume-links">
            <a className="text-link" href={'#laws/text/' + readable.key + '/1'}>
              <BookOpen size={16} />
              本則 {number(readable.paragraphs)} 項を読む
              <ChevronRight size={14} />
            </a>
            <span>条文のみ・個別判定なし</span>
          </div>
        ) : (
          <p className="small muted">原文参照のみ</p>
        )}
      </div>
    </article>
  )
}
function Pager({ page, count, move }: { page: number; count: number; move: (n: number) => void }) {
  function go(n: number) {
    move(n)
    window.scrollTo(0, 0)
  }
  if (count <= 1) return null
  return (
    <div className="pagination law-pager">
      <button className="button outline" disabled={page === 0} onClick={() => go(page - 1)}>
        <ChevronLeft size={16} />
        前へ
      </button>
      <span>
        <select aria-label="表示するページ" value={page + 1} onChange={(e) => go(Number(e.target.value) - 1)}>
          {Array.from({ length: count }, (_, i) => (
            <option value={i + 1} key={i}>
              {i + 1}
            </option>
          ))}
        </select>{' '}
        / {count}
      </span>
      <button className="button outline" disabled={page + 1 === count} onClick={() => go(page + 1)}>
        次へ
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
type Filter = { q: string; filter: string; page: number }
type ListProps = { rows: CatalogRow[]; form: Filter; change: (form: Filter) => void }
function Catalog({ rows, form, change }: ListProps) {
  const { laws } = provisionIndex()
  const { q, filter, page } = form
  const term = normal(q)
  const coded = filter === 'coded'
  const matches = useMemo(
    () =>
      rows.filter(
        ([id, name, num, group, status, , alias]) =>
          (filter === 'all' || (coded ? laws.has(id) : (status ?? 'unknown') === filter)) &&
          (!term || normal([name, num, id, alias, group].join(' ')).includes(term)),
      ),
    [term, filter, rows, laws, coded],
  )
  const batch = coded ? laws.size : limit
  const provisions = term ? [...provisionIndex().paragraphs.values()].filter(paragraphMatcher(q, rows)) : []
  return (
    <>
      <div className="law-find panel">
        <div className="filters-top">
          <SearchBox
            value={q}
            setValue={(q) => change({ ...form, q, page: 0 })}
            placeholder="法令名・略称・法令番号・法令 ID で検索"
          />
          <select
            aria-label="法令の対象"
            value={filter}
            onChange={(e) => change({ ...form, filter: e.target.value, page: 0 })}
          >
            <option value="coded">判定に使用（{laws.size}法令）</option>
            <option value="all">索引の全件</option>
            {Object.entries(lawStatus).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className="law-hint">
          <span>
            {coded
              ? '判定に使う法令は一部の条項を収録しています。'
              : 'e-Gov の一覧には廃止・未施行の法令も含まれます。施行状況は取得時の表示です。'}
          </span>
          {term && (
            <button className="plain" onClick={() => change({ ...form, q: '', page: 0 })}>
              検索をクリア
            </button>
          )}
        </div>
      </div>
      <div className="list-heading">
        <div>
          <strong aria-live="polite">{number(matches.length)}件</strong>
          <span>{coded ? '判定に使う法令' : filter === 'all' ? '索引の全件' : lawStatus[filter]}</span>
        </div>
        <button
          className="plain"
          onClick={() => change({ ...form, filter: coded ? 'all' : 'coded', page: 0 })}
        >
          {coded ? '索引の全件から探す' : '判定に使用した法令へ'}
          <ArrowRight size={15} />
        </button>
      </div>
      {provisions.length > 0 && (!matches.length || /条|項/.test(term)) && (
        <div className="law-also panel">
          <BookText size={19} />
          <div>
            <strong>収録条文に一致する項があります</strong>
            <div className="ref-list">
              {provisions.slice(0, 4).map(({ citation: c }) => (
                <a className="ref-link" key={c.key} href={articleLink(c.key)}>
                  {c.label} <ChevronRight size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
      {!matches.length && !provisions.length && (
        <Empty
          title="該当する法令はありません"
          detail="検索語を短くするか、対象の絞り込みを変えてください。"
        />
      )}
      {Boolean(matches.length) && (
        <div className={coded ? 'indexed-volumes' : 'panel catalog-list'}>
          {matches.slice(page * batch, (page + 1) * batch).map((row) => (
            <CatalogEntry row={row} key={row[0]} indexed={laws.get(row[0])} />
          ))}
        </div>
      )}
      <Pager
        page={page}
        count={Math.ceil(matches.length / batch)}
        move={(page) => change({ ...form, page })}
      />
    </>
  )
}
function Paragraphs({ rows, form, change, act }: { act?: ActIndex } & ListProps) {
  const { laws, paragraphs } = provisionIndex()
  const { q, filter } = form
  const list = act ? act.paragraphs : [...paragraphs.values()]
  const matches = list
    .filter(paragraphMatcher(q, rows))
    .filter((p) => (filter === 'used' ? p.rules.length : filter === 'other' ? !p.rules.length : true))
  const page = Math.max(0, Math.min(form.page, Math.ceil(matches.length / limit) - 1))
  const snippet = (entry: IndexedParagraph) => {
    const raw = entry.citation.text
    const word = q
      .trim()
      .split(/\s+/)
      .filter((t) => raw.includes(t))
      .sort((a, b) => b.length - a.length)[0]
    const i = word ? raw.indexOf(word) : -1
    if (!word || i < 0) return raw.slice(0, 96) + (raw.length > 96 ? '…' : '')
    const start = Math.max(0, i - 26),
      end = i + word.length + 54
    return (
      <>
        {start > 0 ? '…' : ''}
        {raw.slice(start, i)}
        <mark>{word}</mark>
        {raw.slice(i + word.length, end)}
        {end < raw.length ? '…' : ''}
      </>
    )
  }
  return (
    <>
      <div className="law-find article-search panel">
        <div className="filters-top">
          <SearchBox
            value={q}
            setValue={(q) => change({ ...form, q, page: 0 })}
            placeholder="法令名・条番号・本文で検索"
          />
          <select
            aria-label="収録した法令"
            value={act?.key ?? ''}
            onChange={(e) => {
              change({ ...form, page: 0 })
              location.hash = e.target.value ? 'laws/act/' + e.target.value : 'laws/articles'
            }}
          >
            <option value="">全 {laws.size} 法令</option>
            {[...laws.values()].map((l) => (
              <option key={l.key} value={l.key}>
                {l.name}
              </option>
            ))}
          </select>
          <select
            aria-label="条文の参照状況"
            value={filter}
            onChange={(e) => change({ ...form, filter: e.target.value, page: 0 })}
          >
            <option value="">すべての収録項</option>
            <option value="used">判定から参照あり</option>
            <option value="other">判定から参照なし</option>
          </select>
        </div>
        <div className="law-hint">
          <span>判定からの参照は、公開事例と組合せ検査で確認した項です。</span>
          {(q || filter || act) && (
            <button
              className="plain"
              onClick={() => {
                change({ q: '', filter: '', page: 0 })
                location.hash = 'laws/articles'
              }}
            >
              絞り込みを解除
            </button>
          )}
        </div>
      </div>
      {!act && !q && !filter && (
        <div className="find-favorites">
          <ListFilter size={16} />
          <span>検索例</span>
          {['労基法 第34条', '民法第900条', '所得税法 第89条', '休日'].map((k) => (
            <button key={k} onClick={() => change({ q: k, filter: '', page: 0 })}>
              {k}
              <ArrowUpLeft size={14} />
            </button>
          ))}
        </div>
      )}
      <div className="list-heading article-heading">
        <div>
          <strong aria-live="polite">{number(matches.length)}項</strong>
          <span>{act ? act.name : '収録条文'}</span>
        </div>
      </div>
      {!matches.length ? (
        <Empty
          title="該当する収録項はありません"
          detail="対象は法源台帳に収録した条文の抜粋です。法令全体は e-Gov で確認できます。"
        />
      ) : (
        <div className="panel paragraph-list">
          {matches.slice(page * limit, (page + 1) * limit).map((entry) => {
            const { citation: c } = entry
            return (
              <a key={c.key} href={articleLink(c.key)}>
                <div>
                  <span className="paragraph-meta">
                    <span>{c.law}</span>
                    <span>
                      {entry.examples.length
                        ? '公開ログ ' + entry.examples.length + ' 件'
                        : entry.rules.length
                          ? '検査で参照'
                          : '参照なし'}
                    </span>
                  </span>
                  <h2>
                    {c.location}
                    {c.caption && <span>{c.caption.replace(/[（）]/g, '')}</span>}
                  </h2>
                  <p>{snippet(entry)}</p>
                </div>
                <ChevronRight size={18} />
              </a>
            )
          })}
        </div>
      )}
      <Pager
        page={page}
        count={Math.ceil(matches.length / limit)}
        move={(page) => change({ ...form, page })}
      />
    </>
  )
}
const reset = { q: '', filter: '', page: 0 }
const blank: CatalogRow[] = []
export function Laws({ fragment, choose }: { fragment: string; choose: (id: string) => void }) {
  const tariff = fragment === '#laws/traffic' || fragment.startsWith('#laws/traffic/')
  const full = fragment === '#laws/find' || fragment === '#laws/text' || fragment.startsWith('#laws/text/')
  const [rows, setRows] = useState(cache)
  const [error, setError] = useState(false),
    [attempt, setAttempt] = useState(0)
  const [catalog, setCatalog] = useState<Filter>({ ...reset, filter: 'coded' })
  const [articles, setArticles] = useState<Filter>(reset)
  const lastList = useRef('#laws/articles')
  const { laws, paragraphs } = provisionIndex()
  const key = fragment.startsWith('#laws/article/') ? fragment.slice('#laws/article/'.length) : undefined
  const entry = key === undefined ? undefined : paragraphs.get(key)
  const actKey = fragment.startsWith('#laws/act/') ? fragment.slice('#laws/act/'.length) : undefined
  const act = [...laws.values()].find((l) => l.key === actKey)
  const reading = fragment === '#laws/articles' || Boolean(act)
  const clearActFilters = (e: React.MouseEvent<HTMLElement>) => {
    if (e.target instanceof Element && e.target.closest('a[href^="#laws/act/"]:not(.back-to-index)'))
      setArticles(reset)
  }
  useEffect(() => {
    if (key !== undefined) return
    let active = true
    lastList.current = fragment
    if (full || tariff) return
    getCatalog()
      .then((x) => {
        if (active) {
          setRows(x)
          setError(false)
        }
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [attempt, fragment, key, full, tariff])
  if (key !== undefined)
    return entry ? (
      <div onClickCapture={clearActFilters}>
        <Reader key={key} entry={entry} back={lastList.current} />
      </div>
    ) : (
      <NotHere />
    )
  if (tariff) return <TrafficGrid fragment={fragment} />
  if (actKey !== undefined && !act) return <NotHere />
  return (
    <div className="laws-home" onClickCapture={clearActFilters}>
      <PageTitle title="法令索引">
        <External href={github('data/README.md')}>法令の取得方法</External>
      </PageTitle>
      <div className="index-switch">
        <nav aria-label="索引の種類">
          <a href="#laws" aria-current={reading || full ? undefined : 'page'}>
            <LibraryBig size={18} />
            法令を探す<span>{number(lock.catalogRows)}件</span>
          </a>
          <a
            href="#laws/articles"
            onClick={() => {
              if (act) setArticles(reset)
            }}
            aria-current={reading ? 'page' : undefined}
          >
            <BookOpen size={18} />
            根拠を読む<span>{paragraphs.size}項</span>
          </a>
          <a href="#laws/text" aria-current={full ? 'page' : undefined}>
            <TextSearch size={18} />
            本則を検索<span>{number(manifest.totals.paragraphs)}項</span>
          </a>
        </nav>
        <Volumes />
      </div>
      {!full && (!reading || act?.key === 'traffic' || act?.key === 'trafficOrder') && <TrafficEntrance />}
      {error && !full && (
        <div className="index-error" role="alert">
          <p>
            {reading
              ? '略称の索引を読み込めませんでした。正式名・条番号・抜粋から検索できます。'
              : '索引を読み込めませんでした。通信またはデータの版を確認してください。'}
          </p>
          <button
            className="button outline"
            onClick={() => {
              setError(false)
              setAttempt(attempt + 1)
            }}
          >
            再読み込み
          </button>
        </div>
      )}
      {full ? (
        <ArticleSearch fragment={fragment} choose={choose} />
      ) : reading ? (
        <Paragraphs act={act} rows={rows ?? blank} form={articles} change={setArticles} />
      ) : rows ? (
        <Catalog rows={rows} form={catalog} change={setCatalog} />
      ) : (
        !error && (
          <div className="empty" role="status">
            索引を読み込み中…
          </div>
        )
      )}
    </div>
  )
}
