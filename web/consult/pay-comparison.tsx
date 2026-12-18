import { useState } from 'react'
import { ArrowRight, ArrowLeftRight, ChevronDown, Pencil } from 'lucide-react'
import { comparePay, type Difference, type PayComparison } from '../../src/consult/plan/pay-comparison.ts'
import { salary } from '../../src/consult/salary/model.ts'
import { ceiling } from '../../src/consult/salary/tax.ts'
import { sources } from '../../src/consult/salary/sources.ts'
import { yenAmount } from '../../src/consult/plan/salary-input.ts'
import { formatValue } from '../../src/consult/options.ts'
import type { Facts } from '../../src/engine.ts'
import { yen } from '../../src/rules/tax.ts'
import { External } from '../ui.tsx'
import './pay-comparison.css'

const money = (n: number) => formatValue(salary.fields.gross, n)
const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + yen(Math.abs(n))
export type PairOffer = { amounts: [number, number]; start: (mode: 'quick' | 'custom') => void }
export type PairControl = { gross?: number; set: (n?: number) => void }

export function ProposePair({ offer }: { offer: PairOffer }) {
  return (
    <div className="salary-fast pay-offer">
      <div>
        <strong>
          <ArrowLeftRight size={17} />
          {money(offer.amounts[0])} と {money(offer.amounts[1])}
        </strong>
        <p>
          2026年の給与のみ、配偶者・扶養や追加の控除なし。台東区の例で、社会保険料控除を両方とも0円と仮定します。
        </p>
      </div>
      <div className="pay-actions">
        <button type="button" className="button primary" onClick={() => offer.start('quick')}>
          2つの年収を比較する
          <ArrowRight size={16} />
        </button>
        <button type="button" className="plain" onClick={() => offer.start('custom')}>
          控除と地域を指定して比較
        </button>
      </div>
    </div>
  )
}
export function PairNote({ gross }: { gross: number }) {
  return (
    <p className="pay-note">
      <ArrowLeftRight size={15} />
      比較先の年収は{money(gross)}です。控除と地域は共通です。
    </p>
  )
}

export function CompareForm({ facts, control }: { facts: Facts; control: PairControl }) {
  const [value, change] = useState('')
  const [error, problem] = useState('')
  const gross = Number(facts.gross)
  const steps = gross >= 20000000 ? [5000000, 10000000] : [500000, 1000000]
  const choices = [gross - steps[1], gross + steps[0], gross + steps[1]].filter(
    (n) => n >= Number(facts.insurance) && n <= ceiling,
  )
  function submit() {
    const n = value.trim().length <= 40 ? yenAmount(value.normalize('NFKC')) : undefined
    if (n === undefined || !value.trim()) return problem('「700万円」のように年収を1つ入力してください。')
    try {
      comparePay(facts, n)
    } catch (e) {
      return problem((e as Error).message)
    }
    control.set(n)
  }
  return (
    <details className="tax-fold pay-form" key={gross + '-' + control.gross}>
      <summary>
        {control.gross === undefined ? '別の年収と比べる' : '比較先の年収を変更'}
        <ChevronDown size={17} />
      </summary>
      <p>
        年収{money(gross)}と比較します。社会保険料控除{yen(Number(facts.insurance))}と地域の条件は共通です。
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label>
          比較する給与年収
          <input
            type="text"
            autoComplete="off"
            maxLength={40}
            value={value}
            placeholder="例　700万円"
            onChange={(e) => {
              change(e.target.value)
              problem('')
            }}
            aria-invalid={!!error}
          />
        </label>
        <div className="pay-options">
          {choices.map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => {
                change(money(n))
                problem('')
              }}
            >
              {money(n)}
            </button>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="button primary">
          この年収と比べる
          <ArrowRight size={15} />
        </button>
      </form>
    </details>
  )
}

function Delta({ row, primary = false }: { row: Difference; primary?: boolean }) {
  return (
    <div className={primary ? 'pay-primary' : ''}>
      <dt>{row.label}</dt>
      <dd>{signed(row.delta)}</dd>
      <dd>
        <span>{yen(row.before)}</span>
        <span className="sr-only">から</span>
        <ArrowRight size={14} aria-hidden />
        <span>{yen(row.after)}</span>
      </dd>
    </div>
  )
}

export function PayPanel({
  data,
  control,
  edit,
}: {
  data: PayComparison
  control?: PairControl
  edit?: (key: string) => void
}) {
  const { annual, rows, tax, balance, second } = data
  const title = (
    <>
      {money(annual.before)} <span className="sr-only">から</span>
      <ArrowRight size={18} aria-hidden /> {money(annual.after)}
    </>
  )
  return (
    <section className="pay-panel" aria-label="年収による税額の違い">
      <div className="pay-banner">
        <span>給与年収を比較　・　2026年分</span>
        {control ? (
          <h2 tabIndex={-1} data-ask-focus>
            {title}
          </h2>
        ) : (
          <h3>{title}</h3>
        )}
        <dl>
          <div>
            <dt>{balance ? '4税合計の増減' : '所得税と復興特別所得税の差'}</dt>
            <dd>{signed(tax.delta)}</dd>
          </div>
          {balance && (
            <div>
              <dt>年間差引額の増減</dt>
              <dd>{signed(balance.delta)}</dd>
            </div>
          )}
        </dl>
      </div>
      <p>
        給与のみ、配偶者・扶養なし。どちらも社会保険料控除を{yen(second.insurance)}に固定しています。
        {balance ? '地域の税は2027年度の台東区の例です。実際の保険料や振込額は変わる場合があります。' : ''}
      </p>
      {!balance && <p className="tax-alert">{data.pending}共通して計算できた2税のみ比較します。</p>}
      <dl className="pay-rows">
        {rows.map((row) => (
          <Delta key={row.label} row={row} />
        ))}
        <Delta row={tax} primary />
        {balance && <Delta row={balance} primary />}
      </dl>
      {balance && <p>差引額は給与年収から4税と社会保険料を引いた年間の参考額です。</p>}
      {annual.before > 20000000 !== annual.after > 20000000 && (
        <p className="pay-filing">
          {money(annual.before > 20000000 ? annual.before : annual.after)}
          の方は、給与収入が2,000万円を超えるため<External href={sources.filing.url}>確定申告の対象</External>
          です。
        </p>
      )}
      {control && edit && (
        <div className="pay-tools">
          <button type="button" className="plain" onClick={() => edit('insurance')}>
            <Pencil size={13} />
            共通の控除額を変更
          </button>
          <button type="button" className="plain" onClick={() => control.set()}>
            比較を終了
          </button>
        </div>
      )}
      <details className="tax-fold">
        <summary>
          {money(annual.after)}の計算手順と根拠
          <ChevronDown size={17} />
        </summary>
        <ol className="tax-flow">
          {second.steps.map((s, i) => (
            <li key={s.label}>
              <span>{i + 1}</span>
              <div>
                <strong className="pay-step-title">{s.label}</strong>
                <p>{s.detail}</p>
                <div className="tax-sources">
                  {s.sources.map((k) => (
                    <External key={k} href={sources[k].url}>
                      {sources[k].title}
                    </External>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </details>
    </section>
  )
}
