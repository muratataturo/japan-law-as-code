import { ChevronDown, FileSearch, Info, Link2 } from 'lucide-react'
import { Entries, names, type Filter } from './entries.tsx'
import { Metrics } from './metrics.tsx'
import { base, External, downloadJson, github } from '../ui.tsx'
import type { Advice } from '../../checks/external/regression.ts'
import {
  grade,
  groups,
  groupTitles,
  type SecondAttempt,
  type Graded,
  type SecondGroup,
} from '../../checks/external/second-report.ts'
import type { Fraction } from '../../checks/external/score.ts'
import report from '../../checks/external/second-report.json' with { type: 'json' }
import raw from '../../checks/external/second-observed.jsonl?raw'
import plan from '../../checks/external/labels/plan.json' with { type: 'json' }
import './repeat.css'
import './second.css'
import topics from './topics.json' with { type: 'json' }
const captions: Record<string, string> = topics

const root = '#results/unknown/second'
const readings: Graded[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => grade(JSON.parse(line) as SecondAttempt))
const lookup = new Map(readings.map((r) => [r.attempt.id, r]))
const item = (id: string) => lookup.get(id)!
const path = (id: string) => root + '/' + item(id).attempt.section + '/' + id
const advice: Record<string, Advice> = report.advice
const count = ({ n, total }: Fraction) => (total ? n + ' / ' + total : '未計測')
const labels = {
  all: '原問すべて',
  reserve: '予備',
  work: '労働',
  bicycle: '自転車',
  two: '合成・2テーマ',
  mixed: '合成・対象外あり',
}
const choices = ['all', ...groups] as const
const stats = (k: SecondGroup | 'all') => (k === 'all' ? report.originals : report.scores[k])
const filters: Filter[] = [
  ['すべて', () => true],
  ['計算対象', (x) => !!x.expected.length],
  ['取りこぼし', (x) => !!x.missed.length],
  ['誤開始', (x) => !x.expected.length && !!x.selected.length],
  ['案内が不足', (x) => !!item(x.id).guides.missed.length],
  ['案内が余分', (x) => !!item(x.id).guides.extra.length],
  ['悪化', (x) => !x.exact && item(x.id).before.exact],
  ['案内も条文もなし', (x) => !x.expected.length && !x.selected.length && !x.article && !x.guided],
]
const paired: Filter[] = [
  ...filters.slice(0, 3),
  ['割り当て違い', (x) => !x.assigned],
  ...filters.slice(4, 7),
]
function Guide({ id, result }: { id: string; result: Graded }) {
  const g = advice[id]
  const extra = result.guides.extra.includes(id)
  const missing = result.guides.missed.includes(id)
  return (
    <div className="repeat-guide">
      <strong className={extra || missing ? 'faq-error' : ''}>
        {extra ? '表示した案内・期待外' : missing ? '期待した案内・表示なし' : '表示した案内・一致'}
      </strong>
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
}
function Detail({ r }: { r: Graded }) {
  const { attempt: a, before, guides } = r
  const ids = [...guides.selected, ...guides.missed]
  return (
    <>
      <p>
        <strong>修正前の選択　{names(before.selected)}</strong>
        {'　'}
        {before.exact === r.after.exact
          ? before.exact
            ? '選択は両方一致'
            : 'どちらも不一致'
          : before.exact
            ? '修正後に悪化'
            : '修正後に一致'}
      </p>
      {a.tag !== 'paired' && (
        <p>
          採点理由　{plan.definitions[a.tag]}。{a.note}
        </p>
      )}
      {a.parts && (
        <div className="second-parts">
          <p>合成元の質問を順番に確認できます。</p>
          {a.parts.map((part, i) => (
            <div key={part.id}>
              <a className="text-link" href={path(part.id)}>
                {i + 1}件目　{part.id}
              </a>
              <p>
                期待　{names(part.expected)}　／　選択　
                {r.after.parts ? names(r.after.parts[i]?.selected ?? []) : '分離なし'}
              </p>
              {part.guides.length || a.candidate.routes[i]?.guides.length ? (
                <p>
                  案内の期待　{part.guides.join('、') || 'なし'}　／　表示　
                  {a.candidate.routes[i]?.guides.join('、') || 'なし'}
                </p>
              ) : null}
            </div>
          ))}
          {r.guideParts === false && <p className="faq-error">案内と別件の対応が一致していません。</p>}
        </div>
      )}
      {!!a.overlap?.reference && <p>既存の参考資料と出典ページが共通です。</p>}
      {r.article && <p>条文を照会しました。条文自体の適合性は未採点です。</p>}
      {ids.map((id) => (
        <Guide key={id} id={id} result={r} />
      ))}
      {!ids.length && !r.article && !r.after.selected.length && (
        <p>計算・制度案内・条文照会のいずれもありません。</p>
      )}
      <div className="faq-links">
        <a className="text-link" href={path(a.id)}>
          <Link2 size={15} />行 {a.id} を開く
        </a>
        {a.source && <External href={a.source.url}>{a.source.owner}の出典</External>}
      </div>
    </>
  )
}

export default function Second({ group, initial }: { group?: string; initial?: string }) {
  const k = choices.find((s) => s === group) ?? 'all'
  const summary = stats(k)
  const { before, after, guidePrecision, guideRecall, outside } = summary
  const isPair = k === 'mixed' || k === 'two'
  const list = readings.filter((r) => (k === 'all' ? !r.attempt.parts : r.attempt.section === k))
  const rows = list.map((r) => ({
    ...r.after,
    article: r.article,
    guided: !!r.guides.selected.length,
    assigned: r.afterParts ?? undefined,
    caption: r.attempt.parts
      ? r.attempt.parts.map((x, i) => (i ? '② ' : '① ') + (captions[x.id] ?? x.id)).join('　')
      : captions[r.attempt.id],
    text: [
      r.attempt.source?.owner,
      r.attempt.note,
      ...[...r.guides.selected, ...r.guides.missed].flatMap((id) => [id, advice[id].title]),
    ].join(' '),
  }))
  const save = () => {
    const { format, baseline, candidate, labels, protocol } = report
    const ids = new Set(list.flatMap((r) => [...r.guides.selected, ...r.guides.missed]))
    downloadJson(
      {
        format,
        baseline,
        candidate,
        labels,
        protocol,
        section: k,
        stats: summary,
        rows: list.map((x) => x.attempt),
        advice: Object.fromEntries([...ids].map((id) => [id, advice[id]])),
      },
      'ask-second-' + k,
    )
  }
  return (
    <>
      <nav className="faq-sessions" aria-label="測定時点">
        <a href="#results/unknown">初回の結果</a>
        <a href="#results/unknown/again">修正前後の比較</a>
        <a aria-current="page" href={root}>
          新しい588問
        </a>
        <a href="#results/unknown/retrieval">条文検索 140問</a>
      </nav>
      <nav className="faq-tabs second-tabs" aria-label="質問の集合">
        {choices.map((s) => (
          <a key={s} aria-current={s === k ? 'page' : undefined} href={s === 'all' ? root : root + '/' + s}>
            {labels[s]} <span>{stats(s).after.size}</span>
          </a>
        ))}
      </nav>
      <div className="faq-intro">
        <h2>
          {k === 'all' ? '計算の選び方' : groupTitles[k]} <span>{after.size}問</span>
        </h2>
        <p>
          {isPair
            ? '原問を2つ結びました。元の質問は588問にも含まれます。'
            : 'テーマの選択を採点しました。計算結果や法的な正答率は測っていません。'}
        </p>
      </div>
      <Metrics before={before} value={after} comparison={['修正前', '修正後']} />
      <section className="panel second-advice" aria-label="制度案内の採点">
        <div>
          <h2>制度案内の一致</h2>
          <p>修正後に、問いへの直接の答えを出せたかを調べました。</p>
        </div>
        <div>
          <h3>表示した案内のうち一致</h3>
          <b>{count(guidePrecision)}</b>
        </div>
        <div>
          <h3>必要な案内のうち表示</h3>
          <b>{count(guideRecall)}</b>
        </div>
        <div>
          {isPair ? (
            <>
              <h3>別件の計算を順に割り当て</h3>
              <b>{count(after.partExact)}</b>
            </>
          ) : (
            <>
              <h3>対象外で案内も条文もなし</h3>
              <b>
                {outside.neither} <span>問</span>
              </b>
            </>
          )}
        </div>
      </section>
      <aside className="faq-caution">
        <Info size={18} aria-hidden />
        <div>
          <p>
            <strong>実装担当のAIによる採点です。</strong> 対象内は{after.inScopeExact.total}問です。
            {!isPair &&
              after.partial.total > 0 &&
              'うち' + after.partial.total + '問は依頼の一部だけを計算できます。'}{' '}
            独立した専門家の評価は含みません。
          </p>
          <details>
            <summary>
              比較条件と採点方法 <ChevronDown size={15} />
            </summary>
            <p>
              修正前{' '}
              <External href={base + '/tree/' + report.baseline}>{report.baseline.slice(0, 7)}</External>{' '}
              と修正後{' '}
              <External href={base + '/tree/' + report.candidate}>{report.candidate.slice(0, 7)}</External>{' '}
              を比べました。同じ採点基準で{summary.improved}問が改善、{summary.regressed}問が悪化、
              {summary.unresolved}問が引き続き不一致です。現在の公開版と異なる場合があります。
            </p>
            <p>
              案内は1問につき同じ案内を一度だけ数えます。未計測は分母が0です。対象外で案内も条文もない件数は、自動開始した質問を除きます。質問の出典は行を開くと確認できます。
            </p>
            <p>
              初回に使った1,371問を除きました。原問のうち5問は既存の参考資料と同じページが出典です。開発中に似た表現を見た可能性があります。
            </p>
            <p>
              見出しは当プロジェクトが質問を要約したものです。予備のFAQは松xR氏が収集した{' '}
              <External href="https://huggingface.co/datasets/matsuxr/JaGovFaqs-22k/tree/a9fd35ae0f7d984cef7c054cfa6ae68bc7b5d354">
                JaGovFaqs-22k
              </External>
              （<External href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</External>
              ）を加工しました。追加分は栃木労働局、厚生労働省、警察庁、千葉県警察の公表資料を基にしています。
            </p>
            <div className="faq-links">
              <External href={base + '/blob/' + report.protocol + '/docs/external-second.md'}>
                事前の採点規約
              </External>
              <External href={base + '/tree/' + report.labels + '/checks/external/second-labels'}>
                期待値
              </External>
              <External href={github('docs/external-second-results.md')}>出典と再現手順</External>
            </div>
          </details>
        </div>
      </aside>
      <Entries
        rows={rows}
        repeat
        initial={initial}
        download={save}
        filters={isPair ? paired : filters}
        badge={(row) => {
          const r = item(row.id)
          return !r.guides.exact ? (
            <em className="second-flag">{r.guides.extra.length ? '案内に余分あり' : '案内不足'}</em>
          ) : null
        }}
        details={(row) => <Detail r={item(row.id)} />}
      />
    </>
  )
}
