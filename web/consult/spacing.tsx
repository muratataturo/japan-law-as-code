import { useState } from 'react'
import {
  ArrowDownToLine,
  ArrowRight,
  Ban,
  BusFront,
  CarFront,
  Check,
  ChevronsRight,
  CircleHelp,
  CloudRain,
  CornerDownRight,
  Flag,
  Gauge,
  Hand,
  MoveHorizontal,
  OctagonMinus,
  PanelRight,
  Route,
  ShieldAlert,
  Sun,
  TrainFront,
  TriangleAlert,
  Users,
  UserRoundX,
  Waypoints,
  Wind,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { spacingIds } from '../../src/router/spacing.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import { progress } from '../../src/consult/dialog.ts'
import { metricValue } from '../measurements.ts'
import './spacing.css'

const labels: Record<string, string> = {
  followgap: '車間を保つ義務',
  highgap: '高速道路の目安',
  tramstop: '路面電車の乗降',
  busstart: 'バスの発進',
  passgain: '加速の禁止',
  yieldpass: '左に寄る条件',
  passcut: '車列の保護',
}
export const showSpacing = (d: Decision) =>
  spacingIds.has(d.rule) && ['calculated', 'unmet'].includes(d.status)
export const strictSpacing = (d: Decision) => d.status === 'unmet' || d.values.action === 'stop'
function verdict(d: Decision) {
  switch (d.rule) {
    case 'followgap':
      return d.values.applies === 1 ? '追突を避ける距離を保つ' : '同じ進路の直後ではない'
    case 'highgap':
      return '約' + d.values.approx + 'm'
    case 'passgain':
      return d.values.banAccel === 1 ? '加速しない' : 'この禁止は適用外'
    case 'busstart':
      return metricValue(d.rule, 'departure', d.values.departure)
    case 'yieldpass':
      return d.values.yield === 'left' ? '左側端に寄って譲る' : 'この義務は適用外'
    case 'passcut':
      return metricValue(d.rule, 'cut', d.values.cut)
    case 'tramstop':
      return metricValue(d.rule, 'action', d.values.action)
  }
}
export function SpacingBadge({ d }: { d: Decision }) {
  const bad = strictSpacing(d)
  return (
    <span className={'badge ' + (bad ? 'amber' : 'blue')}>
      {bad ? <Ban size={15} aria-hidden /> : <Route size={15} aria-hidden />}
      {bad ? verdict(d) : d.rule === 'highgap' ? '教則の参考値' : labels[d.rule]}
    </span>
  )
}
// These articles have distinct conditions. The status of one never
// overrides the other, even if they share a speed comparison.
export function SpacingNotice({ plan, choose }: { plan: Plan; choose: (id: string) => void }) {
  const by = (k: string) => plan.items.find((x) => x.session.rule.id === k)
  const gain = by('passgain'),
    give = by('yieldpass'),
    duty = by('followgap'),
    estimate = by('highgap')
  const pair = gain && give ? [gain, give] : duty && estimate ? [duty, estimate] : undefined
  if (!pair) return null
  const caught = !!(gain && give)
  const next = pair.find((i) => !isComplete(i))
  return (
    <section className="space-board" aria-label={caught ? '追い付かれた時の二つの義務' : '法令と教則を照合'}>
      <div className="space-kicker">
        <Waypoints size={16} aria-hidden />
        {caught ? '道路交通法 第27条' : '車間距離の考え方'}
      </div>
      <h3>{caught ? '加速と左寄りは、条件が異なります' : '法律の義務と教則の目安を区別します'}</h3>
      <div className="space-twins">
        {pair.map((i, k) => {
          const id = i.session.rule.id
          const done = isComplete(i)
          const d = progress(i.session).decision
          const title = caught
            ? k === 0
              ? '1項　加速'
              : '2項　左寄り'
            : k === 0
              ? '法律　26条'
              : '教則　73頁'
          const Icon = caught ? (k === 0 ? Gauge : CornerDownRight) : k === 0 ? Route : MoveHorizontal
          return (
            <div key={id} data-alert={done && strictSpacing(d)}>
              <span>
                <Icon size={17} aria-hidden />
                {title}
              </span>
              <b>{done ? (showSpacing(d) ? verdict(d) : '要確認') : '未確認'}</b>
              <small>
                {caught
                  ? k === 0
                    ? '相手との速度の関係'
                    : '通行帯と通れる余地も確認'
                  : k === 0
                    ? '同じ進路の直後か'
                    : '速度・路面・タイヤ'}
              </small>
            </div>
          )
        })}
      </div>
      <p>
        {caught
          ? '通行帯がある場合も、加速が禁止されることがあります。'
          : '前の車の急停止に備えます。教則の数字は法律の一律の下限ではありません。'}
      </p>
      {next && (
        <button type="button" onClick={() => choose(next.session.rule.id)}>
          {labels[next.session.rule.id]}を確認
          <ArrowRight size={16} aria-hidden />
        </button>
      )}
    </section>
  )
}
function Car({ x, color }: { x: number; color: string }) {
  return (
    <g transform={`translate(${x} 1)`}>
      <path d="M1 10 3 6l6-1 5-4h13l6 5 7 2 2 3v4H1Z" fill={color} stroke="#143745" strokeWidth=".7" />
      <path d="M11 6l4-4h4v4Zm10 0V2h5l5 4Z" fill="#f1fbfc" />
      <path d="M2 9h3" stroke="#fd9255" strokeWidth="2.6" />
      <path d="M38 10h3" stroke="#fdf1b3" strokeWidth="2" />
      {[9, 33].map((n) => (
        <g key={n}>
          <circle cx={n} cy="15" r="4" fill="#17343a" />
          <circle cx={n} cy="15" r="1.7" fill="white" />
        </g>
      ))}
    </g>
  )
}
function Ruler({ wet }: { wet: boolean }) {
  const left = wet ? 258 : 152
  return (
    <svg className="space-ruler" viewBox="0 0 308 30" aria-hidden="true">
      <rect y="18" width="308" height="11" rx="3" fill="#35505c" />
      <path d="M5 25H303" stroke="#c0d8d8" strokeDasharray="12 8" strokeWidth="1.4" />
      <Car x={4} color="#128775" />
      <Car x={left} color="#4380b4" />
      <g stroke={wet ? '#195786' : '#07645b'} fill="none" strokeWidth="1.5">
        <path d={`M46 4v11M46 10H${left}M${left} 4v11M50 7l-4 3 4 3M${left - 4} 7l4 3-4 3`} />
        {wet && <path d="M152 4v11" strokeDasharray="3 2" />}
      </g>
    </svg>
  )
}
function Highway({ speed, rain }: { speed: number; rain: boolean }) {
  const [sample, setSample] = useState(speed)
  return (
    <>
      <div className="space-heading">
        <span>警察庁 教則 73頁</span>
        <span>高速道路</span>
      </div>
      <div className="space-speed" role="group" aria-label="教則の二つの速度を試す">
        {[80, 100].map((v) => (
          <button type="button" aria-pressed={sample === v} key={v} onClick={() => setSample(v)}>
            {v} km/h
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true" className="space-compare">
        {[false, true].map((wet) => {
          const Icon = wet ? CloudRain : Sun
          const active = wet === rain && sample === speed
          return (
            <div key={String(wet)} data-origin={active}>
              <span>
                <Icon size={17} aria-hidden />
                {wet ? '雨でぬれた路面・摩耗' : '乾いた路面・新品'}
                {active && <small>今回</small>}
              </span>
              <div className="space-n">
                <strong>
                  約{sample * (wet ? 2 : 1)}
                  <span>m</span>
                </strong>
                <span>{wet ? '約2倍が必要な場合' : '教則の例'}</span>
              </div>
              <Ruler wet={wet} />
            </div>
          )
        })}
        <p className="space-note">
          {sample === speed ? '今回の速さで比較。' : '時速' + sample + 'kmを試しています。'}記録は時速{speed}
          kmのままです。
        </p>
      </div>
      <div className="space-foot">
        <ShieldAlert size={18} aria-hidden />
        <p>法定の最低距離ではありません。前車が急停止しても追突を避けられる余裕を確保してください。</p>
      </div>
    </>
  )
}
function TramScene({ zone, stopped }: { zone: boolean; stopped: boolean }) {
  return (
    <svg viewBox="0 0 300 111" className="space-scene" aria-hidden>
      {/* Both vehicles face west in this plan. Left of travel is below the tram. */}
      <g transform="translate(300 0) scale(-1 1)">
        <rect width="300" height="111" rx="12" fill="#eaf3f3" />
        <g fill="none" stroke="#a5b9bd" strokeWidth="2">
          <path d="M0 18h300M0 32h300" />
          <path d="M6 25H299" strokeWidth="24" strokeDasharray="2 12" opacity=".55" />
        </g>
        <g transform="translate(103 9)">
          <rect x="0" width="166" height="32" rx="7" fill="#214a63" />
          <rect x="10" y="5" width="144" height="22" rx="4" fill="#9ac7d8" />
          <path d="M22 3v26M75 3v26M91 3v26M139 3v26" stroke="#214a63" strokeWidth="4" />
          <path d="M76 16h14M143 16h8" stroke="#eff5f8" strokeWidth="8" />
          <rect x="25" y="7" width="45" height="18" rx="2" fill="#d5e8ed" />
          <rect x="96" y="7" width="39" height="18" rx="2" fill="#d5e8ed" />
        </g>
        <path d="M12 60H288" stroke="#88a1aa" strokeDasharray="10 8" />
        {zone && (
          <g>
            <rect
              x="91"
              y="47"
              width="191"
              height="18"
              rx="9"
              fill="#fce5b9"
              stroke="#b08236"
              strokeWidth="1.5"
            />
            {[103, 118, 134, 150, 214, 230, 246, 262].map((x) => (
              <path key={x} d={`M${x} 63l9-14`} stroke="#c19850" strokeWidth="3" />
            ))}
          </g>
        )}
        {!zone && !stopped && (
          <path d="M182 44v31m-5-26 5-5 5 5m-10 21 5 5 5-5" fill="none" stroke="#096555" strokeWidth="2" />
        )}
        <g transform={`translate(${stopped ? 17 : 137} 76)`}>
          <rect width="72" height="28" rx="7" fill="#107867" />
          <rect x="11" y="2" width="44" height="24" rx="4" fill="#133f44" />
          <rect x="19" y="1" width="26" height="25" rx="3" fill="#50a99c" />
          <path d="M5 3v6m0 10v6" stroke="#ffa083" strokeWidth="2.5" />
          <path d="M67 3v6m0 10v6" stroke="#ffefaf" strokeWidth="2.5" />
        </g>
        {stopped ? (
          <path d="M96 69v38" strokeWidth="4" stroke="#a34226" />
        ) : (
          <path d="M218 90h37l-7-7m7 7-7 7" fill="none" stroke="#096555" strokeWidth="2.5" />
        )}
        <path d="M23 47h41l-6-6m6 6-6 6" fill="none" stroke="#49646c" strokeWidth="2" />
      </g>
    </svg>
  )
}
function Tram({ d, f }: { d: Decision; f: Facts }) {
  const [test, setTest] = useState<number>()
  const cm = typeof f.tramGap === 'number' ? f.tramGap : undefined
  const zone = f.tramZone === 'yes'
  const stop = test === undefined ? d.values.action === 'stop' : test < 150
  return (
    <>
      <div className="space-heading">
        <span>← 進行方向</span>
        <span>上から見た図</span>
      </div>
      <TramScene zone={zone} stopped={stop} />
      <div className="space-road-key">
        <span>自分の車</span>
        <span>路面電車</span>
        {zone && <span>安全地帯</span>}
      </div>
      <div className="space-summary" aria-live="polite" aria-atomic="true" data-alert={stop}>
        <span>
          {test !== undefined
            ? '比較中 ・ 左側 ' + test + 'cm'
            : zone
              ? '安全地帯あり'
              : f.tramPeople === 'yes'
                ? '安全地帯なし・乗降客あり'
                : '安全地帯・乗降客なし'}
        </span>
        <b>{stop ? '路面電車の後ろで停止' : '左側を徐行できる例外'}</b>
        <p>
          {zone
            ? '安全地帯がある例外です。横の間隔だけで判断する場面ではありません。'
            : f.tramPeople === 'yes'
              ? '乗降客がいるため、左の間隔にかかわらず後ろで止まります。'
              : `左側の間隔が${test ?? cm}cmで、1.5m${stop ? '未満' : '以上'}です。`}
        </p>
      </div>
      {cm !== undefined && (
        <div className="space-threshold">
          <div role="group" aria-label="1.5mの境目を試す">
            {[149, 150, 151].map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={n === (test ?? cm)}
                onClick={() => setTest(n === cm ? undefined : n)}
              >
                {n}cm
              </button>
            ))}
          </div>
          <div>
            <small>今回の記録は{cm}cmのままです。</small>
            {test !== undefined && (
              <button type="button" onClick={() => setTest(undefined)}>
                元に戻す
              </button>
            )}
          </div>
        </div>
      )}
      <div className="space-foot">
        <ShieldAlert size={18} aria-hidden />
        <p>徐行は、すぐに停止できる速度です。乗客や歩行者の安全を確認してください。</p>
      </div>
    </>
  )
}

function Compact({ d, f }: { d: Decision; f: Facts }) {
  const Icon =
    d.rule === 'busstart'
      ? BusFront
      : d.rule === 'passcut'
        ? OctagonMinus
        : d.rule === 'passgain'
          ? Gauge
          : d.rule === 'yieldpass'
            ? CornerDownRight
            : CarFront
  const reason = () => {
    switch (d.rule) {
      case 'busstart':
        return d.values.departure === 'abrupt'
          ? f.busAbrupt === 'brake'
            ? '急な速度の変更が必要'
            : '急な方向の変更が必要'
          : d.values.departure === 'signal'
            ? '手・方向指示器の合図なし'
            : (f.busSignal === 'hand' ? '手による合図' : '方向指示器の合図') + '・急な操作は不要'
      case 'passcut':
        return (
          (f.queueState === 'front' ? '先の車' : '続く車') +
          ' ・ ' +
          (f.queueCause === 'danger'
            ? '危険防止'
            : f.queueCause === 'police'
              ? '警察官の命令'
              : '法令による停止等')
        )
      case 'yieldpass':
        return metricValue(d.rule, 'yield', d.values.yield)
      case 'passgain':
        return f.rearMaximum === 'higher'
          ? '相手の法定最高速度が高い'
          : f.rearSlower === 'yes'
            ? '引き続き相手より低速で進む'
            : '法定最高速度と今後の速さを確認'
      case 'followgap':
        return d.values.applies === 1 ? '同じ進路で前の車の直後' : '隣で並走するなどの状況'
    }
  }
  const note: Record<string, string> = {
    followgap: '車の状態、速さ、路面を考慮します。画一的な距離や秒数で安全は決まりません。',
    busstart: '急に速度や進路を変えると危険です。後方や周囲を確認し、衝突を避けてください。',
    passcut: '横を通ること自体の可否や、合流の安全性は別に確認します。',
    passgain: '実際の速さと、車種ごとに政令で定まる法定最高速度を区別します。',
    yieldpass: '加速できるかどうかは別の条件で確認します。無理に寄せず周囲の安全を確かめてください。',
  }
  return (
    <>
      <div className="space-summary" data-alert={strictSpacing(d)}>
        <span>
          <Icon size={17} aria-hidden />
          判断に使った条件
        </span>
        <b>{reason()}</b>
        <p>
          {d.rule === 'busstart' && d.values.departure === 'abrupt' && f.busSignal
            ? (f.busSignal === 'hand' ? '手で合図' : '方向指示器で合図') + ' ・ 後続車の立場'
            : verdict(d)}
        </p>
      </div>
      <div className="space-foot">
        <ShieldAlert size={18} aria-hidden />
        <p>{note[d.rule]}</p>
      </div>
    </>
  )
}
export function SpacingResult({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  if (!showSpacing(d)) return null
  return (
    <section className="space-card" aria-label={labels[d.rule] + 'の確認'} data-rule={d.rule}>
      {d.rule === 'highgap' ? (
        <Highway
          key={String(d.values.approx)}
          speed={Number(d.values.basis)}
          rain={d.values.approx !== d.values.basis}
        />
      ) : d.rule === 'tramstop' ? (
        <Tram key={[f.tramZone, f.tramPeople, f.tramGap].join('-')} d={d} f={f} />
      ) : (
        <Compact d={d} f={f} />
      )}
    </section>
  )
}
const symbols = {
  gapPath: { direct: CarFront, another: Waypoints },
  gapSurface: { dry: Sun, rain: CloudRain },
  gapTyres: { new: Check, worn: TriangleAlert },
  tramStop: { passengers: Users, signal: OctagonMinus },
  tramZone: { yes: PanelRight, no: TrainFront },
  tramPeople: { yes: Users, no: UserRoundX },
  busPosition: { behind: BusFront, another: CarFront },
  busSignal: { hand: Hand, light: ChevronsRight, none: Ban },
  busAbrupt: { normal: Check, brake: OctagonMinus, steer: Waypoints },
  queueCause: { law: OctagonMinus, police: Hand, danger: TriangleAlert },
  queueMove: { insert: CornerDownRight, across: MoveHorizontal, side: PanelRight },
  queueState: { front: Flag, line: ChevronsRight },
  yieldBands: { present: PanelRight, absent: Route },
  yieldRoom: { room: MoveHorizontal, tight: CarFront },
  rearMaximum: { higher: Gauge, same: ArrowDownToLine },
  rearSlower: { yes: Wind, no: Gauge },
}
export type SpacingField = keyof typeof symbols
export const spacingField = (x: string): x is SpacingField => Object.hasOwn(symbols, x)
export function SpaceCue({ kind, value }: { kind: SpacingField; value: string }) {
  const options: Record<string, typeof CarFront> = symbols[kind]
  const Icon = Object.hasOwn(options, value) ? options[value] : CircleHelp
  return (
    <span className="pass-cue" aria-hidden>
      <Icon size={22} />
    </span>
  )
}
