import { ChevronDown, FileSearch, ArrowUpRight, Link2, Info, MoveRight } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Entries, names, type Filter } from './entries.tsx'
import { Metrics } from './metrics.tsx'
import { External, base, github, downloadJson } from '../ui.tsx'
import {
  gradeThird,
  original3,
  titles3,
  type Attempt3,
  type Graded3,
  type Advice3,
} from '../../checks/external/third-report.ts'
import type { Proofs3, Known3 } from '../../checks/external/third-known.ts'
import type { Fraction } from '../../checks/external/score.ts'
import plan from '../../checks/external/labels/plan.json' with { type: 'json' }
import report from '../../checks/external/third-report.json' with { type: 'json' }
import raw from '../../checks/external/third-observed.jsonl?raw'
import './repeat.css'
import './second.css'
import './third.css'
export const root = '#results/unknown/third'
export const knownRoot = root + '-known'
export const originalRows = raw
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s) as Attempt3)
const all = originalRows.map(gradeThird)
const index = new Map(all.map((x) => [x.sample.id, x]))
const item = (id: string) => index.get(id)!
export const route = (id: string, recheck = false) =>
  (recheck ? knownRoot : root) + '/' + item(id).sample.section + '/' + id
const advice: Advice3 = report.advice.candidate
export const choices = ['main', 'work', 'tax', 'family', 'privacy', 'road', 'pairs', 'two', 'mixed'] as const
export type Group = (typeof choices)[number]
export const title = (k: Group) =>
  k === 'main' ? '4分野の原問' : k === 'pairs' ? '合成をまとめて' : titles3[k]
const summary = (k: Group) => (k === 'main' ? report.main : k === 'pairs' ? report.pairs : report.groups[k])
export const counts = (f: Fraction) => (f.total ? f.n + ' / ' + f.total : '該当なし')
const filters: Filter[] = [
  ['すべて', () => true],
  ['計算対象', (x) => !!x.expected.length],
  ['誤開始', (x) => !x.expected.length && !!x.selected.length],
  ['取りこぼし', (x) => !!x.missed.length],
  ['案内の不足', (x) => !!item(x.id).after.guides.missed.length],
  ['案内が余分', (x) => !!item(x.id).after.guides.extra.length],
  ['計算・案内・条文なし', (x) => item(x.id).after.noDirect],
  ['値を採点', (x) => !!item(x.id).after.facts.length],
]
const pairFilters: Filter[] = [filters[0], ['割り当て違い', (x) => x.assigned === false], filters[3]]
export const exampleIds: Record<Group, string[]> = {
  main: ['work-49', 'privacy-5', 'family-212'],
  family: ['family-140', 'family-159', 'family-212'],
  work: ['work-16', 'work-49', 'work-51'],
  privacy: ['privacy-5', 'privacy-7', 'privacy-8'],
  tax: ['tax-32', 'tax-36', 'tax-44'],
  road: ['road-3542', 'road-3550', 'road-3552'],
  pairs: ['two-work-7-work-6', 'mixed-work-7-family-133'],
  two: ['two-work-7-work-6'],
  mixed: ['mixed-work-7-family-133', 'mixed-work-10-family-134'],
}
function reason(r: Graded3) {
  if (r.after.assigned === false) return '割り当て違い'
  if (!r.sample.expected.length && r.after.row.selected.length) return '誤開始'
  if (r.after.row.missed.length) return '取りこぼし'
  if (r.after.facts.some((f) => f.state !== 'correct')) return '入力の欠落・違い'
  if (r.after.guides.missed.length) return '案内の不足'
  if (r.after.guides.extra.length) return '案内が余分'
  if (r.after.noDirect) return '計算・案内・条文なし'
  return r.after.article ? '条文照会' : '選択が一致'
}
export function Detail({
  r,
  review,
}: {
  r: Graded3
  review?: { record: Known3; advice: Advice3; sources: Proofs3 }
}) {
  const compare = !!review
  const { sample: x, before, after } = r
  return (
    <>
      <p>
        <strong>
          {compare ? '初見' : '旧版'}の選択　{names(before.row.selected)}
        </strong>
      </p>
      {review && (
        <>
          <p>初見の制度案内　{before.guides.selected.map((id) => advice[id].title).join('、') || 'なし'}</p>
          {review.record.followups.map((f) => (
            <div className="review-prompt" key={f.part}>
              <strong>聞き返し</strong>
              <p>{f.prompt}</p>
              <ul>
                {f.choices.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
      {x.tag === 'paired' ? (
        <div className="faq-links">
          {x.parts.map((p, i) => (
            <a className="text-link" key={p.id} href={route(p.id, compare)}>
              原問{i + 1}　{p.title} <ArrowUpRight size={15} aria-hidden />
            </a>
          ))}
        </div>
      ) : (
        <>
          <p>
            計算の対象範囲　{plan.definitions[x.tag]}。{x.note}
          </p>
          <p>
            出典での位置{'　'}
            {x.source.owner + '　' + (x.section === 'road' ? '資料の行番号 ' : '掲載順 ') + x.source.position}
          </p>
        </>
      )}
      {after.facts.map((f) => (
        <div className="third-fact" key={f.topic + f.key}>
          <strong>事前指定した入力</strong>
          {compare && (
            <p>
              初見　{before.facts.find((v) => v.topic === f.topic && v.key === f.key)?.actual ?? '未入力'}
            </p>
          )}
          <p>
            {names([f.topic])}　{f.key === 'months' ? '継続勤務（月数）' : f.key}　期待 {f.expected}　実際{' '}
            {f.actual ?? '未入力'}
          </p>
          <p>事前に値を指定できたのは1項目です。その他の入力は未評価です。</p>
        </div>
      ))}
      <div className="faq-links">
        <a href={route(x.id, compare)} className="text-link">
          <Link2 size={15} aria-hidden />行 {x.id} を開く
        </a>
        <a className="text-link" href={route(x.id, !compare)}>
          {compare ? 'この行の初見記録' : '修正後の記録'}
          <ArrowUpRight size={15} aria-hidden />
        </a>
        {x.tag !== 'paired' && <External href={x.source.url}>{x.source.owner}の出典</External>}
      </div>
      {after.noDirect && <p>計算・制度案内・条文照会のいずれもありません。聞き返しや候補の表示は別です。</p>}
      {[...new Set([...after.guides.selected, ...after.guides.missed])].map((id) => {
        const g = (review?.advice ?? advice)[id]
        const added = review?.record.added.includes(id)
        const missing = after.guides.missed.includes(id),
          extra = after.guides.extra.includes(id)
        return (
          <div className="repeat-guide" key={id}>
            <strong className={missing || extra ? 'faq-error' : ''}>
              {missing
                ? '期待した案内・表示なし'
                : added
                  ? '追加した案内・正否は未評価'
                  : extra
                    ? '表示した案内・期待外'
                    : '表示した案内・一致'}
            </strong>
            <h3>
              <FileSearch size={16} aria-hidden />
              {g.title}
            </h3>
            <p>{g.answer}</p>
            <p>{g.limit}</p>
            <div className="faq-links">
              {g.sources.map((ref) => (
                <External href={ref.url} key={ref.url}>
                  {ref.title}
                  {ref.locator ? '（掲載箇所のみ確認　' + ref.locator + '）' : ''}
                </External>
              ))}
            </div>
            {review && (
              <details className="review-evidence">
                <summary>
                  資料の取得日と指紋
                  <ChevronDown aria-hidden size={14} />
                </summary>
                {g.sources.map((s) => {
                  const file = review.sources[s.url]
                  return (
                    <div key={s.url}>
                      <strong>{file.title}</strong>
                      <p>
                        取得日 {file.checked}　{file.bytes.toLocaleString('ja')} バイト
                      </p>
                      <code>SHA-256　{file.sha256}</code>
                    </div>
                  )
                })}
              </details>
            )}
          </div>
        )
      })}
    </>
  )
}
function Breakdown({ group }: { group: Group }) {
  const { after: a, before: b } = summary(group)
  const pairs = !!a.pairsOrdered.total
  return (
    <>
      {pairs ? (
        <section className="third-assignment panel">
          <div>
            <h2>別件ごとの割り当てが一致</h2>
            <p>原問の順番も含めて採点。主4分野とは別に数えます。</p>
          </div>
          <div>
            <span>
              <small>旧版</small>
              {counts(b.pairsOrdered)}
            </span>
            <MoveRight size={20} aria-hidden />
            <b>
              <small>評価版</small>
              {counts(a.pairsOrdered)}
            </b>
          </div>
        </section>
      ) : (
        <Metrics value={a} before={b} comparison={['旧版', '評価版']} />
      )}
      <section className="third-sub panel">
        <div>
          <h2>{pairs ? '原問から作った別件' : '計算以外の応答'}</h2>
          <p>{pairs ? '自動で開いた件数は質問単位です。' : '案内は質問と案内IDの組で数えます。'}</p>
        </div>
        {(pairs
          ? [
              ['自動開始', counts(a.coverage)],
              ['選んだ集合が一致', counts(a.inScopeExact)],
              ['割り当てが不一致', a.pairsOrdered.total - a.pairsOrdered.n],
            ]
          : [
              ['出した案内が一致', counts(a.guidePrecision)],
              ['必要な案内を表示', counts(a.guideRecall)],
              ['計算・案内・条文なし', a.noDirectRoute + ' 問'],
            ]
        ).map(([label, value]) => (
          <div key={label}>
            <h3>{label}</h3>
            <b>{value}</b>
          </div>
        ))}
      </section>
    </>
  )
}
export function GroupSwitch({ k, basePath, children }: { k: Group; basePath: string; children: ReactNode }) {
  const id = useId()
  const stats = summary(k)
  return (
    <div className="third-switch">
      <div>
        <h2>
          {title(k)} <span>{stats.after.size}問</span>
        </h2>
        <p>{children}</p>
      </div>
      <div>
        <label htmlFor={id}>集計を切り替える</label>
        <select
          id={id}
          value={k}
          onChange={(e) => {
            window.location.hash = basePath + '/' + e.currentTarget.value
          }}
        >
          {choices.map((g) => (
            <option key={g} value={g}>
              {title(g)}　{summary(g).after.size}問
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
export default function Third({ group, initial }: { group?: string; initial?: string }) {
  const k = choices.find((x) => x === group) ?? 'main'
  const stats = summary(k)
  const pairs = !!stats.after.pairsOrdered.total
  const list = all.filter((x) =>
    k === 'main' ? original3(x) : k === 'pairs' ? x.sample.tag === 'paired' : x.sample.section === k,
  )
  const rows = list.map(({ sample: x, after, before }) => ({
    ...after.row,
    caption: x.title,
    article: after.article,
    guided: !!after.guides.selected.length,
    assigned: after.assigned,
    text: [
      x.tag === 'paired' ? null : x.source.owner,
      x.tag === 'paired' ? null : x.note,
      names(before.row.selected),
      ...[...x.guides, ...after.guides.selected].map((id) => advice[id].title),
    ].join(' '),
  }))
  const save = () => {
    const guided = (version: 'reference' | 'candidate') => {
      const saved: Advice3 = report.advice[version]
      const ids = new Set(
        list.flatMap((r) =>
          version === 'candidate'
            ? [...r.after.guides.selected, ...r.sample.guides]
            : r.before.guides.selected,
        ),
      )
      return Object.fromEntries([...ids].map((id) => [id, saved[id]]))
    }
    downloadJson(
      {
        format: report.format,
        pins: report.pins,
        group: k,
        stats,
        rows: list.map((r) => r.sample),
        advice: { candidate: guided('candidate'), reference: guided('reference') },
      },
      'ask-third-' + k,
    )
  }
  return (
    <>
      <GroupSwitch k={k} basePath={root}>
        {pairs
          ? '元の質問を2つつないだ検査です。'
          : k === 'road'
            ? '過去の資料から重複を除外。道路管理の質問が中心で、交通ルールの計算対象は0問です。'
            : k === 'main'
              ? '計算の対象は12問で、うち8問は部分対応です。法的な正答率は測っていません。'
              : '同じ計画の出典別集計です。計算の対象がない場合は未計測と表示します。'}
      </GroupSwitch>
      <Breakdown group={k} />
      <a className="text-link review-cross" href={knownRoot + '/' + k}>
        同じ質問の修正後を見る <MoveRight size={16} aria-hidden />
      </a>
      <div className="third-examples">
        {exampleIds[k].map((id) => (
          <a key={id} href={route(id)}>
            <small>{reason(item(id))}</small>
            <span>{item(id).sample.title}</span>
            <ArrowUpRight size={16} aria-hidden />
          </a>
        ))}
      </div>
      <details className="third-method">
        <summary>
          <Info size={16} aria-hidden />
          事前計画・評価範囲・再現手順
          <ChevronDown size={16} aria-hidden />
        </summary>
        <p>
          当プロジェクトのAIが両版の実行前に期待値を設定しました。独立した専門家の判定は含みません。原問は4分野357問、以前の収集資料からの道路87問と合成4件は別に集計しています。
        </p>
        <p>
          自然に複数テーマを含む計算は1問、取り込む値を一意に指定できたのは1項目です。聞き返し後の解決、案内の内容と個別の結論は採点していません。
        </p>
        <div className="faq-links">
          <External href={base + '/tree/' + report.pins.reference}>
            旧版 {report.pins.reference.slice(0, 7)}
          </External>
          <External href={base + '/tree/' + report.pins.candidate}>
            評価版 {report.pins.candidate.slice(0, 7)}
          </External>
          <External href={github('docs/external-third.md')}>質問の選び方</External>
          <External href={github('docs/external-third-results.md')}>再現手順</External>
          <External href={github('checks/external/third-observed.jsonl')}>全行の記録</External>
        </div>
      </details>
      <Entries
        rows={rows}
        initial={initial}
        filters={pairs ? pairFilters : filters}
        badge={(row) => {
          const x = item(row.id).after
          const extra = !x.guides.exact
            ? x.guides.extra.length
              ? '案内が余分'
              : '案内不足'
            : x.facts.some((f) => f.state !== 'correct')
              ? '入力の欠落'
              : ''
          return extra ? <em className="second-flag">{extra}</em> : null
        }}
        details={(r) => <Detail r={item(r.id)} />}
        download={save}
      />
    </>
  )
}
