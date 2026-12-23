import { useState } from 'react'
import { ChevronRight, Users, Landmark, BriefcaseBusiness, Check } from 'lucide-react'
import { claimForms, claimTitle, type ClaimPlan } from '../../src/consult/life-guides.ts'
import links from '../../data/guide-links.lock.json' with { type: 'json' }
import { External } from '../ui.tsx'
import './life.css'

const paths = [
  { id: 'nhi', title: '国民健康保険', office: '住所地の市区町村', days: 14, Icon: Landmark },
  { id: 'voluntary', title: '任意継続', office: '退職前の保険者', days: 20, Icon: BriefcaseBusiness },
] as const

export function InsurancePaths({ choose }: { choose: (id: string) => void }) {
  return (
    <section className="insurance-paths" aria-label="健康保険の比較">
      <p>
        <b>資格を失った日からの目安</b>
        <span>通常は退職日の翌日</span>
      </p>
      <div className="insurance-offices">
        {paths.map(({ id, title, days, office, Icon }) => (
          <button key={id} type="button" data-insurance={id} onClick={() => choose(id)}>
            <Icon size={18} aria-hidden />
            <span>
              <strong>{title}</strong>
              <small>{office}</small>
            </span>
            <span className="insurance-due">
              <b>{days}</b>日以内
            </span>
            <ChevronRight size={16} aria-hidden />
          </button>
        ))}
        <div className="insurance-family">
          <Users size={18} aria-hidden />
          <div>
            <strong>家族の被扶養者</strong>
            <small>家族の勤務先で収入などの条件を確認</small>
          </div>
        </div>
      </div>
      <div className="insurance-source">
        再就職先の保険に入る場合は別です。<External href={links.afterHealth.url}>協会けんぽの案内</External>
      </div>
    </section>
  )
}

export function ClaimReview({ name }: { name: ClaimPlan }) {
  const item = claimForms[name]
  const [checks, setChecks] = useState<string[]>([])
  return (
    <>
      <p>{item.intro}</p>
      <div className="claim-review">
        {(['bill', 'aid'] as const).map((kind) => {
          const total = item[kind].filter((text) => checks.includes(text)).length
          return (
            <fieldset key={kind}>
              <legend>{claimTitle[kind]}</legend>
              {item[kind].map((text) => (
                <label key={text}>
                  <input
                    type="checkbox"
                    checked={checks.includes(text)}
                    onChange={(ev) => {
                      const value = ev.currentTarget.checked
                      setChecks((prev) => (value ? [...prev, text] : prev.filter((x) => x !== text)))
                    }}
                  />
                  <span aria-hidden>
                    <Check size={15} strokeWidth={3} />
                  </span>
                  <span>{text}</span>
                </label>
              ))}
              <span className="sr-only" role="status">
                {total} / {item[kind].length} 件を確認
              </span>
            </fieldset>
          )
        })}
        <small>該当するほうだけ確認できます。チェックは保存されず、支給の可否には影響しません。</small>
      </div>
    </>
  )
}
