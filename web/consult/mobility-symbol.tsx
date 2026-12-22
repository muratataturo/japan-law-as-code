import {
  CircleHelp,
  Footprints,
  Bike,
  BatteryCharging,
  TrendingDown,
  PersonStanding,
  CircleOff,
} from 'lucide-react'

function Flash({ value }: { value: string }) {
  const on = value !== 'dark'
  return (
    <svg viewBox="0 0 50 38" width="46" height="35" aria-hidden="true">
      <g stroke={on ? '#006550' : '#435b55'} strokeWidth="2" strokeLinecap="round" fill="none">
        <rect x="11" y="10" width="28" height="8" rx="4" fill={on ? '#a6e1c5' : '#e1e7e4'} />
        <path d="M23 18v5m4-5v5" />
        {on ? <path d="M25 2v4M6 5l5 3m33-3-5 3M4 16h3m36 0h3" /> : <path d="M9 3l30 21" />}
      </g>
      <text x="25" y="35" textAnchor="middle" fontWeight="700" fontSize="12" fill="#1b423a">
        {value === 'limited' ? '≤ 6' : value === 'faster' ? '> 6' : '点滅なし'}
      </text>
    </svg>
  )
}

function Wheels({ trailer }: { trailer: boolean }) {
  return (
    <svg
      viewBox={trailer ? '0 0 84 38' : '30 0 54 38'}
      width="54"
      height="35"
      aria-hidden="true"
      fill="none"
      stroke="#075c49"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {trailer && (
        <>
          <path d="M3 15h23l-2 10H5ZM26 22l14 2" fill="#c8e4d4" />
          <circle cx="15" cy="28" r="5" fill="white" />
        </>
      )}
      <circle cx="43" cy="25" r="9" />
      <circle cx="73" cy="25" r="9" />
      <path d="M43 25l9-13 7 13H43m30 0L65 5h-5m8 7H52l-3-5m-5 0h10m5 18 9-13" />
    </svg>
  )
}

export function MobilitySymbol({ kind, value }: { kind: string; value: string }) {
  if (value === 'review') return <CircleHelp size={22} aria-hidden="true" />
  if (kind === 'slowMode') return <Flash value={value} />
  if (kind === 'assistKind') return <Wheels trailer={value === 'trailer'} />
  const choices: Record<string, typeof Bike> = {
    human: Bike,
    motor: BatteryCharging,
    coast: TrendingDown,
    push: Footprints,
    yes: PersonStanding,
    no: CircleOff,
    directed: CircleOff,
  }
  const Graphic = choices[value]
  return Graphic ? <Graphic size={22} aria-hidden="true" /> : null
}
