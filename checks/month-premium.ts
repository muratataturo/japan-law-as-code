import type { Facts, Scalar } from '../src/engine.ts'
import type { Probe, Suite } from './scenarios.ts'

// Separate arithmetic model. Compute gross in twentieths, then subtract
// the ordinary portion. Every division that could lose money stays in BigInt.
function amount(key: string, n: bigint, d: bigint): Facts {
  if (n % d === 0n) return { [key]: Number(n / d) }
  return { [key + 'Ratio']: String(n) + '/' + String(d) }
}
const periods: [string, number][] = [
  ['month', 1],
  ['month', 60],
  ['month', 5999],
  ['month', 8999],
  ['month', 9000],
  ['month', 9600],
  ['month', 10080],
  ['month', 10200],
  ['month', 44640],
  ['year', 1],
  ['year', 115199],
  ['year', 115200],
  ['year', 115201],
  ['year', 120000],
  ['year', 527040],
]
const sums = [1, 160000, 170000, 192000, 240000, 270001, 300000, 960001, 50_000_000]
const shifts = [
  0, 1, 29, 30, 31, 59, 60, 61, 479, 480, 481, 2700, 3598, 3599, 3600, 3601, 3602, 3630, 4680, 7200, 10000,
  13020, 44640,
]
function oracle(p: Probe, f: Facts) {
  const overtime = BigInt(f.overtimeMinutes ?? 0),
    days = BigInt(f.holidayMinutes ?? 0),
    night = BigInt(f.nightMinutes)
  const regular = f.work === 'night'
  const annual = f.basis === 'year'
  const minutes = BigInt(annual ? f.yearMinutes : f.monthMinutes)
  if (overtime + days > 44640n || (regular ? !annual && night > minutes : night > overtime + days)) {
    p(f, 'invalid')
    return
  }
  // 1.25, 1.50, 1.35 respectively. Replace the first 60 hours of
  // the 1.50 calculation with 1.25. Night inside the schedule pays
  // only the difference above the ordinary pay already included.
  const overtime20 = overtime <= 3600n ? 25n * overtime : 30n * overtime - 18000n
  const regular20 = regular ? 20n * night : 0n
  const sum20 = overtime20 + 27n * days + regular20 + 5n * night
  const count = regular ? night : overtime + days
  const pay = BigInt(f.basePay) * (annual ? 12n : 1n)
  const part = (key: string, n: bigint) => amount(key, n * pay * 5n, minutes * 100n)
  p(f, 'calculated', {
    first: Number(overtime > 3600n ? 3600n : overtime),
    over: Number(overtime > 3600n ? overtime - 3600n : 0n),
    duration: Number(count),
    ...part('grossPay', sum20),
    ...part('premiumPay', sum20 - count * 20n),
    ...part('addition', sum20 - regular20),
    ...amount('hourly', pay * 60n, minutes),
  })
}
function variations(p: Probe, f: Facts, fields: string[], i = 0, acc: Facts = {}) {
  if (i === fields.length) {
    if (acc.basis === 'review' || acc.work === 'review') p(acc, 'review')
    else if (Object.keys(acc).length < fields.length) p(acc, 'missing')
    else oracle(p, acc)
    return
  }
  const key = fields[i]
  const values: Scalar[] = ['work', 'basis'].includes(key) ? [f[key], 'review'] : [f[key]]
  variations(p, f, fields, i + 1, acc)
  for (const v of values) variations(p, f, fields, i + 1, { ...acc, [key]: v })
}
export const monthlySuite: Suite = {
  rule: 'paymonth',
  source: 'checks/month-premium.ts',
  method:
    '20分の1単位で通常分込みの金額を先に求め、通常分を引き算。年・月、4区分、月60時間前後、深夜の重なり、入力欠落と保留を独立に照合',
  generate(p) {
    for (const [basis, period] of periods)
      for (const basePay of sums) {
        const base = { basis, basePay, [basis === 'month' ? 'monthMinutes' : 'yearMinutes']: period }
        for (const shift of shifts) {
          for (const nightMinutes of new Set([
            0,
            1,
            Math.min(shift, 13020),
            Math.min(13020, shift + 1),
            13020,
          ])) {
            oracle(p, { ...base, work: 'extra', overtimeMinutes: shift, nightMinutes })
            oracle(p, { ...base, work: 'holiday', holidayMinutes: shift, nightMinutes })
          }
          if (shift <= 13020) oracle(p, { ...base, work: 'night', nightMinutes: shift })
          for (const holidayMinutes of [1, 60, 480, 3600, 44640])
            for (const nightMinutes of new Set([
              0,
              1,
              60,
              Math.min(13020, holidayMinutes + shift),
              Math.min(13020, holidayMinutes + shift + 1),
            ])) {
              oracle(p, { ...base, work: 'mixed', overtimeMinutes: shift, holidayMinutes, nightMinutes })
            }
        }
      }
    for (const basis of ['month', 'year'])
      for (const work of ['extra', 'holiday', 'mixed', 'night']) {
        const f: Facts = { basis, work, basePay: 300000, nightMinutes: 30 }
        if (basis === 'month') f.monthMinutes = 9600
        else f.yearMinutes = 115200
        if (work === 'mixed' || work === 'extra') f.overtimeMinutes = 3601
        if (work === 'mixed' || work === 'holiday') f.holidayMinutes = 720
        variations(p, f, Object.keys(f))
        p({ ...f, yearMinutes: 115200, monthMinutes: 9600 }, 'invalid')
        if (work !== 'mixed') p({ ...f, holidayMinutes: 1, overtimeMinutes: 1 }, 'invalid')
        for (const bad of [
          { work: 'review', nightMinutes: -1 },
          { basis: 'review', basePay: 0 },
          { work: 'review', overtimeMinutes: 0.01 },
        ] as Facts[])
          p({ ...f, ...bad }, 'invalid')
      }
  },
}
