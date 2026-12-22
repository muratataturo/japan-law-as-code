import { useMemo, useRef, useState } from 'react'
import {
  LayoutGrid,
  BriefcaseBusiness,
  House,
  TrafficCone,
  Layers2,
  Split,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Undo2,
  ArrowDown,
} from 'lucide-react'
import type { Graded7 } from '../../checks/external/seventh-report.ts'
import report from '../../checks/external/seventh-report.json' with { type: 'json' }
import { normal, SearchBox } from '../ui.tsx'
import {
  all7,
  inSet7,
  root7,
  filterIds7,
  test7,
  search7,
  targets7,
  originals7,
  type Set7,
  type Filter7,
} from './seventh-data.ts'
import { SeventhRecord } from './seventh-record.tsx'
import { Score7 } from './seventh-score.tsx'
import './seventh.css'
const tabs = [
  ['all', '全体', LayoutGrid],
  ['work', '労働', BriefcaseBusiness],
  ['life', '暮らし', House],
  ['road', '道路・交通', TrafficCone],
  ['two', '別件で2判定', Layers2],
  ['mixed', '片方だけ判定', Split],
] as const
const pagesize = 10
const scores = (key: Set7) => (key === 'all' ? report.originals : report.groups[key])
const areaOf = (row: Graded7) => targets7(row.sample).map((t) => t.area)
const ownerOf = (row: Graded7) => targets7(row.sample).map((t) => originals7.get(t.id)!.source.owner)
const unique = (all: string[]) => [...new Set(all)]
function Options({
  title,
  items,
  value,
  set,
}: {
  title: string
  items: string[]
  value: string
  set: (v: string) => void
}) {
  return (
    <select aria-label={title} value={value} onChange={(e) => set(e.target.value)}>
      <option value="">{title}</option>
      {items.map((v) => (
        <option key={v} value={v}>
          {v}
        </option>
      ))}
    </select>
  )
}

export default function Seventh({ group, initial }: { group?: string; initial?: string }) {
  const key = tabs.find(([k]) => k === group)?.[0] ?? 'all'
  const rows = useMemo(() => all7.filter((r) => inSet7(r, key)), [key])
  const sources = useMemo(() => unique(rows.flatMap(ownerOf)), [rows])
  const areas = useMemo(() => unique(rows.flatMap(areaOf)), [rows])
  const focusAt = rows.findIndex((x) => x.sample.id === initial)
  const [page, toPage] = useState(Math.max(0, Math.floor(focusAt / pagesize)))
  const [search, type] = useState('')
  const [source, setSource] = useState('')
  const [area, setArea] = useState('')
  const [filter, setFilter] = useState<Filter7>('all')
  const [advanced, expand] = useState(false)
  const index = useRef<HTMLHeadingElement>(null)
  const summary = scores(key)
  const paired = key === 'two' || key === 'mixed'
  const terms = search
    .trim()
    .split(/[\s　]+/)
    .map(normal)
    .filter(Boolean)
  const within = rows.filter(
    (r) =>
      (!source || ownerOf(r).includes(source)) &&
      (!area || areaOf(r).includes(area)) &&
      terms.every((w) => search7.get(r.sample.id)?.includes(w)),
  )
  const filtered = within.filter(test7[filter][1])
  const last = Math.max(0, Math.ceil(filtered.length / pagesize) - 1)
  const count = (f: Filter7) => within.filter(test7[f][1]).length
  const top = page * pagesize
  function jump() {
    requestAnimationFrame(() => {
      index.current?.focus({ preventScroll: true })
      index.current?.scrollIntoView({ block: 'start' })
    })
  }
  function reset(next: Filter7 = 'all') {
    setFilter(next)
    type('')
    setSource('')
    setArea('')
    toPage(0)
  }
  const change = (f: Filter7) => {
    setFilter(f)
    toPage(0)
  }
  const main: Filter7[] = [
    'all',
    'hit',
    'some',
    'miss',
    ...(paired ? ['issue' as const] : ['spill' as const]),
  ]
  const clean = search === '' && source === '' && area === '' && filter === 'all'
  const extra = filter !== 'all' && !main.includes(filter)
  return (
    <section className="s7" aria-label="第7回の測定結果">
      <nav className="s7-tabs" aria-label="質問の種類">
        {tabs.map(([k, name, Icon]) => (
          <a
            key={k}
            href={root7 + (k === 'all' ? '' : '/' + k)}
            aria-current={k === key ? 'page' : undefined}
            className={k === 'two' || k === 'mixed' ? 'compound' : ''}
          >
            <Icon size={17} aria-hidden />
            <span>{name}</span>
            <b>{scores(k).after.size}</b>
          </a>
        ))}
      </nav>
      <Score7
        scores={summary}
        paired={paired}
        select={(f) => {
          reset(f)
          expand(!main.includes(f))
          jump()
        }}
      />
      <button type="button" className="s7-jump text-link" onClick={jump}>
        <ArrowDown size={15} />
        記録を探す
      </button>
      <div className="s7-records">
        <header className="s7-index">
          <h2 ref={index} tabIndex={-1}>
            質問ごとの記録{' '}
            <small role="status">
              {filtered.length} / {rows.length} {paired ? '組' : '問'}
            </small>
          </h2>
          <SearchBox
            value={search}
            placeholder="要旨・制度・IDで検索"
            setValue={(v) => {
              type(v)
              toPage(0)
            }}
          />
          <button
            type="button"
            className="s7-tune"
            aria-expanded={advanced}
            onClick={() => expand(!advanced)}
          >
            <SlidersHorizontal size={15} aria-hidden />
            絞り込み{(source || area || extra) && <i />}
          </button>
        </header>
        <div className="s7-filters" role="group" aria-label="応答で絞り込む">
          {[...main, ...(extra ? [filter] : [])].map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => change(f)}>
              {test7[f][0]} <b>{count(f)}</b>
            </button>
          ))}
        </div>
        {advanced && (
          <div className="s7-more">
            <select aria-label="検査項目" value={filter} onChange={(e) => change(e.target.value as Filter7)}>
              {filterIds7.map((f) => (
                <option key={f} value={f}>
                  {test7[f][0]}　{count(f)}
                </option>
              ))}
            </select>
            <Options
              title="すべての分野"
              items={areas}
              value={area}
              set={(v) => {
                setArea(v)
                toPage(0)
              }}
            />
            <Options
              title="すべての出典"
              items={sources}
              value={source}
              set={(v) => {
                setSource(v)
                toPage(0)
              }}
            />
          </div>
        )}
        <div className="s7-meta">
          <p>
            {filter === 'filled' || filter === 'blank'
              ? '上の集計は入力欄の数です。一覧には、取得や維持ができなかった記録も含めています。'
              : filter === 'hit'
                ? '判定と案内の組み合わせが一致した記録です。入力の不足は別に表示します。'
                : paired
                  ? '2つの相談を組み合わせた追加検査です。'
                  : '質問は要旨で表示しています。'}
            行を開くと、根拠と採点理由を読めます。
          </p>
          {!clean && (
            <button className="text-link" type="button" onClick={() => reset()}>
              <Undo2 size={14} />
              絞り込みを解除
            </button>
          )}
        </div>
        {initial && focusAt < 0 && (
          <p role="alert">指定の記録がこの一覧にありません。質問の種類とIDをご確認ください。</p>
        )}
        {!!filtered.length ? (
          <div className="s7-list">
            {filtered.slice(top, top + pagesize).map((item) => (
              <SeventhRecord initial={initial} key={item.sample.id} group={key} item={item} />
            ))}
          </div>
        ) : (
          <div className="s7-empty">条件に合う記録がありません。検索語や絞り込みを変更してください。</div>
        )}
        {last > 0 && (
          <div className="s7-pages">
            <button
              type="button"
              disabled={!page}
              onClick={() => {
                toPage(page - 1)
                jump()
              }}
            >
              <ChevronLeft size={16} />
              前へ
            </button>
            <span>
              {top + 1}〜{Math.min(filtered.length, top + pagesize)} / {filtered.length}
            </span>
            <button
              type="button"
              disabled={page === last}
              onClick={() => {
                toPage(page + 1)
                jump()
              }}
            >
              次へ
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
