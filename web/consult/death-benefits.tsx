import { useState } from 'react'
import { ArrowRight, ChevronRight, ShieldCheck } from 'lucide-react'
import { benefitParts, canConfirmBenefits, confirmBenefits } from '../../src/consult/plan/death-benefits.ts'
import type { Plan } from '../../src/consult/plan/index.ts'
import { progress } from '../../src/consult/dialog.ts'
import { formatValue } from '../../src/consult/options.ts'
import './death-benefits.css'

const checks = [
  ['heirs', '人数は放棄前・養子の制限後。金額は放棄者等を除く相続人全員の合計'],
  ['life', '保険金は故人の保険料負担分のみ'],
  ['pay', '退職金は死亡後3年以内に支給確定'],
] as const
export function BenefitComparison({
  plan,
  update,
  choose,
  open,
}: {
  plan: Plan
  update: (p: Plan) => void
  choose: (id: string) => void
  open: (key: string) => void
}) {
  const [accepted, setAccepted] = useState({ heirs: false, life: false, pay: false })
  const parts = benefitParts(plan)
  if (!parts) return null
  const batch = canConfirmBenefits(plan)
  const complete = parts.every((p) => p.confirmed)
  if (!batch && !complete) return null
  const count = parts[0].session.facts.count
  const common = count === parts[1].session.facts.count
  const rows = parts.map(({ session }, index) => {
    const { rule, facts } = session
    const values = complete ? progress(session).decision.values : undefined
    return {
      id: rule.id,
      title: index === 0 ? '死亡保険金' : '死亡退職金',
      received: formatValue(rule.fields.received, facts.received),
      amount: Number(facts.received),
      facts,
      values,
    }
  })
  const maximum = Math.max(1, ...rows.map((r) => r.amount))
  const ready = checks.every(([id]) => accepted[id])
  return (
    <section className="benefit-comparison" aria-label="死亡保険金と死亡退職金の比較">
      <div className="benefit-title">
        <strong>{complete ? '受取額の内訳' : '質問からの候補'}</strong>
        {common && (
          <span>
            法定相続人 <b>{count}人</b>
          </span>
        )}
      </div>
      <div className="benefit-entries">
        {rows.map(({ id, title, received, values, facts }) => (
          <div className="benefit-entry" key={id}>
            <button
              type="button"
              onClick={() => choose(id)}
              aria-label={title + ' ' + received + ' ' + (complete ? '結果と根拠' : '入力を確認')}
            >
              <span>{title}</span>
              <strong>{received}</strong>
              <ChevronRight size={16} aria-hidden />
            </button>
            {values && (
              <>
                <div className="benefit-rail" aria-hidden>
                  <span style={{ width: (Number(values.exempt) * 100) / maximum + '%' }} />
                  <span style={{ width: (Number(values.included) * 100) / maximum + '%' }} />
                </div>
                <div className="benefit-amounts">
                  <span>
                    非課税 <b>{formatValue(parts[0].session.rule.fields.received, values.exempt)}</b>
                  </span>
                  <span>
                    課税対象 <b>{formatValue(parts[0].session.rule.fields.received, values.included)}</b>
                  </span>
                </div>
                {(!common || facts.recipients !== 'heirs') && (
                  <p>{facts.recipients === 'heirs' ? '法定相続人' + facts.count + '人' : '相続人以外の分'}</p>
                )}
              </>
            )}
          </div>
        ))}
      </div>
      <div className="benefit-limit">
        <span>{complete ? '課税対象額は、納める税額とは異なります。' : '別枠で各500万円 × 人数'}</span>
        <button className="plain" type="button" onClick={() => open('estate.12.1')}>
          相続税法12条
        </button>
      </div>
      {batch && (
        <fieldset className="benefit-checks">
          <legend>
            <ShieldCheck size={16} aria-hidden />
            2件まとめて確認する場合
          </legend>
          {checks.map(([key, text]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={accepted[key]}
                onChange={(e) => setAccepted({ ...accepted, [key]: e.currentTarget.checked })}
              />
              <span>{text}</span>
            </label>
          ))}
          <button
            type="button"
            className="button primary"
            disabled={!ready}
            onClick={() => {
              update(confirmBenefits(plan, accepted))
              setAccepted({ heirs: false, life: false, pay: false })
            }}
          >
            両方の課税対象額を見る
            <ArrowRight size={16} aria-hidden />
          </button>
          <p>条件が異なる場合は、項目ごとに確認できます。</p>
        </fieldset>
      )}
    </section>
  )
}
