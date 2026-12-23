import { Banknote, CalendarDays, ReceiptText } from 'lucide-react'
import type { Facts, Decision } from '../../src/engine.ts'
import { displayDate } from '../../src/rules/dates.ts'
import { wageFundSources as sources } from '../../src/rules/insolvency.ts'
import { External } from '../ui.tsx'
import './average-result.css'
import './fund-result.css'

const yen = (x: number | string) => Number(x).toLocaleString('ja-JP') + '円'
const when = (x: number | string) => <time dateTime={String(x)}>{displayDate(String(x))}</time>
function SumLine({ title, value }: { title: string; value: number | string }) {
  return (
    <div className="pay-label">
      <span>{title}</span>
      <strong>{yen(value)}</strong>
    </div>
  )
}

export function FundResult({ facts: f, decision: d }: { facts: Facts; decision: Decision }) {
  if (!['met', 'unmet', 'calculated'].includes(d.status)) return null
  if (d.rule === 'fundsum') {
    const { total, cap, base, paymentYen } = d.values
    const limited = Number(total) > Number(cap)
    return (
      <section className="pay-calc fund-calc" aria-label="未払額と立替払額の内訳">
        <h3>
          <Banknote size={19} aria-hidden />
          どこまで立替払いになる？
        </h3>
        {f.accounting === 'parts' && (
          <div className="fund-parts">
            <SumLine title="定期賃金" value={f.wageOwed} />
            <SumLine title="退職手当" value={f.exitOwed} />
          </div>
        )}
        <SumLine title="対象の未払総額" value={total} />
        {cap !== undefined ? (
          <>
            <SumLine title={f.ageAtExit + '歳の限度額'} value={cap} />
            <div className="pay-final">
              <SumLine title={limited ? '上限を適用した額' : '計算に使う額'} value={base} />
              <p>× 80％（1円未満を切り捨て）</p>
              <SumLine title="立替払額" value={paymentYen} />
            </div>
            <div aria-hidden className="fund-ratio">
              <i style={{ width: (100 * Number(paymentYen)) / Number(total) + '%' }} />
            </div>
            <div className="fund-key">
              <span>立替払い</span>
              <span>未払総額との差 {yen(Number(total) - Number(paymentYen))}</span>
            </div>
          </>
        ) : (
          <p className="pay-hint">下限は2万円です。未払総額が2万円ちょうどなら計算対象に入ります。</p>
        )}
        <div className="pay-links">
          <External href={sources.fund.url}>労働者健康安全機構の計算例</External>
        </div>
      </section>
    )
  }
  if (d.rule === 'fundtax' && d.values.withheld !== undefined) {
    return (
      <section className="pay-calc fund-calc" aria-label="国税の源泉徴収の内訳">
        <h3>
          <ReceiptText size={18} aria-hidden />
          受給申告書を出していない場合
        </h3>
        <div className="pay-final">
          <SumLine title={f.payment === 'fund' ? '立替払額' : '支給額'} value={f.paymentYen} />
          <p>× 20.42％（1円未満を切り捨て）</p>
          <SumLine title="国税の源泉徴収額" value={d.values.withheld} />
        </div>
        <div className="pay-hint">
          所得税と復興特別所得税の合計です。{f.payment === 'fund' ? '元の未払総額は計算に使いません。' : ''}
        </div>
        <div className="pay-links">
          <External href={sources.tax.url}>所得区分</External>
          <External href={sources.noForm.url}>国税庁の計算例</External>
        </div>
      </section>
    )
  }
  const { start, through } = d.values
  if (!start || !through || !['fundend', 'fundwhen', 'funditem'].includes(d.rule)) return null
  const isClaim = d.rule === 'fundwhen',
    isExit = d.rule === 'fundend'
  const name = isClaim
    ? f.filing === 'recognition'
      ? '認定を申請する期間'
      : '立替払いを請求する期間'
    : isExit
      ? '退職日の対象期間'
      : '支払期日の対象期間'
  const day = isClaim ? f.trigger : isExit ? f.left : f.due
  const label = isClaim
    ? f.filing === 'recognition'
      ? '退職日'
      : f.filing === 'claim'
        ? '開始決定日・命令日'
        : '倒産認定日'
    : isExit
      ? '退職日'
      : '支払期日'
  return (
    <section className="pay-calc fund-calc" aria-label={name}>
      <h3>
        <CalendarDays size={18} aria-hidden />
        {name}
      </h3>
      <div className="pay-label">
        {label}
        <strong>{when(day)}</strong>
      </div>
      <dl className="fund-dates">
        <div>
          <dt>初日</dt>
          <dd>{when(start)}</dd>
        </div>
        <div>
          <dt>末日</dt>
          <dd>{when(through)}</dd>
        </div>
      </dl>
      <div className="pay-hint">
        {isClaim
          ? f.filing === 'recognition'
            ? '退職日の翌日から6か月です。'
            : '機構への請求は決定・命令または認定の翌日から2年です。'
          : isExit
            ? '申立日などの6か月前から2年間です。'
            : '基準退職日の6か月前から請求日の前日までです。'}
      </div>
      <div className="pay-links">
        <External href={sources.ministry.url}>厚生労働省の制度解説</External>
      </div>
    </section>
  )
}
