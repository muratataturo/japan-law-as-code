import { rateField, RateMark, type RateField } from './rate-cues.tsx'
import { SpaceCue, spacingField, type SpacingField } from './spacing.tsx'
import { PassCue, pictorial, type PassingField } from './passing.tsx'
import { RoadCue, type MotionField } from './road-diagrams.tsx'
import { MobilitySymbol } from './mobility-symbol.tsx'
import { WheelSketch } from './cycle-sketch.tsx'
import {
  CircleHelp,
  ArrowUp,
  Check,
  ChevronRight,
  Moon,
  Sun,
  CornerUpLeft,
  CornerUpRight,
} from 'lucide-react'
import './road-choice.css'

const signals: Record<string, string> = {
  red: 'stop',
  blinkRed: 'stop',
  amber: 'wait',
  near: 'wait',
  blinkAmber: 'wait',
  green: 'go',
  ahead: 'go',
  walkRed: 'stop',
  walkBlink: 'go',
  walkGreen: 'go',
}

function SignalMark({ value }: { value: string }) {
  const state = signals[value]
  if (!state) return <CircleHelp aria-hidden="true" size={22} />
  const flash = ['blinkRed', 'blinkAmber', 'walkBlink'].includes(value)
  return (
    <i aria-hidden="true" className="lamp-mark" data-color={state} data-blink={flash || undefined}>
      {value === 'ahead' ? (
        <ArrowUp size={19} strokeWidth={3} />
      ) : value.startsWith('walk') ? (
        <svg viewBox="0 0 20 24" width="16" height="19" fill="none">
          <circle cx={value === 'walkRed' ? 10 : 11} cy="4" r="2.4" fill="currentColor" />
          <path
            d={
              value === 'walkRed'
                ? 'M5 14V9Q5 8 7 8H13Q15 8 15 9V14M8 9V21M12 9V21M10 9V15'
                : 'M3 13L6 9L10 8L14 12L17 13 M11 9L9 14L14 16L16 21 M9 14L7 18L3 21 M9 9L8 14'
            }
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </i>
  )
}

// Keep the complete answer as the accessible name. Illustrations are
// decorative and never used to infer a legal category from a photograph.
export function RoadChoice({
  kind,
  value,
  label,
  checked,
}: {
  kind:
    | RateField
    | MotionField
    | PassingField
    | SpacingField
    | 'slowMode'
    | 'assistKind'
    | 'pedalMotion'
    | 'speed'
    | 'light'
    | 'braking'
    | 'phase'
    | 'turn'
  value: string
  label: string
  checked: boolean
}) {
  if (rateField(kind))
    return (
      <>
        <RateMark value={value} />
        <span>{label}</span>
        {checked ? <Check aria-hidden size={17} /> : <ChevronRight aria-hidden size={17} />}
      </>
    )
  if (spacingField(kind))
    return (
      <>
        <SpaceCue kind={kind} value={value} />
        <span>{label}</span>
        {checked ? <Check aria-hidden size={17} /> : <ChevronRight aria-hidden size={17} />}
      </>
    )
  if (pictorial(kind))
    return (
      <>
        <PassCue kind={kind} value={value} />
        <span>{label}</span>
        {checked ? <Check aria-hidden size={17} /> : <ChevronRight aria-hidden size={17} />}
      </>
    )
  if (
    kind === 'laneLine' ||
    kind === 'ringExit' ||
    kind === 'signalLane' ||
    kind === 'indicatorTurn' ||
    kind === 'turnPlace'
  ) {
    return (
      <>
        <i className="mv-cue" aria-hidden>
          <RoadCue id={kind} value={value} />
        </i>
        <span>{label}</span>
        {checked ? <Check aria-hidden size={17} /> : <ChevronRight aria-hidden size={17} />}
      </>
    )
  }
  const speed = kind === 'speed' && /^k\d+$/.test(value)
  if (speed)
    return (
      <>
        <span className="sr-only">{label}</span>
        <b className="limit-symbol" aria-hidden="true">
          {value.slice(1)}
        </b>
        <em aria-hidden="true">km/h</em>
        {checked && <Check size={16} aria-hidden="true" />}
      </>
    )
  return (
    <>
      {['assistKind', 'slowMode', 'pedalMotion'].includes(kind) && (
        <MobilitySymbol kind={kind} value={value} />
      )}
      {kind === 'light' && <SignalMark value={value} />}
      {kind === 'braking' &&
        (value === 'review' ? (
          <CircleHelp size={21} className="bike-uncertain" aria-hidden="true" />
        ) : (
          <svg className="bike-wheel" viewBox="0 0 69 44" width="51" height="33" aria-hidden="true">
            <WheelSketch
              front={value === 'both' || value === 'front'}
              rear={value === 'both' || value === 'rear'}
            />
          </svg>
        ))}
      {kind === 'phase' &&
        (value === 'night' ? (
          <Moon aria-hidden="true" size={20} />
        ) : value === 'day' ? (
          <Sun aria-hidden="true" size={20} />
        ) : (
          <CircleHelp aria-hidden="true" size={20} />
        ))}
      {kind === 'turn' &&
        (value === 'right' ? (
          <CornerUpRight aria-hidden="true" size={20} />
        ) : value === 'left' ? (
          <CornerUpLeft aria-hidden="true" size={20} />
        ) : (
          <CircleHelp aria-hidden="true" size={20} />
        ))}
      <span>{label}</span>
      {checked ? <Check size={17} /> : <ChevronRight size={17} />}
    </>
  )
}
