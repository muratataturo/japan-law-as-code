import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  SearchCheck,
  TextSearch,
  MessageCircleQuestion,
  ClipboardCheck,
} from 'lucide-react'
import { External, base, github } from '../ui.tsx'
import { pins7 } from '../../checks/external/seventh-report.ts'
import type { Fraction } from '../../checks/external/score.ts'
import type { Measure7, Filter7 } from './seventh-data.ts'
import report from '../../checks/external/seventh-report.json' with { type: 'json' }

const n = (x: Fraction) => (x.total ? x.n + ' / ' + x.total : '対象なし')
const pct = (v: number) => (v * 100).toFixed(1) + '%'
const ci = (v: { p: number; low: number; high: number } | null) =>
  v ? pct(v.low) + '〜' + pct(v.high) : '対象なし'
function Notes({ scores }: { scores: Measure7 }) {
  const { after: a, before: b } = scores
  const table = [
    ['期待した判定が一致', b.inScopeExact, a.inScopeExact, ci(a.intervals.inScopeExact)],
    ['対象外で判定を開始', b.outOfScopeOpened, a.outOfScopeOpened, ci(a.intervals.outOfScopeOpened)],
    ['開始した判定のうち一致', b.exactWhenOpened, a.exactWhenOpened, ci(a.intervals.exactWhenOpened)],
    ['期待した案内が一致', b.guideInScope, a.guideInScope],
    ['判定と案内の両方が一致', b.direct, a.direct],
    ['指定した入力まで一致', b.withInputs, a.withInputs],
    ['明示された値の一致', b.explicit.exact, a.explicit.exact],
    ['指定した空欄の維持', b.blank.exact, a.blank.exact],
    ['期待のない質問に応答', b.irrelevant, a.irrelevant],
    ['質問ごとの分割が一致', b.assigned, a.assigned],
  ] as const
  return (
    <details className="s7-notes">
      <summary>
        <BookOpen size={16} aria-hidden />
        <span>旧版との比較・検証方法</span>
        <ChevronDown size={16} aria-hidden />
      </summary>
      <div className="s7-method">
        <div>
          <table>
            <thead>
              <tr>
                <th>確認項目</th>
                <th>旧版</th>
                <th>対象版</th>
              </tr>
            </thead>
            <tbody>
              {table.map(([label, old, now, range]) => (
                <tr key={label}>
                  <th scope="row">
                    {label}
                    {range && <small>95%区間　{range}</small>}
                  </th>
                  <td>{n(old)}</td>
                  <td>{n(now)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>95%区間はWilson法で計算。出典や質問内容の偏りは補正していません。</p>
        </div>
        <div>
          <h3>初回の応答をどう数えたか</h3>
          <p>
            初見375問は、判定か案内を期待した144問と、どちらも期待しない231問に分けました。別件79組は、元の質問を2つずつつないだ追加検査です。
          </p>
          <p>
            判定と案内を過不足なく選び、正しい質問に割り当てれば一致です。選択候補は自動判定に数えません。判定を開かなかった場合、指定欄を空欄に保てたとは数えません。
          </p>
          <p>
            実装と期待値の作成は同じAIが担当しました。個別の法的結論や、利用者全体での正答率は測っていません。
          </p>
          <div className="s7-links">
            <External href={base + '/tree/' + pins7.reference}>旧版 {pins7.reference.slice(0, 7)}</External>
            <External href={base + '/tree/' + pins7.candidate}>対象版 {pins7.candidate.slice(0, 7)}</External>
            <External href={github('docs/seventh-results.md')}>検証と再現の手順</External>
            <External href={github('checks/external/seventh-report.json')}>集計データ</External>
          </div>
          <code>全件の観測　SHA-256　{report.sha256}</code>
        </div>
      </div>
    </details>
  )
}
const outcomes = [
  ['hit', '一致', '#14705b'],
  ['some', '一部一致', '#d0993b'],
  ['miss', '必要な応答なし', '#c26950'],
] as const
export function Score7({
  scores,
  paired,
  select,
}: {
  scores: Measure7
  paired: boolean
  select: (filter: Filter7) => void
}) {
  const { after: a, before: b } = scores
  const change = a.direct.n - b.direct.n
  const unit = paired ? '組' : '問'
  const values = [a.direct, a.partly, a.noRelevant]
  const metrics = [
    ['falseStart', '判定を誤って開始', a.outOfScopeOpened, TextSearch],
    ['filled', '明示された値を取得', a.explicit.exact, ClipboardCheck],
    ['blank', '指定の空欄を維持', a.blank.exact, SearchCheck],
    ['spill', '対象外にも応答', a.irrelevant, MessageCircleQuestion],
  ] as const
  let offset = 0
  return (
    <section className="s7-summary" aria-labelledby="s7-summary-title">
      <div className="s7-inside">
        <div className="s7-overview">
          <div className="s7-wheel" aria-hidden>
            <svg viewBox="0 0 140 140">
              {outcomes.map(([k, , color], i) => {
                const ratio = (values[i].n / a.requested) * 100
                const start = offset
                offset += ratio
                return ratio > 0 ? (
                  <circle
                    key={k}
                    r="61"
                    cx="70"
                    cy="70"
                    pathLength="100"
                    strokeWidth="12"
                    fill="none"
                    stroke={color}
                    strokeDasharray={Math.max(0.25, ratio - (ratio === 100 ? 0 : 0.85)) + ' 100'}
                    strokeDashoffset={-start}
                  />
                ) : null
              })}
            </svg>
            <span>
              <b>
                {((a.direct.n / a.requested) * 100).toFixed(1)}
                <small>%</small>
              </b>
              一致率
            </span>
          </div>
          <div className="s7-numbers">
            <h2 id="s7-summary-title">初回の判定・案内が一致</h2>
            <div className="s7-value">
              <strong>{a.direct.n}</strong>
              <span>
                {' '}
                / {a.requested} {unit}
              </span>
              <em>
                {change > 0
                  ? '旧版から ＋' + change + unit
                  : change === 0
                    ? '旧版と同数'
                    : '旧版から ' + change + unit}
              </em>
            </div>
            <p>
              {paired
                ? '2つの相談に、それぞれ必要な応答がそろった組です。'
                : a.size +
                  '問中、判定か案内を期待した' +
                  a.requested +
                  '問を集計。対象外の' +
                  a.unaddressed +
                  '問は除いています。'}
            </p>
          </div>
          <div className="s7-legend">
            {outcomes.map(([key, label, color], i) => (
              <button type="button" key={key} onClick={() => select(key)}>
                <i style={{ backgroundColor: color }} />
                <span>{label}</span>
                <b>{values[i].n}</b>
                <ChevronRight size={14} aria-hidden />
              </button>
            ))}
          </div>
        </div>
        <div className="s7-side">
          {metrics.map(([key, label, f, Icon]) => {
            const content = (
              <>
                <Icon size={17} aria-hidden />
                <span>{label}</span>
                <b>{n(f)}</b>
              </>
            )
            return f.total ? (
              <button type="button" key={key} onClick={() => select(key)}>
                {content}
                <ArrowUpRight aria-hidden size={15} />
              </button>
            ) : (
              <p key={key}>{content}</p>
            )
          })}
        </div>
      </div>
      <Notes scores={scores} />
    </section>
  )
}
