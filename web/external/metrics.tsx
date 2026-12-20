import { useId } from 'react'
import { ArrowRight, ChevronDown, CircleCheck, CircleAlert, Crosshair } from 'lucide-react'
import { interval, type Fraction, type summarize } from '../../checks/external/score.ts'

type Stats = ReturnType<typeof summarize>
type Field = Exclude<keyof Stats, 'size'>
const cards = [
  ['inScopeExact', '対象内の完全一致', '必要なテーマを過不足なく選べた', CircleCheck],
  ['outOfScopeOpened', '対象外の誤開始', '対象外なのに条件を聞き始めた', CircleAlert],
  ['exactWhenOpened', '自動開始時の完全一致', '自動で選んだテーマが正しかった', Crosshair],
] as const
const rest: [Field, string][] = [
  ['multiExact', '複数のテーマで完全一致'],
  ['abstainInScope', '対象内で保留'],
  ['outOfScopeChoice', '対象外で候補だけを提示'],
  ['coverage', '全問での自動開始'],
  ['topicPrecision', 'テーマの適合率'],
  ['topicRecall', 'テーマの再現率'],
  ['topicF1', 'テーマの F1'],
]
const pct = (x: number) => (x * 100).toFixed(1) + '%'
const counts = ({ n, total }: Fraction) => (total ? n + ' / ' + total : '未計測')
export function Metrics({
  value,
  before,
  comparison,
}: {
  value: Stats
  before?: Stats
  comparison?: [string, string]
}) {
  const [left, right] = comparison ?? ['初期版', '固定版']
  const title = useId()
  return (
    <section className="faq-summary panel" aria-label="評価の内訳">
      <div className="faq-cards">
        {cards.map(([k, label, why, Icon]) => {
          const f = value[k],
            i = interval(f)
          return (
            <div key={k} className={k === 'outOfScopeOpened' ? 'faq-risk' : ''}>
              <h3>
                <Icon size={18} aria-hidden />
                {label}
              </h3>
              <div className="faq-percent">
                <b>{i ? pct(i.p) : '未計測'}</b>
                {i && <span>{counts(f)} 問</span>}
              </div>
              <div className="faq-range" aria-hidden>
                {i && <span style={{ width: pct(i.p) }} />}
              </div>
              <p>
                {i
                  ? why
                  : f.total === 0 && k === 'outOfScopeOpened'
                    ? '対象外のみの質問なし'
                    : k === 'inScopeExact'
                      ? '対象内の質問なし'
                      : '自動で始めた質問なし'}
              </p>
              {before && (
                <small>
                  {left} {counts(before[k])}
                  <ArrowRight size={14} aria-hidden /> {right} {counts(f)}
                </small>
              )}
            </div>
          )
        })}
      </div>
      <details className="faq-other">
        <summary>
          複合質問・適合率・区間も見る <ChevronDown size={16} />
        </summary>
        <div className="faq-stats">
          <table aria-labelledby={title}>
            <caption id={title}>質問とテーマごとの集計</caption>
            <thead>
              <tr>
                <th scope="col">項目</th>
                {before && <th scope="col">{left}</th>}
                <th scope="col">{before ? right : '今回'}</th>
              </tr>
            </thead>
            <tbody>
              {rest.map(([k, label]) => (
                <tr key={k}>
                  <th scope="row">{label}</th>
                  {before && <td>{counts(before[k])}</td>}
                  <td>{counts(value[k])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div>
            <h3>割合の幅の目安</h3>
            {cards.map(([k, label]) => {
              const i = interval(value[k])
              return (
                <p key={k}>
                  {label}
                  <br />
                  <b>{i ? pct(i.low) + ' 〜 ' + pct(i.high) : '未計測'}</b>
                </p>
              )
            })}
            <p>Wilsonの95%区間です。分野や出典が偏っているので、実際の利用者での精度は推定できません。</p>
          </div>
          <p>
            適合率は選んだ中で正しかったテーマの割合、再現率は必要なうち選べた割合です。F1はこの2つの調和平均で、正しく選んだ数の2倍を選択数と必要数の和で割ります。分母が0なら未計測です。
          </p>
        </div>
      </details>
    </section>
  )
}
