import { useId, useState } from 'react'
import {
  ArrowRight,
  ArrowRightLeft,
  Clock3,
  CornerUpRight,
  TriangleAlert,
  Info,
  Milestone,
  Ruler,
  SlidersHorizontal,
  RotateCcw,
  Signpost,
  Hand,
  Route,
  CarFront,
  Lightbulb,
} from 'lucide-react'
import { RoadDiagram, LineMark } from './road-diagrams.tsx'
import { metricValue } from '../measurements.ts'
import { manoeuvreIds } from '../../src/router/manoeuvres.ts'
import { decimalTenths, signalScale } from '../../src/rules/manoeuvres.ts'
import type { Decision, Facts } from '../../src/engine.ts'
import { progress } from '../../src/consult/dialog.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import './manoeuvres.css'

type Props = { decision: Decision; facts: Facts }

function ScaleBars({ distance, time }: { distance: number; time: number }) {
  const total = Math.max(distance, 300)
  return (
    <div className="mv-bars" aria-live="polite" aria-atomic="true">
      <div>
        <span>3秒で進む距離</span>
        <b>
          {decimalTenths(distance)}
          <small> m</small>
        </b>
      </div>
      <i aria-hidden>
        <i style={{ width: (100 * distance) / total + '%' }} />
      </i>
      <div>
        <span>右左折の基準距離</span>
        <b>
          30<small> m</small>
        </b>
      </div>
      <i aria-hidden>
        <i style={{ width: 30000 / total + '%' }} />
      </i>
      <p>
        30mの所要時間は <strong>{decimalTenths(time)}秒</strong>。3秒で進む距離は
        {distance === 300
          ? '30mと同じです。'
          : '30mより' +
            decimalTenths(Math.abs(distance - 300)) +
            'm' +
            (distance > 300 ? '長く' : '短く') +
            'なります。'}
      </p>
    </div>
  )
}
function SpeedLab({ speed }: { speed: number }) {
  const [v, setV] = useState(speed)
  const id = useId()
  const c = signalScale(v)
  return (
    <details className="mv-lab">
      <summary>
        <SlidersHorizontal size={16} aria-hidden />
        別の速度で比べる
      </summary>
      <div className="mv-lab-body">
        <label htmlFor={id}>
          <span>比較用の時速</span>
          <b>{v} km/h</b>
        </label>
        <input
          id={id}
          type="range"
          min="1"
          max="120"
          step="1"
          value={v}
          aria-valuetext={`時速${v}キロメートル`}
          onChange={(e) => setV(e.currentTarget.valueAsNumber)}
        />
        <div className="mv-preset" role="group" aria-label="比較する時速の候補">
          {[30, 36, 60, 80].map((n) => (
            <button type="button" key={n} onClick={() => setV(n)} aria-pressed={n === v}>
              {n}
              <span className="sr-only"> km/h で比較</span>
            </button>
          ))}
        </div>
        <ScaleBars distance={c.distanceTenths} time={c.timeTenths} />
        <div className="mv-foot">
          <span>上の回答や判定ログは変わりません。</span>
          <button type="button" onClick={() => setV(speed)}>
            <RotateCcw size={14} aria-hidden />
            元に戻す
          </button>
        </div>
      </div>
    </details>
  )
}
function Convert({ facts, decision: { values: v } }: Props) {
  return (
    <section className="mv-card mv-convert" aria-label="秒数と距離の比較">
      <div className="mv-mast">
        <span>
          <Ruler size={18} aria-hidden />
          一定速度での換算
        </span>
        <strong>{facts.signalSpeed} km/h</strong>
      </div>
      <ScaleBars distance={Number(v.distanceTenths)} time={Number(v.timeTenths)} />
      <p className="mv-note">
        途中では丸めず、小数第1位で表示します。加速中・減速中の距離や、安全な車間距離を示すものではありません。
      </p>
      <SpeedLab key={String(facts.signalSpeed)} speed={Number(facts.signalSpeed)} />
    </section>
  )
}
function Indicator({ decision: d, facts }: Props) {
  const turn = d.rule === 'sigturn'
  const v = d.values
  const label = turn ? (facts.indicatorTurn === 'uturn' ? '転回の合図' : '曲がる合図') : '進路を変える合図'
  const unit = turn ? 'm 手前' : '秒前'
  const base = turn ? metricValue(d.rule, 'origin', v.origin) : '進路を変え始める時'
  return (
    <section className="mv-card" aria-label={label}>
      <div className="mv-figure">
        <RoadDiagram mode={turn ? 'turn' : 'shift'} side={String(v.side)} origin={String(v.origin)} />
        <div>
          <span className="mv-lead">
            {turn ? <Milestone size={16} aria-hidden /> : <Clock3 size={16} aria-hidden />}
            {label}
          </span>
          <strong className="mv-big">
            {turn ? v.metres : v.seconds}
            <small>{unit}</small>
          </strong>
          <div className="mv-reference">{base}が基準です。</div>
        </div>
      </div>
      <div className="mv-ribbon">
        <span>{metricValue(d.rule, 'side', v.side)}に合図</span>
        <ArrowRight aria-hidden size={16} />
        <span>動作中は継続</span>
        <ArrowRight aria-hidden size={16} />
        <span>完了後に消す</span>
      </div>
    </section>
  )
}
function CircleEntry({ first }: { first: boolean }) {
  return (
    <div className="mv-figure">
      <RoadDiagram mode="ring" origin={first ? 'first' : 'later'} side="left" />
      <div>
        <span className="mv-lead">{first ? '最初の出口' : '2つ目以降の出口'}</span>
        <strong>{first ? '入った時' : '直前の出口の横を通過した時'}</strong>
        <div className="mv-reference">ここから左の合図</div>
      </div>
    </div>
  )
}
function Roundabout({ facts }: Props) {
  const both = facts.ringExit === 'both'
  return (
    <section className="mv-card mv-ring" aria-label="環状交差点を出るとき">
      {(both || facts.ringExit === 'first') && <CircleEntry first />}
      {(both || facts.ringExit === 'later') && <CircleEntry first={false} />}
      <p className="mv-note">図は出口の例です。進入時は徐行し、中を通る車両などの進行を妨げません。</p>
    </section>
  )
}

function Position({ decision: d }: Props) {
  const v = d.values
  const marked = v.approach === 'marked'
  return (
    <section className="mv-card mv-position" aria-label="曲がる前と曲がる時">
      <div className="mv-pair">
        <div>
          <span className="mv-lead">
            <Signpost aria-hidden size={17} />
            {marked ? '矢印の指定' : 'あらかじめ寄る位置'}
          </span>
          <strong>{metricValue(d.rule, 'approach', v.approach)}</strong>
        </div>
        <div>
          <span className="mv-lead">
            <Route aria-hidden size={17} />
            {marked ? '別に確認すること' : '進み方'}
          </span>
          <strong>{marked ? '進路変更の禁止' : metricValue(d.rule, 'path', v.path)}</strong>
        </div>
      </div>
      <p className="mv-note">
        {marked
          ? '進行方向の指定だけで禁止標示を越えられるとは限りません。'
          : 'できる限り表示した位置に寄ります。徐行し、歩行者や周囲の状況を確認します。'}
      </p>
    </section>
  )
}
function Lane({ decision: d, facts: f }: Props) {
  const blocked = d.status === 'unmet'
  const lane = d.rule === 'lanechange'
  const line = !!f.laneLine && (d.values.reason === 'line' || d.values.reason === 'clear' || !blocked)
  const follow = d.values.duty
  return (
    <section
      className="mv-card mv-lane"
      aria-label={lane ? '進路変更の確認' : '後続車の確認'}
      data-blocked={blocked || undefined}
    >
      <div className="mv-mast">
        <span>
          {blocked ? <TriangleAlert aria-hidden size={18} /> : <Info aria-hidden size={18} />}
          {lane ? '進路を変える車' : '後ろを走る車'}
        </span>
        {lane && line ? <LineMark line={String(f.laneLine)} /> : <CarFront aria-hidden size={23} />}
      </div>
      <strong>{metricValue(d.rule, lane ? 'reason' : 'duty', lane ? d.values.reason : follow)}</strong>
      {lane ? (
        <ol className="mv-list">
          {[
            ['必要性', f.lanePurpose === 'idle' ? 'みだりな変更' : '理由あり'],
            ...(f.lanePurpose === 'reason'
              ? [['後続車の急な操作', f.laneDanger === 'danger' ? 'おそれあり' : 'おそれなし']]
              : []),
            ...(line
              ? [
                  [
                    '自分側の禁止標示',
                    f.laneLine === 'none'
                      ? 'なし'
                      : f.laneLine === 'parallel'
                        ? '白と黄のうち黄側'
                        : '黄色の実線',
                  ],
                ]
              : []),
          ].map(([label, value]) => (
            <li key={label}>
              <span>{label}</span>
              <b>{value}</b>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mv-note">
          {follow === 'protect'
            ? '急に速度や方向を変えずに済む場合です。'
            : '妨害禁止の例外や対象外でも、安全運転の義務は残ります。'}
        </p>
      )}
      {lane && (
        <p className="mv-note">
          {blocked ? 'この条件では進路を変えてはいけません。' : '他の規制や周囲の安全も確認してください。'}
        </p>
      )}
    </section>
  )
}

export const showMovement = (d: Decision) =>
  manoeuvreIds.has(d.rule) && ['calculated', 'unmet'].includes(d.status)
export function MovementResult(p: Props) {
  const d = p.decision
  if (!showMovement(d)) return null
  switch (d.rule) {
    case 'sigturn':
    case 'siglane':
      return <Indicator {...p} />
    case 'sigscale':
      return <Convert {...p} />
    case 'siground':
      return <Roundabout {...p} />
    case 'turnpath':
      return <Position {...p} />
    case 'lanechange':
    case 'laneassist':
      return <Lane {...p} />
    case 'siglamp':
      return (
        <section className="mv-card" aria-label="灯火と手の合図">
          <div className="mv-method">
            <div>
              <div className="mv-lead">
                <Lightbulb size={17} aria-hidden />
                灯火で示すとき
              </div>
              <strong>{metricValue(d.rule, 'lamp', d.values.lamp)}</strong>
            </div>
            <div>
              <div className="mv-lead">
                <Hand size={17} aria-hidden />
                手で示すとき
              </div>
              {d.steps.find((s) => s.label === '法令上の手の合図')?.detail}
            </div>
          </div>
          <p className="mv-note">灯火が故障した車での走行を認めるものではありません。</p>
        </section>
      )
    default:
      return null
  }
}

export function MovementNotice({ plan }: { plan: Plan }) {
  const entries = plan.items.filter((i) => manoeuvreIds.has(i.session.rule.id))
  if (entries.length < 2) return null
  const has = (key: string) => entries.some((i) => i.session.rule.id === key)
  const lane = entries.find((i) => i.session.rule.id === 'lanechange')
  const blocked = lane && isComplete(lane) && progress(lane.session).decision.status === 'unmet'
  const pair = (has('sigturn') && has('siglane')) || has('sigscale')
  const ring = has('siground')
  if (!pair && !lane && !ring) return null
  return (
    <section className="mv-board" aria-label="動作ごとの確認">
      {pair ? (
        <div className="mv-pair">
          <div>
            <span className="mv-lead">
              <ArrowRightLeft size={17} aria-hidden />
              進路変更
            </span>
            <strong>
              3<small>秒前</small>
            </strong>
          </div>
          <div>
            <span className="mv-lead">
              <CornerUpRight size={17} aria-hidden />
              通常の右左折
            </span>
            <strong>
              30<small>m手前</small>
            </strong>
          </div>
        </div>
      ) : null}
      {ring && <p>環状交差点の出口は、出る順番で左合図の時点を確認します。</p>}
      {lane ? (
        <p className={blocked ? 'mv-blocked' : ''}>
          {blocked ? (
            <>
              <TriangleAlert size={18} aria-hidden />
              禁止条件に該当します。合図をしても進路を変えてはいけません。
            </>
          ) : (
            <>合図の時期と、進路を変えてよいかは別々に確認します。</>
          )}
        </p>
      ) : (
        pair && <p>動作によって、合図を始める基準が変わります。</p>
      )}
    </section>
  )
}
const next = new Set([
  'road-change',
  'road-circle',
  'car-corner',
  'road-signal-period',
  'road-yellow-centre',
  'road-line-notice',
  'road-access',
  'road-signal-pair',
  'road-lamp-actions',
])
export function MovementNext({
  guides,
  choose,
  ask,
}: {
  guides: { id: string }[]
  choose: (id: string) => void
  ask: (q: string) => void
}) {
  if (!guides.length || !guides.every((g) => next.has(g.id))) return null
  const has = (id: string) => guides.some((g) => g.id === id)
  const items = has('road-circle')
    ? [
        ['siground', '出口での合図'],
        ['turnpath', '進入前の位置'],
      ]
    : has('road-change') || has('road-yellow-centre') || has('road-line-notice')
      ? [
          ['lanechange', '進路変更の禁止条件'],
          ['siglane', '合図を出す時点'],
        ]
      : has('road-lamp-actions')
        ? [['siglamp', '灯火と手の合図']]
        : [
            ['turnpath', '曲がる前の位置'],
            ['sigturn', '右左折の合図'],
          ]
  return (
    <section className="mv-next" aria-label="動作を選んで詳しく確認">
      <span className="mv-lead">
        <CarFront size={18} aria-hidden />
        普通乗用車の場合
      </span>
      <div>
        {items.map(([id, label]) => (
          <button type="button" key={id} onClick={() => choose(id)}>
            {label}
            <ArrowRight aria-hidden size={15} />
          </button>
        ))}
        {!has('road-circle') && (
          <button
            type="button"
            onClick={() => ask('普通車の交差点での右折と車線変更、ウインカーは何メートル前と何秒前ですか？')}
          >
            合図の時期を比較
            <ArrowRight aria-hidden size={15} />
          </button>
        )}
      </div>
    </section>
  )
}
