import { useEffect, useState } from 'react'
import { parseCatalog } from '../src/catalog.ts'
import type { CatalogRow } from '../src/catalog.ts'
import {
  ArrowRight,
  BookOpenCheck,
  ChartNoAxesCombined,
  Check,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  FileCheck2,
  ArrowLeftRight,
  ArrowUpRight,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react'
import { Breakdown, rowLink, Segments, Spotlight, StatusLinks } from './distribution.tsx'
import { ContourLines } from './ornament.tsx'
import { statusNames } from '../src/engine.ts'
import { rules, getRule } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { kindNames } from '../src/examples/types.ts'
import { cite } from '../src/source.ts'
import lock from '../data/sources.lock.json' with { type: 'json' }
import mutations from '../checks/mutations.json' with { type: 'json' }
import classifier from '../checks/classifier.json' with { type: 'json' }
import {
  AreaChips,
  Article,
  Empty,
  External,
  Kind,
  MethodNote,
  PageTitle,
  ProofList,
  RefLink,
  SearchBox,
  StatusBadge,
  base,
  github,
  normal,
  number,
  report,
} from './ui.tsx'
import { Scene } from './scene.tsx'
import { References, checkExample } from './evidence.tsx'
import { metricLabel, metricValue } from './metrics.tsx'

const { matrix, proofReport } = report
const verifications = examples.map((e) => {
  const rule = getRule(e.rule)!
  const { decision: d, matches } = checkExample(e)
  const expected = Object.entries(e.expected)
    .map(([k, v]) => metricLabel(e.rule, k) + ' ' + metricValue(e.rule, k, v))
    .join('、')
  const text = normal(
    [e.title, e.id, rule.name, cite(rule.primary).label, e.source?.title, kindNames[e.kind], d.headline].join(
      ' ',
    ),
  )
  return { e, rule, d, matches, text, expected }
})
const ruleMap = new Map<string, Set<string>>()
for (const row of matrix.results) {
  for (const k of row.refs) {
    const law = cite(k).lawId
    if (!ruleMap.has(law)) ruleMap.set(law, new Set())
    ruleMap.get(law)!.add(row.rule)
  }
}
function ruleExample(id: string) {
  return '#case/' + examples.find((e) => e.rule === id)!.id
}
export type ExampleFilters = {
  area: string
  kind: string
  outcome: string
  q: string
  page: number
  anchor?: string
}
export const emptyFilters: ExampleFilters = { area: '', kind: '', outcome: '', q: '', page: 0 }
const batch = 24
const pairs = [
  ['break-eight', 'break-overtime', '休憩時間', '1分の残業で変わる？', '8時間', '8時間1分', 'clock'],
  ['wage-tokyo-before', 'wage-tokyo', '東京都の最低賃金', '同じ時給で翌日は？', '9月30日', '10月1日', 'wage'],
  ['building-short', 'building-year', '建物の賃貸借', '契約期間が1年なら？', '11か月', '12か月', 'house'],
] as const
function Comparisons() {
  return (
    <section className="experiments">
      <h2>
        <ArrowLeftRight size={17} />
        条件をひとつ変えて比較
      </h2>
      <div className="pair-grid">
        {pairs.map(([before, after, label, title, a, b, art]) => (
          <a className={'study ' + art + '-study'} key={before} href={'#pair/' + before + '/' + after}>
            <span className="study-label">
              {label}
              <ArrowUpRight size={17} />
            </span>
            <strong>{title}</strong>
            <span className="study-change">
              {a}
              <ArrowRight size={15} />
              {b}
            </span>
            <Scene art={art} />
          </a>
        ))}
      </div>
    </section>
  )
}
export function Examples({
  filters,
  set,
}: {
  filters: ExampleFilters
  set: (filters: ExampleFilters) => void
}) {
  const { area, kind, outcome, q, page } = filters
  const filtered = Boolean(area || kind || outcome || q)
  const selected = verifications.filter(
    ({ rule, e, text, d }) =>
      (!area || rule.area === area) &&
      (!kind || (kind === 'sources' ? !!e.source : kind === e.kind)) &&
      (!outcome || d.status === outcome) &&
      text.includes(normal(q)),
  )
  const pages = Math.ceil(selected.length / batch)
  const shown = selected.slice(batch * page, batch * (page + 1))
  const update = (change: Partial<ExampleFilters>) =>
    set({ ...filters, page: 0, anchor: undefined, ...change })
  function go(page: number) {
    update({ page })
    const region = document.getElementById('sample-list')
    region?.focus({ preventScroll: true })
    region?.scrollIntoView({ block: 'start' })
  }
  useEffect(() => {
    if (!filters.anchor) return
    const frame = requestAnimationFrame(() => {
      const row = document.getElementById('sample-' + filters.anchor)
      row?.scrollIntoView({ block: 'center' })
      row?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div className="library">
      <PageTitle title="事例集">
        <div className="library-count">
          <span>
            <b>{examples.length}</b> 件
          </span>
          <i />
          出典あり <b>{examples.filter((e) => e.source).length}</b> 件
        </div>
      </PageTitle>
      <Comparisons />
      <section className="filter-zone" aria-label="事例を絞り込む">
        <div className="facet-search">
          <SearchBox value={q} setValue={(q) => update({ q })} placeholder="事例・ルール・法令名で検索" />
          <select aria-label="事例の種類" value={kind} onChange={(e) => update({ kind: e.target.value })}>
            <option value="">すべての種類</option>
            <option value="sources">出典のある事例</option>
            {Object.entries(kindNames).map(([k, l]) => (
              <option key={k} value={k}>
                {l}（{examples.filter((x) => x.kind === k).length}）
              </option>
            ))}
          </select>
          <select
            aria-label="判定結果で絞り込む"
            value={outcome}
            onChange={(e) => update({ outcome: e.target.value })}
          >
            <option value="">すべての判定結果</option>
            {Object.entries(statusNames).map(
              ([s, l]) =>
                verifications.some((x) => x.d.status === s) && (
                  <option key={s} value={s}>
                    {l}（{verifications.filter((x) => x.d.status === s).length}）
                  </option>
                ),
            )}
          </select>
        </div>
        <div className="filter-bar">
          <AreaChips area={area} onChange={(area) => update({ area })} />
          {filtered && (
            <button className="clear-query plain" onClick={() => set(emptyFilters)}>
              <RotateCcw size={14} />
              絞り込みを解除
            </button>
          )}
        </div>
      </section>
      <section className="sample-list" tabIndex={-1} id="sample-list" aria-label="事例の一覧">
        <div className="list-heading">
          <strong aria-live="polite">
            {selected.length} 件
            {selected.length > batch && (
              <span>
                （{page * batch + 1}〜{page * batch + shown.length} 件目）
              </span>
            )}
          </strong>
          {pages > 1 && (
            <div className="page-controls">
              <button type="button" aria-label="前の24件" disabled={!page} onClick={() => go(page - 1)}>
                <ChevronLeft size={17} />
              </button>
              <span>
                {page + 1} / {pages}
              </span>
              <button
                type="button"
                aria-label="次の24件"
                disabled={page + 1 === pages}
                onClick={() => go(page + 1)}
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </div>
        {selected.length > 0 ? (
          <div className="panel catalog">
            <div className="sample-head" aria-hidden="true">
              <span>事例・ルール</span>
              <span>種類</span>
              <span>判定結果</span>
              <span>期待値</span>
            </div>
            {shown.map(({ e, d, rule, matches, expected }) => (
              <a
                href={'#case/' + e.id}
                key={e.id}
                id={'sample-' + e.id}
                onClick={() => set({ ...filters, anchor: e.id })}
                className="sample-card"
              >
                <div className="sample-name">
                  <h2>{e.title}</h2>
                  <span>
                    {rule.area}
                    <i />
                    {rule.name}
                  </span>
                </div>
                <Kind e={e} />
                <div className="sample-result">
                  <StatusBadge value={d.status} />
                  <span>{d.headline}</span>
                </div>
                <span
                  className={'sample-check ' + (matches ? 'good' : 'red-text')}
                  title={expected || statusNames[e.status]}
                >
                  {matches ? <Check size={15} /> : <TriangleAlert size={15} />}
                  <span className="sr-only">期待値と</span>
                  {matches ? '一致' : '不一致'}
                </span>
                <ChevronRight className="sample-open" size={17} />
              </a>
            ))}
            {pages > 1 && (
              <div className="pagination">
                <button className="button outline" disabled={!page} onClick={() => go(page - 1)}>
                  <ChevronLeft size={15} />
                  前へ
                </button>
                <span>
                  {page + 1} / {pages}
                </span>
                <button className="button outline" disabled={page + 1 === pages} onClick={() => go(page + 1)}>
                  次へ
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
        ) : (
          <Empty title="該当する事例はありません" detail="キーワードを減らすか、絞り込みを変えてください。" />
        )}
      </section>
    </div>
  )
}
function RuleResults({ focused }: { focused?: string }) {
  const [area, setArea] = useState(''),
    [ref, setRef] = useState(''),
    [q, setQ] = useState('')
  const rows = matrix.results.filter((x) => {
    const r = getRule(x.rule)!
    return (
      (!area || r.area === area) &&
      normal([r.name, r.id, cite(r.primary).label].join(' ')).includes(normal(q))
    )
  })
  useEffect(() => {
    if (!focused) return
    const frame = requestAnimationFrame(() => {
      const item = document.getElementById('check-' + focused)
      item?.scrollIntoView({ block: 'start' })
      item?.querySelector('summary')?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [focused])
  return (
    <>
      <div className="section-line check-intro">
        <h2>ルール別の検査</h2>
        <Spotlight />
      </div>
      <p className="muted check-sub">
        件数は自動生成した入力の数です。入力エラーや個別確認も、期待どおりの判定なら一致に含めます。
      </p>
      <div className="check-filters">
        <AreaChips area={area} onChange={setArea} />
        <SearchBox value={q} setValue={setQ} placeholder="ルール名・法令名で絞り込む" />
      </div>
      {rows.length > 0 ? (
        <>
          <Breakdown rows={rows} />
          <div className="table-title">
            <span>分野</span>
            <span>ルール</span>
            <span className="mix-heading">判定の内訳</span>
            <span>検査件数</span>
          </div>
          {rows.map((x) => {
            const r = getRule(x.rule)!
            return (
              <details key={x.rule} className="test-row" id={'check-' + r.id} open={focused === r.id}>
                <summary>
                  <span className="meta">{r.area}</span>
                  <strong>{r.name}</strong>
                  <Segments values={x.counts} />
                  <b>{number(x.rows)}</b>
                  <ChevronRight size={16} />
                </summary>
                <div className="row-content">
                  <p>{x.method}</p>
                  <StatusLinks meta={x} />
                  <div className="actions">
                    <a className="button primary" href={rowLink(x, 1)}>
                      1行目を再現
                      <ArrowRight size={15} />
                    </a>
                    <a className="button outline" href={ruleExample(r.id)}>
                      事例で試す
                    </a>
                    <External href={github('checks/scenarios.ts')}>検査コード</External>
                  </div>
                  <div className="ref-list">
                    {x.refs.map((k) => (
                      <RefLink id={k} key={k} open={setRef} />
                    ))}
                  </div>
                </div>
              </details>
            )
          })}
        </>
      ) : (
        <Empty title="該当するルールがありません" detail="分野を変えるか、検索する語を短くしてください。" />
      )}
      {ref && <Article id={ref} close={() => setRef('')} />}
      <div className="foot-line">
        <External href={github('checks/README.md')}>検査の方法と限界</External>
        <External href={github('checks/matrix.json')}>全件の集計 JSON</External>
      </div>
    </>
  )
}
function MutationResults() {
  return (
    <>
      <h2>誤った変更を検出できるか</h2>
      <p>
        意図的に条件式などを変更し、事例の期待値がずれることを確認しました。{mutations.length}種類の変更のうち{' '}
        {mutations.filter((m) => m.caught.length).length}種類を検出しました。
      </p>
      <MethodNote text="各行で変更前後の式と、誤りを検出した事例を確認できます。この検査で見つけられない不具合もあります。" />
      {mutations.map((m) => (
        <details key={m.title} className="mutation-row">
          <summary>
            {m.title}
            <span>{m.caught.length}件で検出</span>
          </summary>
          <div className="row-content">
            <p>元の記述</p>
            <code>{m.before}</code>
            <p>誤った変更</p>
            <code>{m.after}</code>
            {m.caught.map((id) => (
              <a className="text-link" key={id} href={'#case/' + id}>
                {examples.find((e) => e.id === id)?.title}
                <ChevronRight size={15} />
              </a>
            ))}
          </div>
        </details>
      ))}
      <div className="foot-line">
        <External href={github('scripts/mutations.ts')}>実験コード</External>
        <External href={github('checks/mutations.json')}>集計 JSON</External>
      </div>
    </>
  )
}
function RouterResults() {
  const { challenge, single, outside, multiple } = classifier
  return (
    <>
      <h2>質問から論点を探す精度</h2>
      <p>
        {classifier.source}{' '}
        分類は関連するルールの候補を出します。法律の判定を行うのは、入力条件を受け取った後の決定論的なコードです。
      </p>
      <div className="router-grid">
        <div>
          <strong>
            {single.first} / {single.total}
          </strong>
          <p>単一の論点で先頭候補が一致</p>
          <small>うち {single.abstained} 件で候補の選択を要求</small>
        </div>
        <div>
          <strong>
            {multiple.clarified} / {multiple.total}
          </strong>
          <p>複数の論点で確認を要求</p>
        </div>
        <div>
          <strong>
            {outside.rejected} / {outside.total}
          </strong>
          <p>範囲外の質問を保留</p>
        </div>
        <div>
          <strong>
            {challenge.first} / {challenge.inScope}
          </strong>
          <p>追加の言い換えで先頭候補が一致</p>
          <small>
            追加の範囲外は {challenge.rejected} / {challenge.outside} 件を保留
          </small>
        </div>
      </div>
      <h3>想定と一致しなかった質問</h3>
      {classifier.errors.challenge.map((x) => (
        <div className="mistake" key={x.question}>
          <strong>「{x.question}」</strong>
          <p>
            想定した論点は「{getRule(x.id)?.name}」。
            {x.top ? '先頭候補は「' + getRule(x.top)?.name + '」。' : '候補を出せず保留しました。'}
          </p>
          <a className="text-link" href={ruleExample(x.id)}>
            想定した事例を開く
            <ChevronRight size={15} />
          </a>
        </div>
      ))}
      <div className="foot-line">
        <External href={github('docs/classifier.md')}>分類方法</External>
        <External href={github('checks/questions.ts')}>評価用の質問</External>
      </div>
    </>
  )
}
const sections = ['組合せ検査', 'Lean 証明', '誤りの検出', '質問の分類']
export function Results({ focused }: { focused?: string }) {
  const [tab, setTab] = useState(0)
  const [proofRule, setProofRule] = useState('')
  const passed = verifications.filter((v) => v.matches).length
  return (
    <>
      <PageTitle title="検証レポート">
        <External href={base + '/actions'} className="button outline">
          <CodeXml size={16} />
          CI の実行履歴
        </External>
      </PageTitle>
      <div className="stat-grid">
        <ContourLines />
        <div className="panel stat">
          <span>
            <ChartNoAxesCombined size={18} />
            組合せ検査
          </span>
          <b>
            {number(matrix.overall)}
            <small>件</small>
          </b>
          <p>{rules.length}ルールの期待値照合</p>
        </div>
        <div className="panel stat">
          <span>
            <FileCheck2 size={18} />
            事例の再計算
          </span>
          <b>
            {passed}
            <small> / {examples.length} 件</small>
          </b>
          <p>状態と指定した値が一致</p>
        </div>
        <div className="panel stat">
          <span>
            <ShieldCheck size={18} />
            Lean での証明
          </span>
          <b>
            {proofReport.theorems}
            <small>定理</small>
          </b>
          <p>{number(proofReport.rows)}件の実装照合</p>
        </div>
        <div className="panel stat">
          <span>
            <BookOpenCheck size={18} />
            法令の根拠
          </span>
          <b>
            {lock.laws}
            <small>法令</small>
          </b>
          <p>{lock.paragraphs}項を抜粋して保存</p>
        </div>
      </div>
      <section className="panel results-panel">
        <div className="tabs" role="group" aria-label="検証の種類">
          {sections.map((s, i) => (
            <button key={s} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {s}
            </button>
          ))}
        </div>
        <div className="report-content">
          {tab === 0 ? (
            <RuleResults focused={focused} />
          ) : tab === 1 ? (
            <>
              <h2>Lean {proofReport.version} で証明した性質</h2>
              <p>
                定理のリンクから、前提と結論を含む証明を読めます。別に、Lean と TypeScript
                の出力を有限の入力で照合しました。
              </p>
              <div className="proof-select">
                <label htmlFor="proof-rule">検証したルール</label>
                <select id="proof-rule" value={proofRule} onChange={(e) => setProofRule(e.target.value)}>
                  <option value="">すべて（{rules.length}ルール）</option>
                  {[...new Set(rules.map((r) => r.area))].map((area) => (
                    <optgroup label={area} key={area}>
                      {rules
                        .filter((r) => r.area === area)
                        .map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
                {proofRule && (
                  <a href={'#rule/' + proofRule}>
                    判定画面へ <ArrowRight size={14} />
                  </a>
                )}
              </div>
              <ProofList id={proofRule || undefined} />
              <External href={github('proofs/results.json')}>照合結果とハッシュ</External>
            </>
          ) : tab === 2 ? (
            <MutationResults />
          ) : (
            <RouterResults />
          )}
        </div>
      </section>
      <References />
      <p className="hash">判定コード SHA-256　{__ENGINE__}</p>
    </>
  )
}

const lawStatus: Record<string, string> = {
  CurrentEnforced: '施行中',
  Repeal: '廃止',
  PreviousEnforced: '過去の版',
  UnEnforced: '未施行',
}
const limit = 20
let cache: CatalogRow[] | undefined
async function getCatalog() {
  if (cache) return cache
  const response = await fetch('./data/catalog.jsonl')
  if (!response.ok) throw Error()
  const raw = await response.arrayBuffer()
  if (crypto.subtle) {
    const sha = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', raw)), (x) =>
      x.toString(16).padStart(2, '0'),
    ).join('')
    if (sha !== lock.catalogSha256) throw Error()
  }
  const rows = parseCatalog(new TextDecoder().decode(raw))
  if (rows.length !== lock.catalogRows) throw Error()
  cache = rows
  return rows
}
export function Laws() {
  const [rows, setRows] = useState(cache)
  const [q, setQ] = useState(''),
    [filter, setFilter] = useState('coded'),
    [page, setPage] = useState(0)
  const [error, setError] = useState(false),
    [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    getCatalog()
      .then((x) => {
        if (active) setRows(x)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [attempt])
  const term = normal(q)
  const matches = (rows ?? []).filter(
    ([id, name, num, group, status, , alias]) =>
      (filter === 'all' || (filter === 'coded' ? ruleMap.has(id) : status === filter)) &&
      (!term || normal([name, num, id, alias, group].join(' ')).includes(term)),
  )
  const pages = Math.ceil(matches.length / limit)
  return (
    <>
      <PageTitle
        title="法令索引"
        description={
          'e-Gov の索引 ' + number(lock.catalogRows) + ' 件を検索できます。廃止・未施行なども含みます。'
        }
      >
        <External href={github('data/README.md')}>法令の取得方法</External>
      </PageTitle>
      <div className="panel filters">
        <div className="filters-top">
          <SearchBox
            value={q}
            setValue={(v) => {
              setQ(v)
              setPage(0)
            }}
            placeholder="法令名・略称・法令番号・法令 ID で検索"
          />
          <select
            aria-label="法令の対象"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value)
              setPage(0)
            }}
          >
            <option value="coded">判定に使用（{ruleMap.size}法令）</option>
            <option value="all">索引の全件</option>
            {Object.entries(lawStatus).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <p className="small muted">
          判定に使用するのは {ruleMap.size}{' '}
          法令の一部の条項です。「索引の全件」では原文を参照できる法令も探せます。
        </p>
      </div>
      {error ? (
        <div className="empty">
          <p>索引を読み込めませんでした。通信またはデータの版を確認してください。</p>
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
      ) : !rows ? (
        <div className="empty" role="status">
          索引を読み込み中…
        </div>
      ) : (
        <>
          <div className="list-heading">
            <strong aria-live="polite">{number(matches.length)}件</strong>
            {filter === 'coded' && (
              <button
                className="plain"
                onClick={() => {
                  setFilter('all')
                  setPage(0)
                }}
              >
                索引の全件から探す
                <ArrowRight size={14} />
              </button>
            )}
          </div>
          {!matches.length ? (
            <Empty title="該当する法令はありません" detail="検索する語か、対象の絞り込みを変えてください。" />
          ) : (
            <div className="panel law-list">
              {matches
                .slice(page * limit, (page + 1) * limit)
                .map(([id, name, num, group, status, rev, alias]) => {
                  const linked = Array.from(ruleMap.get(id) ?? [])
                  return (
                    <div className="law-row" key={id}>
                      <div>
                        <div className="meta">
                          {group}　{num}　{lawStatus[status ?? ''] ?? '状態未記載'}
                        </div>
                        <h2>{name}</h2>
                        {alias && alias !== name && <span className="small muted">略称　{alias}</span>}
                        {linked.length ? (
                          <div className="ref-list">
                            {linked.map((k) => (
                              <a key={k} href={ruleExample(k)} className="ref-link">
                                {getRule(k)?.name}
                                <ChevronRight size={14} />
                              </a>
                            ))}
                          </div>
                        ) : (
                          <p className="small muted">原文参照のみ</p>
                        )}
                      </div>
                      <External
                        href={
                          'https://laws.e-gov.go.jp/law/' +
                          id +
                          (rev?.startsWith(id + '_') ? '/' + rev.slice(id.length + 1) : '')
                        }
                      >
                        e-Gov
                      </External>
                    </div>
                  )
                })}
            </div>
          )}
          {pages > 1 && (
            <div className="pagination">
              <button
                className="button outline"
                disabled={page === 0}
                onClick={() => {
                  setPage(page - 1)
                  window.scrollTo(0, 0)
                }}
              >
                <ChevronLeft size={16} />
                前へ
              </button>
              <span>
                {page + 1} / {pages}
              </span>
              <button
                className="button outline"
                disabled={page + 1 === pages}
                onClick={() => {
                  setPage(page + 1)
                  window.scrollTo(0, 0)
                }}
              >
                次へ
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}
