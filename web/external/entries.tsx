import { useEffect, useImperativeHandle, type Ref, useMemo, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Download, ArrowUpRight } from 'lucide-react'
import { topicRule } from '../../src/consult/plan/topics.ts'
import type { Mark } from '../../checks/external/score.ts'
import { Empty, normal, number, SearchBox } from '../ui.tsx'

export type Row = Mark & {
  question?: string
  caption?: string
  article?: boolean
  guided?: boolean
  corrected?: boolean
  followup?: boolean
  uncovered?: boolean
  assigned?: boolean
  text?: string
}
export const names = (ids: string[]) => ids.map((id) => topicRule(id)?.name ?? id).join('、') || 'なし'
function status(r: Row) {
  if (r.followup) return '聞き返し'
  if (r.uncovered) return '案内なし'
  if (!r.expected.length)
    return r.selected.length
      ? '誤開始'
      : r.guided
        ? '制度案内'
        : r.article
          ? '条文照会'
          : r.suggestions.length
            ? '候補のみ'
            : '開始なし'
  if (r.exact) return '完全一致'
  if (!r.selected.length) return '保留'
  if (r.missed.length) return r.extra.length ? '選択違い' : '一部のみ'
  return '選びすぎ'
}
export type Filter = [string, (x: Row) => boolean]
const firstFilters: Filter[] = [
  ['すべて', () => true],
  ['対象内', (x) => !!x.expected.length],
  ['取りこぼし', (x) => !!x.missed.length],
  ['誤開始', (x) => !x.expected.length && !!x.selected.length],
  ['複数テーマ', (x) => x.expected.length > 1],
  ['条文照会', (x) => !!x.article],
]
const repeatFilters: Filter[] = [
  ['すべて', () => true],
  ['修正で一致', (x) => !!x.corrected],
  ['対象内', (x) => !!x.expected.length],
  ['案内あり（全体）', (x) => !!x.guided],
  ['条文照会', (x) => !!x.article],
  ['対象外・案内も条文もなし', (x) => !x.expected.length && !x.selected.length && !x.article && !x.guided],
]
export function Entries({
  rows,
  details,
  download,
  initial = '',
  repeat = false,
  filters = repeat ? repeatFilters : firstFilters,
  badge,
  filterRef,
}: {
  filterRef?: Ref<(label: string) => void>
  rows: Row[]
  details?: (r: Row) => ReactNode
  download: () => void
  initial?: string
  repeat?: boolean
  filters?: Filter[]
  badge?: (r: Row) => ReactNode
}) {
  const [q, setQ] = useState(initial),
    [filter, setFilter] = useState(0),
    [page, setPage] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  useImperativeHandle(filterRef, () => (label: string) => {
    const index = filters.findIndex(([name]) => name === label)
    if (index < 0) return
    setQ('')
    setPage(0)
    setFilter(index)
    requestAnimationFrame(() => {
      list.current?.focus({ preventScroll: true })
      list.current?.scrollIntoView({ block: 'start' })
    })
  })
  useEffect(() => {
    if (!initial) return
    const frame = requestAnimationFrame(() => {
      list.current?.focus({ preventScroll: true })
      list.current?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [initial])
  const index = useMemo(
    () =>
      rows.map((x) => ({
        row: x,
        search: normal(
          [
            x.id,
            x.question,
            x.caption,
            x.text,
            x.expected,
            x.selected,
            x.suggestions,
            names(x.expected),
            names(x.selected),
            names(x.suggestions),
            status(x),
          ].join(' '),
        ),
      })),
    [rows],
  )
  const key = normal(q)
  const found =
    initial && q === initial
      ? index.filter((x) => x.row.id === q)
      : index.filter((x) => x.search.includes(key))
  const picked = found.filter((x) => filters[filter][1](x.row))
  const size = 8,
    max = Math.ceil(picked.length / size)
  function change(n: number) {
    setPage(n)
    list.current?.focus({ preventScroll: true })
    list.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <section className="faq-log panel">
      <div className="faq-head">
        <h2>質問ごとの記録</h2>
        <button className="text-link" onClick={download}>
          <Download size={16} />
          {details ? '記録を保存' : '本文を除いて保存'}
        </button>
      </div>
      <p>
        {rows[0]?.caption
          ? '見出しは当プロジェクトの要約です。行を開くと原問の出典と判断理由が読めます。'
          : details
            ? '本文は収録せず、出典・行IDと選んだテーマを表示しています。'
            : '手元の質問だけで採点しました。保存するファイルに質問文は含みません。'}{' '}
        候補の提示・制度案内・条文照会は計算の自動開始に含めません。
      </p>
      <div className="faq-filter">
        <div role="group" aria-label="結果で絞り込む">
          {filters.map(([name, f], i) => (
            <button
              key={name}
              aria-pressed={filter === i}
              onClick={() => {
                setPage(0)
                setFilter(i)
              }}
            >
              {name} <b>{found.filter((x) => f(x.row)).length}</b>
            </button>
          ))}
        </div>
        <SearchBox
          value={q}
          setValue={(s) => {
            setQ(s)
            setPage(0)
          }}
          placeholder={details ? '行ID・テーマ・出典' : '行ID・質問・テーマ'}
        />
      </div>
      <div ref={list} className="faq-list" tabIndex={-1}>
        <div className="faq-amount" role="status">
          {number(picked.length)}件
          {max > 1 &&
            '　' + (page * size + 1) + '〜' + Math.min(picked.length, (page + 1) * size) + '件を表示'}
        </div>
        {picked.length ? (
          <>
            <div className="faq-grid faq-labels" aria-hidden>
              <span>行ID</span>
              <span>判定</span>
              <span>期待したテーマ</span>
              <span>{repeat ? '修正後の選択' : details ? '固定版の選択' : '今回の選択'}</span>
            </div>
            {picked.slice(page * size, (page + 1) * size).map(({ row: r }) => (
              <details key={r.id} className="faq-row" open={initial === r.id || undefined}>
                <summary>
                  {(r.question || r.caption) && <span className="faq-query">{r.question || r.caption}</span>}
                  <span className="faq-grid">
                    <span className="faq-id">{r.id}</span>
                    <span
                      className={'faq-result ' + (!r.exact ? 'is-off' : r.expected.length ? 'is-match' : '')}
                    >
                      {status(r)}
                      {badge?.(r)}
                    </span>
                    <span>
                      <small>期待</small>
                      {names(r.expected)}
                    </span>
                    <span>
                      <small>選択</small>
                      {r.article && !r.selected.length ? '条文照会のみ' : names(r.selected)}
                    </span>
                    <ChevronDown size={17} aria-hidden />
                  </span>
                </summary>
                <div className="faq-reason">
                  {r.missed.length > 0 && <p className="faq-error">不足　{names(r.missed)}</p>}
                  {r.extra.length > 0 && <p className="faq-error">余分　{names(r.extra)}</p>}
                  {r.suggestions.length > 0 && <p>候補　{names(r.suggestions)}</p>}
                  {r.article && <p>条文を探す画面に進みました。条文が質問の解決に役立ったかは未評価です。</p>}
                  {r.parts && (
                    <div>
                      <p>別件ごとの自動選択</p>
                      {r.parts.map((p, i) => (
                        <p key={i}>
                          {i + 1}　{names(p.selected)}
                          {p.suggestions.length > 0 && '（候補　' + names(p.suggestions) + '）'}
                        </p>
                      ))}
                      <p>
                        {r.assigned === undefined
                          ? '採点は各件のテーマを合わせ、同じテーマは1回だけ数えます。どの件に割り当てたかは別に確認してください。'
                          : r.assigned
                            ? '合成元の2問と同じ順でテーマを選びました。'
                            : '合成元の質問ごとの割り当てが一致しません。'}
                      </p>
                    </div>
                  )}
                  {details?.(r)}
                  {r.expected.length + r.selected.length > 0 && (
                    <div className="faq-links">
                      {[...new Set([...r.expected, ...r.selected])].map((id) => (
                        <a
                          key={id}
                          className="text-link"
                          href={id === 'salary' ? '#ask' : '#results/rule/' + id}
                        >
                          {names([id])}の{id === 'salary' ? '相談' : '検査'}
                          <ArrowUpRight size={14} />
                        </a>
                      ))}
                    </div>
                  )}
                  {!details && !r.expected.length && !r.selected.length && (
                    <p>判定の確認を始めないという期待に一致しました。案内の内容は別に確認してください。</p>
                  )}
                </div>
              </details>
            ))}
          </>
        ) : (
          <Empty title="一致する記録がありません" detail="絞り込み条件か検索語を変えてください。" />
        )}
      </div>
      {max > 1 && (
        <div className="faq-pages">
          <button
            className="button outline"
            aria-label="前へ　記録を戻す"
            disabled={!page}
            onClick={() => change(page - 1)}
          >
            <ChevronLeft size={16} /> 前へ
          </button>
          <span>
            {page + 1} / {max}
          </span>
          <button
            className="button outline"
            aria-label="次へ　記録を進める"
            disabled={page + 1 >= max}
            onClick={() => change(page + 1)}
          >
            次へ <ChevronRight size={16} />
          </button>
        </div>
      )}
    </section>
  )
}
