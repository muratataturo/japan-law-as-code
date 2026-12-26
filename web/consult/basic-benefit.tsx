import { ArrowDown, Scale, ChevronDown } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import './basic-benefit.css'

const yen = (n: number) => n.toLocaleString('ja-JP') + '円'

function Comparison({
  title,
  a,
  b,
  high,
}: {
  title: string
  a: [string, number]
  b: [string, number]
  high: boolean
}) {
  const tie = a[1] === b[1]
  const chosen = high ? Math.max(a[1], b[1]) : Math.min(a[1], b[1])
  return (
    <div className="basic-comp">
      <div className="basic-comp-title">
        <span>{title}</span>
        <small>{tie ? '円表示は同額' : high ? '高い方を使う' : '低い方を使う'}</small>
      </div>
      <dl>
        {[a, b].map(([label, amount]) => (
          <div key={label} className={amount === chosen && !tie ? 'basic-chosen' : undefined}>
            <dt>{label}</dt>
            <dd>
              {yen(amount)}
              {!tie && amount === chosen && <strong>採用</strong>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// Display only the figures and explanation recorded by the decision engine.
// Bars use one scale in yen. A clipped wage is the comparison baseline.
export function BasicBenefitResult({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  if (d.rule !== 'jobdaily' || d.status !== 'calculated') return null
  const {
    rawWage,
    usedWage,
    wageLimit,
    jobDaily,
    seniorDaily,
    standardWage,
    guaranteedWage,
    firstDaily,
    secondDaily,
  } = d.values
  const senior = seniorDaily !== undefined
  const benefit = Number(seniorDaily ?? jobDaily)
  const wage = Number(usedWage)
  const clipped = rawWage !== usedWage
  const two = firstDaily !== undefined
  const details = d.steps.filter((step) => /二つの式|低い方を適用|％の区分|下がる区分/.test(step.label))
  return (
    <section className="basic-calc" aria-label="賃金日額から給付額までの内訳">
      <h3>
        <Scale size={18} aria-hidden />
        {senior ? '一時金の計算に使う額' : '1日分の計算'}
        <span>離職時 {String(facts.basicAge)}歳</span>
      </h3>
      {guaranteedWage !== undefined && (
        <Comparison
          high
          title="賃金日額を比較"
          a={['6か月の原則', Number(standardWage)]}
          b={['最低保障', Number(guaranteedWage)]}
        />
      )}
      {clipped && (
        <div className="basic-limit">
          <span>
            {yen(Number(rawWage))} を{Number(rawWage) > wage ? '年齢別の上限' : '下限'}に調整
          </span>
        </div>
      )}
      <div className="basic-bar">
        <div>
          計算に使う賃金日額<b>{yen(wage)}</b>
        </div>
        <span aria-hidden>
          <i />
        </span>
      </div>
      <div className="basic-down">
        <ArrowDown size={15} aria-hidden />
        <span>{two ? '2つの式を比較' : '給付率を適用'}</span>
      </div>
      {two && (
        <Comparison
          high={false}
          title="給付額を比較"
          a={['① 逓減式', Number(firstDaily)]}
          b={['② 5％＋4,848円', Number(secondDaily)]}
        />
      )}
      <div className="basic-bar basic-benefit">
        <div>
          {senior ? '1日相当額' : '基本手当日額'}
          <b>{yen(benefit)}</b>
        </div>
        <span aria-hidden>
          <i style={{ width: (100 * benefit) / wage + '%' }} />
        </span>
      </div>
      {two && firstDaily === secondDaily && (
        <p className="basic-tie">端数を含めて比較した後、1円未満を切り捨てます。</p>
      )}
      <details className="basic-details">
        <summary>
          給付率と計算式
          <ChevronDown size={16} aria-hidden />
        </summary>
        <div>
          <p>賃金日額の下限は3,203円、離職時の年齢に応じた上限は{yen(Number(wageLimit))}です。</p>
          {details.map((s) => (
            <p key={s.label}>{s.detail}</p>
          ))}
        </div>
      </details>
    </section>
  )
}
