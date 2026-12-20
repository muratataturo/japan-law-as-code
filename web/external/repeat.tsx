import { ArrowRight, ChevronDown, FileSearch, Info, Link2 } from 'lucide-react'
import { Entries, names } from './entries.tsx'
import { base, External, github, downloadJson } from '../ui.tsx'
import report from '../../checks/external/after.json' with { type: 'json' }
import raw from '../../checks/external/after.jsonl?raw'
import before from '../../checks/external/report.json' with { type: 'json' }
import plan from '../../checks/external/labels/plan.json' with { type: 'json' }
import { type Attempt, type Section } from '../../checks/external/report.ts'
import {
  type Advice,
  type Reading,
  type Review,
  joinReadings,
  changeNames,
} from '../../checks/external/regression.ts'
import './repeat.css'

const readings: Reading[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const advice: Record<string, Advice> = report.advice
const path = (r: Attempt) => '#results/unknown/again/' + r.section + '/' + r.id
function Comparison({ title, from, to, total }: { title: string; from: number; to: number; total: number }) {
  return (
    <div className="repeat-number">
      <h3>{title}</h3>
      <div>
        <span>
          <small>初回</small>
          <b>{from}</b>
        </span>
        <ArrowRight size={18} aria-hidden />
        <span>
          <small>修正後</small>
          <b>{to}</b>
          <em> / {total}問</em>
        </span>
      </div>
    </div>
  )
}
function Summary({ section }: { section: Section }) {
  const first = before.scores[section].candidate
  const { after, outside, parts, recovered, stopped, regressed } = report.scores[section]
  const items: [string, number, string][] = [
    ['制度案内', outside.guide, '#12715f'],
    ['条文照会', outside.article, '#5977ab'],
    ['どちらもなし', outside.neither, '#d7dedb'],
  ]
  if (outside.opened) items.push(['誤開始', outside.opened, '#ac4e23'])
  return (
    <>
      <section className="repeat-summary panel" aria-label="初回と修正後のテーマ選択">
        <div className="repeat-counts">
          <Comparison
            title="対象内で完全一致"
            from={first.inScopeExact.n}
            to={after.inScopeExact.n}
            total={after.inScopeExact.total}
          />
          {outside.total > 0 ? (
            <Comparison
              title="対象外で計算を開始"
              from={first.outOfScopeOpened.n}
              to={after.outOfScopeOpened.n}
              total={outside.total}
            />
          ) : (
            <div className="repeat-pair">
              <h3>別件ごとの割り当て</h3>
              <p>
                <b>{parts.n}</b> / {parts.total}問
              </p>
              <small>それぞれの原問と順番まで一致</small>
            </div>
          )}
        </div>
        {outside.total > 0 ? (
          <div className="repeat-data">
            <h3>修正後、対象外の{outside.total}問に何を表示できたか</h3>
            <div className="repeat-bar" aria-hidden>
              {items.map(([label, n, color]) => (
                <i key={label} style={{ backgroundColor: color, width: (n / outside.total) * 100 + '%' }} />
              ))}
            </div>
            <ul>
              {items.map(([label, n, color]) => (
                <li key={label}>
                  <i style={{ backgroundColor: color }} />
                  {label} <b>{n}</b>件
                </li>
              ))}
            </ul>
            <p>
              計算を始めずに表示できた案内と条文の件数です。回答の正しさや解決の有無は採点していません。
              {outside.suggestionsOnly > 0 &&
                '「どちらもなし」には候補だけを出した' + outside.suggestionsOnly + '件が含まれます。'}
            </p>
          </div>
        ) : (
          <div className="repeat-data">
            <h3>同じテーマでも、別の相談に割り当てたら不一致</h3>
            <p>
              テーマをまとめた採点に加え、修正後は1件ずつ原問と照合しました。対象外の側では計算を始めていないかも確認します。
            </p>
          </div>
        )}
      </section>
      <aside className="faq-caution">
        <Info size={18} aria-hidden />
        <div>
          <p>
            <strong>一度見た質問での結果です。</strong> 初めて見る質問での精度は推定できません。
          </p>
          <details>
            <summary>
              修正内容と比較した版 <ChevronDown size={15} aria-hidden />
            </summary>
            <p>
              初回に選び損ねた{recovered}件と、誤って判定を始めた{stopped}
              件が修正後に一致しました。新たな不一致は{regressed}件です。
            </p>
            <p>
              実装を担当したAIが初回測定の前に決めたテーマを使用しています。対象外は当時の計算範囲に基づきます。独立した人による採点は含みません。
            </p>
            <div className="faq-links">
              <External href={base + '/tree/' + before.candidate}>
                初回 {before.candidate.slice(0, 7)}
              </External>
              <External href={base + '/tree/' + report.after}>修正後 {report.after.slice(0, 7)}</External>
              <External href={github('docs/external-regression.md')}>集計方法と再現手順</External>
            </div>
          </details>
        </div>
      </aside>
    </>
  )
}
function Detail({ r, samples }: { r: Review; samples: Map<string, Attempt> }) {
  const x = r.sample
  return (
    <>
      <p>
        <strong>{changeNames[r.change]}</strong>　初回の選択　{names(r.first.selected)}
      </p>
      <p>
        期待の理由　{plan.definitions[x.tag]}。{x.note}
      </p>
      {r.parts?.map(({ id, expected }, i) => (
        <p key={id}>
          <a className="text-link" href={path(samples.get(id)!)}>
            {i + 1}件目の原問 {id}
          </a>
          　期待　{names(expected)}
        </p>
      ))}
      {r.guides.length > 0 && (
        <p>
          <b>修正時に表示した案内</b>
        </p>
      )}
      {r.guides.map((id) => {
        const g = advice[id]
        return (
          <div key={id} className="repeat-guide">
            <h3>
              <FileSearch size={16} aria-hidden />
              {g.title}
            </h3>
            <p>{g.answer}</p>
            <p>{g.limit}</p>
            <div className="faq-links">
              {g.sources.map((ref) => (
                <External key={ref.url} href={ref.url}>
                  {ref.title}
                  {ref.locator ? '（掲載箇所のみ確認　' + ref.locator + '）' : ''}
                </External>
              ))}
            </div>
          </div>
        )
      })}
      {r.empty && (
        <p>
          自動計算・制度案内・条文照会のいずれもありません。
          {r.row.suggestions.length > 0 && 'テーマの候補は提示しました。'}
        </p>
      )}
      <div className="faq-links">
        <a className="text-link" href={path(x)}>
          <Link2 size={15} />行 {x.id} を開く
        </a>
        <a className="text-link" href={'#results/unknown/' + x.section + '/' + x.id}>
          初回の記録
        </a>
        {x.source && <External href={x.source.url}>{x.source.owner}の出典</External>}
      </div>
    </>
  )
}
export default function Repeat({
  section,
  samples,
  initial,
}: {
  section: Section
  samples: Attempt[]
  initial?: string
}) {
  const rows = joinReadings(samples, readings).filter((r) => r.sample.section === section)
  const byId = new Map(rows.map((r) => [r.sample.id, r]))
  const originals = new Map(samples.map((x) => [x.id, x]))
  const items = rows.map((r) => ({
    ...r.row,
    article: r.article,
    guided: !!r.guides.length,
    corrected: r.change === 'recovered' || r.change === 'stopped',
    ...(r.parts ? { assigned: r.partsExact } : {}),
    text: [
      r.sample.source?.owner,
      r.sample.note,
      plan.definitions[r.sample.tag],
      ...r.guides.map((id) => advice[id].title),
      changeNames[r.change],
      names(r.first.selected),
    ].join(' '),
  }))
  const save = () =>
    downloadJson(
      {
        format: report.format,
        initial: before.candidate,
        after: report.after,
        labels: before.labels,
        initialSha256: report.initialSha256,
        sha256: report.sha256,
        section,
        stats: report.scores[section],
        advice: Object.fromEntries([...new Set(rows.flatMap((r) => r.guides))].map((id) => [id, advice[id]])),
        rows: rows.map(({ sample, reading, parts, partsExact, change }) => ({
          sample,
          reading,
          change,
          ...(parts ? { parts, partsExact } : {}),
        })),
      },
      'ask-regression-' + section,
    )
  return (
    <>
      <Summary section={section} />
      <Entries
        repeat
        rows={items}
        initial={initial}
        download={save}
        details={(item) => <Detail r={byId.get(item.id)!} samples={originals} />}
      />
    </>
  )
}
