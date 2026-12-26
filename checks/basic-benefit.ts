import type { Facts } from '../src/engine.ts'
import type { Suite } from './scenarios.ts'

// Independent form of the ministerial formula. BigInt interpolates the
// statutory endpoint rates (in percent) at each individual wage.
const bands = [
  [29, 14900],
  [30, 16540],
  [44, 16540],
  [45, 18220],
  [59, 18220],
  [60, 17400],
  [64, 17400],
  [65, 14900],
] as const
function ratio(x: bigint, d: bigint) {
  const r = x % d
  return x / d + (2n * r >= d ? 1n : 0n)
}
function wage(basicAge: number, wageLimit: number, rawWage: number) {
  const usedWage = Math.max(3203, Math.min(rawWage, wageLimit))
  const w = BigInt(usedWage)
  const sixty = basicAge === 60 || basicAge === 64
  const last = sixty ? 12120n : 13490n
  const low = sixty ? 45n : 50n
  const out: Facts = { rawWage, usedWage, wageLimit }
  let y: bigint
  if (w <= 5479n) y = (w * 80n) / 100n
  else if (w <= last) {
    const percentNumerator = 80n * (last - w) + low * (w - 5480n)
    y = (w * percentNumerator) / (100n * (last - 5480n))
    if (sixty) {
      const cap = (w * 5n) / 100n + 4848n
      out.firstDaily = Number(y)
      out.secondDaily = Number(cap)
      if (y > cap) y = cap
    }
  } else y = (w * low) / 100n
  out[basicAge === 65 ? 'seniorDaily' : 'jobDaily'] = Number(y)
  return out
}

export const dailySuite: Suite = {
  rule: 'jobdaily',
  source: 'checks/basic-benefit.ts',
  method:
    '年齢区分の両端で賃金日額を1円ずつ走査。区間両端の給付率から内挿し、60〜64歳はもう一つの式とも比較する。月給・日給・月給と日給の混合、労働日数、端数と入力誤りをBigIntで検査',
  generate(p) {
    for (const [basicAge, cap] of bands) {
      const daily = { basis: 'daily', basicAge }
      const month = { basis: 'month', basicAge }
      for (let n = 1; n <= 18221; n++) p({ ...daily, statedWage: n }, 'calculated', wage(basicAge, cap, n))
      for (const amount of [
        1,
        2,
        3203,
        5479,
        5480,
        5481,
        7588,
        7589,
        10000,
        12120,
        12121,
        13490,
        13491,
        cap,
        cap + 1,
      ]) {
        for (const delta of [-1, 0, 1, 29]) {
          const monthlyWage = amount * 30 + delta
          const n = Number(BigInt(monthlyWage) / 30n)
          const expected = { ...wage(basicAge, cap, n), standardWage: n }
          p({ ...month, monthlyWage }, 'calculated', { ...expected, sixTotal: monthlyWage * 6 })
        }
        for (const delta of [-1, 0, 1, 179]) {
          const sixWages = amount * 180 + delta
          const n = Number(BigInt(sixWages) / 180n)
          for (const basis of ['six', 'short'])
            p({ basis, basicAge, sixWages }, 'calculated', { ...wage(basicAge, cap, n), standardWage: n })
        }
      }
      for (const n of [0, -1, 2.5, 100000001, '5000']) {
        p({ ...daily, statedWage: n }, 'invalid')
        p({ ...month, monthlyWage: n }, 'invalid')
      }
      p(daily, 'missing')
      p(month, 'missing')
      for (const basisDays of [66, 67, 80, 99, 100, 107, 118, 120, 125, 126, 127, 150, 180, 186]) {
        for (const sixWages of [
          100000, 576539, 720013, 986400, 1149679, 1150007, 1200000, 1200001, 1500000, 2399981, 600000000,
        ]) {
          for (const fixed of [0, 1, Math.floor(sixWages / 2), sixWages - 1]) {
            const entry = {
              basicAge,
              basisDays,
              sixWages,
              ...(fixed ? { basis: 'mixed', fixedWages: fixed } : { basis: 'time' }),
            }
            if (basicAge === 65) {
              p(entry, 'review')
              continue
            }
            const standardWage = Number(BigInt(sixWages) / 180n)
            const cents =
              ratio(BigInt(fixed) * 100n, 180n) + ratio(BigInt(sixWages - fixed) * 70n, BigInt(basisDays))
            const guaranteedWage = Number(cents / 100n)
            p(entry, 'calculated', {
              ...wage(basicAge, cap, Math.max(standardWage, guaranteedWage)),
              standardWage,
              guaranteedWage,
            })
          }
        }
      }
    }
    const combined = { basis: 'mixed', basicAge: 42, basisDays: 100, sixWages: 1200000, fixedWages: 200000 }
    for (const fixedWages of [0, 1200000, 1200001]) p({ ...combined, fixedWages }, 'invalid')
    for (const basisDays of [65, 90.5, 187]) p({ ...combined, basisDays }, 'invalid')
    for (const key of Object.keys(combined)) {
      const partial: Facts = { ...combined }
      delete partial[key]
      p(partial, 'missing')
    }
    p({ ...combined, monthlyWage: 300000 }, 'invalid')
    p({ ...combined, basis: 'review' }, 'review')
    p({ basis: 'review' }, 'review')
    p({}, 'missing')
  },
}
