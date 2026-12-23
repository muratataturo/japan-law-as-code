import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpenCheck,
  ChartNoAxesCombined,
  ScanSearch,
  Check,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  FileCheck2,
  MessagesSquare,
  ArrowLeftRight,
  ArrowUpRight,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react'
import { Breakdown, rowLink, Segments, Spotlight, StatusLinks } from './distribution.tsx'
import { ContourLines } from './ornament.tsx'
import { statusNames, type Status } from '../src/engine.ts'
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
import { ReadingLink } from './field-review.tsx'
import { ConsultProofs } from './consult/proofs.tsx'
import { consultProofs, proofTotals } from '../checks/consult-proofs.ts'
import { Scene } from './scene.tsx'
import { References, checkExample } from './evidence.tsx'
import { metricLabel, metricValue } from './metrics.tsx'

const { matrix, proofReport } = report
function verifyExamples() {
  return examples.map((e) => {
    const rule = getRule(e.rule)!
    const { decision: d, matches } = checkExample(e)
    const expected = Object.entries(e.expected)
      .map(([k, v]) => metricLabel(e.rule, k) + ' ' + metricValue(e.rule, k, v))
      .join('、')
    const text = normal(
      [
        e.title,
        e.id,
        rule.name,
        ...d.refs.map((k) => cite(k).label),
        e.source?.title,
        kindNames[e.kind],
        d.headline,
      ].join(' '),
    )
    return { e, rule, d, matches, text, expected }
  })
}
// Immutable, bundled examples. Delay the browser-side replay until a view
// needs it and reuse it across that view's filters and subsequent visits.
let cache: ReturnType<typeof verifyExamples> | undefined
function verifiedExamples() {
  return (cache ??= verifyExamples())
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
  const verifications = verifiedExamples()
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
      <a href="#results/readings" className="library-studies text-link">
        <BookOpenCheck size={16} /> 公表資料と仮定を見比べる <ArrowRight size={16} />
      </a>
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
function RuleCheck({
  x,
  initial,
  setRef,
}: {
  x: (typeof matrix.results)[number]
  initial: boolean
  setRef: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(initial)
  const r = getRule(x.rule)!
  return (
    <details
      className="test-row"
      id={'check-' + r.id}
      open={expanded}
      onToggle={(e) => setExpanded(e.currentTarget.open)}
    >
      <summary>
        <span className="meta">{r.area}</span>
        <strong>{r.name}</strong>
        <Segments values={x.counts} />
        <b>{number(x.rows)}</b>
        <ChevronRight size={16} />
      </summary>
      {expanded && (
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
            <External href={github(x.source)}>検査コード</External>
          </div>
          <div className="ref-list">
            {x.refs.map((k) => (
              <RefLink id={k} key={k} open={setRef} />
            ))}
          </div>
        </div>
      )}
    </details>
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
          {rows.map((x) => (
            <RuleCheck key={x.rule} x={x} initial={focused === x.rule} setRef={setRef} />
          ))}
        </>
      ) : (
        <Empty title="該当するルールがありません" detail="分野を変えるか、検索する語を短くしてください。" />
      )}
      {ref && <Article id={ref} close={() => setRef('')} />}
      <div className="foot-line">
        <External href={github('docs/coverage.md')}>条文・実装・証明の対応表</External>
        <External href={github('checks/README.md')}>検査の方法と限界</External>
        <External href={github('checks/matrix.json')}>全件の集計 JSON</External>
      </div>
    </>
  )
}
function RuleFilter({ mode, id }: { mode: 'proofs' | 'mutations'; id: string }) {
  return (
    <div className="proof-select">
      <label htmlFor={mode + '-rule'}>{mode === 'proofs' ? '検証したルール' : '誤りを検出したルール'}</label>
      <select
        id={mode + '-rule'}
        value={id}
        onChange={(e) => {
          location.hash = '#results/' + mode + (e.target.value ? '/' + e.target.value : '')
        }}
      >
        <option value="">
          すべて（{rules.length}ルール{mode === 'proofs' ? '＋相談の計算' : ''}）
        </option>
        {mode === 'proofs' && (
          <optgroup label="相談で組み合わせた計算">
            {consultProofs.map((g) => (
              <option value={g.id} key={g.id}>
                {g.name}
              </option>
            ))}
          </optgroup>
        )}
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
      {id && getRule(id) && (
        <a href={'#rule/' + id}>
          判定画面へ <ArrowRight size={14} />
        </a>
      )}
    </div>
  )
}
const detectedRules = new Set(mutations.flatMap((m) => m.differences.map((d) => d.rule)))
function MutationResults({ id }: { id: string }) {
  const shown = mutations
    .map((m) => ({ ...m, differences: m.differences.filter((d) => !id || id === d.rule) }))
    .filter((m) => !id || m.differences.length > 0)
  return (
    <>
      <h2>誤った変更を検出できるか</h2>
      <p>
        判定コードのコピーに誤りを一つずつ入れました。{mutations.length}種類のうち{' '}
        <b>{mutations.filter((m) => m.caught.length).length}種類</b> を検出。{rules.length}ルールのうち{' '}
        <b>{detectedRules.size}ルール</b> で、事例の期待値と異なる結果が出ました。
      </p>
      <MethodNote text="事例の判定区分か指定した出力値が変わると検出とします。ここで試した変更以外の誤りは見逃す可能性があります。" />
      <RuleFilter mode="mutations" id={id} />
      <div className="witness-count">
        {shown.length}種類の変更　·　差が出た事例{' '}
        {new Set(shown.flatMap((m) => m.differences.map((d) => d.id))).size}件
      </div>
      {shown.map((m, i) => (
        <details key={id + '-' + m.title} className="mutation-row" open={!!id && i === 0}>
          <summary>
            <ChevronRight size={17} />
            <strong>{m.title}</strong>
            <span>{m.differences.length}件で検出</span>
          </summary>
          <div className="row-content">
            <div className="witness-list">
              {m.differences.map((d) => {
                const vals = d.values.map((v) => ({
                  label: metricLabel(d.rule, v.key),
                  expected: v.expected === null ? '出力なし' : metricValue(d.rule, v.key, v.expected),
                  actual: v.actual === null ? '出力なし' : metricValue(d.rule, v.key, v.actual),
                }))
                if (d.status.expected !== d.status.actual)
                  vals.unshift({
                    label: '判定区分',
                    expected: statusNames[d.status.expected as Status],
                    actual: statusNames[d.status.actual as Status],
                  })
                return (
                  <article key={d.id} className="witness">
                    <a className="text-link" href={'#case/' + d.id}>
                      {examples.find((e) => e.id === d.id)?.title}
                      <ArrowUpRight size={15} />
                    </a>
                    <table aria-label={(getRule(d.rule)?.name ?? '') + 'の出力の差'}>
                      <thead>
                        <tr>
                          <th scope="col">項目</th>
                          <th scope="col">期待値</th>
                          <th scope="col">変更後</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vals.map((v) => (
                          <tr key={v.label}>
                            <th scope="row">{v.label}</th>
                            <td>{v.expected}</td>
                            <td>{v.actual}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </article>
                )
              })}
            </div>
            <div className="witness-code">
              <div>
                元の記述<code>{m.before}</code>
              </div>
              <div>
                誤った変更<code>{m.after}</code>
              </div>
            </div>
            <External href={github('src/rules/' + m.file + '.ts')}>実装を読む</External>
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
            {x.id ? '想定した論点は「' + getRule(x.id)?.name + '」。' : '想定では候補を出さずに保留します。'}
            {x.top ? '先頭候補は「' + getRule(x.top)?.name + '」。' : '候補を出せず保留しました。'}
          </p>
          {x.id && (
            <a className="text-link" href={ruleExample(x.id)}>
              想定した事例を開く
              <ChevronRight size={15} />
            </a>
          )}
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
const reportPaths = ['#results', '#results/proofs', '#results/mutations', '#results/classifier']
export function Results({ fragment }: { fragment: string }) {
  const [, section, id] = fragment.split('/')
  const focused = section === 'rule' && getRule(id) ? id : undefined
  const tab = Math.max(0, reportPaths.indexOf('#results/' + section))
  const group = tab === 1 && consultProofs.some((g) => g.id === id)
  const filter = id && (group || getRule(id)) ? id : ''
  const passed = verifiedExamples().filter((v) => v.matches).length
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
          <a className="go-audit" href="#results/audit">
            公開ログを一括照合
            <ArrowRight size={14} />
          </a>
        </div>
        <div className="panel stat">
          <span>
            <ShieldCheck size={18} />
            Lean での証明
          </span>
          <b>
            {proofTotals.theorems}
            <small>定理</small>
          </b>
          <p>{number(proofTotals.rows)}行の実装照合</p>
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
      <div className="report-resources">
        <ReadingLink />
        <a className="unknown-gate" href="#results/unknown/eighth-confirm">
          <ScanSearch size={27} />
          <span>
            <strong>初めて見る質問での評価</strong>
            <small>
              初回393問と、別資料159問の成績を分け、見落としや取り違えを根拠と一緒に確認できます。
            </small>
          </span>
          <ArrowRight size={17} />
        </a>
        <a className="intake-gate" href="#results/compound">
          <ArrowLeftRight size={26} />
          <span>
            <strong>複合質問の検査</strong>
            <small>一つの質問から拾ったテーマと最初の聞き返しを確かめます。</small>
          </span>
          <ArrowRight size={17} />
        </a>
        <a className="trace-gate" href="#results/consult">
          <MessagesSquare size={29} />
          <span>
            <strong>相談の検査記録</strong>
            <small>質問の順番と回答、保留や入力エラーの理由を確認します。</small>
          </span>
          <ArrowRight size={17} />
        </a>
      </div>
      <section className="panel results-panel">
        <div className="tabs" role="group" aria-label="検証の種類">
          {sections.map((s, i) => (
            <button
              key={s}
              aria-pressed={tab === i}
              onClick={() => {
                location.hash = reportPaths[i]
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="report-content">
          {tab === 0 ? (
            <RuleResults key={focused} focused={focused} />
          ) : tab === 1 ? (
            <>
              <h2>Lean {proofReport.version} で証明した性質</h2>
              <p>
                定理のリンクから、前提と結論を含む証明を読めます。別に、Lean と TypeScript
                の出力を有限の入力で照合しました。
              </p>
              <RuleFilter mode="proofs" id={filter} />
              <ConsultProofs filter={filter} />
              {!group && (
                <>
                  {!filter && (
                    <h3>
                      個別ルールの計算（{proofReport.theorems}定理・{number(proofReport.rows)}行を照合）
                    </h3>
                  )}
                  <ProofList id={filter || undefined} />
                  <External href={github('proofs/results.json')}>個別ルールの照合結果とハッシュ</External>
                </>
              )}
            </>
          ) : tab === 2 ? (
            <MutationResults id={filter} />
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
