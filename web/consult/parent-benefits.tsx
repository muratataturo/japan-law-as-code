import { useState } from 'react'
import { BookOpen, CalendarCheck, Check, HandCoins, ChevronRight } from 'lucide-react'
import type { Plan } from '../../src/consult/plan/index.ts'
import {
  leaveDatesDraft,
  confirmLeaveDates,
  leaveDatesResult,
  topUpDraft,
  confirmTopUp,
  topUpResult,
} from '../../src/consult/plan/parent-benefits.ts'
import { displayDate } from '../../src/rules/dates.ts'
import { yen } from '../../src/rules/tax.ts'
import { yenAmount } from '../../src/consult/plan/salary-input.ts'
import './parent-benefits.css'

type View = { plan: Plan; update: (next: Plan) => void; open: (ref: string) => void }
function Values({
  label,
  options,
  value,
  set,
}: {
  label: string
  options: string[][]
  value: string
  set: (v: string) => void
}) {
  return (
    <div role="group" aria-label={label} className="parent-options">
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => set(key)}>
          {value === key && <Check size={15} />}
          {text}
        </button>
      ))}
    </div>
  )
}
function Amount({
  title,
  value,
  onChange,
  options,
  unit,
}: {
  title: string
  value: string
  onChange: (v: string) => void
  options: number[]
  unit: string
}) {
  const day = unit === '日'
  return (
    <div className="parent-amount">
      <label>
        <span>{title}</span>
        <span className="parent-numeric">
          <input
            inputMode="numeric"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={title}
            required
            maxLength={16}
          />
          {unit}
        </span>
      </label>
      <Values
        label={title + 'の例'}
        value={value}
        set={onChange}
        options={options.map((x) => [String(x), day ? x + '日' : x === 0 ? '無給' : yen(x)])}
      />
    </div>
  )
}
const stages = [
  ['ordinary', '原則1歳'],
  ['first', '1歳半まで延長'],
  ['second', '2歳まで延長'],
]
export function LeaveDates({ plan, update, open }: View) {
  const [born, setBorn] = useState(leaveDatesDraft(plan)?.born ?? '')
  const [stage, setStage] = useState('')
  const [error, setError] = useState('')
  const result = leaveDatesResult(plan)
  if (result) {
    const { last, end } = result
    return (
      <section className="parent-pair" aria-label="育休と給付の終了日">
        <header>
          <CalendarCheck size={20} />
          <strong>給付は育休終了の1日前まで</strong>
        </header>
        <div className="parent-time">
          {[
            [end, '育休給付の最終日', 'employment.61_7.1'],
            [last, '休業の最終日', 'familycare.9.2'],
          ].map(([d, t, r]) => (
            <button type="button" key={r} onClick={() => open(r)}>
              <span aria-hidden="true" className="parent-tile">
                {Number(d.slice(5, 7))}月<b>{Number(d.slice(8))}</b>
              </span>
              <span>
                <span>{t}</span>
                <time dateTime={d}>{displayDate(d)}</time>
              </span>
              <BookOpen size={17} />
              <span className="sr-only">の根拠を開く</span>
            </button>
          ))}
        </div>
        <p>年齢による上限です。休業は年齢に達する日まで、給付はその前日までが対象です。振込日は別です。</p>
      </section>
    )
  }
  if (!leaveDatesDraft(plan)) return null
  return (
    <form
      aria-label="育休と給付をまとめて確認"
      className="parent-pair"
      onSubmit={(e) => {
        e.preventDefault()
        try {
          update(confirmLeaveDates(plan, born, stage, true))
        } catch (x) {
          setError(x instanceof Error ? x.message : '入力を確認してください。')
        }
      }}
    >
      <header>
        <CalendarCheck size={20} />
        <strong>2つの最終日を一緒に確認</strong>
      </header>
      <div className="parent-measures">
        <label>
          お子さんの生年月日
          <input type="date" value={born} onChange={(e) => setBorn(e.target.value)} required />
        </label>
        <span>確認する上限</span>
        <Values label="確認する上限" options={stages} value={stage} set={setStage} />
      </div>
      <p>
        同じ子で、早期終了・両親取得の特例はなく、延長時は休業と給付の両方で条件を確認済みの場合に使えます。
      </p>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={!born || !stage}>
        条件を確認して最終日を比べる
        <ChevronRight size={18} />
      </button>
    </form>
  )
}

export function TopUp({ plan, update, open }: View) {
  const draft = topUpDraft(plan)
  const [daily, setDaily] = useState(String(draft?.daily ?? ''))
  const [days, setDays] = useState(String(draft?.days ?? ''))
  const [wage, setWage] = useState(String(draft?.wage ?? ''))
  const [partner, setPartner] = useState('')
  const [error, setError] = useState('')
  const total = topUpResult(plan)
  if (total) {
    return (
      <section className="parent-pair" aria-label="産後パパ育休の給付の合計">
        <header>
          <HandCoins size={20} />
          <strong>{total.days}日分の給付の合計</strong>
        </header>
        <div className="parent-stack">
          <strong>{yen(total.total)}</strong>
          <div aria-hidden="true">
            <span style={{ width: (100 * total.base) / total.total + '%' }} />
          </div>
          <button type="button" onClick={() => open('employment.61_8.4')}>
            出生時育児休業給付金<b>{yen(total.base)}</b>
            <BookOpen size={16} />
          </button>
          <button type="button" onClick={() => open('employment.61_10.6')}>
            出生後休業支援給付金<b>{yen(total.extra)}</b>
            <BookOpen size={16} />
          </button>
        </div>
        <p>2種類の給付を足した目安です。会社からの賃金は含めません。各行から計算の根拠を確認できます。</p>
      </section>
    )
  }
  if (!draft) return null
  return (
    <form
      className="parent-pair"
      aria-label="産後パパ育休の給付と上乗せを計算"
      onSubmit={(e) => {
        e.preventDefault()
        try {
          update(
            confirmTopUp(plan, {
              daily: yenAmount(daily) ?? NaN,
              days: /^\d+$/.test(days.normalize('NFKC')) ? Number(days.normalize('NFKC')) : NaN,
              wage: yenAmount(wage) ?? NaN,
              partner,
              checked: true,
            }),
          )
        } catch (x) {
          setError(x instanceof Error ? x.message : '入力を確認してください。')
        }
      }}
    >
      <header>
        <HandCoins size={20} />
        <strong>給付と上乗せをまとめて試算</strong>
      </header>
      <div className="parent-measures">
        <Amount
          title="休業開始時賃金日額"
          unit="円"
          value={daily}
          onChange={setDaily}
          options={[8000, 10000, 16540]}
        />
        <Amount
          title="同じ対象期間の休業日数"
          unit="日"
          value={days}
          onChange={setDays}
          options={[7, 14, 21, 28]}
        />
        <Amount title="休業中の賃金" unit="円" value={wage} onChange={setWage} options={[0, 30000, 48000]} />
        <span>配偶者の対象期間内の休業</span>
        <Values
          label="配偶者の条件"
          value={partner}
          set={setPartner}
          options={[
            ['enough', '14日以上'],
            ['exception', '産後休業などの例外'],
            ['short', '14日未満・例外なし'],
          ]}
        />
      </div>
      <p>
        2026年8月改定額で、同じ子の1回の休業を試算します。受給条件と、2つの給付で対象期間が共通であることを確認してください。
      </p>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={!daily || !wage || !partner || !days}>
        条件を確認して計算する
        <ChevronRight size={18} />
      </button>
    </form>
  )
}
