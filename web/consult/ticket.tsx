import { displayDate, dayAfter, weekday } from '../../src/rules/dates.ts'
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDashed,
  FileCheck2,
  ListChecks,
  X,
} from 'lucide-react'
import type { Decision, Facts, Scalar } from '../../src/engine.ts'
import { decide } from '../../src/registry.ts'
import { ticketIds } from '../../src/router/ticket.ts'
import { ticketExclusions } from '../../src/rules/ticket.ts'
import './ticket.css'

type Props = { d: Decision; f: Facts; open: (ref: string) => void; inspect: (f: Facts) => void }
const one = { vehicle: 'cycle', age: 16, condition: 'clear', cause: 'none', basis: 'listed' }
const examples: Record<string, { heading: string; note: string; labels: [string, Facts][] }> = {
  ticketdays: {
    heading: '届いた日を変えて比べる',
    note: '通告日は2026年9月30日。郵送の通常期間で、休日調整前の10日目を比べます。',
    labels: [
      ['9月29日に到着', { paper: 'mail', hardship: 'regular', stated: '2026-09-30', received: '2026-09-29' }],
      ['9月30日に到着', { paper: 'mail', hardship: 'regular', stated: '2026-09-30', received: '2026-09-30' }],
      ['10月1日に到着', { paper: 'mail', hardship: 'regular', stated: '2026-09-30', received: '2026-10-01' }],
    ],
  },
  ticketslip: {
    heading: '交付と再交付の違い',
    note: '期限内の紛失と、通告書の到着が遅れた場合を比べます。',
    labels: [
      ['仮納付書をなくした', { stage: 'pre', loss: 'lost', timing: 'in' }],
      ['本納付書をなくした', { stage: 'full', loss: 'lost', timing: 'in' }],
      ['遅れて届き記載期限を過ぎる', { stage: 'full', loss: 'later' }],
    ],
  },
  ticketpay: {
    heading: '支払い方を比べる',
    note: '仮納付と本納付に共通する分割の扱いです。',
    labels: [
      ['全額を一度に納める', { kind: 'both', plan: 'all' }],
      ['2回に分けて支払う', { kind: 'both', plan: 'parts' }],
      ['一部だけ先に支払う', { kind: 'both', plan: 'part' }],
    ],
  },
  ticketcase: {
    heading: '通告の前後を比べる',
    note: '同じ反則行為の手続が有効で、期間の扱いを確認できている場合です。個別事件の見通しは示しません。',
    labels: [
      ['通告前・例外なし', { basis: 'valid', progress: 'before', failure: 'none' }],
      ['通告後・期間内で未納', { basis: 'valid', progress: 'open' }],
      ['期間を過ぎても未納', { basis: 'valid', progress: 'past' }],
      ['法定の納付が完了', { basis: 'valid', progress: 'paid' }],
    ],
  },
  ticketperson: {
    heading: '年齢と事故の関係を比べる',
    note: '自転車で反則行為をしたと仮定します。酒酔いなどの状態には当たらない例です。',
    labels: [
      ['15歳・事故なし', { age: 15 }],
      ['16歳・事故なし', one],
      ['16歳・違反が事故の原因', { ...one, cause: 'caused' }],
      ['16歳・因果関係が不明', { ...one, cause: 'unsure' }],
    ],
  },
  ticketnotice: {
    heading: '告知の例外を比べる',
    note: '警察官が反則者と認めた場面で、居所・氏名と逃亡のおそれの関係を変えます。',
    labels: [
      ['両方が明らか・おそれなし', { identity: 'both', risk: 'absent' }],
      ['氏名だけ不明', { identity: 'name' }],
      ['両方が明らか・おそれあり', { identity: 'both', risk: 'present' }],
    ],
  },
  ticketsend: {
    heading: '送付費用を比べる',
    note: '告知と同じ種別で通告する場合の例です。',
    labels: [
      ['指定の期日と場所に出頭', { origin: 'same', appearance: 'attended' }],
      ['仮納付をした', { origin: 'same', appearance: 'prepaid' }],
      ['どちらもしていない', { origin: 'same', appearance: 'neither' }],
    ],
  },
  ticketcredit: {
    heading: '仮納付の後を比べる',
    note: '行為の種別と、手続の効力に問題があるかで違いを比べます。',
    labels: [
      ['同じ種別の通告', { after: 'same' }],
      ['非該当の通知と別種別の通告', { after: 'other' }],
      ['非該当の通知だけ', { after: 'none' }],
      ['手続の効力に疑問', { after: 'disputed' }],
    ],
  },
}
function short(d: Decision) {
  if (d.status === 'review') return '要確認'
  if (d.rule === 'ticketcredit')
    return d.values.counts ? '納付扱い' : d.values.separate ? '返還・別途確認' : '返還'
  const met = d.status === 'met'
  if (d.rule === 'ticketdays') return d.values.last ? shortDate(d.values.last) : '対象外'
  if (d.rule === 'ticketslip') return d.values.newForm ? '新規交付' : '再交付申請'
  if (d.rule === 'ticketpay') return met ? '一括' : '分割不可'
  if (d.rule === 'ticketcase') return d.values.temporary ? '期間中' : d.values.bar ? '納付後' : '制限なし'
  if (d.rule === 'ticketsend') return met ? '費用あり' : '費用なし'
  if (d.rule === 'ticketnotice') return met ? '告知の原則' : '例外'
  return met ? '対象' : '対象外'
}
const unconfirmed = (...facts: (Scalar | undefined)[]) =>
  facts.some((x) => x === undefined || x === 'unsure' || x === 'other')
function Scope({ f, open }: Pick<Props, 'f' | 'open'>) {
  const rows: [string, boolean][] = [
    ['反則行為に当たるか', unconfirmed(f.basis)],
    ['車両と運転資格', unconfirmed(f.vehicle) || (f.vehicle === 'car' && unconfirmed(f.permit))],
    [
      '酒酔い・薬物等の状態',
      unconfirmed(f.condition) || (f.condition === 'alcohol' && unconfirmed(f.vehicle)),
    ],
    ['事故との因果関係', unconfirmed(f.cause)],
    ['行為時の年齢', unconfirmed(f.age)],
  ]
  const reasons = ticketExclusions(f)
  return (
    <section className="ticket-scope" aria-label="反則者の要件の内訳">
      <h3>
        <ListChecks size={19} aria-hidden />
        対象を決める条件
      </h3>
      <ol>
        {rows.map(([label, pending], i) => {
          const reason = reasons.find((r) => r.number === i)
          const Icon = reason ? X : pending ? CircleDashed : Check
          const status = reason ? (i ? '除外' : '対象外') : pending ? '未確認' : i ? '除外なし' : '該当'
          return (
            <li key={label} data-status={reason ? 'excluded' : pending ? 'unknown' : 'clear'}>
              <span>{i ? i + '号' : '前提'}</span>
              <b>{label}</b>
              <strong>
                <Icon size={15} aria-hidden />
                {status}
              </strong>
            </li>
          )
        })}
      </ol>
      {!!reasons.length && rows.some((r) => r[1]) && (
        <p>対象外と分かった時点で確認を終えています。未確認の項目は判定に使っていません。</p>
      )}
      <button type="button" className="ticket-law" onClick={() => open('traffic.125.2')}>
        <BookOpen size={15} aria-hidden /> 道路交通法125条2項を読む
      </button>
    </section>
  )
}
const notices = [
  ['告知書', '警察官などから違反の内容を知らされます。青切符のことです。', 'traffic.126.1'],
  ['通告書', '反則金の納付を求める書面です。仮納付後は公示の場合もあります。', 'traffic.127.1'],
  ['通知書', 'ここでは、元の種別に当たらないと知らせる書面を指します。', 'traffic.127.2'],
] as const
function Papers({ d, f, open }: Pick<Props, 'd' | 'f' | 'open'>) {
  const kind = d.rule === 'ticketcredit' ? f.after : f.origin
  const active =
    d.rule === 'ticketnotice'
      ? [0]
      : kind === 'same'
        ? [1]
        : kind === 'other'
          ? [1, 2]
          : kind === 'none'
            ? [2]
            : []
  return (
    <section className="ticket-papers" aria-label="書面の読み分け">
      <h3>
        <FileCheck2 size={19} aria-hidden />
        似た名前の書面を見分ける
      </h3>
      <p>書面を選ぶと、対応する条文を読めます。</p>
      <div>
        {notices.map(([title, text, ref], i) => (
          <button key={ref} type="button" onClick={() => open(ref)} data-active={active.includes(i)}>
            <b>{title}</b>
            <span>
              {text}
              {active.includes(i) && <small>今回の確認箇所</small>}
            </span>
            <ChevronRight size={16} aria-hidden />
          </button>
        ))}
      </div>
    </section>
  )
}

function shortDate(value: Scalar) {
  const [, m, d] = String(value).split('-').map(Number)
  return m + '月' + d + '日'
}
type PayProps = Pick<Props, 'd' | 'f' | 'open'>
function Steps({ d, f, open }: PayProps) {
  const counted = d.values
  const data: [string, string, boolean][] = []
  if (f.paper === 'mail') {
    data.push(['記載の通告日', String(f.stated), f.stated === counted.effective])
    data.push(['実際の受取日', String(f.received), f.received === counted.effective])
  } else
    data.push([f.paper === 'blue' ? '告知を受けた日' : '通告を受けた日', String(counted.effective), true])
  if (f.hardship === 'accepted') data.push(['事情がやんだ日', String(counted.base), true])
  const start = String(counted.start),
    span = Number(counted.span)
  const late = f.paper === 'mail' && String(f.received) > String(f.stated)
  return (
    <section className="pay-days" aria-label="納付期間の数え方">
      <h3>
        <CalendarDays size={20} aria-hidden />
        どの日から数える？
      </h3>
      <p>
        {f.paper === 'mail'
          ? '通告日と受取日を比べ、遅い方に効力が生じます。'
          : '受け取った当日は日数に含みません。'}
        {f.hardship === 'accepted'
          ? '特例では事情がやんだ日の翌日が1日目です。'
          : '基準日の翌日が1日目です。'}
      </p>
      <dl>
        {data.map(([title, day, mark]) => (
          <div key={title} data-emphasis={mark}>
            <dt>{title}</dt>
            <dd>
              <time dateTime={day}>{displayDate(day)}</time>
              {mark && <small>{day === counted.base ? '基準日' : '効力発生'}</small>}
            </dd>
          </div>
        ))}
      </dl>
      <ol aria-label="初日からの日付" data-span={span}>
        {Array.from({ length: span }, (_, i) => {
          const value = dayAfter(start, i),
            [, m, day] = value.split('-').map(Number)
          return (
            <li key={value}>
              <span>{i + 1}日目</span>
              <time
                dateTime={value}
                aria-label={displayDate(value) + '（' + '日月火水木金土'[weekday(value)] + '）'}
              >
                {m}/{day}
              </time>
              <small>{'日月火水木金土'[weekday(value)]}</small>
            </li>
          )
        })}
      </ol>
      <p className="pay-reminder">休日調整前の暦日です。実際の納付期限は書面を確認してください。</p>
      {late && (
        <p className="pay-delay">
          到着の遅れで記載の期限後に納める場合は、新しい納付書が必要です。早めに通告センター等にご確認ください。
        </p>
      )}
      <button
        type="button"
        className="ticket-law"
        onClick={() =>
          open(
            f.paper === 'mail' ? 'trafficOrder.48.1' : f.paper === 'blue' ? 'traffic.129.1' : 'traffic.128.1',
          )
        }
      >
        <BookOpen size={16} aria-hidden />
        {f.paper === 'mail' ? '郵送の通告の効力' : f.paper === 'blue' ? '仮納付の期間' : '本納付の期間'}
        を条文で読む
        <ChevronRight size={15} aria-hidden />
      </button>
    </section>
  )
}
const routes: Record<string, { title: string; entries: [string, string, string][] }> = {
  ticketdays: {
    title: '日数を選ぶ手がかり',
    entries: [
      ['仮納付', '告知の翌日から原則7日以内', 'traffic.129.1'],
      ['本納付', '通告の翌日から原則10日以内', 'traffic.128.1'],
    ],
  },
  ticketslip: {
    title: '納付書の種類と手続',
    entries: [
      ['仮納付', '紛失・破損の際は取扱窓口へ確認。', 'trafficOrder.52.6'],
      ['再交付', '本納付書をなくした場合などの申請。', 'trafficOrder.52.5'],
      ['交付', '通告書の遅れや特例で新たな納付書が必要な場合。', 'trafficOrder.52.2'],
    ],
  },
  ticketpay: {
    title: '一括払いの根拠',
    entries: [
      ['仮納付', '仮納付にも分割禁止を適用。', 'trafficOrder.52.6'],
      ['本納付', '通告後の反則金の分割は禁止。', 'trafficOrder.52.4'],
    ],
  },
  ticketcase: {
    title: '2つの制限を区別する',
    entries: [
      ['期間中', '通告を受けて期間を過ぎるまでの原則。告知できなかった事情等で例外あり。', 'traffic.130.1'],
      ['納付後', '有効な通告の理由となった行為だけが対象。', 'traffic.128.2'],
    ],
  },
}
function PayRoute({ d, f, open }: PayProps) {
  if (d.rule === 'ticketdays' && d.status === 'calculated') return <Steps d={d} f={f} open={open} />
  const group = routes[d.rule]
  return (
    <section className="ticket-papers" aria-label={group.title}>
      <h3>
        <ListChecks size={20} aria-hidden />
        {group.title}
      </h3>
      <p>項目を選ぶと根拠の条文が開きます。</p>
      <div>
        {group.entries.map(([name, description, ref]) => (
          <button type="button" key={ref} onClick={() => open(ref)}>
            <b>{name}</b>
            <span>{description}</span>
            <ChevronRight size={16} aria-hidden />
          </button>
        ))}
      </div>
    </section>
  )
}
export function TicketResult({ d, f, open, inspect }: Props) {
  if (!ticketIds.has(d.rule) || ['missing', 'invalid', 'unsupported'].includes(d.status)) return null
  const group = examples[d.rule]
  if (!group) return null
  return (
    <div className="ticket-panel">
      {d.rule === 'ticketperson' ? (
        <Scope f={f} open={open} />
      ) : routes[d.rule] ? (
        <PayRoute d={d} f={f} open={open} />
      ) : (
        <Papers f={f} d={d} open={open} />
      )}
      <details>
        <summary>
          {group.heading}
          <span>{group.labels.length}例</span>
        </summary>
        <p>{group.note} 選ぶと別の判定ログが開きます。元の相談は変わりません。</p>
        {group.labels.map(([label, facts]) => {
          const result = decide(d.rule, facts)
          return (
            <button key={label} className="ticket-example" type="button" onClick={() => inspect(facts)}>
              <span>{label}</span>
              <strong>{short(result)}</strong>
              <ChevronRight aria-hidden size={15} />
            </button>
          )
        })}
      </details>
    </div>
  )
}
