import { LossResult, LossNext } from './nhi-loss.tsx'
import { lossIds } from '../../src/router/nhi-loss.ts'
import { TaitoResult } from './taito.tsx'
import {
  ArrowRight,
  CalendarRange,
  CircleCheck,
  CircleDollarSign,
  FileCheck2,
  MailCheck,
  ReceiptText,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { billingIds } from '../../src/router/billing.ts'
import { fiscalMonths, premiumMonths } from '../../src/rules/billing.ts'
import { yen } from '../../src/rules/tax.ts'
import './billing.css'

type Props = { decision: Decision; facts: Facts }
function Calendar({ decision: d, facts: f }: Props) {
  const first = fiscalMonths.findIndex((m) => m === f.chargeStart)
  const count = Number(d.values.chargedMonths)
  const switching = f.chargeReason !== 'full'
  return (
    <section className="visit-box nhi-box" aria-label="保険料の対象月と切替月">
      <div className="visit-kicker">
        <CalendarRange size={18} aria-hidden />
        国保料の対象月
      </div>
      <div className="nhi-cal-info">
        <span>4月から翌3月</span>
        <strong>{count}か月分</strong>
      </div>
      <ol className="nhi-cal">
        {fiscalMonths.map((m, i) => {
          const active = i >= first && i < first + count
          const mark = switching && m === f.chargeStop
          const label = mark ? '切替' : active ? '対象' : '対象外'
          return (
            <li
              key={m}
              data-kind={mark ? 'switch' : active ? 'in' : 'out'}
              aria-label={(i >= 9 ? '翌' : '') + premiumMonths[m] + ' ' + label}
            >
              <b>{premiumMonths[m]}</b>
              <small>{mark ? '切替' : active ? <CircleCheck size={14} aria-label="対象" /> : '–'}</small>
            </li>
          )
        })}
      </ol>
      <div className="nhi-key">
        <span>
          <CircleCheck size={15} aria-hidden />
          国保の対象
        </span>
        {switching && (
          <span>
            <ArrowRight size={15} aria-hidden />
            {f.chargeReason === 'senior' ? '後期高齢者医療へ' : '職場の保険へ'}
          </span>
        )}
      </div>
      <div className="nhi-foot">
        {switching ? '切替月は含めません。' : ''}納付書の回数や支払期限とは別です。
      </div>
    </section>
  )
}

function Balance({ decision: d, facts: f }: Props) {
  const v = d.values,
    over = Number(v.excess) > 0
  const owing = Number(v.owing) > 0
  const rows: [string, number][] = [
    ['変更後の年額', Number(f.adjustedFee)],
    ['納付済み', Number(f.receivedFee)],
    [over ? '納めすぎ' : owing ? '未納付の差額' : '差額', Number(over ? v.excess : v.owing)],
  ]
  if (over) rows.push(['別の未納への充当', Number(v.applied)], ['還付の目安', Number(v.refund)])
  const ratio = over ? (100 * Number(v.refund)) / Number(v.excess) : 0
  return (
    <section className="visit-box nhi-box" aria-label="国保料の精算内訳">
      <div className="visit-kicker">
        <CircleDollarSign aria-hidden size={18} />
        江東区の精算内訳
      </div>
      <dl className="nhi-rows">
        {rows.map(([k, amount], i) => (
          <div key={k} data-total={i === 2 || i === 4}>
            <dt>{k}</dt>
            <dd>
              {i === 3 && amount > 0 ? '− ' : ''}
              {yen(amount)}
            </dd>
          </div>
        ))}
      </dl>
      {over ? (
        <>
          <div className="nhi-meter" aria-hidden>
            <i style={{ width: ratio + '%' }} />
          </div>
          <div className="nhi-key">
            <span>還付</span>
            <span>充当</span>
          </div>
          <div className="nhi-foot">
            別の未納は{yen(Number(f.oldDebt))}。充当後に残るのは<strong>{yen(Number(v.remaining))}</strong>
            です。
          </div>
        </>
      ) : (
        <div className="nhi-foot">
          同じ年度の納付額との比較です。{owing ? '納期限前の分も含みます。' : ''}
        </div>
      )}
    </section>
  )
}

function Notice({ decision: d }: Props) {
  const v = d.values,
    local = v.action === 'naraOctober'
  const rows = local
    ? [
        ['9月分まで', '本人の国保料の対象'],
        ['10月1日', '職場の健康保険に加入'],
        ['10月末納期分', '奈良市の例ではいったん納付'],
        ['脱退手続きの翌月', '再計算して精算'],
      ]
    : v.action === 'fileExit'
      ? [
          ['勤務先の資格情報', '加入した人と資格取得日'],
          ['市区町村での届出', '国保を脱退する手続き'],
          ['手元の納付書', '納期限前に発行元へ相談'],
        ]
      : [
          [
            '通知書の対象者',
            v.action === 'household' ? '本人と同じ世帯に残る加入者' : '国保に加入していた人',
          ],
          [
            '対象月',
            v.transition === 'senior' ? '本人は75歳の誕生月の前月分まで' : '職場の保険に入る前月分まで',
          ],
          ['金額と納期限', '変更後の年額と納付済みの合計を照合'],
        ]
  const title = local ? '奈良市の10月切替えの例' : '通知が届いたときの確認順'
  return (
    <section className="visit-box nhi-box" aria-label={title}>
      <div className="visit-kicker">
        <MailCheck size={18} aria-hidden />
        {title}
      </div>
      <ol className="nhi-timeline">
        {rows.map(([topic, detail]) => (
          <li key={topic}>
            <strong>{topic}</strong>
            <span>{detail}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
export function showBilling(d: Decision) {
  if (d.rule === 'nhiloss') return ['met', 'unmet', 'review'].includes(d.status)
  return billingIds.has(d.rule) && d.status === 'calculated'
}
export function BillingResult(props: Props) {
  if (!showBilling(props.decision)) return null
  if (lossIds.has(props.decision.rule)) return <LossResult {...props} />
  if (props.decision.rule === 'taitofee' || props.decision.rule === 'taitopay')
    return <TaitoResult {...props} />
  return props.decision.rule === 'nhimonths' ? (
    <Calendar {...props} />
  ) : props.decision.rule === 'nhibalance' ? (
    <Balance {...props} />
  ) : (
    <Notice {...props} />
  )
}

const routes = [
  ['nhimonths', '対象月', CalendarRange],
  ['nhibill', '通知書', FileCheck2],
  ['nhibalance', '精算額', ReceiptText],
] as const
export function BillingNext({
  guides,
  choose,
  ask,
}: {
  guides: { id: string }[]
  choose: (id: string) => void
  ask: (q: string) => void
}) {
  if (guides.length && guides.every((g) => g.id.startsWith('nhi-loss-')))
    return <LossNext choose={choose} ask={ask} />
  if (guides.length === 1 && ['nhi-basis', 'nhi-taito'].includes(guides[0].id))
    return (
      <section className="visit-box nhi-box" aria-label="台東区の国保料を試算">
        <div className="visit-kicker">
          <CircleDollarSign size={18} aria-hidden />
          台東区の2026年度を調べる
        </div>
        <div className="nhi-foot">
          台東区での通年加入と、普通徴収が対象です。ほかの自治体や年度にはそのまま使えません。
        </div>
        <div className="nhi-path">
          <button type="button" onClick={() => choose('taitofee')}>
            <span>
              <strong>世帯の年額を試算</strong>
              <small>2025年の収入・人数・年齢から</small>
            </span>
            <ArrowRight size={17} aria-hidden />
          </button>
          <button type="button" onClick={() => choose('taitopay')}>
            <span>
              <strong>初回と残り9回を確認</strong>
              <small>通知書の4区分の年額から</small>
            </span>
            <ArrowRight size={17} aria-hidden />
          </button>
        </div>
      </section>
    )
  if (
    guides.length !== 1 ||
    !/^nhi-(?:employment|aged|installments|refund|change|assessment)$/.test(guides[0].id)
  )
    return null
  return (
    <section className="visit-box visit-next" aria-label="国保料を条件から確認">
      <div className="visit-kicker">国保の保険料を調べる</div>
      <div className="visit-trio">
        {routes.map(([id, label, Icon]) => (
          <button type="button" key={id} onClick={() => choose(id)}>
            <Icon size={19} aria-hidden />
            <strong>{label}</strong>
          </button>
        ))}
      </div>
      <button
        className="visit-all"
        type="button"
        onClick={() =>
          ask('国保料の対象月と、脱退後の国保の納付書、年額と納付済みの差額をまとめて確認したい')
        }
      >
        3項目をまとめて確認
        <ArrowRight size={17} aria-hidden />
      </button>
      <div className="nhi-foot">対象月は4自治体、精算額は江東区の例です。</div>
    </section>
  )
}
