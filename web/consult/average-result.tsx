import { ArrowRight, CalendarDays, Check, Calculator } from 'lucide-react'
import type { Facts, Decision } from '../../src/engine.ts'
import { salaryText, averageSources } from '../../src/rules/average.ts'
import { displayDate } from '../../src/rules/dates.ts'
import { External } from '../ui.tsx'
import './average-result.css'

function Rate({
  label,
  sen,
  used,
  reference,
}: {
  label: string
  sen: number
  used: boolean
  reference: number
}) {
  return (
    <div className="pay-choice" data-used={used}>
      <div className="pay-label">
        <span>
          {label}
          {used && (
            <small>
              <Check size={14} aria-hidden />
              採用
            </small>
          )}
        </span>
        <strong>{salaryText(sen)}</strong>
      </div>
      <div className="pay-track" aria-hidden>
        <i style={{ width: Math.min(100, (sen / reference) * 100) + '%' }} />
      </div>
    </div>
  )
}
export function AverageResult({
  facts,
  decision: d,
  change,
}: {
  facts: Facts
  decision: Decision
  change: (id: string) => void
}) {
  if (d.status !== 'calculated') return null
  if (d.rule === 'avgspan') {
    const { start, through, spanDays } = d.values
    return (
      <section className="pay-calc" aria-label="対象期間の内訳">
        <h3>
          <CalendarDays size={18} aria-hidden />
          使う給与明細の期間
        </h3>
        <ol className="pay-period">
          <li>
            <span>開始</span>
            <time dateTime={String(start)}>{displayDate(String(start))}</time>
          </li>
          <li>
            <span>最終日</span>
            <time dateTime={String(through)}>{displayDate(String(through))}</time>
          </li>
          <li>
            <span>基準日</span>
            <time dateTime={String(facts.event)}>{displayDate(String(facts.event))}</time>
          </li>
        </ol>
        <div className="pay-hint">開始日から最終日までの{spanDays}日間です。基準日は含みません。</div>
        <div className="pay-links">
          <External href={averageSources.period.url}>千葉労働局の算定例（PDF）</External>
          <button onClick={() => change('avgwage')}>
            平均賃金の計算へ
            <ArrowRight size={16} aria-hidden />
          </button>
        </div>
      </section>
    )
  }
  if (!['avgwage', 'offamount', 'fireamount'].includes(d.rule) || !d.values.averageSen) return null
  const { averageSen, ordinarySen, minimumSen, days, payment } = d.values
  const daily = Number(averageSen)
  const fire = d.rule === 'fireamount'
  const total = payment !== undefined
  const compared = minimumSen !== undefined
  const tie = compared && minimumSen === ordinarySen
  return (
    <section className="pay-calc" aria-label="平均賃金と支払額の内訳">
      <h3>
        <Calculator size={18} aria-hidden />
        {compared ? '1日分を比較' : '計算に使う1日分'}
      </h3>
      {compared ? (
        <div>
          <Rate
            label="原則額"
            sen={Number(ordinarySen)}
            used={averageSen === ordinarySen}
            reference={daily}
          />
          <Rate
            label="最低保障額"
            sen={Number(minimumSen)}
            used={!tie && averageSen === minimumSen}
            reference={daily}
          />
          <div className="pay-hint">
            {tie
              ? 'どちらも同額です。'
              : (averageSen === minimumSen ? '最低保障額' : '原則額') +
                'の方が' +
                salaryText(Math.abs(Number(ordinarySen) - Number(minimumSen))) +
                '高くなります。'}{' '}
            暦日{facts.spanDays}日、実働{facts.workDays}日で比較しました。
          </div>
        </div>
      ) : (
        <div className="pay-label">
          <span>
            {ordinarySen === undefined ? '確定した平均賃金' : String(facts.spanDays) + '暦日で割った額'}
          </span>
          <strong>{salaryText(daily)}</strong>
        </div>
      )}
      {total && (
        <div className="pay-final">
          <div>
            {fire ? '予告の不足分' : '終日休業分'}
            <strong>{days}日</strong>
          </div>
          <p>
            {salaryText(daily)}
            {!fire ? ' × 60％' : ''} × {days}日
          </p>
          <div>
            一括での下限<strong>{Number(payment).toLocaleString('ja-JP')}円</strong>
          </div>
          <small>合計してから50銭以上を切り上げます。</small>
        </div>
      )}
      <div className="pay-links">
        <External href={averageSources.examples.url}>神奈川労働局の計算例</External>
        {!total && (
          <button onClick={() => change('wageitem')}>
            含める賃金を確認
            <ArrowRight size={16} aria-hidden />
          </button>
        )}
      </div>
    </section>
  )
}
