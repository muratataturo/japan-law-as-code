import { CalendarCheck2, Check } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import './reemployment.css'

const yen = (amount: number) => amount.toLocaleString('ja-JP') + '円'
export function RejobResult({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  if (d.rule !== 'rejob' || (d.status !== 'calculated' && d.status !== 'unmet')) return null
  const days = Number(facts.daysLeft)
  const total = Number(facts.benefitDays)
  const { minimumDays, higherDays, usedDaily, rejobRate, rejobYen } = d.values
  const brackets = [
    [undefined, '不足', 0, Number(minimumDays) - 1],
    [60, '60％', Number(minimumDays), Number(higherDays) - 1],
    [70, '70％', Number(higherDays), total],
  ] as const
  const amount = usedDaily !== undefined
  return (
    <section className="grant-bands" aria-label="支給残日数と再就職手当の内訳">
      <h3>
        <CalendarCheck2 size={18} aria-hidden />
        所定{total}日<strong>残り{days}日</strong>
      </h3>
      <div className="grant-track" aria-hidden>
        <i style={{ left: (100 * days) / total + '%' }} />
      </div>
      <ol aria-label="残日数による支給率">
        {brackets.map(([rate, label, start, end]) => {
          const current = rate === rejobRate
          return (
            <li key={label} aria-current={current ? 'true' : undefined}>
              <strong>
                {current && <Check size={14} strokeWidth={3} aria-hidden />}
                {label}
              </strong>
              <span>
                {start}〜{end}日
              </span>
            </li>
          )
        })}
      </ol>
      {amount ? (
        <>
          <div className="grant-total">
            <span>
              {yen(Number(usedDaily))} × {days}日 × {rejobRate}％
            </span>
            <strong>＝ {yen(Number(rejobYen))}</strong>
          </div>
          <p>
            {Number(facts.jobDaily) !== usedDaily && (
              <>
                基本手当日額{yen(Number(facts.jobDaily))}に対し、再就職手当用の上限{yen(Number(usedDaily))}
                を使用。
              </>
            )}
            1円未満は最後に切り捨てます。
          </p>
        </>
      ) : (
        <p>
          {d.status === 'unmet'
            ? '所定給付日数の3分の1を下回るため、金額を出していません。'
            : '残日数から支給率だけを確認しています。支給にはほかの要件があります。'}
        </p>
      )}
    </section>
  )
}
