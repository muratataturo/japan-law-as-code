import type { Facts, Scalar } from '../src/engine.ts'
import type { Suite, Probe } from './scenarios.ts'

// The oracle uses hundredths, explicit branches and the paper form's rows.
// No rule functions, UI labels or rate tables are reused.
function product(fields: Record<string, Scalar[]>, emit: (f: Facts) => void) {
  const entries = Object.entries(fields)
  function walk(i: number, f: Facts) {
    if (i === entries.length) return emit(f)
    const [key, values] = entries[i]
    walk(i + 1, f)
    for (const v of values) walk(i + 1, { ...f, [key]: v })
  }
  walk(0, {})
}
const applicability = ['standard', 'review']
const sums = [0, 1, 9999, 12000, 40000, 60000, 90000, 99999, 100000, 100001, 153300, 176584, 1000000000]
function hold(p: Probe, f: Facts, k: number) {
  if (f.applicability === 'review') p(f, 'review')
  else if (Object.keys(f).length < k) p(f, 'missing')
  else return false
  return true
}
const section = (n: number, l: number) => Array.from({ length: l }, (_, i) => n + i)
export const expenseSuites: Suite[] = [
  {
    rule: 'medcost',
    method: '5％を100分の1円単位で計算。所得200万円前後の全端数と負担額の下限・上限、未記入と保留',
    generate(p) {
      product(
        {
          applicability,
          netMedical: [...sums, 50000, 50001, 2000000, 2050000, 2099999, 2100000, 2100001],
          incomeTotal: [...section(0, 41), 999999, 1000000, ...section(1999940, 81), 1000000000],
        },
        (f) => {
          if (hold(p, f, 3)) return
          const income = Number(f.incomeTotal)
          const over = 100 * Number(f.netMedical) - (income >= 2000000 ? 10000000 : 5 * income)
          if (over <= 0) p(f, 'calculated', { deduction: 0 })
          else if (over >= 200000000) p(f, 'calculated', { deduction: 2000000 })
          else if (!Number.isInteger(over / 100)) p(f, 'review')
          else p(f, 'calculated', { deduction: over / 100 })
        },
      )
    },
  },
  {
    rule: 'mednet',
    method: '一組の医療費と給付、別支出の1円差から10億円まで。給付が余っても別支出は減らさない',
    generate(p) {
      product({ applicability, coveredCost: sums, benefit: sums, unrelated: sums }, (f) => {
        if (hold(p, f, 4)) return
        const gross = Number(f.coveredCost)
        const difference = gross - Number(f.benefit)
        const left = difference > 0 ? difference : 0
        p(f, 'calculated', { offset: gross - left, left, netMedical: Number(f.unrelated) + left })
      })
    },
  },
  {
    rule: 'medotc',
    method: '0円〜10万1円の購入額を全数確認し、家族のみ・本人要件・対象品の未確認と入力欠落を別に検査',
    generate(p) {
      function compare(f: Facts) {
        if (['none', 'family'].includes(String(f.action))) return p(f, 'unmet', { covers: 0 })
        if (f.action === 'check') return p(f, 'review')
        if (hold(p, f, 3)) return
        const price = Number(f.otcPaid)
        p(f, 'calculated', { deduction: price <= 12000 ? 0 : price >= 100000 ? 88000 : price - 12000 })
      }
      for (let i = 0; i <= 100001; i++) compare({ action: 'done', applicability: 'standard', otcPaid: i })
      product(
        { action: ['done', 'none', 'family', 'check'], applicability, otcPaid: [...sums, 11999, 12001] },
        compare,
      )
    },
  },
  {
    rule: 'medfile',
    method: '通常の申告での内訳別に、通知添付の有無と領収書の保存を独立に検査',
    generate(p) {
      for (const [filing, attachNotice, keepYears] of [
        ['manual', 0, 5],
        ['full', 1, 0],
        ['part', 1, 5],
        ['missing', 0, 5],
      ] as const)
        p({ filing }, 'calculated', { attachNotice, keepYears })
      p({ filing: 'check' }, 'review')
    },
  },
  {
    rule: 'medvisit',
    method: '4種類の手段、必要性、代替交通の確認。自家用車・目的外を除き、タクシーだけ追加確認',
    generate(p) {
      product(
        {
          mode: ['public', 'taxi', 'car', 'check'],
          necessity: ['patient', 'child', 'personal', 'check'],
          alternative: ['unable', 'available', 'check'],
        },
        (f) => {
          const taxi = f.mode === 'taxi'
          if (f.mode === 'car' || f.necessity === 'personal' || (taxi && f.alternative === 'available'))
            p(f, 'unmet', { covers: 0 })
          else if ([f.mode, f.necessity, taxi ? f.alternative : ''].includes('check')) p(f, 'review')
          else if (!f.mode || !f.necessity || (taxi && !f.alternative)) p(f, 'missing')
          else p(f, 'met', { covers: 1 })
        },
      )
    },
  },
  {
    rule: 'meditem',
    method: '薬、矯正、病室、食事、付添いの5種類。対象例、対象外例、未確認と空欄を分ける',
    generate(p) {
      product(
        { item: ['drug', 'dental', 'bed', 'meal', 'care'], basis: ['required', 'other', 'check'] },
        (f) => {
          if (!f.item || !f.basis) p(f, 'missing')
          else if (f.basis === 'required') p(f, 'met', { covers: 1 })
          else if (f.basis === 'other') p(f, 'unmet', { covers: 0 })
          else p(f, 'review')
        },
      )
    },
  },
  {
    rule: 'mednotice',
    method: '通知に載る額が実額より多い・同じ・少ない場合、通知外の支出と実額だけを集計する',
    generate(p) {
      product({ applicability, listed: sums, actual: sums, outsideNotice: sums }, (f) => {
        if (hold(p, f, 4)) return
        p(f, 'calculated', { paid: Number(f.outsideNotice) + Number(f.actual) })
      })
    },
  },
]
