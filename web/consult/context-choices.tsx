import { Bike, CarFront, ChevronRight, Moped, Motorbike, PencilLine, Scooter } from 'lucide-react'
import type { ContextOption } from '../../src/consult/clarify.ts'
import './context-choices.css'

const vehicles = { cycle: Bike, car: CarFront, motor: Motorbike, moped: Moped, scooter: Scooter }

export function ContextChoices({
  options,
  pick,
  edit,
}: {
  options: ContextOption[]
  pick: (question: string) => void
  edit: () => void
}) {
  const byVehicle = options.length > 0 && options.every((o) => o.vehicle)
  return (
    <div className={byVehicle ? 'vehicle-choice' : undefined}>
      <div className="ask-options picker-answers" role="group" aria-label="前提を選ぶ">
        {options.map(({ label, hint, question, vehicle }) => {
          const Icon = vehicle && vehicles[vehicle]
          return (
            <button key={label} type="button" onClick={() => pick(question)}>
              {Icon && <Icon aria-hidden="true" className="vehicle-icon" />}
              <span>
                <strong>{label}</strong>
                <small>{hint}</small>
              </span>
              <ChevronRight aria-hidden="true" size={17} />
            </button>
          )
        })}
        <button type="button" onClick={edit}>
          {byVehicle && <PencilLine aria-hidden="true" className="vehicle-icon" />}
          <span>
            <strong>別の状況</strong>
            <small>元の質問を編集する</small>
          </span>
          <ChevronRight aria-hidden="true" size={17} />
        </button>
      </div>
    </div>
  )
}
