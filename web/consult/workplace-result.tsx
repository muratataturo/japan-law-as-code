import { CalendarDays, Check, CircleHelp, Minus } from 'lucide-react'
import type { Facts, Rule } from '../../src/engine.ts'
import { visitBands, visitBand } from '../../src/rules/equality.ts'
import './workplace-result.css'

export function VisitSchedule({ week, preview = false }: { week?: unknown; preview?: boolean }) {
  const known =
    typeof week === 'number' && Number.isInteger(week) && week >= 0 && week <= 45 ? week : undefined
  const selected = known === undefined ? undefined : visitBand(known)
  return (
    <figure className="visit-schedule" aria-label="妊婦健診のために時間を確保する間隔">
      <figcaption>
        <b>
          <CalendarDays aria-hidden="true" size={17} />
          妊婦健診の間隔
        </b>
        <span>
          {known === undefined
            ? '医師・助産師の別の指示がない場合'
            : (preview ? '入力中 ・ ' : '') + '妊娠' + known + '週'}
        </span>
      </figcaption>
      <ol>
        {visitBands.map((band) => (
          <li key={band.weeks} aria-current={band === selected ? 'step' : undefined}>
            <span>{band.period}</span>
            <strong>
              <b>{band.weeks}</b>週間
            </strong>
            {band === selected && <Check className="visit-tick" size={15} aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <p>表示の間隔以内ごとに1回、健診に必要な時間を確保します。</p>
    </figure>
  )
}

export function WorkplaceChecklist({ rule, facts }: { rule: Rule; facts: Facts }) {
  return (
    <section className="workplace-checklist" aria-label="3要素の確認内容">
      <h3>3要素の確認内容</h3>
      <ul>
        {Object.entries(rule.fields).map(([key, field]) => {
          const value = facts[key]
          if (field.type !== 'choice' || typeof value !== 'string') return null
          const Icon = value === 'yes' ? Check : value === 'no' ? Minus : CircleHelp
          return (
            <li key={key} data-finding={value}>
              <span>{field.label}</span>
              <strong>
                <Icon size={15} aria-hidden="true" />
                {field.choices[value]}
              </strong>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
