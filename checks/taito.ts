import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'

const source = 'checks/taito.ts'
// Build the remaining per-person amount directly, independently of the
// reductions and caps used in the implementation.
function share(n: number, r: number) {
  return Number((BigInt(n) * BigInt(r)) / 10000n)
}
function schedule(year: number[]) {
  const ends = year.reduce((n, x) => n + (x % 100), 0)
  const annual = year.reduce((a, b) => a + b, 0)
  const later = (annual - ends) / 10
  return { annual, first: ends + later, later }
}
function after(n: number) {
  const deduction = n > 25e6 ? 0 : n > 245e5 ? 150000 : n > 24e6 ? 290000 : 430000
  return n > deduction ? n - deduction : 0
}
function expected(incomes: number[], care: boolean[], kids: number, small: number, extra: number) {
  const pop = incomes.length + kids
  const combined = incomes.reduce((a, b) => a + b)
  const test = combined - 430000 - extra
  const pct = test > 570000 * pop ? 10 : test > 310000 * pop ? 8 : test > 0 ? 5 : 3
  const base = incomes.map(after).reduce((a, b) => a + b)
  const careCount = care.filter(Boolean).length
  const careBase = incomes
    .filter((_, i) => care[i])
    .map(after)
    .reduce((a, b) => a + b, 0)
  const medicalFlat = 2380 * pct * (2 * pop - small)
  const seniorFlat = 880 * pct * (2 * pop - small)
  const careFlat = 1780 * pct * careCount
  const childFlat = Math.trunc((1873 * pct) / 10) * incomes.length
  const medicalShare = share(base, 751),
    seniorShare = share(base, 280),
    careShare = share(careBase, 243),
    childShare = share(base, 27)
  const medical = Math.min(670000, medicalFlat + medicalShare),
    senior = Math.min(260000, seniorFlat + seniorShare),
    careAmount = Math.min(170000, careFlat + careShare),
    child = Math.min(30000, childFlat + childShare)
  return {
    pop,
    careCount,
    combined,
    base,
    careBase,
    kids,
    small,
    extra,
    level: 10 - pct,
    headIncome: incomes[0],
    headBase: after(incomes[0]),
    ...(incomes.length === 2 ? { mateIncome: incomes[1], mateBase: after(incomes[1]) } : {}),
    medicalFlat,
    seniorFlat,
    careFlat,
    childFlat,
    medicalShare,
    seniorShare,
    careShare,
    childShare,
    medical,
    senior,
    care: careAmount,
    child,
    ...schedule([medical, senior, careAmount, child]),
  }
}
function income(pay: number) {
  const group = pay - (pay % 4000)
  if (pay <= 650999) return 0
  if (pay <= 1899999) return pay - 650000
  if (pay <= 3599999) return (group * 7) / 10 - 80000
  if (pay <= 6599999) return (group * 4) / 5 - 440000
  if (pay <= 8499999) return pay - Math.ceil(pay / 10) - 1100000
  return pay - 1950000
}
const surround = (k: number) => [k - 1, k, k + 1]
const bands = ['younger', 'care', 'older']
const common = { feePeriod: 'whole', feeBasis: 'salary' }
const fee: Suite = {
  source,
  rule: 'taitofee',
  method:
    '別の整数式で給与所得、基礎控除、軽減後の単価、未就学児の半額と4区分の上限を照合。親子と2人の給与の組み合わせを含む',
  generate(check) {
    for (const feeHeadBand of bands) {
      const f = { ...common, feeUnit: 'solo', feeHeadBand }
      const boundaries = [
        550000, 651000, 1080000, 1390000, 1650000, 1900000, 3600000, 6600000, 8500000, 25950000, 26450000,
        26950000,
      ]
      const wages = [0, 1, ...boundaries.flatMap(surround), 330000000]
      for (let i = 1900000; i < 6600000; i += 4000) wages.push(i, i + 1, i + 1999, i + 3999)
      for (const gross of new Set(wages))
        check(
          { ...f, feeHeadPay: gross },
          'calculated',
          expected([income(gross)], [feeHeadBand === 'care'], 0, 0, 0),
        )
      for (const feeHeadNet of [
        0,
        1,
        ...[430000, 740000, 1000000, 24000000, 24500000, 25000000].flatMap(surround),
        330000000,
      ])
        check(
          { ...f, feeBasis: 'net', feeHeadNet },
          'calculated',
          expected([feeHeadNet], [feeHeadBand === 'care'], 0, 0, 0),
        )
      for (const [rate, span] of [
        [751, 622400],
        [280, 242400],
        [243, 152200],
        [27, 28127],
      ]) {
        const edge = Math.ceil((span * 10000) / rate) + 430000
        for (let z = -40; z <= 40; z++)
          check(
            { ...f, feeBasis: 'net', feeHeadNet: edge + z },
            'calculated',
            expected([edge + z], [feeHeadBand === 'care'], 0, 0, 0),
          )
      }
    }
    const paid = [
      0, 1, 550000, 550001, 650999, 651000, 1080000, 1180000, 1900000, 2500000, 4230000, 8500000, 8500001,
      50000000,
    ]
    for (const feeHeadBand of bands)
      for (const feeMateBand of bands)
        for (const a of paid)
          for (const b of paid)
            for (let kids = 0; kids <= 4; kids++)
              for (let small = 0; small <= kids; small++) {
                const f = {
                  ...common,
                  feeHeadBand,
                  feeMateBand,
                  feeUnit: kids ? 'twoKids' : 'two',
                  feeHeadPay: a,
                  feeMatePay: b,
                  ...(kids ? { feeKids: kids, feeSmall: small } : {}),
                }
                if (kids && (a > 8500000 || b > 8500000)) check(f, 'review')
                else
                  check(
                    f,
                    'calculated',
                    expected(
                      [income(a), income(b)],
                      [feeHeadBand === 'care', feeMateBand === 'care'],
                      kids,
                      small,
                      a > 550000 && b > 550000 ? 100000 : 0,
                    ),
                  )
              }
    for (let kids = 1; kids <= 12; kids++)
      for (let small = 0; small <= 12; small++)
        for (const feeEarners of ['few', 'both', 'solo']) {
          const pair = feeEarners !== 'solo',
            extra = feeEarners === 'both' ? 100000 : 0
          const pop = 1 + Number(pair) + kids
          for (const net of [0, 310000, 570000].map((n) => n * pop + 430000 + extra).flatMap(surround)) {
            const f: Facts = {
              feePeriod: 'whole',
              feeBasis: 'net',
              feeKids: kids,
              feeSmall: small,
              feeUnit: pair ? 'twoKids' : 'oneKids',
              feeHeadBand: 'care',
              feeHeadNet: net,
              ...(pair ? { feeMateBand: 'older', feeMateNet: 0, feeEarners } : {}),
            }
            if (small > kids) check(f, 'invalid')
            else
              check(
                f,
                'calculated',
                expected(pair ? [net, 0] : [net], pair ? [true, false] : [true], kids, small, extra),
              )
          }
        }
    for (const feePeriod of ['outside', 'partial']) check({ feePeriod }, 'review')
    check({ ...common, feeUnit: 'other' }, 'review')
    check({ ...common, feeUnit: 'solo', feeHeadBand: 'changes' }, 'review')
    check({ feePeriod: 'whole', feeUnit: 'solo', feeBasis: 'special' }, 'review')
  },
}
const pay: Suite = {
  source,
  rule: 'taitopay',
  method: '4区分それぞれの100円未満を初回分に寄せ、後の9回分と足して年額になるよう整数で再構成',
  generate(check) {
    const parts = ['payMedical', 'paySenior', 'payCare', 'payChild']
    const f = { payScope: 'ten' }
    for (let i = 0; i < 100; i++)
      for (let j = 0; j < 100; j++) {
        for (const [k, l] of [
          [0, 1],
          [0, 2],
          [0, 3],
          [1, 2],
          [1, 3],
          [2, 3],
        ]) {
          const fees = [424600, 157800, 78800, 13800]
          fees[k] += i
          fees[l] += j
          check(
            { ...f, ...Object.fromEntries(parts.map((p, t) => [p, fees[t]])) },
            'calculated',
            schedule(fees),
          )
        }
      }
    for (const payScope of ['change', 'other']) check({ payScope }, 'review')
    check({ ...f, payMedical: 0, paySenior: 0, payCare: 0, payChild: 0 }, 'review')
  },
}
export const taitoSuites = [fee, pay]
