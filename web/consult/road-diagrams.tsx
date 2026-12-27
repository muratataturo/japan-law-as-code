import {
  CircleHelp,
  CornerUpLeft,
  CornerUpRight,
  ArrowLeftRight,
  RotateCcw,
  ParkingSquare,
  Signpost,
  Flag,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Layers2,
} from 'lucide-react'

const asphalt = '#31444e',
  white = '#fff',
  marking = '#bbcace',
  paint = '#ffd760',
  path = '#6befce'
function Car({ x, y, side }: { x: number; y: number; side: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-10" y="-16" width="20" height="34" rx="6" fill="#182731" opacity=".45" />
      <rect x="-10" y="-18" width="20" height="34" rx="6" fill={white} />
      <path
        d="M-7 -7 Q0 -10 7 -7 L5 -2H-5Z M-6 11H6L5 7H-5Z M-8 -5V8L-6 6V-1Z M8 -5V8L6 6V-1Z"
        fill="#325261"
      />
      <path d="M-8 13h4m8 0h4" stroke="#d34131" strokeWidth="2" />
      <path d="M-10 -3h-2M10 -3h2" stroke={white} strokeWidth="3" strokeLinecap="round" />
      {['left', 'right'].includes(side) && (
        <g transform={side === 'left' ? undefined : 'scale(-1 1)'}>
          <path
            d="M-12 -17l-6 -5m5 9h-8m9 4l-6 5"
            fill="none"
            stroke={paint}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect x="-9" y="-16" width="5" height="5" rx="2" fill="#f7a427" stroke="#965200" />
        </g>
      )}
    </g>
  )
}
function Route({ d, x, y, r = 0 }: { d: string; x: number; y: number; r?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={path} strokeWidth="4.5" strokeDasharray="7 7" />
      <path
        d="M-7 6L0-2L7 6"
        transform={`translate(${x} ${y}) rotate(${r})`}
        stroke={path}
        strokeWidth="4.5"
      />
    </g>
  )
}
function Turning({ side, origin }: { side: string; origin: string }) {
  const left = side === 'left',
    lot = origin === 'place',
    u = origin === 'return'
  const x = left ? 76 : 100
  return (
    <>
      <rect width="220" height="150" fill="#d9e8e4" />
      <rect x="57" width="106" height="150" fill={asphalt} />
      {u ? (
        <>
          <path d="M110 0V24M110 82V150" stroke={marking} strokeDasharray="11 7" strokeWidth="2" />
          <Route d="M97 101V62C97 15 137 15 137 62V105" x={137} y={106} r={180} />
          <Car x={97} y={125} side="right" />
        </>
      ) : (
        <>
          {lot ? (
            <g transform={left ? undefined : 'translate(220 0) scale(-1 1)'}>
              <rect x="0" y="27" width="59" height="61" fill="#acc7c7" />
              <path d="M49 0V27M49 88V150" stroke={white} strokeWidth="5" />
            </g>
          ) : (
            <>
              <rect y="3" width="220" height="85" fill={asphalt} />
              <path d="M0 45H49M170 45H220" stroke={marking} strokeDasharray="11 7" strokeWidth="2" />
              <path
                d="M0 90H41Q55 90 55 104V150M220 90H179Q165 90 165 104V150"
                fill="none"
                stroke="#f7fffb"
                strokeWidth="4"
              />
            </>
          )}
          <path
            d={lot ? 'M110 0V150' : 'M110 95V150'}
            stroke={marking}
            strokeDasharray="10 6"
            strokeWidth="2"
          />
          {left ? (
            <Route d="M76 104V93Q76 65 45 65H16" x={16} y={65} r={-90} />
          ) : lot ? (
            <Route d="M100 104V92Q100 57 140 57H200" x={202} y={57} r={90} />
          ) : (
            <Route d="M100 104V81Q100 25 155 25H201" x={202} y={25} r={90} />
          )}
          <Car x={x} y={125} side={side} />
        </>
      )}
    </>
  )
}
function Lane({ side }: { side: string }) {
  const both = side === 'either'
  return (
    <>
      <rect width="220" height="150" fill={asphalt} />
      <path d="M11 0V150M209 0V150" stroke={white} strokeWidth="2.5" />
      <path
        d={both ? 'M77 0V150M143 0V150' : 'M110 0V150'}
        stroke={marking}
        strokeWidth="3"
        strokeDasharray="18 11"
      />
      {both ? (
        <>
          <Route d="M110 98C110 69 45 68 45 34V20" x={45} y={20} />
          <Route d="M110 98C110 69 175 68 175 34V20" x={175} y={20} />
        </>
      ) : (
        <g transform={side === 'left' ? 'translate(220 0) scale(-1 1)' : undefined}>
          <Route d="M60 101C60 61 159 75 159 28V19" x={159} y={19} />
        </g>
      )}
      <Car x={both ? 110 : side === 'left' ? 159 : 60} y={125} side={side} />
    </>
  )
}
function Circle({ first }: { first: boolean }) {
  return (
    <>
      <rect width="220" height="150" fill="#d9e8e4" />
      <path d="M0 68H220M110 0V150" stroke={asphalt} strokeWidth="52" />
      <circle cx="110" cy="68" r="58" fill={asphalt} />
      <circle cx="110" cy="68" r="26" fill="#a2ccb9" stroke="#edf9ee" strokeWidth="3" />
      <path d="M110 0v10M110 126v24M0 68H52M168 68H220" stroke={marking} strokeWidth="2" />
      <path
        d="M141 42Q157 60 148 83l-1-8m1 8 7-4"
        stroke="#a8bbc2"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {first ? (
        <Route d="M94 118Q89 83 42 82H15" x={15} y={82} r={-90} />
      ) : (
        <Route d="M90 114C90 99 69 95 69 68C69 37 96 38 96 10" x={96} y={10} />
      )}
      {first ? (
        <Car x={96} y={129} side="left" />
      ) : (
        <g transform="translate(69 49) rotate(22)">
          <Car x={0} y={0} side="left" />
        </g>
      )}
    </>
  )
}
export function RoadDiagram({
  mode,
  side,
  origin,
}: {
  mode: 'turn' | 'shift' | 'ring'
  side: string
  origin?: string
}) {
  return (
    <svg aria-hidden="true" focusable="false" className="mv-diagram" viewBox="0 0 220 150">
      {mode === 'turn' ? (
        <Turning side={side} origin={origin ?? 'edge'} />
      ) : mode === 'shift' ? (
        <Lane side={side} />
      ) : (
        <Circle first={origin === 'first'} />
      )}
    </svg>
  )
}

export function LineMark({ line }: { line: string }) {
  const twice = line === 'parallel',
    center = line === 'center'
  if (line === 'other') return <CircleHelp size={24} aria-hidden />
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 68 42" className="mv-line">
      <rect width="68" height="42" rx="6" fill={asphalt} />
      <path d="M4 0V42M64 0V42" stroke="#bdcdd2" strokeWidth="1.6" />
      <path
        d="M18 29V12L13 17M18 12L23 17"
        stroke={white}
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M50 29V12L45 17M50 12L55 17"
        transform={center ? 'translate(0 42) scale(1 -1)' : undefined}
        stroke="#bdcdd2"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {twice && <path d="M37 0V42" stroke={white} strokeWidth="2.2" strokeDasharray="9 6" />}
      {line === 'ahead' ? (
        <g>
          <path d="M34 0V5M34 37V42" stroke={white} strokeWidth="3" />
          {[8, 18, 28].map((y) => (
            <path key={y} transform={`translate(34 ${y})`} d="M0-2L2.5 0V6L0 4L-2.5 6V0Z" fill={paint} />
          ))}
        </g>
      ) : (
        <path
          d={twice ? 'M31 0V42' : 'M34 0V42'}
          stroke={line === 'none' ? white : paint}
          strokeWidth="3.2"
          strokeDasharray={line === 'none' ? '9 6' : undefined}
        />
      )}
      {twice && <circle cx="18" cy="36" r="3" fill={paint} />}
    </svg>
  )
}
export type MotionField = 'laneLine' | 'ringExit' | 'signalLane' | 'indicatorTurn' | 'turnPlace'
export function RoadCue({ id, value }: { id: MotionField; value: string }) {
  if (id === 'laneLine') return <LineMark line={value} />
  const shape = {
    left: id === 'signalLane' ? ArrowLeft : CornerUpLeft,
    right: id === 'signalLane' ? ArrowRight : CornerUpRight,
    outLeft: ParkingSquare,
    outRight: ParkingSquare,
    circle: RefreshCw,
    uturn: RotateCcw,
    either: ArrowLeftRight,
    first: Flag,
    later: Signpost,
    both: Layers2,
    other: CircleHelp,
  }
  const Icon = shape[value as keyof typeof shape] ?? CircleHelp
  return <Icon size={21} aria-hidden />
}
