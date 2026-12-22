import { useState, useMemo, useEffect, useRef } from 'react'
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, BookOpenText } from 'lucide-react'
import { External, SearchBox, normal, github, base } from '../ui.tsx'
import { names } from './entries.tsx'
import {
  type Graded4,
  type Attempt4,
  gradeFourth,
  inGroup4,
  titles4,
  pins4,
  groups4,
} from '../../checks/external/fourth-report.ts'
import type { Group4 } from '../../checks/external/fourth-labels.ts'
import type { Fraction } from '../../checks/external/score.ts'
import raw from '../../checks/external/fourth-observed.jsonl?raw'
import firstReport from '../../checks/external/fourth-report.json' with { type: 'json' }
import type { Known4, knownReport4 } from '../../checks/external/fourth-known.ts'
import { Row4, link4, fourthRoot, retryRoot, state4, type Replay4Info, type Guides } from './fourth-row.tsx'
import './fourth.css'

export const original4: Attempt4[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const firstData = { all: original4.map(gradeFourth), groups: firstReport.groups, advice: firstReport.advice }
const pageSize = 8
type Item4 = Known4 | Graded4
const reviewTabs = [
  { name: 'すべて', take: () => true },
  { name: '誤開始を解消', take: (x: Item4) => 'stopped' in x && x.stopped },
  { name: '判定を追加', take: (x: Item4) => 'recovered' in x && x.recovered },
  { name: '追加案内', take: (x: Item4) => 'added' in x && !!x.added.length },
  { name: '聞き返し', take: (x: Item4) => 'followups' in x && !!x.followups.length },
  { name: '直接の回答なし', take: (x: Item4) => x.after.noDirect },
]
const originalTabs = [
  { name: 'すべて', take: () => true },
  { name: '誤開始', take: ({ after: a }: Graded4) => !a.row.expected.length && a.row.selected.length > 0 },
  { name: '判定不足', take: ({ after: a }: Graded4) => !!a.row.missed.length },
  { name: '案内の差', take: ({ after: a }: Graded4) => !a.guides.exact || a.assigned?.guides === false },
  { name: '直接の回答なし', take: ({ after: a }: Graded4) => a.noDirect },
  { name: '期待あり', take: ({ after: a }: Graded4) => a.requested },
]
const formatted = (r: Fraction) => (r.total ? r.n + ' / ' + r.total : '対象なし')
type GroupReport = (typeof firstReport.groups)['primary']
type RedoGroups = ReturnType<typeof knownReport4>['groups']
type Dataset4 = {
  all: Item4[]
  groups: Record<Group4, GroupReport> | RedoGroups
  advice: Guides
  meta?: Replay4Info
}
function Metrics4({ data, paired, meta }: { data: GroupReport; paired: boolean; meta?: Replay4Info }) {
  const { before: b, after: a } = data
  const origin = meta ? '初見' : '旧版',
    current = meta ? '再検査' : '対象版'
  const previous = meta?.pins.before ?? pins4.reference,
    commit = meta?.pins.after ?? pins4.candidate
  const metrics: [string, Fraction, Fraction, string][] = [
    paired
      ? ['順番も含めて判定が一致', a.pairsOrdered, b.pairsOrdered, '別件を正しく分けた組数']
      : ['必要な判定の一致', a.inScopeExact, b.inScopeExact, '判定が必要な質問のうち'],
    paired
      ? ['案内の割り当てが一致', a.pairedGuidesOrdered, b.pairedGuidesOrdered, '別件ごとの案内を確認']
      : ['不要な判定を開始', a.outOfScopeOpened, b.outOfScopeOpened, '判定が不要な質問のうち'],
    ['判定と案内が両方一致', a.directExact, b.directExact, 'どちらかを期待した質問のうち'],
  ]
  return (
    <>
      <div className="fresh-metrics">
        {metrics.map(([label, now, prev, hint], i) => (
          <div key={label} className={!paired && i === 1 ? 'negative' : ''}>
            <h3>{label}</h3>
            {now.total ? (
              <div className="fresh-ratio">
                <b>{now.n}</b>
                <span>/ {now.total}</span>
                <small>
                  {origin} {formatted(prev)}
                </small>
              </div>
            ) : (
              <div className="fresh-ratio empty-ratio">対象なし</div>
            )}
            <div className="fresh-bar" aria-hidden>
              <i style={{ width: (now.total ? (100 * now.n) / now.total : 0) + '%' }} />
            </div>
            <p>{hint}</p>
          </div>
        ))}
      </div>
      <details className="fresh-method">
        <summary>
          分母と評価方法を確認 <ChevronDown size={16} />
        </summary>
        <p>
          判定は自動で始まった項目の集合で比較します。候補や確認質問は自動開始に含めません。案内は事前に直接役立つと指定したものと比べており、追加の案内すべてが誤りとは限りません。
        </p>
        <table>
          <caption>
            {current}と{origin}の件数
          </caption>
          <thead>
            <tr>
              <th scope="col">検査項目</th>
              <th scope="col">{origin}</th>
              <th scope="col">{current}</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ['開始した中での判定一致', b.exactWhenOpened, a.exactWhenOpened],
                ['表示した案内のうち期待にあるもの', b.guidePrecision, a.guidePrecision],
                ['期待した案内を表示', b.guideRecall, a.guideRecall],
                ['明示した入力の一致', b.factsExplicit.exact, a.factsExplicit.exact],
                ['原問で複数の判定が一致', b.naturalMultiple, a.naturalMultiple],
                ['期待なしで判定・案内・条文を表示せず', b.noUnrequestedRoute, a.noUnrequestedRoute],
              ] as [string, Fraction, Fraction][]
            ).map(([label, prior, now]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{formatted(prior)}</td>
                <td>{formatted(now)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          直接の判定・案内・条文表示がなかったのは{a.noDirectRoute}件です。このうち、判定か案内を期待したのは
          {a.missedDirect}件です。選択肢や聞き返しの先の回答、個別の法解釈や最終金額は採点していません。
        </p>
        <p>
          出典を選んだ実装担当のAIが、初見評価の回答を見る前に期待値を作成しました。専門家の独立評価ではありません。件数の少ない内訳を、任意の質問への正答率として扱うことはできません。
        </p>
        <div className="fresh-links">
          <External href={base + '/tree/' + previous}>
            {origin} {previous.slice(0, 7)}
          </External>
          <External href={base + '/tree/' + commit}>
            {current} {commit.slice(0, 7)}
          </External>
          <External href={github('docs/external-fourth.md')}>出典と事前計画</External>
          <External
            href={github(
              meta ? 'checks/external/fourth-known.jsonl' : 'checks/external/fourth-observed.jsonl',
            )}
          >
            全件の記録
          </External>
          <External href={github(meta ? 'docs/external-fourth-known.md' : 'docs/external-fourth-results.md')}>
            集計と再実行手順
          </External>
        </div>
      </details>
    </>
  )
}
function context4(group: Group4) {
  if (group === 'primary') return '公式FAQ 4出典の合計です。クイズと別件の合成は除きます。'
  if (group === 'traffic') return '自転車と警察の質問から交通安全に絞った内訳です。主集計にも含みます。'
  if (group === 'quiz')
    return '警視庁の正誤問題を使い、論点への案内を確認します。正誤の解答率は測っていません。'
  if (group === 'two' || group === 'mixed')
    return '別々の質問をつないだ合成例です。どの判定や案内が何件目に付いたかも調べます。'
  return '公式FAQ 135問に含まれる出典別の内訳です。'
}

export default function Fourth(props: { group?: string; initial?: string }) {
  return <FourthReview {...props} dataset={firstData} />
}
export function FourthReview({
  group,
  initial,
  dataset: report,
}: {
  group?: string
  initial?: string
  dataset: Dataset4
}) {
  const { all, meta } = report
  const index = useMemo(() => new Map<string, Item4>(all.map((r) => [r.sample.id, r])), [all])
  const tabs = meta ? reviewTabs : originalTabs
  const root = meta ? retryRoot : fourthRoot
  const selected = groups4.find((g) => g === group) ?? 'primary'
  const data = report.groups[selected]
  const groupRows = useMemo(() => all.filter((x) => inGroup4(x.sample, selected)), [selected, all])
  const start = groupRows.findIndex((x) => x.sample.id === initial)
  const [expanded, setExpanded] = useState(start >= 0 ? initial : undefined)
  const [page, next] = useState(start >= 0 ? Math.floor(start / pageSize) : 0)
  const [query, search] = useState('')
  const [tab, choose] = useState(0)
  const top = useRef<HTMLHeadingElement>(null)
  const rows = useMemo(() => {
    const q = normal(query)
    return groupRows.filter(
      (x) =>
        tabs[tab].take(x) &&
        (!q ||
          normal(
            [
              x.sample.id,
              x.sample.title,
              x.sample.tag === 'paired' ? '' : x.sample.source.owner,
              names(x.sample.expected),
              names(x.after.row.selected),
              state4(x.after),
              ...('followups' in x ? x.followups.flatMap((f) => [f.prompt, ...f.choices]) : []),
              ...[...x.sample.guides, ...x.after.guides.selected].map(
                (k) => report.advice.candidate[k as keyof typeof report.advice.candidate]?.title,
              ),
            ].join(' '),
          ).includes(q)),
    )
  }, [tab, query, groupRows, tabs, report])
  const reset = () => {
    next(0)
    setExpanded(undefined)
  }
  function change(p: number) {
    setExpanded(undefined)
    next(p)
    top.current?.focus({ preventScroll: true })
    top.current?.scrollIntoView({ block: 'start' })
  }
  useEffect(() => {
    if (start < 0 || !initial) return
    const t = requestAnimationFrame(() =>
      document.getElementById('detail-' + initial)?.parentElement?.scrollIntoView({ block: 'start' }),
    )
    return () => cancelAnimationFrame(t)
  }, [start, initial])
  const first = page * pageSize
  const warning = !meta && selected === 'primary' && index.get('city-64')
  return (
    <div className="fresh">
      <section className="fresh-summary" aria-label="今回の採点">
        <div className="fresh-toolbar">
          <label>
            設問群
            <select
              value={selected}
              onChange={(e) => {
                window.location.hash = root + '/' + e.currentTarget.value
              }}
            >
              <optgroup label="主集計と内訳">
                {groups4.slice(0, 6).map((g) => (
                  <option key={g} value={g}>
                    {titles4[g]}　{report.groups[g].after.size}問
                  </option>
                ))}
              </optgroup>
              <optgroup label="主集計に含めない参考群">
                {groups4.slice(6).map((g) => (
                  <option key={g} value={g}>
                    {titles4[g]}　{report.groups[g].after.size}
                    {g === 'quiz' ? '問' : '組'}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          <p>{context4(selected)}</p>
        </div>
        <h2 className="fresh-head">
          {titles4[selected]}の{meta ? '再検査' : '検査結果'}
        </h2>
        {meta && (
          <p className="review-context">
            修正に使った既知の設問です。初見での正答率には含めません。{' '}
            <a href={fourthRoot + '/' + selected}>初見の結果へ</a>
          </p>
        )}
        <Metrics4 meta={meta} data={data} paired={selected === 'two' || selected === 'mixed'} />
      </section>
      {meta && 'extra' in data ? (
        <RoutesAfter data={data} group={selected} />
      ) : (
        !meta && (
          <div className="review-to">
            <a href={retryRoot + '/' + selected}>
              同じ設問を修正後の版で再検査した結果 <ArrowRight size={15} />
            </a>
          </div>
        )
      )}
      {warning && (
        <aside className="fresh-callout">
          <div>
            <strong>誤開始25問のうち24問は市民税などの相談です</strong>
            <p>問い合わせ先を聞かれて、給与の試算を始めた例があります。</p>
          </div>
          <a href={link4(warning)}>
            例を見る
            <ArrowRight size={16} />
          </a>
        </aside>
      )}
      {selected === 'traffic' && (
        <aside className="fresh-callout">
          <div>
            <strong>判定対象は2問。どちらも自転車の歩道通行です。</strong>
            <p>
              残りの12問は判定の対象外です。信号機の歴史など、交通違反を判断する必要のない質問も含みます。
            </p>
          </div>
          <a href={link4(index.get('cycle-7')!)}>
            駐輪の例
            <ArrowRight size={16} />
          </a>
        </aside>
      )}
      <section className="fresh-notes">
        <div className="fresh-title">
          <h2 tabIndex={-1} ref={top}>
            1問ずつ確認
          </h2>
          <SearchBox
            placeholder="要約・判定名・記録IDを検索"
            value={query}
            setValue={(v) => {
              search(v)
              reset()
            }}
          />
        </div>
        <div className="fresh-filter" role="group" aria-label="結果で絞り込み">
          {tabs.map((t, i) => (
            <button
              key={t.name}
              type="button"
              onClick={() => {
                choose(i)
                reset()
              }}
              aria-pressed={i === tab}
            >
              {t.name}
              <span>{groupRows.filter(t.take).length}</span>
            </button>
          ))}
        </div>
        <div className="fresh-count">
          <p role="status">
            {rows.length}件
            {rows.length > 0 && '中 ' + (first + 1) + '〜' + Math.min(rows.length, first + pageSize) + '件'}
          </p>
          <p>設問は要約です。原文は出典から確認できます。</p>
        </div>
        {!rows.length && (
          <div className="fresh-none">
            <BookOpenText size={23} />
            <strong>該当する記録がありません</strong>
            <button
              type="button"
              onClick={() => {
                search('')
                choose(0)
                reset()
              }}
            >
              絞り込みを解除
            </button>
          </div>
        )}
        {rows.slice(first, first + pageSize).map((r) => (
          <Row4
            key={r.sample.id}
            item={r}
            meta={meta}
            opened={expanded === r.sample.id}
            index={index}
            advice={report.advice}
            onToggle={() => setExpanded(expanded === r.sample.id ? undefined : r.sample.id)}
          />
        ))}
        {rows.length > pageSize && (
          <div className="fresh-pager">
            <button type="button" disabled={page === 0} onClick={() => change(page - 1)}>
              <ChevronLeft size={17} />
              前へ
            </button>
            <span>
              {page + 1} / {Math.ceil(rows.length / pageSize)}
            </span>
            <button type="button" disabled={first + pageSize >= rows.length} onClick={() => change(page + 1)}>
              次へ
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function RoutesAfter({ data, group }: { data: RedoGroups['primary']; group: Group4 }) {
  const { after: a, extra: e } = data
  const rows = [
    { text: '直接の表示あり', count: a.size - a.noDirectRoute },
    { text: '聞き返し・候補のみ', count: e.choices + e.prompts + e.suggestions },
    { text: '判定・案内・候補なし', count: e.nothing },
  ]
  return (
    <section className="route-review" aria-labelledby="route-review-title">
      <header>
        <h2 id="route-review-title">最初の応答の内訳</h2>
        <p>
          全{a.size}
          {group === 'two' || group === 'mixed' ? '組' : '問'}
        </p>
      </header>
      <div className="route-strip" aria-hidden>
        {rows.map((r) => (
          <i key={r.text} style={{ width: (r.count * 100) / a.size + '%' }} />
        ))}
      </div>
      <dl>
        {rows.map((r) => (
          <div key={r.text}>
            <dt>{r.text}</dt>
            <dd>{r.count}</dd>
          </div>
        ))}
      </dl>
      <p>直接の表示には判定の開始・案内・条文を含みます。相談が解決した割合は測っていません。</p>
      {a.guidePrecision.total > 0 && (
        <div className="new-guidance">
          <strong>事前の期待と一致した案内　{formatted(a.guidePrecision)}</strong>
          <p>
            {e.newAdviceIds ? (
              <>初見後の追加案内{e.newAdviceIds}件も分母に含めました。追加案内の内容は未採点です。</>
            ) : (
              '初見後の追加案内はありません。'
            )}
            {e.oldUnmatched > 0 && 'このほか、事前の期待にない案内が' + e.oldUnmatched + '件あります。'}
          </p>
        </div>
      )}
      {(group === 'primary' || group === 'police') && (
        <p>
          聞き返しの中には質問に合わないものがあります。{' '}
          <a href={retryRoot + '/police/police-31'}>通行方向の例を見る</a>
        </p>
      )}
    </section>
  )
}
