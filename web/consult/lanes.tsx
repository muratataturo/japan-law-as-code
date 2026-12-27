import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import { progress } from '../../src/consult/dialog.ts'
import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  BusFront,
  Caravan,
  GitFork,
  CircleHelp,
  ArrowUp,
  Check,
  RotateCcw,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { decide } from '../../src/registry.ts'
import { laneIds } from '../../src/router/lanes.ts'
import { laneReadings } from '../../src/rules/lanes.ts'
import { External } from '../ui.tsx'
import './lanes.css'

export const showLane = (d: Decision) =>
  laneIds.has(d.rule) && ['calculated', 'met', 'unmet'].includes(d.status)
export function LaneBadge({ d }: { d: Decision }) {
  const v = d.values
  const bus = d.rule === 'buslane'
  const tow = d.rule === 'towlane'
  const P = bus ? BusFront : tow ? Caravan : GitFork
  const text = bus
    ? v.busApplies === 0
      ? '規制の対象外'
      : v.busException
        ? '例外を確認'
        : v.busExit
          ? '速やかに出る'
          : v.busAvoid
            ? '通行を避ける'
            : '優先の条件'
    : tow
      ? v.towHeavy === 0 || v.towSpecial === 0
        ? '特則の対象外'
        : v.towException
          ? '例外を確認'
          : v.towRight
            ? '直近の右側'
            : v.towDesignated
              ? '指定通行帯'
              : '左から第1通行帯'
      : v.arrowApplies === 0
        ? '第35条の対象外'
        : v.arrowException
          ? '指定の例外'
          : d.status === 'unmet'
            ? '指定と不一致'
            : d.status === 'met'
              ? '指定と一致'
              : '車線の指定'
  return (
    <span className={'badge ' + (v.busAvoid || d.status === 'unmet' ? 'outside' : 'blue')}>
      <P aria-hidden size={15} />
      {text}
    </span>
  )
}

type View = { name: string; where: string; facts: Facts; note: string }
const commonBus = { busKind: 'regular', busReason: 'plain', busSign: 'priority' }
const commonArrow = { arrowVehicle: 'motor', arrowSign: 'yes', arrowWhy: 'none' }
const commonTrailer = { towUnit: 'equipped', towRoad: 'express', towCase: 'plain', trailerGross: 751 }
const scenes: Record<string, View[]> = {
  buslane: [
    {
      name: '専用',
      where: 'バス専用通行帯',
      facts: { ...commonBus, busSign: 'only' },
      note: 'バスが来ていないときも、通常は指定された車両だけが使います。',
    },
    {
      name: '優先',
      where: '混雑・接近なし',
      facts: { ...commonBus, busFlow: 'clear' },
      note: 'バスが来たときに通行帯を出られるか、入る前に確かめます。',
    },
    {
      name: '混雑',
      where: '優先・出られない',
      facts: { ...commonBus, busFlow: 'blocked' },
      note: '入ると混雑で出られなくなる場面です。バスがまだ見えなくても同じです。',
    },
    {
      name: '接近',
      where: '優先・後ろから接近',
      facts: { ...commonBus, busFlow: 'coming' },
      note: '周囲の安全を確認してください。無理に隣の車線に割り込むことはできません。',
    },
  ],
  arrowlane: [
    {
      name: '指定と一致',
      where: '直進車線で直進',
      facts: { ...commonArrow, arrowMatch: 'aligned' },
      note: '信号やほかの標識も確認します。車線が合うことだけで交差点に入れるとは限りません。',
    },
    {
      name: '指定外',
      where: '右折専用で直進を希望',
      facts: { ...commonArrow, arrowMatch: 'different' },
      note: '車線を間違えたことだけでは例外になりません。急な進路変更は避けてください。',
    },
    {
      name: 'やむを得ない工事',
      where: '工事で通行不能',
      facts: { ...commonArrow, arrowWhy: 'works' },
      note: '工事でやむを得ず指定に従えない場合に限ります。現場の規制や誘導を確認してください。',
    },
  ],
  towlane: [
    {
      name: '750 kg',
      where: '指定なし・通常走行',
      facts: { towUnit: 'equipped', trailerGross: 750 },
      note: '重量の境目です。通常の通行帯のルールを確認してください。けん引免許の要否は別の判断です。',
    },
    {
      name: '751 kg',
      where: '指定なし・通常走行',
      facts: commonTrailer,
      note: '左側端から数えます。路肩は通行帯の数に入りません。',
    },
    {
      name: '区分の指定',
      where: '第2通行帯の指定例',
      facts: { ...commonTrailer, towRoad: 'marked' },
      note: '図は第2通行帯が指定された例です。実際は道路標識などの指定に従います。',
    },
    {
      name: '追越し',
      where: '法定最低速度に届かない車',
      facts: { ...commonTrailer, towCase: 'slow' },
      note: '単に前の車が遅いだけでは、この例外には該当しません。他の追越し禁止や進路変更の規制も確認します。',
    },
  ],
}
function Vehicle({
  x,
  y,
  kind = 'car',
}: {
  x: number
  y: number
  kind?: 'car' | 'bus' | 'trailer' | 'traffic'
}) {
  const transit = kind === 'bus'
  const color = kind === 'traffic' ? '#dce6eb' : transit ? '#ffd283' : '#74ead0'
  const end = transit ? 74 : 47
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {kind === 'trailer' && (
        <g>
          <path fill="none" stroke="#d4dfdf" strokeWidth="3" d="M0 40 L-8 56 H8 Z" />
          <rect
            x="-14"
            y="55"
            rx="5"
            width="28"
            height="42"
            fill="#ddf8ef"
            stroke="#0a3433"
            strokeWidth="1.7"
          />
          <rect x="-10" y="60" rx="1.5" width="20" height="5" fill="#38645e" />
          <rect x="-7" y="69" width="14" height="14" rx="2" fill="#b5d7cd" />
          <path stroke="#bd4d39" strokeWidth="3" d="M-11 93h5m12 0h5" />
        </g>
      )}
      <rect x="-12" y="2" width="27" height={end} rx="7" fill="#0c2127" opacity=".55" />
      <rect
        x="-13"
        y="0"
        width="26"
        height={end}
        rx={transit ? 4 : 8}
        fill={color}
        stroke="#142e34"
        strokeWidth="1.7"
      />
      <path fill="#254951" d="M-10 9Q0 5 10 9L8 17H-8Z" />
      <path d={'M-10 ' + (end - 9) + 'q10 4 20 0l-2 -6h-16z'} fill="#23434b" />
      <path d="M-10 6h5m10 0h5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d={'M-10 ' + (end - 4) + 'h5m10 0h5'} stroke="#aa423c" strokeWidth="2.5" strokeLinecap="round" />
      <path d={'M-10 18v' + (end - 32) + ' M10 18v' + (end - 32)} stroke="#25555b" strokeWidth="2" />
      <rect
        x="-7"
        y={transit ? 26 : 19}
        width="14"
        height={transit ? 18 : 11}
        rx="2"
        fill="#fff"
        opacity={transit ? 0.65 : 0.26}
      />
      {transit && <path stroke="#946120" strokeWidth="1.8" d="M-4 30h8m-8 4h8m-8 4h8" />}
    </g>
  )
}
function Pointer({ x, turn = 0, y = 28 }: { x: number; turn?: number; y?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + (turn || 1) + ' 1)'} fill="#f8fdff">
      <path
        d={turn ? 'M-3 24V5Q-3 -5 6 -5H10V-12L23 -2L10 8V1H6Q3 1 3 5V24Z' : 'M-3 24V0H-10L0 -14L10 0H3V24Z'}
      />
    </g>
  )
}
const centres = [55, 123, 191]
function Diagram({ id, view }: { id: string; view: View }) {
  const f = view.facts
  const bus = id === 'buslane'
  const tow = id === 'towlane'
  const junction = id === 'arrowlane'
  const works = f.arrowWhy === 'works'
  const mismatch = f.arrowMatch === 'different'
  const free = f.busFlow === 'clear'
  const approach = f.busFlow === 'coming'
  const closed = f.busFlow === 'blocked'
  const right = f.towCase === 'slow'
  const second = f.towRoad === 'marked' || right
  const x = bus ? (free || approach ? 55 : 123) : junction ? (mismatch ? 191 : 123) : second ? 123 : 55
  const panel = bus ? 55 : junction ? 123 : f.trailerGross === 750 ? 0 : x
  const y = approach ? 52 : tow ? 86 : 120
  return (
    <svg className="rl-street" viewBox="0 0 246 208" aria-hidden="true" focusable="false">
      <rect width="246" height="208" fill="#dcebe4" />
      <path d="M18 0H228V208H18Z" fill="#35494f" />
      <path fill="#65726e" d="M16 0h3v208h-3zM227 0h3v208h-3z" />
      {[16, 61, 105, 152, 196].map((n) => (
        <g key={n}>
          <path d={'M0 ' + n + 'h17 M229 ' + n + 'h17'} stroke="#c0d6cc" />
          {!tow && (
            <>
              <circle cx="4" cy={n} r="8" fill="#7fa99c" />
              <circle cx="1" cy={n - 2} r="6" fill="#9dc3a9" />
              <circle cx="245" cy={n + 20} r="8" fill="#85b2a2" />
            </>
          )}
        </g>
      ))}
      {panel !== 0 && (
        <rect x={panel - 34} y="0" width="68" height="208" fill={bus ? '#835040' : '#14665f'} />
      )}
      <path stroke="#f3f6f0" strokeWidth="2.3" d="M22 0v208M224 0v208" />
      <path
        stroke="#f3f6f0"
        strokeWidth="2.1"
        strokeDasharray="14 9"
        d="M89 0v208 M157 0v208"
        opacity=".96"
      />
      {junction ? (
        <>
          <path d="M22 9h202" stroke="#fff" strokeWidth="5" />
          {centres.map((cx, n) => (
            <Pointer key={cx} x={cx} turn={n - 1} y={39} />
          ))}
        </>
      ) : (
        <>
          {centres.map((cx, n) =>
            (bus && n === 0) || (right && n === 0) ? null : <Pointer key={cx} x={cx} y={27} />,
          )}
        </>
      )}
      {bus && (
        <g>
          <rect x="31" width="48" height="29" y="10" rx="3" fill="none" stroke="#fff8ec" strokeWidth="1.7" />
          <text x="55" y="30" fontSize="15" fontWeight="750" fill="#fff" textAnchor="middle">
            {f.busSign === 'only' ? '専用' : '優先'}
          </text>
          {approach && <Vehicle kind="bus" x={55} y={119} />}
          {closed &&
            [8, 69, 142].map((a, i) => <Vehicle key={a} x={i === 2 ? 191 : 123} y={a} kind="traffic" />)}
          {!approach && !closed && <Vehicle kind="traffic" x={191} y={84} />}
          {approach && <path d="M55 114v-10" stroke="#ffdc8e" strokeDasharray="3 2" strokeWidth="3" />}
        </g>
      )}
      {tow && right && <Vehicle x={55} y={43} kind="traffic" />}
      {tow && (
        <>
          {centres.map((cx, n) => (
            <text key={cx} x={cx} y={201} fontSize="13" textAnchor="middle" fontWeight="700" fill="#f2f7f3">
              {n + 1}
            </text>
          ))}
        </>
      )}
      {junction && <Vehicle x={55} y={82} kind="traffic" />}
      {works && (
        <g>
          <rect x={95} width={56} y={80} rx={3} height={16} fill="#fff" />
          {[95, 107, 119, 131].map((a) => (
            <path d={'M' + a + ' 95l8-14h7l-8 14z'} key={a} fill="#c75526" />
          ))}
          <path stroke="#ffbf80" strokeWidth="4" d="M101 96v7M145 96v7" />
        </g>
      )}
      {mismatch && (
        <g>
          <circle cx="191" cy="89" r="13" fill="#9d402b" stroke="#fff" strokeWidth="2" />
          <path stroke="#fff" strokeLinecap="round" strokeWidth="3" d="M186 84l10 10m0-10l-10 10" />
        </g>
      )}
      <Vehicle x={x} y={y} kind={tow ? 'trailer' : 'car'} />
      {bus && closed && <Vehicle x={191} y={73} kind="traffic" />}
    </svg>
  )
}

export function LaneResult({ d, f }: { d: Decision; f: Facts }) {
  if (!laneIds.has(d.rule) || ['missing', 'invalid'].includes(d.status)) return null
  return <Scene key={d.rule + JSON.stringify(f)} d={d} f={f} />
}
function Scene({ d, f }: { d: Decision; f: Facts }) {
  const bus = d.rule === 'buslane'
  const tow = d.rule === 'towlane'
  const source = bus ? laneReadings.bus : tow ? laneReadings.trailer : laneReadings.arrow
  const variants = scenes[d.rule]
  const same = variants.findIndex((v) => Object.keys(v.facts).every((k) => f[k] === v.facts[k]))
  const start =
    same > -1 ? same : bus && f.busSign === 'priority' ? 1 : tow && Number(f.trailerGross) > 750 ? 1 : 0
  const [index, setIndex] = useState(start)
  const view = variants[index]
  const sample = decide(d.rule, view.facts)
  const ref = bus ? (view.facts.busSign === 'only' ? '第20条' : '第20条の2') : tow ? '第75条の8の2' : '第35条'
  const title = bus ? '専用と優先の違い' : tow ? '750kgを境にどう変わる？' : '車線と進む方向を比べる'
  const context = bus
    ? '普通車の通常走行'
    : tow
      ? '構造・装置のある車両と高速自動車国道の本線'
      : '普通車で直進したいとき'
  const group = '比較例を選ぶ'
  return (
    <section className="rl-panel" aria-label={title}>
      <header className="rl-heading">
        <span>
          {d.status === 'review' ? <CircleHelp size={15} aria-hidden /> : <GitFork size={15} aria-hidden />}
          比較例
        </span>
        <h3>{title}</h3>
      </header>
      <p className="rl-context">{context}</p>
      <div
        role="group"
        aria-label={group}
        className="rl-views"
        data-items={variants.length}
        data-lane={d.rule}
      >
        {variants.map((v, i) => (
          <button key={v.name} type="button" onClick={() => setIndex(i)} aria-pressed={i === index}>
            {v.name}
          </button>
        ))}
      </div>
      <div className="rl-body">
        <div className="rl-sample">
          <Diagram id={d.rule} view={view} />
          <div className="rl-key">
            <span>
              <i aria-hidden /> {tow ? 'けん引中の車' : '普通車'}
            </span>
            {view.facts.busFlow === 'coming' ? (
              <span>
                <i aria-hidden className="bus" /> 路線バス
              </span>
            ) : (
              <span>
                <ArrowUp size={14} aria-hidden />
                進行方向
              </span>
            )}
          </div>
        </div>
        <div className="rl-story" aria-live="polite" aria-atomic="true">
          <p>{view.where}</p>
          <strong>{sample.headline}</strong>
          <p>{view.note}</p>
          <small>道路交通法 {ref}</small>
        </div>
      </div>
      <footer>
        <span>
          {same === index ? <Check size={16} aria-hidden /> : <RotateCcw size={15} aria-hidden />}
          {same === index ? '判定に使った条件と一致' : '例を切り替えても入力とログは変わりません'}
        </span>
        <External href={source.url}>
          <BookOpen size={15} aria-hidden />
          教則 {tow ? '74' : bus ? '45' : '57'}頁
        </External>
        {bus && <External href={laneReadings.approaching.url}>46頁</External>}
      </footer>
    </section>
  )
}

// Keep the offence table conditional. A supported row cannot make up for
// missing facts, inapplicability or a statutory exception in the driving rule.
const pairs: Record<string, string[]> = {
  buslane: ['priorityrate', 'bandrate'],
  arrowlane: ['arrowrate'],
  towlane: ['towrate'],
}
export function laneSets(plan: Plan) {
  return plan.items.filter(
    (i) =>
      laneIds.has(i.session.rule.id) &&
      plan.items.some((other) => pairs[i.session.rule.id].includes(other.session.rule.id)),
  )
}
export function LaneNotice({ plan, choose }: { plan: Plan; choose: (id: string) => void }) {
  const items = laneSets(plan)
  if (!items.length) return null
  const income = plan.items.some((i) => i.session.rule.id === 'salary')
  return (
    <aside className="rl-link" aria-label="通り方と反則金の関係">
      <b>先に現場の指定と例外を確認できます</b>
      <p>
        反則金と点数は、違反が成立する場合の目安です。{income ? '年収や税額は反則金に影響しません。' : ''}
      </p>
      {items.map((item) => {
        const id = item.session.rule.id
        const label = id === 'buslane' ? 'バスレーン' : id === 'towlane' ? 'けん引中の通行帯' : '交差点の車線'
        const d = progress(item.session).decision
        const v = d.values
        const excluded = v.busApplies === 0 || v.arrowApplies === 0 || v.towHeavy === 0 || v.towSpecial === 0
        const exception = !!(v.busException || v.arrowException || v.towException)
        const title = !isComplete(item)
          ? '条件を確認'
          : !showLane(d)
            ? '個別に確認'
            : excluded
              ? 'この規定の対象外'
              : exception
                ? '例外に該当'
                : d.status === 'met'
                  ? '指定と一致'
                  : d.status === 'unmet'
                    ? '指定と不一致'
                    : '通行方法を見る'
        return (
          <button key={id} type="button" onClick={() => choose(id)}>
            <span>{label}</span>
            <b>{title}</b>
            <ArrowRight size={16} aria-hidden />
          </button>
        )
      })}
    </aside>
  )
}
