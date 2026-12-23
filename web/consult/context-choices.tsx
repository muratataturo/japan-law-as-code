import {
  Bike,
  CarFront,
  ChevronRight,
  Moped,
  Motorbike,
  PencilLine,
  Scooter,
  IdCard,
  House,
  Landmark,
  Building2,
  Files,
  MapPinned,
  Globe2,
  Clock3,
  UsersRound,
} from 'lucide-react'
import type { ContextOption, ProcedureSymbol } from '../../src/consult/clarify.ts'
import './context-choices.css'

const symbols = {
  id: IdCard,
  home: House,
  city: Landmark,
  desk: Building2,
  car: CarFront,
  files: Files,
  map: MapPinned,
  globe: Globe2,
  clock: Clock3,
  person: UsersRound,
} satisfies Record<ProcedureSymbol, typeof Bike>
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
  const byProcedure = options.length > 0 && options.every((o) => o.symbol)
  return (
    <div
      className={byProcedure ? 'vehicle-choice procedure-choice' : byVehicle ? 'vehicle-choice' : undefined}
    >
      <div className="ask-options picker-answers" role="group" aria-label="前提を選ぶ">
        {options.map(({ label, hint, question, vehicle, symbol }) => {
          const Icon = symbol ? symbols[symbol] : vehicle && vehicles[vehicle]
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
          {(byVehicle || byProcedure) && <PencilLine aria-hidden="true" className="vehicle-icon" />}
          <span>
            <strong>{byProcedure ? 'ほかの手続' : '別の状況'}</strong>
            <small>元の質問を編集する</small>
          </span>
          <ChevronRight aria-hidden="true" size={17} />
        </button>
      </div>
    </div>
  )
}
