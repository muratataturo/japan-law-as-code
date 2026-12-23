import { useState } from 'react'
import { Landmark, Building2, Plus, MailCheck, WalletCards, JapaneseYen, FileText, Users } from 'lucide-react'
import { taxSummary, taxSummaryText, type TaxSummaryKey } from '../../src/consult/resident-explanations.ts'
import './tax-summary.css'

const plans = {
  'resident-groups': ['個人住民税の内訳', Landmark],
  'resident-post': ['郵送前の確認', MailCheck],
  'resident-income-words': ['収入から所得へ', WalletCards],
  'resident-common-life': ['同居と別居の考え方', Users],
  'tax-employer': ['給与担当者の手順', FileText],
  'tax-switch': ['納め方と手続', Building2],
  'tax-pension-income': ['年金の種類と課税', JapaneseYen],
} as const

export function TaxSummary({ name, answer }: { name: TaxSummaryKey; answer: string }) {
  const [heading, Icon] = plans[name]
  const [lead, after] = answer.split(taxSummaryText(name))
  const checklist = name === 'tax-employer' || name === 'resident-post'
  const [checked, change] = useState<string[]>([])
  const rows = taxSummary[name]
  const parts = name === 'resident-groups'
  return (
    <section className="tax-summary" aria-label={heading} data-analysis={name}>
      {lead?.trim() && <p>{lead.trim()}</p>}
      <div className="tax-sheet">
        <div className="tax-sheet-top">
          <Icon size={18} strokeWidth={1.85} aria-hidden />
          <b>{heading}</b>
          {checklist && (
            <span role="status" aria-label="確認した項目">
              {checked.length} / {rows.length}
            </span>
          )}
        </div>
        {checklist ? (
          <fieldset>
            <legend className="sr-only">{heading}</legend>
            {rows.map(([k, d]) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={checked.includes(k)}
                  onChange={(e) =>
                    change(e.currentTarget.checked ? [...checked, k] : checked.filter((x) => x !== k))
                  }
                />
                <span>
                  <strong>{k}</strong>
                  {d}
                </span>
              </label>
            ))}
            <small>確認は任意です。チェックは保存されません。</small>
          </fieldset>
        ) : (
          <dl className={parts ? 'tax-share' : undefined}>
            {rows.map(([k, d], i) => (
              <div key={k}>
                <dt>
                  {parts && i === 1 && <Plus aria-hidden size={16} strokeWidth={2.25} />}
                  <b>{k}</b>
                </dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {after?.trim() && <p>{after.trim()}</p>}
    </section>
  )
}
