import { ArrowRight, Calculator, Check, Clock3, Moon, TriangleAlert } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { payFigure } from '../../src/rules/month-premium.ts'
import './month-pay.css'

const hours = (n: number) =>
  n < 60 ? n + '分' : Math.floor(n / 60) + '時間' + (n % 60 ? (n % 60) + '分' : '')

export function PayNext({ choose }: { choose: (id: string) => void }) {
  return (
    <button type="button" className="month-next" onClick={() => choose('paymonth')}>
      <Calculator size={18} aria-hidden />
      <span>
        自分の月給で試算する<small>所定時間と実際の勤務から計算</small>
      </span>
      <ArrowRight size={18} aria-hidden />
    </button>
  )
}

export function PayMethod({ answer }: { answer: string }) {
  const [lead, example] = answer.split('\n')
  return (
    <div className="month-method">
      <p>{lead}</p>
      <div>
        <b>
          <Calculator size={16} aria-hidden />
          法定時間外の計算例
        </b>
        <p>{example}</p>
      </div>
    </div>
  )
}

// All totals are stored in the receipt. Only presentation and the
// contribution of each band are expanded here, never rounded and re-used.
export function PayBreakdown({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  if (d.rule !== 'paymonth' || d.status !== 'calculated') return null
  const { first, over, duration } = d.values
  const figure = (key: string) => {
    const direct = d.values[key]
    if (typeof direct === 'number') return payFigure(direct, 1)
    const [n, m] = String(d.values[key + 'Ratio'])
      .split('/')
      .map(Number)
    return payFigure(n, m)
  }
  const inside = f.work === 'night'
  const year = f.basis === 'year'
  const base = Number(f.basePay) * (year ? 12 : 1)
  const minutes = Number(year ? f.yearMinutes : f.monthMinutes)
  const regular = base * Number(duration)
  const rows = [
    { title: '時間外・60時間まで', time: Number(first), rate: 25 },
    { title: '時間外・60時間超', time: Number(over), rate: 50 },
    { title: '法定休日', time: Number(f.holidayMinutes ?? 0), rate: 35 },
    { title: '深夜', time: Number(f.nightMinutes), rate: 25 },
  ].filter((r) => r.time > 0)
  return (
    <section className="month-pay" aria-label="月給に加わる賃金の内訳">
      <header>
        <div>
          <Clock3 size={16} aria-hidden />
          通常の1時間分
        </div>
        <b>{figure('hourly')}</b>
      </header>
      <p>
        {payFigure(Number(f.basePay), 1)}
        {year ? ' × 12 ÷ 年間' : ' ÷ 月'}
        {hours(minutes)}
      </p>
      <div className="month-part" data-paid={inside}>
        <span>
          対象時間の通常分<small>{hours(Number(duration))}の通常賃金</small>
        </span>
        <span>
          {payFigure(regular, minutes)}
          {inside && (
            <small>
              <Check size={12} aria-hidden />
              月給に含む
            </small>
          )}
        </span>
      </div>
      <div className="month-part" data-extra="true">
        <span>割増分</span>
        <b>{figure('premiumPay')}</b>
      </div>
      {rows.map(({ title, time, rate }) => (
        <div className="month-band" key={title}>
          <span>
            {title === '深夜' && <Moon size={13} aria-hidden />}
            {title}
            <small>
              {hours(time)} × {rate}％
            </small>
          </span>
          <span>{payFigure(base * time * rate, minutes * 100)}</span>
        </div>
      ))}
      <div className="month-total">
        <span>
          月給への加算<small>{inside ? '深夜の割増分のみ' : '通常分 ＋ 割増分'}</small>
        </span>
        <b>{figure('addition')}</b>
      </div>
      {Number(f.nightMinutes) > 0 && !inside && (
        <p className="month-help">深夜は対象時間の内数です。通常分は一度だけ数え、深夜の割増分を重ねます。</p>
      )}
      {Object.keys(d.values).some((k) => k.endsWith('Ratio')) && (
        <p className="month-help">
          表示は小数第2位まで。途中で丸めずに合計するため、表示額の和とずれることがあります。
        </p>
      )}
    </section>
  )
}

export function PayDifference() {
  return (
    <aside className="month-check" aria-label="掲載額と再計算の違い">
      <b>
        <TriangleAlert size={17} aria-hidden />
        資料の式と掲載額に差があります
      </b>
      <p>
        大垣労働基準監督署の資料（印刷頁33、例1）の式を検算しました。元の設例は、式から求めた金額で照合します。
      </p>
      <div>
        <span>掲載額</span>
        <strong>10,000円</strong>
      </div>
      <div>
        <span>170,000円 ÷ 170 × 1.25 × 10</span>
        <strong>12,500円</strong>
      </div>
      <a
        href="https://jsite.mhlw.go.jp/gifu-roudoukyoku/content/contents/001321035.pdf#page=34"
        target="_blank"
        rel="noreferrer"
      >
        岐阜労働局掲載の原資料を開く（PDF）
      </a>
    </aside>
  )
}
