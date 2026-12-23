import type { Probe, Suite } from './scenarios.ts'
const applicability = 'standard'

// Deliberately work in units of one hundred yen. Count complete pairs
// and distribute the remaining units to the first due month.
function firstYear(p: Probe) {
  for (const startAnnual of [
    ...Array.from({ length: 65000 }, (_, i) => (i + 1) * 100),
    999999900,
    1000000000,
    50101,
  ]) {
    const input = { applicability, startAnnual }
    if (startAnnual % 100) {
      p(input, 'invalid')
      continue
    }
    const blocks = BigInt(startAnnual) / 100n,
      pension = blocks / 2n,
      ordinary = blocks - pension
    if (ordinary < 20n) {
      p(input, 'review')
      continue
    }
    const own = Number(ordinary),
      pay = Number(pension),
      regular = Number(pension / 3n)
    const one = Number(ordinary / 20n) * 10
    p(input, 'calculated', {
      june: (own - one) * 100,
      august: one * 100,
      october: (regular + (pay % 3)) * 100,
      december: regular * 100,
      february: regular * 100,
      spring: own * 100,
      autumn: pay * 100,
    })
  }
  p({ applicability: 'review' }, 'review')
}
function spring(p: Probe) {
  for (let unit = 1; unit <= 42000; unit++) {
    const input = { applicability, priorAnnual: unit * 100 }
    if (unit < 6) {
      p(input, 'review')
      continue
    }
    // In 600-yen blocks the remainder is 0, 100 or 200 yen in April.
    const each = ((unit - (unit % 6)) / 6) * 100
    const extra = [0, 0, 100, 100, 200, 200][unit % 6]
    p(input, 'calculated', { provisional: 3 * each + extra, april: each + extra, june: each, august: each })
  }
  p({ applicability, priorAnnual: 601 }, 'invalid')
  p({ applicability: 'review' }, 'review')
}
function ledger(p: Probe) {
  for (const payrollTax of [0, 1, 999, 150000, 162500, 1000000000])
    for (const pensionTax of [0, 200, 30000, 150000, 1000000000])
      for (const directTax of [0, 100, 70000, 1000000000]) {
        const items = [payrollTax, pensionTax, directTax]
        const sum = Number(items.map(BigInt).reduce((a, b) => a + b))
        for (const billed of new Set([0, 250000, 1000000000, sum, sum + 1, sum - 1, sum - 100, sum + 100])) {
          const input = { billed, applicability, payrollTax, pensionTax, directTax }
          if (billed > 1000000000 || billed < 0) {
            p(input, 'invalid')
            continue
          }
          const gap = items.reduce((n, v) => n + v, -billed)
          p(input, gap === 0 ? 'met' : 'unmet', { gap, sum })
        }
      }
  p({ applicability: 'review' }, 'review')
}
function qualification(p: Probe) {
  for (let ageApril = 0; ageApril <= 130; ageApril++)
    for (const receiving of ['yes', 'none', 'other'])
      for (const benefitYear of [0, 1, 179998, 179999, 180000, 180001, 1000000000])
        for (const careTarget of ['yes', 'no', 'other'])
          for (const conditions of ['yes', 'away', 'no', 'other']) {
            const facts = { ageApril, receiving, benefitYear, careTarget, conditions }
            // Failure and uncertainty terminate the questionnaire in field order.
            const sequence = [
              ageApril >= 65 ? 'yes' : 'no',
              receiving,
              benefitYear >= 180000 ? 'yes' : 'no',
              careTarget,
              conditions,
            ]
            const reason = sequence.find((x) => x !== 'yes')
            if (reason === 'other') p(facts, 'review')
            else p(facts, reason ? 'unmet' : 'met', { qualifies: reason ? 0 : 1 })
          }
}
function change(p: Probe) {
  // Test every day of the fiscal year, including the two changes of
  // adjustment window. Use day indices instead of comparing ISO strings.
  for (let d = -1; d <= 365; d++) {
    const revisedOn = new Date(Date.UTC(2026, 3, 1 + d)).toISOString().slice(0, 10)
    for (const each of [100, 900, 10000, 25000, 25000000])
      for (const extra of [0, 100, 200])
        for (const newAutumn of new Set([
          0,
          100,
          200,
          each - 100,
          each + extra,
          each + extra + 100,
          2 * each + extra - 100,
          2 * each + extra,
          2 * each + extra + 100,
          3 * each + extra - 100,
          3 * each + extra,
          3 * each + extra + 100,
          3 * each + 400,
          1000000000,
        ])) {
          const oldOct = each + extra
          const facts = { applicability, revisedOn, oldOct, oldDec: each, oldFeb: each, newAutumn }
          const base = 3 * each + extra
          if (d < 0 || d >= 365 || newAutumn === base) {
            p(facts, 'invalid')
            continue
          }
          const left = newAutumn - oldOct
          const adjusted = d < 193 ? 2 : d < 254 ? 1 : 0
          let december = each,
            february = each
          if (adjusted === 2) {
            const cents = Math.max(0, left / 100)
            december = Math.ceil(cents / 2) * 100
            february = Math.floor(cents / 2) * 100
          }
          if (adjusted === 1) february = left > each ? left - each : 0
          const balance = left - december - february
          p(facts, 'calculated', {
            october: oldOct,
            december,
            february,
            ordinary: Math.max(0, balance),
            excess: Math.max(0, -balance),
            adjusted,
          })
        }
  }
  p({ applicability: 'review' }, 'review')
}
export const collectionSuites: Suite[] = [
  {
    rule: 'resmatch',
    method: '3経路の0円・1円単位の食い違い・入力上限を、内訳から年税額を引いた差と照合',
    generate: ledger,
  },
  {
    rule: 'resstart',
    method: '初年度の年額を100円刻みで650万円まで走査。100円単位の整数の組を作り、残余と5回の内訳を比較',
    generate: firstYear,
  },
  {
    rule: 'resprior',
    method: '前年度分を100円刻みで420万円まで走査し、600円周期の余りと4〜8月の合計を比較',
    generate: spring,
  },
  {
    rule: 'resqual',
    method: '4月1日の全年齢、年額18万円の1円差、支給・保険・課税と不明の全組合せで最初に満たさない条件を照合',
    generate: qualification,
  },
  {
    rule: 'resmove',
    method: '4月1日に旧住所、転出済み、不明の3区分と例外を比較',
    generate(p) {
      p({ applicability, residenceApril: 'old' }, 'calculated', {
        last: '翌年2月',
        autumnRoute: '年金天引き',
      })
      p({ applicability, residenceApril: 'new' }, 'calculated', { last: '8月', autumnRoute: '普通徴収' })
      p({ applicability, residenceApril: 'unknown' }, 'review')
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'resadjust',
    method:
      '2026年度の全日とその前後で増額・減額を変更。期首からの日数と変更前に確定した各回の額から残額を逆算',
    generate: change,
  },
]
