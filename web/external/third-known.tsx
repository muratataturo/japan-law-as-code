import { useRef } from 'react'
import { ArrowUpRight, ArrowDown, ChevronDown, Info, MoveRight } from 'lucide-react'
import { Entries, names, type Filter } from './entries.tsx'
import { External, base, github, downloadJson } from '../ui.tsx'
import { original3, type Advice3 } from '../../checks/external/third-report.ts'
import { reviewRows, type Retry3, type Known3, type Proofs3 } from '../../checks/external/third-known.ts'
import {
  originalRows,
  choices,
  counts,
  GroupSwitch,
  Detail,
  exampleIds,
  root,
  knownRoot,
  route,
  type Group,
} from './third.tsx'
import raw from '../../checks/external/third-known.jsonl?raw'
import report from '../../checks/external/third-known-report.json' with { type: 'json' }
import first from '../../checks/external/third-report.json' with { type: 'json' }
import './third-known.css'

const readings: Retry3[] = raw
  .trimEnd()
  .split('\n')
  .map((x) => JSON.parse(x))
const all = reviewRows(originalRows, readings, report.introduced)
const index = new Map(all.map((x) => [x.sample.id, x]))
const item = (id: string) => index.get(id)!
const advice: Advice3 = report.advice
const old: Advice3 = first.advice.candidate
const sources: Proofs3 = report.sources
const stats = (g: Group) => (g === 'main' ? report.main : g === 'pairs' ? report.pairs : report.groups[g])
const filters: Filter[] = [
  ['すべて', () => true],
  ['誤開始を解消', (x) => item(x.id).stopped],
  ['取りこぼしを解消', (x) => item(x.id).recovered],
  ['計算対象', (x) => !!x.expected.length],
  ['追加した案内', (x) => !!item(x.id).added.length],
  ['案内の不足', (x) => !!item(x.id).after.guides.missed.length],
  ['聞き返し', (x) => !!x.followup],
  ['計算・案内・条文なし', (x) => item(x.id).after.noDirect],
  ['値を採点', (x) => !!item(x.id).after.facts.length],
]
const byGroup: Partial<Record<Group, string[]>> = {
  main: ['work-16', 'tax-3', 'family-212'],
  tax: ['tax-3', 'tax-32', 'tax-44'],
}
function status(r: Known3) {
  if (r.after.guides.missed.length) return '案内の不足'
  if (r.followups.length) return '選択肢で聞き返し'
  if (r.after.facts.length) return '入力の変化'
  if (r.recovered) return r.sample.tag === 'paired' ? '割り当てを修正' : '取りこぼしを解消'
  if (r.added.length) return '追加した案内'
  if (r.stopped) return '誤開始を解消'
  if (r.after.noDirect) return '案内なし'
  return r.after.article ? '条文照会' : '初見から一致'
}
function save(part: Known3[], group: Group) {
  const selected = (source: Advice3, ids: string[]) =>
    Object.fromEntries([...new Set(ids)].map((id) => [id, source[id]]))
  const after = selected(
    advice,
    part.flatMap((r) => [...r.after.guides.selected, ...r.sample.guides]),
  )
  const before = selected(
    old,
    part.flatMap((r) => [...r.before.guides.selected, ...r.sample.guides]),
  )
  const urls = new Set(Object.values(after).flatMap((a) => a.sources.map((s) => s.url)))
  downloadJson(
    {
      format: report.format,
      group,
      stats: stats(group),
      pins: report.pins,
      hashesOfFullFiles: report.hashes,
      rows: part.map(({ sample: { reference, candidate, ...x }, added, followups }) => ({
        ...x,
        before: reference,
        after: candidate,
        added,
        followups,
      })),
      advice: { before, after },
      sources: Object.fromEntries([...urls].map((u) => [u, sources[u]])),
    },
    'ask-third-known-' + group,
  )
}

function Summary({ group, select }: { group: Group; select: (name: string) => void }) {
  const { before: b, after: a, extra: e } = stats(group)
  const paired = !!a.pairsOrdered.total
  const comparison = paired
    ? ([
        ['別件の順序まで一致', b.pairsOrdered, a.pairsOrdered],
        ['テーマの集合が一致', b.inScopeExact, a.inScopeExact],
      ] as const)
    : ([
        ['計算対象で一致', b.inScopeExact, a.inScopeExact],
        ['対象外で誤開始', b.outOfScopeOpened, a.outOfScopeOpened],
        ['開始したうち一致', b.exactWhenOpened, a.exactWhenOpened],
        ['期待した案内を表示', b.guideRecall, a.guideRecall],
        ['出した案内が一致', b.guidePrecision, a.guidePrecision],
      ] as const)
  const direct = a.size - a.noDirectRoute
  return (
    <>
      <section className="panel review-summary" aria-label="第3回の初見と再検査の比較">
        <div>
          <div className="review-title">
            <h2>計算・案内・条文なし</h2>
            <small>再検査</small>
          </div>
          <div className="review-value">
            <b>{a.noDirectRoute}</b> / {a.size} 問<span>初見 {b.noDirectRoute} 問</span>
          </div>
          <div className="review-bar" aria-hidden>
            <span style={{ width: (100 * direct) / a.size + '%' }} />
          </div>
          <div className="review-legend">
            <span>直接の応答あり {direct}問</span>
            <span>なし {a.noDirectRoute}問</span>
          </div>
          <p>
            {e.nothing}問は具体的な聞き返しや候補もありません。
            {e.questions > 0 && '別の' + e.questions + '問では、回答に必要な条件を聞き返しました。'}
          </p>
          {a.noDirectRoute > 0 && (
            <button className="text-link" onClick={() => select('計算・案内・条文なし')}>
              案内のない{a.noDirectRoute}問を見る <ArrowDown size={15} aria-hidden />
            </button>
          )}
        </div>
        <div>
          <table aria-label="初見と修正後の件数">
            <thead>
              <tr>
                <th scope="col">判定の内訳</th>
                <th scope="col">初見</th>
                <th scope="col">再検査</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([label, before, after]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{before.total ? counts(before) : '—'}</td>
                  <td>{after.total ? counts(after) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {paired
              ? '原問をつないだ検査です。原問との重複を避けて別に集計します。'
              : '「—」は該当なし。計算は問数、制度案内は質問と案内の組で数えます。'}
          </p>
        </div>
        {e.newAdviceIds > 0 && (
          <div className="review-more">
            <p>
              初見後に<strong>追加した案内 {e.newAdviceIds}件</strong>
              の正否は未評価です。一致の件数には含めません。
            </p>
            <button className="text-link" onClick={() => select('追加した案内')}>
              案内と根拠を見る <ArrowDown size={15} aria-hidden />
            </button>
          </div>
        )}
      </section>
      <a className="text-link review-cross" href={root + '/' + group}>
        この集計の初見結果を見る <MoveRight size={16} aria-hidden />
      </a>
    </>
  )
}
export default function ThirdKnown({ group, initial }: { group?: string; initial?: string }) {
  const k = choices.find((x) => x === group) ?? 'main'
  const filterRef = useRef<((label: string) => void) | null>(null)
  const part = all.filter((r) =>
    k === 'main' ? original3(r) : k === 'pairs' ? r.sample.tag === 'paired' : r.sample.section === k,
  )
  const pairs = !!stats(k).after.pairsOrdered.total
  const rows = part.map(({ sample: x, before, after, followups }) => ({
    ...after.row,
    caption: x.title,
    article: after.article,
    assigned: after.assigned,
    guided: !!after.guides.selected.length,
    followup: !!followups.length,
    uncovered: after.noDirect && !after.row.suggestions.length && !followups.length,
    text: [
      x.tag === 'paired' ? null : x.source.owner,
      x.tag === 'paired' ? null : x.note,
      names(before.row.selected),
      ...followups.flatMap((f) => [f.prompt, ...f.choices]),
      ...[...x.guides, ...after.guides.selected].flatMap((id) => [
        advice[id].title,
        ...advice[id].sources.map((s) => s.title),
      ]),
    ].join(' '),
  }))
  return (
    <>
      <GroupSwitch k={k} basePath={knownRoot}>
        {k === 'road'
          ? '道路管理が中心です。交通ルールの計算対象は0問です。'
          : pairs
            ? '元の順番でそれぞれの計算を選んだかを調べます。'
            : '既知の質問での比較です。新しい質問や法的な結論の正答率は分かりません。'}
      </GroupSwitch>
      <Summary group={k} select={(label) => filterRef.current?.(label)} />
      <div className="third-examples">
        {(byGroup[k] ?? exampleIds[k]).map((id) => (
          <a key={id} href={route(id, true)}>
            <small>{status(item(id))}</small>
            <span>{item(id).sample.title}</span>
            <ArrowUpRight size={16} aria-hidden />
          </a>
        ))}
      </div>
      <details className="third-method">
        <summary>
          <Info size={16} aria-hidden />
          比較した版・限界・再現手順
          <ChevronDown size={16} aria-hidden />
        </summary>
        <p>
          当プロジェクトのAIが初見時に設定した期待値をそのまま使いました。専門家による独立評価は含みません。選んだテーマが合っても、案内の内容や会話後の解決までは評価できません。
        </p>
        <p>
          主4分野の357問で複数の計算を求める原問は1問、値を採点できるのは1項目です。道路87問と合成4問は別に数えます。保存すると、選択中の集計の全行を取得できます。
        </p>
        <div className="faq-links">
          <External href={base + '/tree/' + report.pins.before}>
            初見 {report.pins.before.slice(0, 7)}
          </External>
          <External href={base + '/tree/' + report.pins.after}>
            再検査 {report.pins.after.slice(0, 7)}
          </External>
          <External href={github('docs/external-third-known.md')}>再現手順</External>
          <External href={github('checks/external/third-known.jsonl')}>全行の記録</External>
        </div>
      </details>
      <Entries
        rows={rows}
        initial={initial}
        filterRef={filterRef}
        filters={pairs ? [filters[0], ['割り当てを修正', (x) => item(x.id).recovered]] : filters}
        badge={(row) => {
          const r = item(row.id),
            label = r.after.guides.missed.length
              ? '案内不足'
              : r.added.length
                ? '追加案内'
                : r.stopped
                  ? '誤開始を解消'
                  : r.recovered
                    ? '修正で一致'
                    : ''
          return label ? <em className="second-flag">{label}</em> : null
        }}
        details={(row) => <Detail r={item(row.id)} review={{ record: item(row.id), advice, sources }} />}
        download={() => save(part, k)}
      />
    </>
  )
}
