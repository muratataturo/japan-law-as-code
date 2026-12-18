import type { Decision, Facts } from '../src/engine.ts'
import { getRule } from '../src/registry.ts'
import { number } from './ui.tsx'
import { ArrowDown, CircleAlert } from 'lucide-react'

type Pair = [string, string]
type Props = { decision: Decision; facts: Facts }

// Figures render a decision that has already been computed. Percentages never feed the decision.
function Legend({ rows, swatches = [] }: { rows: Pair[]; swatches?: string[] }) {
  return (
    <dl className="figure-list">
      {rows.map(([name, value], i) => (
        <div key={i}>
          <dt>
            {swatches[i] && <i style={{ background: swatches[i] }} />}
            {name}
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
const money = (n: number) => number(n) + '円'
function Meter({
  value,
  reference,
  rows,
  total,
  alert = false,
}: {
  value: number
  reference: number
  total?: number
  rows: Pair[]
  alert?: boolean
}) {
  const span = Math.max(total ?? 0, value, reference, 1)
  return (
    <div className={'meter-figure' + (alert ? ' flagged' : '')}>
      <Legend rows={rows.slice(0, 1)} />
      <div className="meter-track" aria-hidden="true">
        <div style={{ width: (Math.min(reference, value) / span) * 100 + '%' }} />
        <div className="meter-delta" style={{ width: (Math.abs(value - reference) / span) * 100 + '%' }} />
        <i style={{ left: (reference / span) * 100 + '%' }} />
      </div>
      <Legend rows={rows.slice(1)} />
    </div>
  )
}

const shades = ['#a7e7c7', '#ffbd89', '#a8ceef', '#ffe6a5', '#e5bef3', '#b7bea6']
function Ring({
  caption,
  label,
  shares,
  rows,
}: {
  caption: string
  label: string
  shares: number[]
  rows: Pair[]
}) {
  let sum = 0
  return (
    <div className="ring-figure">
      <div className="data-ring">
        <svg aria-hidden="true" viewBox="0 0 160 160" fill="none">
          <circle cx="80" cy="80" r="69" stroke="#ffffff29" strokeWidth="15" />
          {shares.map((v, i) => {
            const start = sum
            sum += v
            const gap = shares.length === 1 ? 0 : Math.min(0.005, v / 4)
            return (
              v > 0 && (
                <circle
                  key={i}
                  cx="80"
                  cy="80"
                  r="69"
                  stroke={shades[i]}
                  pathLength="1"
                  strokeWidth="15"
                  strokeDasharray={v - gap + ' ' + (1 - v + gap)}
                  strokeDashoffset={-start}
                  transform="rotate(-90 80 80)"
                />
              )
            )
          })}
        </svg>
        <div>
          <span>{caption}</span>
          <strong>{label}</strong>
        </div>
      </div>
      <Legend rows={rows} swatches={shades.slice(0, shares.length)} />
    </div>
  )
}
function ShareFigure({ decision: d, facts }: Props) {
  const labels: Record<string, string> = {
    spouse: '配偶者',
    children: '子',
    grandchildren: '孫',
    ancestors: '直系尊属',
    full: '全血の兄弟姉妹',
    half: '半血の兄弟姉妹',
  }
  let total = 0
  const shares: number[] = [],
    rows: Pair[] = []
  for (const [key, value] of Object.entries(d.values)) {
    const count = key === 'spouse' ? 1 : Number(facts[key])
    total += count
    const [n, den = 1] = String(value).split('/').map(Number)
    shares.push((count * n) / den)
    rows.push([labels[key] + (count > 1 ? ' ×' + count : ''), (count > 1 ? '各 ' : '') + String(value)])
  }
  return <Ring shares={shares} rows={rows} caption="相続人" label={number(total) + '人'} />
}
function TaxFigure({ decision: d, facts }: Props) {
  const v = d.values
  const income = d.rule === 'income'
  const base = Number(v.base ?? facts.taxable)
  const tax = Number(v.tax)
  const ratio = base > 0 ? tax / base : 0
  const name = income ? '課税所得' : d.rule === 'gift' ? '控除後の額' : '課税遺産総額'
  const rows: Pair[] = [
    [income ? '所得税の本税' : '算出した税額', money(tax)],
    [name, money(base)],
  ]
  if (d.rule === 'gift')
    rows.push(['一般分', money(Number(v.generalTax))], ['特例分', money(Number(v.preferredTax))])
  if (!base) return <Legend rows={rows} />
  return (
    <Ring shares={[ratio]} caption={'税額 ÷ ' + name} label={(ratio * 100).toFixed(2) + '%'} rows={rows} />
  )
}
const types: Record<string, string> = {
  national: '国民の祝日',
  bridge: '前後が祝日',
  substitute: '振替休日',
  ordinary: '該当なし',
}
type CalendarData = { target: string; rows: Pair[] }
function calendarData({ decision: d, facts: f }: Props): CalendarData | undefined {
  const v = d.values
  const iso = (day: unknown) => String(day)
  switch (d.rule) {
    case 'holiday':
      return {
        target: iso(f.day),
        rows: [
          ['日付', iso(f.day)],
          ['区分', types[String(v.kind)]],
        ],
      }
    case 'adult':
      return {
        target: iso(v.threshold),
        rows: [
          ['18年経過後', iso(v.threshold)],
          ['確認日', iso(f.on)],
        ],
      }
    case 'election':
      return {
        target: iso(v.reached),
        rows: [
          ['必要年齢', v.minimum + '歳'],
          ['到達日', iso(v.reached)],
          ['選挙期日', iso(f.on)],
        ],
      }
    case 'period':
      return {
        target: iso(v.adjusted),
        rows: [
          ['起算日', iso(v.first)],
          ['調整前', iso(v.end)],
          ['調整後', iso(v.adjusted)],
        ],
      }
    case 'registry':
      return {
        target: iso(v.end),
        rows: [
          [f.event === 'birth' ? '出生の日' : '死亡を知った日', iso(f.on)],
          ['調整前の末日', iso(v.end)],
        ],
      }
    case 'suit':
    case 'appeal':
      return {
        target: iso(v.end),
        rows: [
          ['知った日から', iso(v.byKnowledge)],
          ['処分日から', iso(v.byAction)],
          ['先の末日', iso(v.end)],
        ],
      }
    case 'court-day':
      return {
        target: iso(v.adjusted),
        rows: [
          ['調整前', iso(f.end)],
          ['調整後', iso(v.adjusted)],
        ],
      }
    case 'cooling':
      return {
        target: iso(v.end),
        rows: [
          ['起算日', iso(f.start)],
          ['末日', iso(v.end)],
          ['通知日', iso(f.sent)],
        ],
      }
    case 'mail-return':
      return {
        target: iso(v.end),
        rows: [
          ['引渡日', iso(f.received)],
          ['8日目', iso(v.end)],
        ],
      }
  }
}
function Calendar({ target, rows }: CalendarData) {
  const [year, month, day] = target.split('-').map(Number)
  const weekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return (
    <div className="calendar-figure">
      <div className="desk-calendar" aria-hidden="true">
        <strong>
          {year}年 {month}月
        </strong>
        <div>
          {Array.from('日月火水木金土').map((w) => (
            <small key={w}>{w}</small>
          ))}
          {Array.from({ length: last }, (_, i) => (
            <span
              key={i}
              style={i === 0 ? { gridColumnStart: weekday + 1 } : undefined}
              className={i + 1 === day ? 'marked' : ''}
            >
              {i + 1}
            </span>
          ))}
        </div>
      </div>
      <Legend rows={rows} />
    </div>
  )
}

function ToComplete({ decision: d }: Props) {
  const r = getRule(d.rule)
  if (!r || !d.fieldsToCheck?.length) return null
  const keys = d.fieldsToCheck
    .filter((key) => Object.hasOwn(r.fields, key))
    .map((key) => [key, r.fields[key]] as const)
  const correction = d.status === 'invalid'
  if (!keys.length) return null
  return (
    <aside
      className={'complete-figure' + (correction ? ' wrong-input' : '')}
      aria-label={correction ? '入力の訂正' : '不足している情報'}
    >
      <div>
        <CircleAlert size={16} />
        {correction ? '確認する項目' : '未入力の項目'} <strong>{keys.length} 件</strong>
      </div>
      {keys.slice(0, 3).map(([key, field]) => (
        <button
          type="button"
          key={key}
          onClick={() => {
            const field = document.getElementById('fact-' + key)
            field?.scrollIntoView({ block: 'center' })
            field?.focus({ preventScroll: true })
          }}
        >
          {field.label}
          <ArrowDown size={14} />
        </button>
      ))}
      {keys.length > 3 && <small>ほか {keys.length - 3} 件</small>}
    </aside>
  )
}
function Tally({
  one,
  two,
  unit = '人',
}: {
  one: [string, number, number, number]
  two: [string, number, number, number]
  unit?: string
}) {
  return (
    <div className="tallies">
      {[one, two].map(([name, n, threshold, total]) => (
        <Meter
          key={name}
          alert={n < threshold}
          value={n}
          reference={threshold}
          total={total}
          rows={[
            [name, number(n) + unit + ' / ' + number(total) + unit],
            [
              '必要数 ' + number(threshold) + unit,
              total === 0
                ? '出席なし'
                : n < threshold
                  ? 'あと' + number(threshold - n) + unit
                  : n === threshold
                    ? '必要数ちょうど'
                    : '必要数を' + number(n - threshold) + unit + '上回る',
            ],
          ]}
        />
      ))}
    </div>
  )
}
export function figureFor(props: Props) {
  const { decision: d, facts: f } = props
  const v = d.values
  if (d.status === 'missing' || d.status === 'invalid') return <ToComplete {...props} />
  if (!Object.keys(v).length || !['calculated', 'met', 'unmet'].includes(d.status)) return
  const calendar = calendarData(props)
  if (calendar) return <Calendar {...calendar} />
  switch (d.rule) {
    case 'income':
    case 'gift':
    case 'estate':
      return <TaxFigure {...props} />
    case 'inheritance':
      return <ShareFigure {...props} />
    case 'wage':
      return (
        <Meter
          value={Number(f.hourly)}
          reference={Number(v.floor)}
          alert={d.status === 'unmet'}
          rows={[
            ['比較する時間額', money(Number(f.hourly))],
            [f.prefecture + 'の最低賃金', money(Number(v.floor))],
            ['発効日', String(v.effective)],
            ['1時間の不足額', money(Number(v.deficit))],
          ]}
        />
      )
    case 'interest':
    case 'damages':
    case 'consumer-delay':
      return (
        <Meter
          value={Number(f.rate)}
          reference={Number(v.cap)}
          alert={d.status === 'unmet'}
          rows={[
            ['入力した年率', number(Number(f.rate) / 100) + '%'],
            ['上限年率', number(Number(v.cap) / 100) + '%'],
            ['上限超過', number(Number(v.excess) / 100) + 'ポイント'],
          ]}
        />
      )
    case 'cancellation':
      return (
        <Meter
          value={Number(f.fee)}
          reference={Number(f.average)}
          alert={d.status === 'unmet'}
          rows={[
            ['解約料などの合計', money(Number(f.fee))],
            ['平均的な損害の額', money(Number(f.average))],
            ['超過する部分', money(Number(v.excess))],
          ]}
        />
      )
    case 'notice':
      return (
        <Legend
          rows={[
            ['予告から解雇まで', number(Number(f.notice)) + '日'],
            ['手当で補う期間', v.days + '日分'],
          ]}
        />
      )
    case 'designation':
      return (
        <Legend
          rows={[
            ['付与日数', f.grant + '日'],
            ['本人請求・計画年休', f.credited + '日'],
            ['残りの指定', v.remaining + '日'],
          ]}
        />
      )
    case 'land':
      return (
        <Meter
          value={Number(f.years)}
          reference={Number(v.minimum)}
          rows={[
            ['設定した期間', f.years ? f.years + '年' : '定めなし'],
            ['原則の期間', v.minimum + '年'],
            ['適用される期間', v.years + '年'],
          ]}
        />
      )
    case 'quorum':
      return (
        <Meter
          value={Number(f.present)}
          total={Number(f.seats)}
          reference={Number(v.needed)}
          alert={d.status === 'unmet'}
          rows={[
            ['出席者数', number(Number(f.present)) + '人'],
            ['総議員数', number(Number(f.seats)) + '人'],
            ['必要な出席', number(Number(v.needed)) + '人'],
          ]}
        />
      )
    case 'repass':
      return (
        <Tally
          one={['出席', Number(f.present), Number(v.minimum), Number(f.seats)]}
          two={['賛成', Number(f.yes), Number(v.needed), Number(f.present)]}
        />
      )
    case 'amendment':
      return (
        <Tally
          one={['衆議院の賛成', Number(f.lowerYes), Number(v.lowerMin), Number(f.lower)]}
          two={['参議院の賛成', Number(f.upperYes), Number(v.upperMin), Number(f.upper)]}
        />
      )
    case 'stock':
      return (
        <Tally
          unit="個"
          one={['出席', Number(f.attending), Number(v.minimum), Number(f.total)]}
          two={['賛成', Number(f.votes), Number(v.needed), Number(f.attending)]}
        />
      )
  }
}
