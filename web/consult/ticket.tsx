import { BookOpen, Check, ChevronRight, CircleDashed, FileCheck2, ListChecks, X } from 'lucide-react'
import type { Decision, Facts, Scalar } from '../../src/engine.ts'
import { decide } from '../../src/registry.ts'
import { ticketIds } from '../../src/router/ticket.ts'
import { ticketExclusions } from '../../src/rules/ticket.ts'
import './ticket.css'

type Props = { d: Decision; f: Facts; open: (ref: string) => void; inspect: (f: Facts) => void }
const one = { vehicle: 'cycle', age: 16, condition: 'clear', cause: 'none', basis: 'listed' }
const examples: Record<string, { heading: string; note: string; labels: [string, Facts][] }> = {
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

export function TicketResult({ d, f, open, inspect }: Props) {
  if (!ticketIds.has(d.rule) || ['missing', 'invalid', 'unsupported'].includes(d.status)) return null
  const group = examples[d.rule]
  return (
    <div className="ticket-panel">
      {d.rule === 'ticketperson' ? <Scope f={f} open={open} /> : <Papers f={f} d={d} open={open} />}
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
