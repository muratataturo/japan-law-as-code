import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Calculator, Info, Pencil, X } from 'lucide-react'
import { salary } from '../../src/consult/salary/model.ts'
import { formatValue } from '../../src/consult/options.ts'
import { yen } from '../../src/rules/tax.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import {
  chooseSum,
  names,
  selectedSum,
  sourcesFor,
  asksForSum,
  type IncomeTax,
  type TaxChoice,
  type TaxSum,
} from '../../src/consult/plan/tax-sum.ts'
import './tax-sum.css'

export function TaxSumView({ sum }: { sum: TaxSum }) {
  return (
    <section className="tax-sum" aria-label="選んだ税額の参考合計">
      <div className="sum-heading">
        <Calculator size={16} aria-hidden />
        選んだ税額の参考合計
      </div>
      <div className="sum-grid">
        {sum.rows.map((row) => (
          <div className="sum-amounts" key={row.gross ?? 'income'}>
            {row.gross !== undefined && <span>給与年収 {formatValue(salary.fields.gross, row.gross)}</span>}
            <strong className="sum-total">{yen(row.total)}</strong>
            <dl>
              {row.lines.map((l) => (
                <div key={l.key}>
                  <dt>{names[l.key]}</dt>
                  <dd>{yen(l.amount)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p>{sum.detail}</p>
    </section>
  )
}

type Update = { plan: Plan; update: (p: Plan) => void }
type Form = Update & { sources: ReturnType<typeof sourcesFor>; sum?: TaxSum }
const titles = { salary: '給与年収から試算した税額', income: '課税所得から計算した所得税' }

function TaxChooser({ plan, update, sources, sum }: Form) {
  const [editing, setEditing] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  useEffect(() => {
    if (editing) {
      form.current?.querySelector<HTMLInputElement>('input:checked, input')?.focus({ preventScroll: true })
      form.current?.scrollIntoView({ block: 'nearest' })
    } else if (closing.current) {
      closing.current = false
      toggle.current?.focus()
    }
  }, [editing])
  const [basis, setBasis] = useState(
    sum?.input.basis ?? (sources.length === 1 ? sources[0].basis : undefined),
  )
  const source = sources.find((s) => s.basis === basis)
  const [include, pick] = useState<IncomeTax[]>(sum?.input.include ?? source?.options ?? [])
  function apply(choice: TaxChoice | null) {
    setEditing(false)
    update(chooseSum(plan, choice))
  }
  function open() {
    const current = sum?.input.basis ?? (sources.length === 1 ? sources[0].basis : undefined)
    setBasis(current)
    pick(sum?.input.include ?? sources.find((s) => s.basis === current)?.options ?? [])
    setEditing(true)
  }
  return (
    <div className="sum-panel">
      {sum && <TaxSumView sum={sum} />}
      {!editing ? (
        <div className="sum-tools">
          <button type="button" className="plain" onClick={open} ref={toggle}>
            {sum ? (
              <>
                <Pencil size={14} />
                税目を変更
              </>
            ) : (
              <>
                <Calculator size={16} />
                税額を合計する
              </>
            )}
          </button>
          {sum && (
            <button type="button" className="plain" onClick={() => apply(null)}>
              <X size={15} />
              合計を外す
            </button>
          )}
        </div>
      ) : (
        <form
          className="sum-choose"
          ref={form}
          onSubmit={(e) => {
            e.preventDefault()
            if (basis && include.length) apply({ basis, include })
          }}
        >
          <div className="sum-tools">
            <strong>贈与税 {yen(sources[0].gift)} に加える税額</strong>
            <button
              type="button"
              className="plain"
              onClick={() => {
                closing.current = true
                setEditing(false)
              }}
            >
              <X size={15} />
              閉じる
            </button>
          </div>
          {sources.length > 1 && (
            <fieldset>
              <legend>所得税の重複を避けるため、計算を1つ選んでください。</legend>
              {sources.map((s) => (
                <label key={s.basis}>
                  <input
                    type="radio"
                    name="sum-basis"
                    value={s.basis}
                    checked={basis === s.basis}
                    onChange={() => {
                      setBasis(s.basis)
                      pick(s.options)
                    }}
                  />
                  {titles[s.basis]}
                </label>
              ))}
            </fieldset>
          )}
          {source && (
            <fieldset>
              <legend>含める税目を1つ以上選んでください。</legend>
              {source.options.map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={include.includes(k)}
                    onChange={(e) =>
                      pick(e.currentTarget.checked ? [...include, k] : include.filter((i) => i !== k))
                    }
                  />
                  {names[k]}
                  {source.cases.length === 1 && <span>{yen(source.cases[0].amounts[k]!)}</span>}
                </label>
              ))}
            </fieldset>
          )}
          {source?.basis === 'salary' && source.options.length < 4 && (
            <p>保留中の住民税・森林環境税は選べません。</p>
          )}
          {source && source.cases.length > 1 && <p>年収ごとに同じ贈与税を1回ずつ加えます。</p>}
          <button type="submit" className="button primary" disabled={!basis || !include.length}>
            選んだ税額を合計する <ArrowRight size={15} />
          </button>
        </form>
      )}
    </div>
  )
}

export function TaxSumPanel({ plan, update }: Update) {
  const items = plan.items.filter((i) => ['gift', 'salary', 'income'].includes(i.session.rule.id))
  if (items.length < 2 || !items.some((i) => i.session.rule.id === 'gift')) return null
  const sources = sourcesFor(plan)
  if (!sources.length) {
    if (!asksForSum(plan.question)) return null
    return (
      <div className="sum-pending">
        <Info size={16} aria-hidden />
        <p>
          {items.every(isComplete)
            ? '個別確認が必要な税額があるため、合計を保留しています。'
            : '両方の税額を確認すると、ここに参考合計を表示できます。'}
        </p>
      </div>
    )
  }
  const sum = selectedSum(plan)
  return (
    <TaxChooser
      key={JSON.stringify([sources, sum?.input])}
      plan={plan}
      update={update}
      sources={sources}
      sum={sum}
    />
  )
}
