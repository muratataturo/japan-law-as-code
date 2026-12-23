import type { Probe, Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
// Count actual midnights and closing dates, independently of the rule's month shifts.
function calendar(p: Probe) {
  const day = 86400000
  const start = Date.UTC(2022, 0, 1)
  const days = Array.from({ length: (Date.UTC(2026, 0, 1) - start) / day }, (_, i) =>
    new Date(start + i * day).toISOString().slice(0, 10),
  )
  const closings = Array.from({ length: 29 }, () => [] as number[])
  for (const [i, event] of days.entries()) {
    const d = Number(event.slice(-2))
    if (d === 1) closings[0].push(i - 1)
    if (i >= 365) {
      for (const [cut, list] of closings.entries()) {
        const last = list.at(-1)!,
          first = list.at(-4)! + 1
        p(
          { event, history: 'full', ...(cut ? { closing: 'fixed', cutDay: cut } : { closing: 'end' }) },
          'calculated',
          { start: days[first], through: days[last], spanDays: last - first + 1 },
        )
      }
      const f = { event, history: 'full', closing: 'none' }
      const first = closings[0].at(-4)! + d
      if (!days[first].endsWith(event.slice(-3))) p(f, 'review')
      else p(f, 'calculated', { start: days[first], through: days[i - 1], spanDays: i - first })
    }
    if (d <= 28) closings[d].push(i)
  }
  for (const history of ['skip', 'short', 'other'])
    p({ event: '2026-06-01', history, closing: 'end' }, 'review')
  for (const event of ['1799-01-01', '2201-01-01', '2023-02-29'])
    p({ event, history: 'full', closing: 'end' }, 'invalid')
}
type Basis = { ordinarySen: number; minimumSen?: number; averageSen: number }
// A common denominator in fifths of a sen. Compare the two fractions *before* dividing.
function expected(fixed: number, variable: number, span: number, days: number): Basis {
  const [a, b, s, d] = [fixed, variable, span, days].map(BigInt)
  const numerator = 500n * (a + b) * d
  const limit = 500n * a * d + 300n * b * s
  const denom = 5n * s * d
  const ordinarySen = Number(numerator / denom)
  return {
    ordinarySen,
    ...(variable ? { minimumSen: Number(limit / denom) } : {}),
    averageSen: Number((numerator > limit ? numerator : limit) / denom),
  }
}
function eachPay(use: (f: Facts, b: Basis) => void) {
  const totals = [1, 91, 137, 20999, 21000, 393600, 843990, 896320, 99999999, 100000000]
  for (let s = 1; s <= 92; s++) {
    const shared = { check: 'standard', spanDays: s }
    for (const [i, amount] of totals.entries()) {
      use({ ...shared, payKind: 'fixed', fixedPay: amount }, expected(amount, 0, s, 1))
      const fixedPay = totals[totals.length - i - 1]
      for (let d = 1; d <= s; d++) {
        const values = { ...shared, earnedPay: amount, workDays: d }
        use({ ...values, payKind: 'variable' }, expected(0, amount, s, d))
        use({ ...values, payKind: 'mixed', fixedPay }, expected(fixedPay, amount, s, d))
      }
    }
  }
}
function rounded(num: number, den: number) {
  const x = BigInt(num),
    y = BigInt(den)
  return Number(x / y + ((x % y) * 2n >= y ? 1n : 0n))
}
function payments(p: Probe, fire: boolean) {
  const term = fire ? ({ applicability: 'standard' } as Facts) : ({ offScope: 'full' } as Facts)
  function test(f: Facts, a: { averageSen: number }, n: number) {
    const input = { ...term, ...f, ...(fire ? { notice: n } : { offDays: n }) }
    if (fire && n >= 30) {
      p(input, 'calculated', { days: 0, payment: 0 })
      return
    }
    const days = fire ? 30 - n : n
    const payment = rounded(a.averageSen * days * (fire ? 100 : 60), 10000)
    p(input, 'calculated', { ...a, days, payment })
  }
  for (const dailyYen of [1, 5990, 9173, 10002, 100000000]) {
    for (const count of fire
      ? [0, 1, 11, 15, 24, 25, 28, 29, 30, 31, 3650]
      : [1, 2, 3, 5, 7, 15, 28, 31, 92, 180, 365, 366]) {
      test({ payKind: 'known', dailyYen }, { averageSen: dailyYen * 100 }, count)
      for (let dailySen = 0; dailySen < 100; dailySen++)
        test({ payKind: 'fraction', dailyYen, dailySen }, { averageSen: dailyYen * 100 + dailySen }, count)
    }
  }
  let i = 0
  eachPay((f, b) => {
    if (i++ % 7 === 0) test(f, b, fire ? i % 30 : 1 + (i % 366))
  })
  const one = fire ? { ...term, notice: 0 } : { ...term, offDays: 1 }
  p({ ...one, payKind: 'fraction', dailyYen: 9000 }, 'missing')
  p({ ...one, payKind: 'unclear' }, 'review')
  p({ ...one, payKind: 'known', dailyYen: 10000, dailySen: -1 }, 'invalid')
  if (fire) p({ applicability: 'review' }, 'review')
  else for (const offScope of ['partial', 'other']) p({ offScope }, 'review')
}
export const averageSuites: Suite[] = [
  {
    rule: 'avgspan',
    method:
      '2023〜2025年の全日について過去の月末・1〜28日の締め日を列挙。締め日なしは該当日があるか確認し、開始日と日数を照らす。',
    generate: calendar,
  },
  {
    rule: 'wageitem',
    method: '法11・12条から算入、賃金のみ除外、期間ごと除外、評価保留の4区分を作り、全選択肢を照らす。',
    generate(p) {
      for (const [i, items] of [
        ['monthly', 'commute', 'quarter'],
        ['temporary', 'bonus'],
        ['trial', 'injury', 'employer', 'maternity', 'care'],
        ['other', 'kind'],
      ].entries())
        for (const item of items)
          if (i === 3) p({ item }, 'review')
          else p({ item }, 'calculated', { include: Number(i === 0), subtractDays: Number(i === 2) })
      p({ item: 'annual' }, 'invalid')
    },
  },
  {
    rule: 'avgwage',
    method:
      '暦日数1〜92と全ての合法な実働日数に対し固定額・変動額と混合給を生成。BigIntの分数で比較してから銭に直す。',
    generate(p) {
      eachPay((f, a) => p(f, 'calculated', a))
      for (let s = 1; s <= 92; s++)
        p({ payKind: 'variable', check: 'standard', spanDays: s, earnedPay: 100, workDays: s + 1 }, 'invalid')
      p({ payKind: 'unclear' }, 'review')
      p({ payKind: 'mixed', check: 'review' }, 'review')
      p({ payKind: 'fixed', check: 'standard', spanDays: 90 }, 'missing')
    },
  },
  {
    rule: 'offamount',
    method:
      '日数1〜366の代表点と全銭を交差し、日ごとの丸めを避けた合計の商と剰余を照合。混合給などからの連続計算も含む。',
    generate: (p) => payments(p, false),
  },
  {
    rule: 'fireamount',
    method:
      '即日、30日前後、11日前などと全銭を組み合わせ、総額の商と剰余で支払額を確認。原則の適用外は保留。',
    generate: (p) => payments(p, true),
  },
  {
    rule: 'advancepay',
    method: '請求範囲、使途、当事者、帰郷日数を組み合わせ、労基法25条と施行規則9条の要件表を照合する。',
    generate(p) {
      for (const [w, wages] of ['earned', 'future', 'other'].entries())
        for (const [r, purpose] of [
          'birth',
          'illness',
          'disaster',
          'marriage',
          'death',
          'return',
          'living',
          'other',
        ].entries())
          for (const [k, person] of ['self', 'supported', 'outside', 'other'].entries())
            for (const returnDays of [1, 5, 6, 7, 8, 3650]) {
              const f = { wages, purpose, person, returnDays }
              const row = [
                '110?',
                '110?',
                '110?',
                '110?',
                '?10?',
                returnDays >= 7 ? '110?' : '000?',
                '0000',
                '????',
              ][r]
              const symbol = [row[k], '0', '?'][w]
              if (symbol === '?') p(f, 'review')
              else p(f, symbol === '1' ? 'met' : 'unmet', { eligible: Number(symbol) })
            }
      p({ wages: 'earned', person: 'self', purpose: 'return' }, 'missing')
      p({ wages: 'earned', person: 'self', purpose: 'return', returnDays: 0 }, 'invalid')
    },
  },
]
