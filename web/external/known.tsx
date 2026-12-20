import { ArrowRight, ChevronDown, FileSearch, Link2, Info } from 'lucide-react'
import { Entries, names, type Filter } from './entries.tsx'
import { base, External, downloadJson, github, number } from '../ui.tsx'
import {
  compareKnown,
  coverageKind,
  routesFor,
  type KnownRow,
  type Round,
} from '../../checks/external/known.ts'
import type { Advice } from '../../checks/external/regression.ts'
import report from '../../checks/external/known.json' with { type: 'json' }
import rawFirst from '../../checks/external/observed.jsonl?raw'
import rawPrior from '../../checks/external/after.jsonl?raw'
import rawSecond from '../../checks/external/second-observed.jsonl?raw'
import rawCurrent from '../../checks/external/known.jsonl?raw'
import topics from './topics.json' with { type: 'json' }
import './repeat.css'
import './known.css'

const lines = <T,>(raw: string): T[] =>
  raw
    .trimEnd()
    .split('\n')
    .map((s) => JSON.parse(s))
const all = compareKnown(lines(rawFirst), lines(rawPrior), lines(rawSecond), lines(rawCurrent))
const advice: Record<string, Advice> = report.advice
const headings: Record<string, string> = topics
const root = '#results/unknown/known'
const locationFor = (round: Round, paired: boolean) => root + '/' + round + (paired ? '-pairs' : '')
const firstPath = (r: KnownRow) =>
  '#results/unknown/' + (r.round === 'second' ? 'second/' : '') + r.section + '/' + r.id
const describe = (r: KnownRow) =>
  r.round === 'first'
    ? undefined
    : (r.parts?.map(({ id }, i) => (i ? '② ' : '① ') + (headings[id] ?? id)).join('　') ?? headings[r.id])

function Evidence({ row }: { row: KnownRow }) {
  const { first, current, replay, source, parts, round } = row
  const ids = routesFor(replay.routes)
  return (
    <>
      <p className="known-change">
        <strong>
          {row.initialOK
            ? row.currentOK
              ? '自動選択の採点は両方で一致'
              : '再検査で不一致'
            : row.currentOK
              ? '自動選択の誤りを解消'
              : '自動選択の誤りが継続'}
        </strong>
      </p>
      <p>
        初見の選択　{names(first.selected)}
        {first.suggestions.length > 0 && '（候補　' + names(first.suggestions) + '）'}
      </p>
      {round === 'first' && <p>前回の再検査　{names(row.prior.selected)}</p>}
      <p>今回の選択　{names(current.selected)}</p>
      {row.note && <p>期待の理由　{row.note}</p>}
      <div className="faq-links">
        <a className="text-link" href={locationFor(round, !!parts) + '/' + row.id}>
          <Link2 size={15} />行 {row.id} を開く
        </a>
        <a className="text-link" href={firstPath(row)}>
          初見の記録を見る
        </a>
        {source && <External href={source.url}>{source.owner}の出典</External>}
        {parts?.map(({ id, expected }, i) => (
          <a key={id} className="text-link" href={locationFor(round, false) + '/' + id}>
            原問{i + 1}　{names(expected)}
          </a>
        ))}
      </div>
      {replay.followups?.map(({ part, prompt, choices }) => (
        <div className="repeat-guide" key={part}>
          <strong>条件の聞き返し{parts ? '　' + (part + 1) + '件目' : ''}</strong>
          <h3>{prompt}</h3>
          {choices.length > 0 && <p>{choices.join(' ／ ')}</p>}
        </div>
      ))}
      {ids.map((id) => {
        const item = advice[id]
        const positions = replay.routes.flatMap((route, i) => (route.guides.includes(id) ? [i + 1] : []))
        return (
          <div key={id} className="repeat-guide">
            <strong>表示した案内{parts ? '　' + positions.join('・') + '件目' : ''}（内容は未採点）</strong>
            <h3>
              <FileSearch size={16} aria-hidden />
              {item.title}
            </h3>
            <p>{item.answer}</p>
            <p>{item.limit}</p>
            <div className="faq-links">
              {item.sources.map((ref) => (
                <External key={ref.url} href={ref.url}>
                  {ref.title}
                  {ref.locator ? '（掲載箇所のみ確認　' + ref.locator + '）' : ''}
                </External>
              ))}
            </div>
          </div>
        )
      })}
      {coverageKind(row) === 'none' && (
        <p>
          計算、制度案内、条文照会、条件の聞き返し、テーマ候補のいずれもありません。任意の条文検索や一般的な注意書きは集計外です。
        </p>
      )}
    </>
  )
}
function Shift({
  title,
  before,
  after,
  total,
}: {
  title: string
  before: number
  after: number
  total: number
}) {
  return (
    <div className="known-shift">
      <h3>
        {title}
        <small>全{number(total)}問</small>
      </h3>
      <div>
        <span>
          <small>初見</small>
          {number(before)}
        </span>
        <ArrowRight size={19} aria-hidden />
        <span>
          <small>再検査</small>
          {number(after)}
        </span>
      </div>
    </div>
  )
}
const choices = [
  ['second', false, '第2回'],
  ['first', false, '第1回'],
  ['second', true, '合成・第2回'],
  ['first', true, '合成・第1回'],
] as const
export default function Known({ group, initial }: { group?: string; initial?: string }) {
  const [round, paired] = choices.find(([k, p]) => locationFor(k, p) === root + '/' + group) ?? choices[0]
  const which = paired ? 'paired' : 'original'
  const stats = report.scores[round][which]
  const { inside, outside, coverage, initial: before, current } = stats
  const list = all.filter((x) => x.round === round && !!x.parts === paired)
  const records = new Map(list.map((r) => [r.id, r]))
  const item = (id: string) => records.get(id)!
  const rows = list.map((r) => {
    const kind = coverageKind(r)
    const ids = routesFor(r.replay.routes)
    return {
      ...r.current,
      article: r.replay.routes.some((x) => x.article),
      guided: !!ids.length,
      followup: kind === 'ask',
      uncovered: kind === 'none',
      caption: describe(r),
      assigned: r.parts ? r.currentOK : undefined,
      corrected: !r.initialOK && r.currentOK,
      text: [
        r.source?.owner,
        r.note,
        names(r.first.selected),
        ...ids.flatMap((id) => [id, advice[id].title]),
        ...(r.replay.followups ?? []).map((x) => x.prompt),
      ].join(' '),
    }
  })
  const filters: Filter[] = [
    ['すべて', () => true],
    ['初見で誤り', (x) => !item(x.id).initialOK],
    ['再検査で誤り', (x) => !item(x.id).currentOK],
    ...(paired
      ? []
      : ([
          ['計算対象', (x) => !!x.expected.length],
          ['制度案内', (x) => !x.expected.length && !!x.guided],
          ['条文照会', (x) => !x.expected.length && !x.guided && !!x.article],
          ['聞き返し', (x) => !!x.followup],
          ['候補のみ', (x) => coverageKind(item(x.id)) === 'candidate'],
          ['案内なし', (x) => !!x.uncovered],
        ] as Filter[])),
  ]
  const save = () => {
    const ids = new Set(list.flatMap((x) => routesFor(x.replay.routes)))
    downloadJson(
      {
        format: report.format,
        round,
        paired,
        pins: report.pins,
        hashes: report.hashes,
        stats,
        rows: list,
        advice: Object.fromEntries([...ids].map((id) => [id, advice[id]])),
      },
      'ask-known-' + round + '-' + which,
    )
  }
  const groups = [
    ['制度案内', coverage.guide, 'guide'],
    ['条文照会', coverage.article, 'article'],
    ['聞き返し', coverage.ask, 'ask'],
    ['候補のみ', coverage.candidate, 'candidate'],
    ['案内なし', coverage.none, 'none'],
  ] as const
  return (
    <>
      <nav className="faq-tabs known-tabs" aria-label="質問の集合">
        {choices.map(([key, p, label]) => (
          <a
            key={label}
            href={locationFor(key, p)}
            aria-current={round === key && p === paired ? 'page' : undefined}
          >
            {label} <span>{number(report.scores[key][p ? 'paired' : 'original'].total)}問</span>
          </a>
        ))}
      </nav>
      <section className={'known-overview panel' + (paired ? ' is-pair' : '')}>
        <div className="known-left">
          <h2>{paired ? '別件ごとの選び方' : '計算を始める判断'}</h2>
          <div className="known-points">
            <Shift
              title={paired ? '各件に正しく割り当て' : '計算テーマが一致'}
              before={before.inScope}
              after={current.inScope}
              total={inside}
            />
            {!paired && (
              <Shift
                title="対象外で誤開始"
                before={before.falseStarts}
                after={current.falseStarts}
                total={outside}
              />
            )}
          </div>
          <p>
            {paired
              ? '2つの原問を結び、元の順に採点しました。原問と合算しません。'
              : '既知の質問での比較です。未知の質問への精度や、回答の正しさは別に確かめる必要があります。'}
          </p>
        </div>
        {paired ? (
          <div className="known-right">
            <h2>同じテーマでも別々に検査</h2>
            <p>2件のテーマを入れ替えた場合や、計算しない側にもテーマを割り当てた場合は不一致です。</p>
          </div>
        ) : (
          <div className="known-right">
            <h2>計算対象外の{number(outside)}問</h2>
            <div className="known-track" aria-hidden>
              {groups.map(
                ([title, n, key]) =>
                  n > 0 && <span className={'kc-' + key} key={title} style={{ flex: n }} />,
              )}
            </div>
            <dl>
              {groups.map(([title, n, key]) => (
                <div key={title}>
                  <dt>
                    <i className={'kc-' + key} aria-hidden />
                    {title}
                  </dt>
                  <dd>{number(n)}</dd>
                </div>
              ))}
            </dl>
            <p>1問につき上記の順で1つに分類。解決の有無は未評価です。</p>
          </div>
        )}
      </section>
      <details className="known-info">
        <summary>
          <Info size={16} aria-hidden />
          採点方法・検査した版・再現手順
          <ChevronDown size={16} aria-hidden />
        </summary>
        <p>
          初見の時点でAIが決めた正解ラベルをそのまま使いました。専門家による独立した検証はまだです。案内・条文の内容、入力の抽出、計算結果はこの採点に含みません。
        </p>
        <p>
          「案内なし」は制度案内・条文照会・条件の聞き返し・テーマ候補がすべて出なかった行です。一般的な操作説明や利用者が自分で開く検索は数えません。
        </p>
        <div className="faq-links">
          <External href={base + '/tree/' + (round === 'first' ? report.pins.first : report.pins.prior)}>
            初見の版
          </External>
          <External href={base + '/tree/' + report.pins.current}>
            再検査 {report.pins.current.slice(0, 7)}
          </External>
          <External href={github('docs/external-known.md')}>手順と限界</External>
          <External href={github('checks/external/known.jsonl')}>2,022件の記録</External>
        </div>
      </details>
      <Entries
        rows={rows}
        initial={initial}
        repeat
        filters={filters}
        details={(r) => <Evidence row={item(r.id)} />}
        download={save}
      />
    </>
  )
}
