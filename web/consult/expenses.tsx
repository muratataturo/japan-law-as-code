import {
  ArrowRight,
  ChevronDown,
  CircleCheck,
  CircleMinus,
  ClipboardList,
  Scale,
  SquareArrowOutUpRight,
} from 'lucide-react'
import { type Decision, type Facts } from '../../src/engine.ts'
import { medicalItems, expenseSources } from '../../src/rules/health-expenses.ts'
import { yen } from '../../src/rules/tax.ts'
import { progress } from '../../src/consult/dialog.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import {
  compareExpense,
  expenseSummary,
  expenseCaution,
  expenseAmount,
  type ExpenseComparison,
} from '../../src/consult/plan/expense-comparison.ts'
import './expenses.css'

export function ExpensePlan({ plan, choose }: { plan: Plan; choose: (id: string) => void }) {
  if (
    !plan.items.some((p) => p.session.rule.id === 'medcost') ||
    !plan.items.some((p) => p.session.rule.id === 'medotc')
  )
    return null
  const value = compareExpense(
    plan.items.map((p) => ({
      id: p.session.rule.id,
      ...(isComplete(p) ? { decision: progress(p.session).decision } : {}),
    })),
  )
  const proposal = (id: string, keys: [string, string][]) => {
    const part = plan.items.find((p) => p.session.rule.id === id)
    if (!part || part.session.last) return
    const list = keys.flatMap(([key, name]) => {
      const n = part.session.facts[key]
      return part.session.proposed.includes(key) && typeof n === 'number' ? [name + ' ' + yen(n)] : []
    })
    return list.length ? list.join('・') : undefined
  }
  return value ? (
    <ExpenseTable
      value={value}
      choose={choose}
      drafts={{
        ordinary: proposal('medcost', [
          ['netMedical', '対象額'],
          ['incomeTotal', '総所得金額等'],
        ]),
        otc: proposal('medotc', [['otcPaid', '薬代']]),
      }}
    />
  ) : null
}

export function ExpenseTable({
  value: c,
  choose,
  drafts,
}: {
  drafts?: Partial<Record<'ordinary' | 'otc', string>>
  value: ExpenseComparison
  choose?: (id: string) => void
}) {
  const waiting = c.ordinary.state === 'pending' && c.otc.state === 'pending'
  const amount = (a: typeof c.ordinary) => (a.state === 'calculated' ? a.amount : 0)
  const high = c.kind === 'compared' ? Math.max(amount(c.ordinary), amount(c.otc)) : 0
  return (
    <section className="expense-compare" aria-label="医療費控除の比較" data-expense={c.kind}>
      <header>
        <Scale size={18} aria-hidden />
        医療費控除の比較<span>2026年分</span>
      </header>
      <h3>{waiting ? 'どちらの控除額が大きい？' : expenseSummary(c)}</h3>
      <div className="expense-pair">
        {(['ordinary', 'otc'] as const).map((key) => {
          const ordinary = key === 'ordinary'
          const row = c[key]
          const label = ordinary ? '通常の医療費控除' : 'セルフメディケーション税制'
          const pending = row.state === 'pending'
          const leading = c.kind === 'compared' && c.larger === key
          return (
            <div className={'expense-side' + (leading ? ' higher' : '')} key={key}>
              <span className="expense-type">{label}</span>
              {row.state === 'calculated' ? (
                <strong>{expenseAmount(row)}</strong>
              ) : !pending || !choose ? (
                <strong className="expense-review">{expenseAmount(row)}</strong>
              ) : null}
              {pending && drafts?.[key] && (
                <div className="expense-draft">
                  <span>質問からの候補</span>
                  {drafts[key].split('・').map((v) => (
                    <b key={v}>{v}</b>
                  ))}
                </div>
              )}
              {high > 0 && (
                <span className="expense-track" aria-hidden>
                  <span style={{ width: (amount(row) / high) * 100 + '%' }} />
                </span>
              )}
              <small>{ordinary ? '対象医療費から基準額を引く' : '対象の薬代から12,000円を引く'}</small>
              <small>{ordinary ? '上限 200万円' : '本人の取組が必要・上限 88,000円'}</small>
              {choose && (
                <button
                  type="button"
                  data-expense-choose={ordinary ? 'medcost' : 'medotc'}
                  onClick={() => choose(ordinary ? 'medcost' : 'medotc')}
                  aria-label={
                    (ordinary ? '通常' : '特例') + (pending ? 'を確認する' : 'を見直す') + '（' + label + '）'
                  }
                >
                  {ordinary ? '通常' : '特例'}
                  {pending ? 'を確認する' : 'を見直す'}
                  <ArrowRight size={15} aria-hidden />
                </button>
              )}
            </div>
          )
        })}
      </div>
      <p>
        {waiting
          ? '同じ年に選べるのは一方だけです。同じ人・同じ年の金額をそれぞれ確認します。'
          : expenseCaution}
      </p>
      <details>
        <summary>
          計算の前提と国税庁の資料
          <ChevronDown size={15} aria-hidden />
        </summary>
        <p>
          通常の基準額は、総所得金額等の5％と10万円の少ない方です。どちらも給付等を差し引いた後の対象額から計算し、差し引き後がマイナスなら0円です。
        </p>
        <p>申告後に更正の請求や修正申告で他方に切り替えることはできません。</p>
        <div>
          {[expenseSources.ordinary, expenseSources.self, expenseSources.choose].map((s, i) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" title={s.title}>
              {['通常の計算', '特例の要件', '選択の扱い'][i]}
              <SquareArrowOutUpRight aria-hidden size={13} />
            </a>
          ))}
        </div>
      </details>
    </section>
  )
}

export function ExpenseExamples({ intro }: { intro: string }) {
  return (
    <div className="expense-items">
      <p>{intro.split('\n')[0]}</p>
      <dl>
        {Object.values(medicalItems).map(([label, yes, no]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <CircleCheck size={17} aria-hidden />
              <span>
                <b>対象例</b>
                {yes}
              </span>
            </dd>
            <dd>
              <CircleMinus size={17} aria-hidden />
              <span>
                <b>対象外の例</b>
                {no}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function ExpenseNext({
  guides,
  choose,
  ask,
}: {
  guides: { id: string; view?: string }[]
  choose: (id: string) => void
  ask: (q: string) => void
}) {
  if (guides.length !== 1) return null
  const { id, view } = guides[0]
  const links: [string, string][] =
    id === 'expense-election'
      ? [['both', '両方の控除額を比較する']]
      : id === 'expense-action'
        ? [['medotc', '本人の取組と購入費を確認する']]
        : id === 'expense-amount' || id === 'expense-insurance' || view === 'resident-medical-overview'
          ? [
              ['medcost', '通常の控除額を試算する'],
              ['mednet', '給付を差し引いた年計を求める'],
            ]
          : id === 'expense-covered'
            ? [
                ['meditem', '支出の目的を選んで確認'],
                ['medvisit', '通院費の条件を確認'],
              ]
            : []
  if (!links.length) return null
  return (
    <div className="expense-next">
      {links.map(([name, label]) => (
        <button
          type="button"
          className="button outline"
          key={name}
          onClick={() =>
            name === 'both'
              ? ask('通常の医療費控除とセルフメディケーション税制の控除額を比較したい')
              : choose(name)
          }
        >
          {label}
          <ArrowRight size={16} aria-hidden />
        </button>
      ))}
    </div>
  )
}

type Row = [string, number, string?]
type Count = { label: string; rows: Row[]; total: string; value: number; note?: string }
function explain(d: Decision, f: Facts): Count | undefined {
  if (d.status !== 'calculated') return
  const amount = (key: string) => Number(f[key])
  const result = (key: string) => Number(d.values[key])
  if (d.rule === 'mednet') {
    const spare = amount('benefit') - result('offset')
    return {
      label: '給付を引く範囲',
      rows: [
        ['給付を受けた費用', amount('coveredCost')],
        ['この費用に充てる給付', result('offset'), '−'],
        ['ほかの医療費', amount('unrelated'), '＋'],
      ],
      total: '差引後の年計',
      value: result('netMedical'),
      note: spare > 0 ? '余った給付' + yen(spare) + 'は、ほかの医療費から引きません。' : undefined,
    }
  }
  if (d.rule === 'mednotice')
    return {
      label: '通知額と実際の支払い',
      rows: [
        ['通知のうち年内の支払額', amount('actual')],
        ['通知にない年内の支払額', amount('outsideNotice'), '＋'],
      ],
      total: '補てん前の合計',
      value: result('paid'),
      note: '通知額' + yen(amount('listed')) + 'は照合用です。合計には加えません。',
    }
  if (d.rule === 'medcost' || d.rule === 'medotc') {
    const usual = d.rule === 'medcost'
    const paid = amount(usual ? 'netMedical' : 'otcPaid')
    const base = usual ? Math.min(amount('incomeTotal'), 2000000) / 20 : 12000
    const cap = usual ? 2000000 : 88000
    const note =
      paid < base
        ? '基準に届かないため0円です。'
        : paid - base > cap
          ? '上限の' + yen(cap) + 'までです。'
          : undefined
    return {
      label: '所得から引ける額の内訳',
      rows: [
        [usual ? '補てん後の対象医療費' : '補てん後の対象薬の購入費', paid],
        [!usual ? '特例の基準' : base === 100000 ? '基準額（上限10万円）' : '総所得金額等の5％', base, '−'],
      ],
      total: usual ? '通常の控除額' : '特例の控除額',
      value: result('deduction'),
      note,
    }
  }
}
export function ExpenseResult({ d, f, open }: { d: Decision; f: Facts; open: (ref: string) => void }) {
  const table = explain(d, f)
  if (!table) return null
  return (
    <section className="expense-receipt" aria-label={table.label}>
      <header>
        <ClipboardList size={17} aria-hidden />
        {table.label}
      </header>
      <dl>
        {table.rows.map(([label, v, sign]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {sign && sign + ' '}
              {yen(v)}
            </dd>
          </div>
        ))}
        <div>
          <dt>{table.total}</dt>
          <dd>{yen(table.value)}</dd>
        </div>
      </dl>
      {table.note && <p>{table.note}</p>}
      <button type="button" onClick={() => open(d.rule === 'medotc' ? 'special.41_17.1' : 'income.73.1')}>
        {d.rule === 'medotc' ? '租税特別措置法 第41条の17' : '所得税法 第73条'}を読む
        <ArrowRight size={15} aria-hidden />
      </button>
    </section>
  )
}
