import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  CarFront,
  Check,
  CircleAlert,
  Globe2,
  ListChecks,
  MapPin,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { swapIssuers } from '../../src/rules/exchange.ts'
import './exchange.css'

export function showExchange(d: Decision) {
  if (!['met', 'unmet', 'calculated'].includes(d.status)) return false
  return (
    d.rule === 'swapmarks' ||
    d.rule === 'swapcheck' ||
    (d.rule === 'swapstay' && typeof d.values.confirmedDays === 'number')
  )
}

function Criterion({
  name,
  actual,
  limit,
  maximum,
  unit,
  gap,
}: {
  name: string
  actual: number
  limit: number
  maximum: number
  unit: string
  gap: number
}) {
  const reached = gap === 0
  const Icon = reached ? Check : CircleAlert
  return (
    <div className="exchange-score" data-met={reached}>
      <div>
        <strong>{name}</strong>
        <span>
          <Icon size={15} aria-hidden />
          {reached ? '基準に到達' : 'あと' + gap + unit}
        </span>
      </div>
      <div className="exchange-number">
        <b>{actual.toLocaleString('ja-JP')}</b>
        {unit}
        <small>
          基準 {limit}
          {unit}以上
        </small>
      </div>
      <div className="exchange-bar" aria-hidden>
        <span style={{ width: Math.min(100, (actual / maximum) * 100) + '%' }} />
        <i style={{ left: (limit / maximum) * 100 + '%' }} />
      </div>
      <div className="exchange-scale" aria-hidden>
        <span>0</span>
        <span>
          {maximum}
          {unit}
          {actual > maximum ? '以上' : ''}
        </span>
      </div>
    </div>
  )
}

export function ExchangeResult({ decision: d, facts: f }: { decision: Decision; facts: Facts }) {
  if (!showExchange(d)) return null
  const v = d.values,
    title =
      d.rule === 'swapstay'
        ? '発給国での滞在日数'
        : d.rule === 'swapcheck'
          ? '発給元による確認の特例'
          : '知識・技能の達成状況'
  const Icon = d.rule === 'swapstay' ? CalendarDays : d.rule === 'swapcheck' ? Globe2 : ListChecks
  return (
    <section className="visit-box exchange-box" aria-label={title}>
      <div className="visit-kicker">
        <Icon size={18} aria-hidden />
        {title}
      </div>
      {d.rule === 'swapcheck' ? (
        <>
          <div className="exchange-origin">
            <MapPin aria-hidden size={17} />
            {swapIssuers[f.swapIssuer as keyof typeof swapIssuers]}
          </div>
          <div className="exchange-stages">
            {(
              [
                ['知識確認', v.knowledgeNeeded, BookOpenCheck],
                ['技能確認', v.skillNeeded, CarFront],
              ] as const
            ).map(([label, needed, Symbol]) => (
              <div key={label} data-needed={!!needed}>
                <Symbol aria-hidden size={20} />
                <small>{label}</small>
                <strong>{needed ? '必要' : '免除の対象'}</strong>
              </div>
            ))}
          </div>
          <div className="visit-hint">経歴の確認や適性試験は別です。神奈川県警の公表一覧で照合しました。</div>
        </>
      ) : d.rule === 'swapstay' ? (
        <>
          <Criterion
            name="証明できる通算日数"
            actual={Number(v.confirmedDays)}
            limit={90}
            maximum={Math.max(100, Number(v.confirmedDays))}
            unit="日"
            gap={Number(v.stayGap)}
          />
          <div className="visit-hint">
            神奈川県警の目安です。取得後に免許が有効だった間の滞在を合計します。
          </div>
        </>
      ) : (
        <>
          {v.correctGap !== undefined && (
            <Criterion
              name="知識確認"
              actual={Number(f.swapCorrect)}
              limit={45}
              maximum={50}
              unit="問"
              gap={Number(v.correctGap)}
            />
          )}
          {v.skillGap !== undefined && (
            <Criterion
              name="技能確認"
              actual={Number(f.swapScore)}
              limit={70}
              maximum={100}
              unit="点"
              gap={Number(v.skillGap)}
            />
          )}
          {f.swapPart === 'both' && v.skillGap === undefined && (
            <div className="visit-hint">知識の基準に到達していないため、技能の点数は使いません。</div>
          )}
        </>
      )}
    </section>
  )
}

const routes = [
  ['swapstay', '免許・滞在', CalendarDays],
  ['swapcheck', '発給国・州', Globe2],
  ['swapmarks', '正解数・得点', ListChecks],
] as const
export function ExchangeNext({
  guides,
  choose,
  ask,
}: {
  guides: { id: string }[]
  choose: (id: string) => void
  ask: (q: string) => void
}) {
  if (guides.length !== 1 || !guides[0].id.startsWith('swap-')) return null
  return (
    <section className="visit-box visit-next" aria-label="外免切替を条件から調べる">
      <div className="visit-kicker">条件や得点を確認する</div>
      <div className="visit-trio">
        {routes.map(([id, title, Icon]) => (
          <button key={id} type="button" onClick={() => choose(id)}>
            <Icon size={19} aria-hidden />
            <strong>{title}</strong>
          </button>
        ))}
      </div>
      <button
        className="visit-all"
        type="button"
        onClick={() =>
          ask('外免切替の免許と滞在の条件、知識・技能確認の免除、正解数と実技の合格点をまとめて確認したい')
        }
      >
        3項目をまとめて確認
        <ArrowRight aria-hidden size={18} />
      </button>
    </section>
  )
}
