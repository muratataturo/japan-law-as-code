import { lazy } from 'react'
import { ArrowRight, ChevronDown, Info, Link2 } from 'lucide-react'
import raw from '../../checks/external/observed.jsonl?raw'
import plan from '../../checks/external/labels/plan.json' with { type: 'json' }
import report from '../../checks/external/report.json' with { type: 'json' }
import citations from '../../checks/external/citations.json' with { type: 'json' }
import { sections, groupName, type Attempt, type Section } from '../../checks/external/report.ts'
import { mark } from '../../checks/external/score.ts'
import { External, base, downloadJson, github } from '../ui.tsx'
import { Entries, names } from './entries.tsx'
import { Metrics } from './metrics.tsx'

const Repeat = lazy(() => import('./repeat.tsx'))
const attempts: Attempt[] = raw
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s))
const byId = new Map(attempts.map((r) => [r.id, r]))
const label = {
  audit: '公的FAQ',
  focus: '関連語',
  municipal: '子育て',
  two: '2テーマ合成',
  mixed: '対象外と合成',
}
const intro = {
  audit: '分野と掲載ページを分けて抽出しました。',
  focus: '実装した分野に近い語を含む質問を、別の掲載ページから選びました。',
  municipal: '子育てに関する自治体向けのFAQです。地域ごとの取扱いや窓口の質問を含みます。',
  two: '必要なテーマが異なる2問を「別件で」とつなぎました。初回のFAQと二重に数えません。',
  mixed: '対象内の1問と対象外の1問をつなぎ、必要な側だけを選べたか調べます。初回のFAQと二重に数えません。',
}
const path = (r: Attempt) => '#results/unknown/' + r.section + '/' + r.id
function Source({ r }: { r: Attempt }) {
  return (
    <div className="faq-links">
      <a href={path(r)} className="text-link">
        <Link2 size={15} />行 {r.id} を開く
      </a>
      {r.source && <External href={r.source.url}>{r.source.owner}の出典</External>}
    </div>
  )
}
function Details({ r }: { r: Attempt }) {
  return (
    <>
      <p>
        初期版の選択　{names(r.baseline.selected)}
        {r.baseline.suggestions.length > 0 && '（候補　' + names(r.baseline.suggestions) + '）'}
      </p>
      <p>
        期待の理由　{plan.definitions[r.tag]}。{r.note}
      </p>
      {r.overlap?.page && <p>根拠として収録済みの資料と同じ掲載ページです。</p>}
      <Source r={r} />
      <a className="text-link" href={'#results/unknown/again/' + r.section + '/' + r.id}>
        この行の修正前後を見る <ArrowRight size={15} />
      </a>
      {!r.source && (
        <>
          <p>組み合わせた原問</p>
          {r.id
            .split('-')
            .slice(1)
            .map((id) => (
              <Source key={id} r={byId.get(id)!} />
            ))}
        </>
      )}
    </>
  )
}
export default function Published({
  group,
  initial,
  repeat,
}: {
  group?: string
  initial?: string
  repeat: boolean
}) {
  const k = sections.find((s) => s === group) ?? 'audit'
  const stats = report.scores[k]
  const { baseline: before, candidate: value } = stats
  const rows = attempts.filter((x) => x.section === k)
  const article = new Set<string>(citations[k])
  const items = rows.map((r) => ({
    ...mark(r, r.candidate),
    article: article.has(r.id),
    text: [r.source?.owner, r.note, plan.definitions[r.tag]].join(' '),
  }))
  const exact = stats.available.candidate.inScopeExact
  const rawGroup = (s: Section) => report.scores[s].candidate.size
  const save = () =>
    downloadJson(
      {
        format: report.format,
        baseline: report.baseline,
        candidate: report.candidate,
        labels: report.labels,
        section: k,
        stats,
        citations: citations[k],
        rows,
      },
      'ask-first-' + k,
    )
  return (
    <>
      <nav className="faq-sessions" aria-label="測定時点">
        <a aria-current={!repeat ? 'page' : undefined} href={'#results/unknown/' + k}>
          初回の結果
        </a>
        <a aria-current={repeat ? 'page' : undefined} href={'#results/unknown/again/' + k}>
          修正前後の比較
        </a>
        <a href="#results/unknown/second">新しい588問</a>
        <a href="#results/unknown/retrieval">条文検索 140問</a>
      </nav>
      <nav className="faq-tabs" aria-label="質問の集合">
        {sections.map((s) => (
          <a
            key={s}
            aria-current={s === k ? 'page' : undefined}
            href={'#results/unknown/' + (repeat ? 'again/' : '') + s}
          >
            {label[s]} <span>{rawGroup(s)}</span>
          </a>
        ))}
      </nav>
      <div className="faq-intro">
        <h2>
          {groupName[k]} <span>{value.size}問</span>
        </h2>
        <p>{intro[k]}</p>
      </div>
      {repeat ? (
        <Repeat samples={attempts} section={k} initial={initial} />
      ) : (
        <>
          <Metrics value={value} before={before} />
          <aside className="faq-caution">
            <Info size={18} aria-hidden />
            <div>
              <p>
                <strong>初回測定時の結果です。</strong>{' '}
                実装を担当したAIが期待値を決めました。独立した人の評価や、回答内容の法的な確認は含みません。
              </p>
              <details>
                <summary>
                  対象の範囲と比較条件 <ChevronDown size={15} />
                </summary>
                <p>
                  初期版{' '}
                  <External href={base + '/tree/' + report.baseline}>{report.baseline.slice(0, 7)}</External>{' '}
                  <ArrowRight size={13} aria-hidden /> 固定版{' '}
                  <External href={base + '/tree/' + report.candidate}>
                    {report.candidate.slice(0, 7)}
                  </External>
                  。固定版の時点で確認できるテーマが1つでもあれば対象内です。初期版で扱えないテーマも同じ基準で採点しました。
                </p>
                {exact.total > 0 && (
                  <p>
                    初期版でも扱えたテーマだけの質問に絞ると、対象内での完全一致は初期版が
                    {stats.available.baseline.inScopeExact.n}/{exact.total}、固定版が{exact.n}/{exact.total}
                    です。
                  </p>
                )}
                {stats.partial.candidate.size > 0 && (
                  <p>
                    依頼の一部だけが対象の質問が{stats.partial.candidate.size}
                    問あります。対応できる部分だけを採点しました。
                  </p>
                )}
                <p>
                  選ばれたテーマに過不足がなければ完全一致です。候補を出して選択を待つものや、条文を参照するだけのものは自動で開始した件数には含めません。
                </p>
                <div className="faq-links">
                  <External href={github('docs/external-results.md')}>再現手順</External>
                  <External href={base + '/tree/' + report.labels + '/checks/external/labels'}>
                    採点前の期待値
                  </External>
                  <External href={github('checks/external/report.json')}>集計とハッシュ</External>
                </div>
              </details>
            </div>
          </aside>
          <Entries
            rows={items}
            initial={initial}
            download={save}
            details={(item) => <Details r={byId.get(item.id)!} />}
          />
        </>
      )}
      <div className="faq-credits">
        <p>
          松xR氏収集の{' '}
          <External href="https://huggingface.co/datasets/matsuxr/JaGovFaqs-22k/tree/a9fd35ae0f7d984cef7c054cfa6ae68bc7b5d354">
            JaGovFaqs-22k
          </External>
          （各公表元は行ごとに記載）と{' '}
          <External href="https://www.asukoe.co.jp/news/kosodate_opendata_report/">
            子育てオープンデータ協議会
          </External>{' '}
          のFAQを抽出し、分類・組合せと集計を行いました。{' '}
          <External href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</External>
        </p>
        <External href={github('docs/external-results.md')}>項目の定義・初回の結果・再現手順</External>
      </div>
    </>
  )
}
