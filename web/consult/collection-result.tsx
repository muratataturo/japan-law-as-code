import {
  CalendarDays,
  ClipboardCheck,
  ArrowDown,
  MapPin,
  ReceiptText,
  Check,
  Minus,
  CircleHelp,
} from 'lucide-react'
import type { Decision, Facts, Scalar } from '../../src/engine.ts'
import { displayDate } from '../../src/rules/dates.ts'
import './collection-result.css'

type Props = { decision: Decision; facts: Facts }
const yen = (n: Scalar) => Number(n).toLocaleString('ja-JP') + '円'
const signed = (n: number) => (n > 0 ? '＋' : n < 0 ? '−' : '') + yen(Math.abs(n))

function AnnualBreakdown({ decision: { values: v }, facts: f }: Props) {
  const channels = [
    ['給与天引き', Number(f.payrollTax)],
    ['年金天引き', Number(f.pensionTax)],
    ['普通徴収', Number(f.directTax)],
  ] as const
  const gap = Number(v.gap)
  return (
    <section
      className="collection-view collection-annual"
      aria-label="住民税の年額の照合"
      data-issue={gap !== 0}
    >
      <div className="collection-top">
        <h3>
          <ReceiptText size={18} aria-hidden />
          3つの納め方
        </h3>
        <span>年間合計</span>
      </div>
      <div className="collection-bar" aria-hidden="true">
        {channels.map(([name, n]) => (
          <i key={name} style={{ flexGrow: n }} data-part={name} />
        ))}
      </div>
      <dl className="collection-parts">
        {channels.map(([name, n]) => (
          <div key={name}>
            <dt>
              <i data-part={name} aria-hidden />
              {name}
            </dt>
            <dd>{yen(n)}</dd>
          </div>
        ))}
      </dl>
      <dl className="collection-parts compare-totals">
        <div>
          <dt>内訳の合計</dt>
          <dd>{yen(v.sum)}</dd>
        </div>
        <div>
          <dt>通知の年税額</dt>
          <dd>{yen(f.billed)}</dd>
        </div>
      </dl>
      <div className="collection-balance">
        <span>
          {gap === 0 ? <Check size={18} aria-hidden /> : <CircleHelp size={18} aria-hidden />}{' '}
          {gap === 0 ? '一致' : gap > 0 ? '内訳が多い' : '内訳が少ない'}
        </span>
        <strong>{signed(gap)}</strong>
      </div>
      <p>
        {gap === 0
          ? '実際に払った期と月は、領収書や明細で確認します。'
          : '期別の金額を年額として入れていないか、変更前の通知が混ざっていないかを確認してください。'}
      </p>
    </section>
  )
}

const months = [
  ['4月', 'april'],
  ['6月', 'june'],
  ['8月', 'august'],
  ['10月', 'october'],
  ['12月', 'december'],
  ['翌年2月', 'february'],
] as const
function Instalments({
  early,
  length,
  amount,
  title,
  values,
}: {
  early: number
  length: number
  amount: Scalar
  title: string
  values: Facts
}) {
  return (
    <div className="collection-segment" data-early={early === 1}>
      <div className="collection-label">
        <span>{title}</span>
        <strong>{yen(amount)}</strong>
      </div>
      <dl style={{ '--collection-parts': length } as React.CSSProperties}>
        {months.slice(early, early + length).map(([month, key]) => (
          <div key={key}>
            <dt>{month}</dt>
            <dd>{yen(values[key])}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Schedule({ decision: { values: v, rule }, facts: f }: Props) {
  const first = rule === 'resstart'
  return (
    <section
      className="collection-view collection-calendar"
      aria-label={first ? '初年度の支払予定' : '仮徴収の支払予定'}
    >
      <div className="collection-top">
        <h3>
          <CalendarDays size={18} aria-hidden />
          {first ? '初年度の5回分' : '前半の仮徴収'}
        </h3>
        <span>
          {first ? '今年度' : '前年度'}の年税額 <b>{yen(first ? f.startAnnual : f.priorAnnual)}</b>
        </span>
      </div>
      {first ? (
        <>
          <Instalments title="自分で納付" early={1} length={2} amount={v.spring} values={v} />
          <ArrowDown className="collection-down" size={15} aria-hidden />
          <Instalments title="年金から天引き" early={3} length={3} amount={v.autumn} values={v} />
        </>
      ) : (
        <Instalments title="年金から天引き" early={0} length={3} amount={v.provisional} values={v} />
      )}
      <p>
        {first
          ? '納付月は標準例です。実際の納期限は納付書で確認してください。'
          : '10月以降は今年度の年税額と、実際に天引きされた4〜8月の合計で計算します。'}
      </p>
    </section>
  )
}

function Updated({ decision: { values: v }, facts: f }: Props) {
  const old = [f.oldOct, f.oldDec, f.oldFeb]
  const diff = Number(v.ordinary) > 0 || Number(v.excess) > 0
  return (
    <section
      className="collection-view collection-amendment"
      aria-label="本徴収の変更前と変更後"
      data-issue={diff}
    >
      <div className="collection-top">
        <h3>
          <CalendarDays size={18} aria-hidden />
          変更後の予定
        </h3>
        <span>{displayDate(String(f.revisedOn))} 変更</span>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">対象月</th>
            <th scope="col">変更前</th>
            <th scope="col">変更後</th>
          </tr>
        </thead>
        <tbody>
          {months.slice(3).map(([month, key], i) => {
            const delta = Number(v[key]) - Number(old[i])
            return (
              <tr key={key} data-updated={delta !== 0}>
                <th scope="row">{month}</th>
                <td>{yen(old[i])}</td>
                <td>
                  {yen(v[key])}
                  <small>{delta === 0 ? '変更なし' : signed(delta)}</small>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="collection-balance">
        <span>
          {Number(v.ordinary) > 0
            ? '普通徴収に回る分'
            : Number(v.excess) > 0
              ? '新しい総額を超える分'
              : '本徴収の総額'}
        </span>
        <strong>{yen(diff ? Number(v.ordinary) || Number(v.excess) : f.newAutumn)}</strong>
      </div>
      <p>
        {Number(v.excess) > 0
          ? '差額は還付の確定額ではありません。実際の納付額と充当状況を通知元に確認します。'
          : Number(v.ordinary) > 0
            ? '追加の普通徴収は、自治体から届く納付書の期限を確認してください。'
            : '当初の通知と差し替えてください。旧額と新額の両方は足しません。'}
      </p>
    </section>
  )
}

export function CollectionResult(p: Props) {
  const { decision: d, facts: f } = p
  if (!['met', 'unmet', 'calculated'].includes(d.status)) return null
  switch (d.rule) {
    case 'resmatch':
      return <AnnualBreakdown {...p} />
    case 'resstart':
    case 'resprior':
      return <Schedule {...p} />
    case 'resadjust':
      return <Updated {...p} />
    case 'resmove':
      return (
        <section className="collection-view collection-move" aria-label="転出後の旧住所地での支払い">
          <div className="collection-top">
            <h3>
              <MapPin size={18} aria-hidden />
              旧住所地での支払い
            </h3>
            <span>4月1日は{f.residenceApril === 'old' ? '旧住所地' : '転出先'}</span>
          </div>
          <dl className="collection-parts">
            <div>
              <dt>4・6・8月</dt>
              <dd>年金天引き</dd>
            </div>
            <div>
              <dt>10月〜翌年2月の残額</dt>
              <dd>{d.values.autumnRoute}</dd>
            </div>
            <div>
              <dt>翌年度の仮徴収</dt>
              <dd>なし</dd>
            </div>
          </dl>
          <p>新住所地での納め方は、新しい自治体の通知で確認してください。</p>
        </section>
      )
    case 'resqual': {
      const steps = [
        ['4月1日に65歳以上', Number(f.ageApril) >= 65],
        ['前年に受給し、4月1日も対象の年金を受給', f.receiving === 'yes'],
        ['対象となる年金の年額が18万円以上', Number(f.benefitYear) >= 180000],
        ['介護保険料が特別徴収の対象', f.careTarget === 'yes'],
        ['住所・課税・支給の条件', f.conditions === 'yes'],
      ] as const
      const stop = steps.findIndex(([, ok]) => !ok)
      return (
        <section className="collection-view collection-condition" aria-label="年金からの特別徴収の条件">
          <div className="collection-top">
            <h3>
              <ClipboardCheck size={18} aria-hidden />
              確認した条件
            </h3>
          </div>
          <ol>
            {steps.slice(0, stop < 0 ? steps.length : stop + 1).map(([name, ok]) => (
              <li key={name} data-ok={ok}>
                {ok ? <Check size={15} aria-hidden /> : <Minus size={15} aria-hidden />}
                <span>{name}</span>
                <b>{ok ? '該当' : '非該当'}</b>
              </li>
            ))}
          </ol>
          {stop >= 0 && <p>納め方の判定です。住民税の課税・非課税は別に確認が必要です。</p>}
        </section>
      )
    }
    default:
      return null
  }
}
