import {
  ArrowRight,
  CalendarRange,
  ChevronRight,
  Landmark,
  Scale,
  WalletCards,
  ListChecks,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { filingIds } from '../../src/router/filing.ts'
import {
  lowIncomeBase,
  municipalityLimit,
  pensionLimit,
  salaryLimit,
  threshold,
} from '../../src/rules/filing.ts'
import { yen } from '../../src/rules/tax.ts'
import { displayDate } from '../../src/rules/dates.ts'
import './filing-result.css'

function Comparison({ label, amount, limit }: { label: string; amount: number; limit: number }) {
  const ratio = amount / limit
  const over = amount > limit
  const equal = amount === limit
  const caption = equal
    ? '上限と同額'
    : over
      ? yen(amount - limit) + '超過'
      : '上限まで' + yen(limit - amount)
  return (
    <li data-over={over} className="file-compare">
      <div>
        <span>{label}</span>
        <strong>{yen(amount)}</strong>
      </div>
      <div aria-hidden="true" className="file-meter">
        <i style={{ width: Math.min(ratio * 80, 80) + '%' }} />
        {over && <em style={{ width: Math.max(0.75, Math.min((ratio - 1) * 80, 20)) + '%' }} />}
      </div>
      <div className="file-limit">
        <span>上限 {yen(limit)}</span>
        <b>{caption}</b>
      </div>
    </li>
  )
}

function Period({ values }: { values: Facts }) {
  const start = String(values.first),
    end = String(values.adjusted),
    original = String(values.end)
  return (
    <figure className="filing-result">
      <figcaption>
        <CalendarRange />
        所得税の申告期間
      </figcaption>
      <div className="file-dates">
        <div>
          <span>法定の開始日</span>
          <time dateTime={start}>{displayDate(start)}</time>
        </div>
        <ArrowRight aria-hidden="true" />
        <div>
          <span>申告・納付期限</span>
          <time dateTime={end}>{displayDate(end)}</time>
        </div>
      </div>
      {original !== end && <p>原則の末日 {displayDate(original)} が休日等のため、期限が繰り下がります。</p>}
      <p>税務署の窓口の開庁日・受付時間は別に確認してください。</p>
    </figure>
  )
}

function Donations({ facts }: { facts: Facts }) {
  if (facts.filingRoute !== 'none')
    return (
      <figure className="filing-result">
        <figcaption>
          <Landmark />
          寄附の申告
        </figcaption>
        <p>
          寄附先が{municipalityLimit}
          団体以内でも特例は使えません。申告時にワンストップ申請分を含めた寄附を確認してください。
        </p>
      </figure>
    )
  const n = Number(facts.recipients)
  return (
    <figure className="filing-result">
      <figcaption>
        <Landmark />
        寄附先の数
      </figcaption>
      <div className="file-count" data-over={n > municipalityLimit}>
        <strong>{n.toLocaleString('ja-JP')}団体</strong>
        <div aria-hidden="true">
          {Array.from({ length: municipalityLimit }, (_, i) => (
            <i key={i} data-filled={i < n} />
          ))}
        </div>
        <b>{n > municipalityLimit ? n - municipalityLimit + '団体超過' : municipalityLimit + '団体以内'}</b>
      </div>
      <p>同じ自治体に何度寄附しても1団体と数えます。</p>
    </figure>
  )
}

export function FilingResult({ decision, facts }: { decision: Decision; facts: Facts }) {
  const { rule: id, values, status } = decision
  if (!filingIds.has(id) || status !== 'calculated') return null
  if (id === 'fileday') return <Period values={values} />
  if (id === 'onestop') return <Donations facts={facts} />
  if (id === 'sideprofit')
    return (
      <figure className="filing-result">
        <figcaption>
          <WalletCards />
          雑所得の計算
        </figcaption>
        <dl className="file-sum">
          {[
            ['総収入金額', facts.sideSales],
            ['差し引く必要経費', facts.sideCosts],
            ['差引額', values.amount],
          ].map(([label, n]) => (
            <div key={String(label)}>
              <dt>{label}</dt>
              <dd>{yen(Number(n))}</dd>
            </div>
          ))}
        </dl>
      </figure>
    )
  if (id === 'townfile')
    return (
      <figure className="filing-result">
        <figcaption>
          <ListChecks />
          住民税の手続き
        </figcaption>
        <div className="file-path">
          <span>{facts.localReturn === 'sent' ? '所得税の確定申告済み' : '所得税の確定申告なし'}</span>
          <ChevronRight aria-hidden="true" />
          <span>{values.separate === 1 ? '住民税を別に申告' : '別途の申告は不要'}</span>
        </div>
        <p>2026年中の所得について、2027年1月1日の住所地で確認します。</p>
      </figure>
    )
  const pension = id === 'pensionfile',
    salary = id === 'payfile'
  const gross = Number(pension ? facts.filePension : salary ? facts.filingPay : facts.adjustPay)
  const limit = pension ? pensionLimit : salaryLimit
  const other = pension ? facts.pensionOther : facts.filingOther
  const secondTest = typeof values.limit === 'number'
  const low = salary && facts.filingCase === 'many' && gross <= lowIncomeBase && values.eligible === 1
  if (!Number.isFinite(gross) || (pension && facts.pensionKind !== 'source')) return null
  return (
    <figure className="filing-result">
      <figcaption>
        <Scale />
        金額の条件
      </figcaption>
      <ul>
        <Comparison
          amount={gross}
          label={pension ? '公的年金等の収入' : salary ? '給与収入の合計' : '年末調整の対象給与'}
          limit={limit}
        />
        {gross <= limit && typeof other === 'number' && (
          <Comparison
            amount={other}
            label={pension ? '年金以外の所得' : '給与・退職以外の所得'}
            limit={threshold}
          />
        )}
        {typeof values.combined === 'number' && (
          <Comparison amount={values.combined} label="従たる給与 ＋ 他の所得" limit={threshold} />
        )}
        {secondTest && (
          <Comparison amount={gross} label="別の条件で給与収入を比較" limit={Number(values.limit)} />
        )}
      </ul>
      {secondTest && (
        <p>
          もう一つの上限は、{yen(lowIncomeBase)}に指定の所得控除{yen(Number(facts.filingCredits))}
          を加えた額です。
        </p>
      )}
      {low && (
        <p>給与収入が{yen(lowIncomeBase)}以下なので、指定の控除を引く前からもう一つの条件を満たします。</p>
      )}
    </figure>
  )
}
