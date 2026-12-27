import {
  IdCard,
  Glasses,
  Globe,
  Smartphone,
  TriangleAlert,
  Monitor,
  Bike,
  Motorbike,
  Tractor,
  Truck,
  CarFront,
  Siren,
  UserRound,
  Wine,
  Ban,
  TrafficCone,
  ShieldCheck,
  Route,
  ListFilter,
  TrainFront,
  ArrowLeftRight,
  Milestone,
  CircleHelp,
  Layers,
  LightbulbOff,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react'
import './rate-cues.css'
const fields = [
  'licenceCase',
  'licenceIssue',
  'licenceCar',
  'mobileCar',
  'mobileKind',
  'mobileUse',
  'rateCar',
  'paceCar',
  'rateUse',
  'paceUse',
  'rateScene',
  'paceRoad',
] as const
export type RateField = (typeof fields)[number]
export const rateField = (key: string): key is RateField => fields.some((k) => k === key)

const glyphs: Record<string, LucideIcon> = {
  forgot: IdCard,
  condition: Glasses,
  absent: Ban,
  foreign: Globe,
  holding: Smartphone,
  danger: TriangleAlert,
  fixed: Monitor,
  plain: ShieldCheck,
  injury: Siren,
  drink: Wine,
  licence: Ban,
  minor: UserRound,
  combined: Layers,
  car: CarFront,
  large: Truck,
  moto: Motorbike,
  special: Tractor,
  moped: Motorbike,
  bike: Bike,
  street: Route,
  express: Milestone,
  omitted: LightbulbOff,
  misused: Lightbulb,
  rail: TrainFront,
  compare: ArrowLeftRight,
  other: CircleHelp,
  sigrate: TrafficCone,
  stoprate: TrainFront,
  gaprate: Route,
  winkrate: Lightbulb,
}
export function RateMark({ value }: { value: string }) {
  const signal = value === 'red' || value === 'flash' || value === 'sigrate'
  const flash = value === 'flash'
  const Glyph = glyphs[value] ?? ListFilter
  return (
    <span aria-hidden className="rc-mark" data-mark={value}>
      {signal ? (
        <svg width="36" height="30" viewBox="0 0 40 32">
          <rect x="1" y="8" width="38" height="16" rx="8" fill="#213b4e" />
          <circle cx="9" cy="16" r="4.8" fill="#78929b" />
          <circle cx="20" cy="16" r="4.8" fill="#78929b" />
          <circle cx="31" cy="16" r="5.3" fill="#ff6855" stroke="#ffece4" />
          {flash ? (
            <path
              d="M31 1v4m-9-2 3 3m14-3-3 3m-5 21v4m-9-2 3-3m14 3-3-3"
              stroke="#a52f1b"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          ) : null}
        </svg>
      ) : value === 'sign' ? (
        <svg width="34" height="32" viewBox="0 0 36 34">
          <path d="M3 3h30L18 31Z" fill="#c0392c" stroke="#c0392c" strokeLinejoin="round" strokeWidth="3" />
          <path d="M5 4h26L18 28Z" fill="none" stroke="#fff" strokeWidth="1.65" />
          <path d="M12 11h12" strokeWidth="3" stroke="#fff" strokeLinecap="round" />
        </svg>
      ) : value === 'gate' ? (
        <svg
          width="34"
          height="32"
          viewBox="0 0 36 34"
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M6 29V10M3 30h7" stroke="#203848" strokeWidth="3.5" />
          <path d="M5 15h26" stroke="#203848" strokeWidth="7" />
          <path d="M5 15h26" stroke="#ffd55f" strokeWidth="5" strokeLinecap="butt" strokeDasharray="5 4" />
          <circle cx="6" cy="6" r="4" fill="#e14e30" stroke="#203848" strokeWidth="2" />
        </svg>
      ) : (
        <Glyph size={22} strokeWidth={1.8} />
      )}
    </span>
  )
}
