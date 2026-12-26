import type { Facts } from '../src/engine.ts'
import type { Suite } from './scenarios.ts'

// Rows on page 3 of the Nara Labour Bureau leaflet. The test uses the
// printed cutoffs and whole-yen BigInt arithmetic, not the rule's fractions.
const cutoffs = [
  [90, 30, 60],
  [120, 40, 80],
  [150, 50, 100],
  [180, 60, 120],
  [210, 70, 140],
  [240, 80, 160],
  [270, 90, 180],
  [300, 100, 200],
  [330, 110, 220],
  [360, 120, 240],
] as const
const bands = [
  [29, 7450, 6745],
  [30, 8270, 6745],
  [44, 8270, 6745],
  [45, 9110, 6745],
  [59, 9110, 6745],
  [60, 7830, 5454],
  [64, 7830, 5454],
] as const
const yen = (d: number, r: number, t: number) => Number((BigInt(d) * BigInt(r) * BigInt(t)) / 100n)
export const reemploymentSuite: Suite = {
  rule: 'rejob',
  source: 'checks/reemployment.ts',
  method:
    '奈良労働局の所定給付日数10行と各行の残日数を1日ずつ検査。支給率の前後、4つの年齢区分、2つの上限と1円単位の端数を表と整数演算で照合',
  generate(p) {
    for (const [benefitDays, minimumDays, higherDays] of cutoffs) {
      const boundary = { minimumDays, higherDays }
      for (let daysLeft = 0; daysLeft <= benefitDays + 1; daysLeft++) {
        const basic: Facts = { applicability: 'standard', benefitDays, daysLeft }
        const rate = { ...basic, applicability: 'rate' }
        if (daysLeft > benefitDays) {
          p(basic, 'invalid')
          p(rate, 'invalid')
          continue
        }
        if (daysLeft < minimumDays) {
          const miss = { ...boundary, shortBy: minimumDays - daysLeft }
          p(basic, 'unmet', miss)
          p(rate, 'unmet', miss)
          continue
        }
        const rejobRate = daysLeft < higherDays ? 60 : 70
        const value = { ...boundary, rejobRate }
        p(rate, 'calculated', value)
        p(basic, 'missing')
        for (const jobDaily of [2562, 4001, 5453, 5454, 5455]) {
          const entry = { ...basic, jobDaily }
          if (jobDaily === 5455) p(entry, 'missing')
          else
            p(entry, 'calculated', {
              ...value,
              usedDaily: jobDaily,
              rejobYen: yen(jobDaily, daysLeft, rejobRate),
            })
        }
        for (const [lossAge, high, cap] of bands) {
          for (const jobDaily of [2561, 2562, 4001, 5454, 5455, 6744, 6745, 6746, high - 1, high, high + 1]) {
            const entry = { ...basic, jobDaily, lossAge }
            if (jobDaily < 2562 || jobDaily > high) p(entry, 'invalid')
            else {
              const usedDaily = jobDaily > cap ? cap : jobDaily
              p(entry, 'calculated', { ...value, usedDaily, rejobYen: yen(usedDaily, daysLeft, rejobRate) })
            }
          }
        }
      }
    }
    for (let n = 90; n <= 360; n++)
      if (!cutoffs.some(([d]) => d === n)) {
        p({ applicability: 'standard', benefitDays: n, daysLeft: 30 }, 'invalid')
      }
    const full = { benefitDays: 90, daysLeft: 60, jobDaily: 6000, lossAge: 62 }
    p({ ...full, applicability: 'review' }, 'review')
    p({ applicability: 'review' }, 'review')
    p({ lossAge: 65 }, 'review')
    p({ ...full, applicability: 'standard', lossAge: 65 }, 'review')
    p({ ...full, applicability: 'rate', jobDaily: '6000' }, 'invalid')
  },
}
