import { Check, ChevronRight } from 'lucide-react'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import './tax-agenda.css'

const labels: Record<string, string> = {
  salary: '年収と税額',
  income: '課税所得',
  payfile: '確定申告',
  pensionfile: '年金の申告',
  townfile: '住民税申告',
  yearadjust: '年末調整',
  onestop: 'ワンストップ',
  sideprofit: '副業の所得',
  fileday: '申告期限',
  resplace: '転居と課税先',
  respay: '給与天引き',
  resbill: '普通徴収',
  respension: '年金天引き',
  resexit: '退職後の納付',
}

export function hasTaxAgenda(plan: Plan) {
  return (
    plan.items.length >= 3 &&
    plan.items.every((p) => Object.hasOwn(labels, p.session.rule.id)) &&
    plan.items.some((p) => ['salary', 'payfile', 'townfile', 'pensionfile'].includes(p.session.rule.id))
  )
}

// Use the same order, progress check and action as the full explanations.
// An unconfirmed value is a candidate and never marks this item as done.
export function TaxAgenda({ plan, choose }: { plan: Plan; choose: (id: string) => void }) {
  if (!hasTaxAgenda(plan)) return null
  return (
    <nav className="tax-agenda" aria-label="税金の確認項目">
      <ol>
        {plan.items.map((item, i) => {
          const id = item.session.rule.id
          const done = isComplete(item)
          return (
            <li key={id}>
              <button
                type="button"
                className={done ? 'is-checked' : ''}
                onClick={() => choose(id)}
                aria-label={(done ? '' : i + 1 + ' ') + labels[id] + (done ? 'を見直す' : 'を確認する')}
              >
                <span aria-hidden="true">{done ? <Check size={14} strokeWidth={2.5} /> : i + 1}</span>
                <b>{labels[id]}</b>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
