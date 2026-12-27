import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  Ban,
  Check,
  CircleHelp,
  Eye,
  MapPin,
  Ruler,
  ShieldAlert,
  Signpost,
  Split,
  TrafficCone,
  Waypoints,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { passingIds } from '../../src/router/passing.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import { progress } from '../../src/consult/dialog.ts'
import { metricValue } from '../measurements.ts'
import './passing.css'

const places: Record<string, string> = {
  junction: '交差点',
  rail: '踏切',
  cross: '横断歩道等',
  tunnel: 'トンネル',
  sign: '標識等のある区間',
  corner: '曲がり角付近',
  crest: '上り坂の頂上付近',
  down: '急な下り坂',
}
const heading: Record<string, string> = {
  passzone: '場所による規制',
  crosspass: '横断歩道等の規制',
  passcentre: '中央線のはみ出し',
  passdouble: '二重追越し',
  lanechange: '進路変更',
  passkeep: '通行帯',
  passkind: '動作の区別',
  passside: '通行する側',
}
const metric: Record<string, string> = {
  passzone: 'zone',
  passcentre: 'centre',
  passkind: 'kind',
  passside: 'side',
  passdouble: 'double',
  passkeep: 'band',
}
export const passingView = (id: string) => passingIds.has(id) || id === 'crosspass'
export const showPassing = (d: Decision) => passingView(d.rule) && ['calculated', 'unmet'].includes(d.status)

// Keep centimetres exact even immediately either side of the two thresholds.
function length(cm: number) {
  const m = Math.floor(cm / 100),
    remainder = cm % 100
  return remainder === 0 ? m + 'm' : m ? m + 'm' + remainder + 'cm' : remainder + 'cm'
}
function mark(d: Decision, f: Facts) {
  if (d.rule === 'crosspass')
    return f.action === 'change'
      ? '追越しのための動作'
      : f.action === 'closed'
        ? '信号等で横断禁止'
        : '進路を変えない追抜き'
  const key = metric[d.rule]
  return metricValue(d.rule, key, d.values[key])
}
export function blocked(d: Decision) {
  return d.status === 'unmet' || (d.rule === 'crosspass' && d.values.banned === 1)
}
function distanceNote(cm: number) {
  const delta = Math.abs(3000 - cm)
  if (!cm) return '対象の場所の上'
  if (!delta) return '30mちょうどを含む'
  return '30mより' + length(delta) + (cm > 3000 ? '遠い' : '近い')
}

// Both legal tests use the near edge, even if the two sites overlap.
// This line represents the 30m test, never a geographic reconstruction.
function RangeBar({ cm }: { cm?: number }) {
  const pos = cm === undefined ? undefined : Math.max(0, 100 - cm / 40)
  return (
    <div className="pass-bar" aria-hidden>
      <div>
        <b>30m</b>
        <b>手前の縁</b>
      </div>
      <div className="pass-track">{pos !== undefined && <span style={{ left: pos + '%' }} />}</div>
    </div>
  )
}
function Site({ name, cm, state }: { name: string; cm?: number; state?: string }) {
  return (
    <div className="pass-site" data-scope={state}>
      <div>
        <span>{name}</span>
        <strong>{cm === undefined ? '距離を確認' : length(cm)}</strong>
      </div>
      <RangeBar cm={cm} />
      <div className="pass-distance-foot">
        {cm !== undefined && <span>{distanceNote(cm)}</span>}
        <b>{state || '未確定'}</b>
      </div>
    </div>
  )
}
export function PassingBadge({ d }: { d: Decision }) {
  const ban = blocked(d)
  return (
    <span className={'badge ' + (ban ? 'amber' : 'blue')}>
      {ban ? <Ban size={15} aria-hidden /> : <Signpost size={15} aria-hidden />}
      {ban
        ? d.rule === 'passcentre'
          ? '追越しでのはみ出し不可'
          : d.rule === 'passdouble'
            ? '追越しの開始禁止'
            : '禁止に該当'
        : heading[d.rule]}
    </span>
  )
}
export function PassingNotice({ plan, choose }: { plan: Plan; choose: (id: string) => void }) {
  const items = plan.items.filter((i) => passingView(i.session.rule.id) || i.session.rule.id === 'lanechange')
  if (!items.some((i) => passingIds.has(i.session.rule.id))) return null
  const by = (key: string) => items.find((i) => i.session.rule.id === key)
  const zone = by('passzone'),
    cross = by('crosspass')
  const place = String(zone?.session.facts.passPlace ?? '')
  const pair =
    zone &&
    cross &&
    (place === 'junction' || place === 'rail' || !place) &&
    zone.session.facts.passTarget !== 'small'
  const red = items.filter((i) => isComplete(i) && blocked(progress(i.session).decision))
  const texts = red.map((i) => heading[i.session.rule.id])
  const combine = by('passcentre') && zone
  const unfinished = items.filter((i) => !isComplete(i))
  const pending = unfinished.length
  const next = unfinished[0]?.session.rule.id
  const state = (i: (typeof items)[number]) => {
    if (!isComplete(i)) return undefined
    const d = progress(i.session).decision
    return d.status === 'review'
      ? '要確認'
      : blocked(d)
        ? '禁止'
        : d.values.zone === 'priority'
          ? '優先道路の例外'
          : d.values.zone === 'far' ||
              (typeof i.session.facts.distance === 'number' && i.session.facts.distance > 3000)
            ? '範囲外'
            : 'この条件は除外'
  }
  if (!pair && !red.length && !combine && items.length === 1) return null
  const distance = (v: unknown) => (typeof v === 'number' ? v : undefined)
  return (
    <section className="pass-board" aria-label="追越しの条件を照合" data-blocked={red.length > 0}>
      <div className="pass-lead">
        {red.length ? <Ban size={18} aria-hidden /> : <Waypoints size={18} aria-hidden />}
        <strong>
          {red.length
            ? '禁止に当たる条件があります'
            : pair
              ? '手前の縁まで、別々に測ります'
              : combine
                ? '禁止の場所と、はみ出しは別に確認'
                : '条件ごとに確認します'}
        </strong>
      </div>
      {!!red.length && (
        <p className="pass-blocks">
          {texts.join('・')}で禁止に該当。別の条件が範囲外でも、この禁止は残ります。
        </p>
      )}
      {pair && (
        <>
          <div className="pass-sites">
            <Site
              name={places[place] ?? '交差点・踏切'}
              cm={distance(zone.session.facts.passDistance)}
              state={state(zone)}
            />
            <Site
              name={
                /自転車横断帯/.test(plan.question) && !/横断歩道/.test(plan.question)
                  ? '自転車横断帯'
                  : '横断歩道等'
              }
              cm={distance(cross.session.facts.distance)}
              state={state(cross)}
            />
          </div>
          <p className="pass-caption">
            {pending ? '未確定の数値は質問からの候補です。' : ''}帯は手前30m以内の目安です。位置は模式図です。
          </p>
        </>
      )}
      {!red.length && (
        <p>
          {pair && place !== 'rail'
            ? '交差点が優先道路でも、横断歩道等の禁止は別に残ります。'
            : combine
              ? '中央線を越えなくても、場所によって追越し自体が禁止されます。'
              : '一つの条件だけでは、追越しの可否は決まりません。'}
        </p>
      )}
      {next && (
        <button type="button" className="pass-go" onClick={() => choose(next)}>
          <span>{heading[next]}を確認する</span>
          <ArrowRight size={17} aria-hidden />
        </button>
      )}
    </section>
  )
}

function DistanceResult({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  const cm = d.rule === 'crosspass' ? f.distance : f.passDistance
  const name = d.rule === 'crosspass' ? '横断歩道等' : places[String(f.passPlace)]
  const [test, setTest] = useState<number>()
  const bound = typeof cm === 'number'
  if (!bound)
    return (
      <div className="pass-emphasis">
        <MapPin aria-hidden />
        <div>
          <small>{name}</small>
          <strong>{mark(d, f)}</strong>
        </div>
      </div>
    )
  return (
    <>
      <Site
        name={name}
        cm={cm}
        state={
          blocked(d)
            ? '禁止'
            : cm > 3000
              ? '範囲外'
              : d.values.zone === 'priority'
                ? '優先道路の例外'
                : '横断信号等の例外'
        }
      />
      <p className="pass-detail">
        {cm > 3000
          ? 'この地点だけの結果です。追越しの途中で規制範囲に入る場合も確認してください。'
          : '追越しでは前に出る前の進路変更や側方通過も規制されます。'}
      </p>
      <details className="pass-compare">
        <summary>
          <Ruler size={16} aria-hidden />
          30mの境界を1cmずつ比べる
        </summary>
        <div className="pass-samples" role="group" aria-label="距離を試す">
          {[2999, 3000, 3001].map((n) => (
            <button type="button" key={n} aria-pressed={n === (test ?? 3000)} onClick={() => setTest(n)}>
              {length(n)}
            </button>
          ))}
        </div>
        <output>
          手前{length(test ?? 3000)}は、30m以内の範囲{(test ?? 3000) > 3000 ? '外' : '内'}です。
        </output>
        <p>距離だけの比較です。回答や判定ログは変わりません。</p>
      </details>
    </>
  )
}
function Width({ facts: f }: { facts: Facts }) {
  const w = f.leftWidth
  const rows: [string, string | undefined, boolean][] = [
    ['はみ出し禁止', f.centreMark === 'free' ? 'なし' : 'あり', f.centreMark === 'forbid'],
    ['左側部分の幅員', typeof w === 'number' ? length(w) : undefined, typeof w === 'number' && w >= 600],
    [
      '右側部分の見通し',
      f.passView === undefined ? undefined : f.passView === 'visible' ? '見通せる' : '見通せない',
      f.passView === 'hidden',
    ],
    [
      '対向の交通への妨げ',
      f.passConflict === undefined ? undefined : f.passConflict === 'risk' ? 'おそれあり' : 'おそれなし',
      f.passConflict === 'risk',
    ],
  ]
  return (
    <>
      <div className="pass-lead">
        <Ruler size={17} aria-hidden />
        <strong>{f.centreMark === 'forbid' ? '自分側の規制を確認' : '左側部分が6m未満かを確認'}</strong>
      </div>
      <svg viewBox="0 0 310 90" aria-hidden className="pass-width">
        <rect y="24" width="310" height="63" rx="7" fill="#506064" />
        <path d="M13 24V87 M297 24V87" stroke="white" strokeWidth="2" />
        <path
          d="M155 24V87"
          stroke={f.centreMark === 'forbid' ? '#ffca54' : 'white'}
          strokeWidth="3"
          strokeDasharray={f.centreMark === 'forbid' ? '' : '8 6'}
        />
        <path d="M13 7V18 M13 12H155 M155 7V18" stroke="currentColor" strokeWidth="1.5" />
        <rect x="41" width="86" height="22" fill="#fff" />
        <text x="84" y="16" textAnchor="middle" fontSize="13" fontWeight="650" fill="currentColor">
          左側部分
        </text>
        <text x="84" y="59" textAnchor="middle" fontSize="14" fontWeight="700" fill="white">
          進行方向 ↑
        </text>
        <text x="225" y="59" textAnchor="middle" fontSize="14" fontWeight="700" fill="white">
          対向側 ↓
        </text>
      </svg>
      <dl className="pass-conds">
        {rows.map(
          ([label, value, no]) =>
            value !== undefined && (
              <div key={label} data-no={no}>
                <dt>
                  {no ? <Ban size={15} aria-hidden /> : <Check size={15} aria-hidden />}
                  {label}
                </dt>
                <dd>{value}</dd>
              </div>
            ),
        )}
      </dl>
      <p>
        {f.centreMark === 'forbid'
          ? 'この規制があれば、幅員や見通しによる例外は使えません。'
          : '道路全体や区切られた1車線の幅とは異なります。'}
        図は対面通行の道路の例です。
      </p>
    </>
  )
}

function Column({ f }: { f: Facts }) {
  const count = f.passBands === 'two' ? 2 : 3
  const turn = f.bandAction === 'start'
  return (
    <>
      <div
        className="pass-lanes"
        role="img"
        aria-label={
          (count === 2 ? '片側2通行帯' : '片側3通行帯') +
          'での例。' +
          (turn ? '一番左から、すぐ右の通行帯へ' : '一番右から通常走行に戻る')
        }
      >
        {Array.from({ length: count }, (_, index) => {
          const active = turn ? index === 1 : f.slowBlock === 'yes' ? index === 0 : index < count - 1
          return (
            <div key={index} data-active={active}>
              <strong>{active ? '↑' : '·'}</strong>
              <span>{index === count - 1 ? '一番右' : index === 0 ? '一番左' : '中央'}</span>
            </div>
          )
        })}
      </div>
      <p>
        {count === 3 ? '同じ方向に3本ある場合' : '同じ方向に2本ある場合'}の例。
        {turn
          ? '一番左から追越しに出るときの行き先を示します。'
          : '矢印は通常走行に戻る候補です。標識等で指定があるときは、その区分を確認します。'}
      </p>
    </>
  )
}
function Method({ d, f }: { d: Decision; f: Facts }) {
  const double = d.rule === 'passdouble',
    kind = d.rule === 'passkind'
  const target: Record<string, string> = {
    car: '自動車',
    trolley: 'トロリーバス',
    cycle: '自転車等',
    moped: '原付',
  }
  return (
    <>
      <div className="pass-lead">
        {double ? (
          <ShieldAlert size={17} aria-hidden />
        ) : kind ? (
          <Split size={17} aria-hidden />
        ) : (
          <Signpost size={17} aria-hidden />
        )}
        <span>{heading[d.rule]}</span>
      </div>
      <strong className="pass-em">{mark(d, f)}</strong>
      {d.rule === 'passkeep' ? (
        <Column f={f} />
      ) : double && f.doubleTarget !== 'none' ? (
        <>
          <ol className="pass-order">
            {['自分の車', '前の車', target[String(f.doubleTarget)]].map((t, i) => (
              <li key={i}>
                {i !== 0 && <ArrowRight aria-hidden size={16} />}
                <span>{t}</span>
              </li>
            ))}
          </ol>
          <p>法29条で確認するのは、前の車が追い越そうとするさらに先の相手です。</p>
        </>
      ) : kind ? (
        <p>車線をまたいでいなくても、進路が変わることがあります。前に出る前から禁止される動作もあります。</p>
      ) : d.rule === 'passside' ? (
        <p>前車が動いているときの通行側を示します。禁止場所や安全な間隔、対向車の状況も確認します。</p>
      ) : null}
    </>
  )
}
export function PassingResult({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  if (!showPassing(d)) return null
  return (
    <section className="pass-card" aria-label="追越しの判定に使った条件" data-blocked={blocked(d)}>
      {d.rule === 'passzone' || d.rule === 'crosspass' ? (
        <DistanceResult decision={d} facts={f} key={String(f.distance ?? f.passDistance)} />
      ) : d.rule === 'passcentre' ? (
        <Width facts={f} />
      ) : (
        <Method d={d} f={f} />
      )}
      <div className="pass-safe">
        <AlertTriangle size={16} aria-hidden />
        <span>
          {blocked(d)
            ? '別の条件を満たしても、この禁止は残ります。'
            : 'この結果だけでは安全や通行の可否は確定しません。'}
        </span>
      </div>
    </section>
  )
}

export type PassingField =
  | 'passPlace'
  | 'passTarget'
  | 'passAction'
  | 'centreMark'
  | 'passPriority'
  | 'frontPosition'
  | 'doubleTarget'
  | 'passBands'
  | 'bandAction'
  | 'tunnelBands'
const fields = new Set([
  'passPlace',
  'passTarget',
  'passAction',
  'centreMark',
  'passPriority',
  'frontPosition',
  'doubleTarget',
  'passBands',
  'bandAction',
  'tunnelBands',
])
export function pictorial(field: string): field is PassingField {
  return fields.has(field)
}

const paths: Record<string, string> = {
  junction: 'M3 11H11V3 M19 3V11H27 M27 19H19V27 M11 27V19H3',
  rail: 'M4 8L26 22M4 15L26 29 M5 5L2 10 M11 8L6 17 M17 11L12 21 M23 15L18 24 M28 19L24 28',
  cross: 'M3 5V25M27 5V25M8 10H22M8 15H22M8 20H22',
  tunnel: 'M3 25V16A12 12 0 0 1 27 16V25H21V16A6 6 0 0 0 9 16V25Z M15 24V20',
  corner: 'M4 26V15Q4 3 16 3H26M13 26V16Q13 12 17 12H26',
  crest: 'M3 21Q15 -6 27 21M3 27Q15 5 27 27',
  down: 'M3 8L27 22H3ZM13 5L25 12M25 7V12H20',
  through: 'M3 11H10V3M20 3V11H27M27 19H20V27M10 27V19H3M15 3V27',
  many: 'M4 4V26M11 4V26M19 4V26M26 4V26',
  two: 'M5 4V26M15 4V26M25 4V26',
  move: 'M7 26V21C7 14 22 16 22 9V3M18 7L22 3L26 7',
  along: 'M9 26V3M5 7L9 3L13 7 M19 14H25V24H19Z',
  beside: 'M5 9H12V21H5ZM18 9H25V21H18Z',
  ordinary: 'M6 4V26M24 4V26M12 11H18V20H12Z',
  positioned: 'M5 4V26M25 4V26M16 9H22V19H16ZM10 24V12M7 15L10 12L13 15',
  forbid: 'M4 4V26M26 4V26M15 3V27',
  free: 'M4 4V26M26 4V26M15 3V8M15 13V17M15 22V27',
}
import { Bike, Bus, CarFront, TrainFront, Motorbike } from 'lucide-react'
export function PassCue({ kind, value }: { kind: PassingField; value: string }) {
  const symbol = kind === 'passPriority' && value === 'ordinary' ? undefined : paths[value]
  const icons: Record<string, typeof Bike> = {
    small: Bike,
    cycle: Bike,
    motor: CarFront,
    car: CarFront,
    moped: Motorbike,
    trolley: Bus,
    tram: TrainFront,
    edge: TrainFront,
    other: CircleHelp,
    sign: Ban,
    start: ArrowRightLeft,
    finish: Check,
    designated: Signpost,
    special: TrafficCone,
    present: Eye,
    absent: Ban,
  }
  const Icon = icons[value] ?? ArrowRight
  return (
    <i className="pass-cue" aria-hidden>
      {symbol ? (
        <svg
          viewBox="0 0 30 30"
          fill="none"
          stroke="currentColor"
          strokeWidth={value === 'cross' ? 2.6 : 1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={symbol} />
          {value === 'forbid' && <path d="M15 3V27" stroke="#b66500" strokeWidth={3} />}
        </svg>
      ) : (
        <Icon size={22} />
      )}
    </i>
  )
}
