import type { Facts } from '../src/engine.ts'
import type { Probe, Suite } from './scenarios.ts'

// Independent model: the ordinary hours must meet both caps. Anything left
// above the larger of the two necessary reductions is already accounted for.
const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const cases = [
  0, 1, 120, 359, 419, 420, 450, 478, 479, 480, 481, 482, 515, 539, 540, 541, 599, 600, 721, 1439, 1440,
]
function check(p: Probe, a: number[], d: number) {
  const f: Facts = { applicability: 'standard', holiday: days[d] ?? 'none' }
  for (let i = 0; i < 7; i++) f[days[i]] = a[i]
  if (d < 0 ? a.indexOf(0) < 0 : !a[d]) return p(f, 'invalid')
  const holidayWork = a[d] ?? 0
  const all = a.reduce((n, x) => n + x, 0)
  const counted = all - holidayWork
  const bounded = a.reduce((n, x, i) => n + (i === d ? 0 : Math.min(8 * 60, x)), 0)
  const dayExtra = counted - bounded
  const legalExtra = Math.max(dayExtra, counted - 40 * 60)
  p(f, 'calculated', {
    all,
    counted,
    holidayWork,
    dayExtra,
    legalExtra,
    weekExtra: legalExtra - dayExtra,
    normal: counted - legalExtra,
  })
}
export const weeklySuite: Suite = {
  rule: 'weekextra',
  source: 'checks/week-overtime.ts',
  method:
    '各日を8時間で切った合計と勤務総分の差、休日を除く40時間超の大きい方を独立に求め、全曜日の法定休日、日・週の前後1分と欠落・保留を照合',
  generate(p) {
    for (const x of cases)
      for (const y of cases)
        for (const z of [0, 1, 479, 480, 481, 600, 1440])
          for (let d = -1; d < 7; d++) {
            check(p, [x, 480, 480, 480, 480, y, z], d)
            check(p, [y, x, x, x, x, x, z], d)
            check(p, [z, y, 420, 360, 540, 450, x], d)
          }
    // 3^7 full weeks with independent daily boundary choices, moving the day off.
    for (let b = 0; b < 3 ** 7; b++) {
      const shifts = days.map((_, i) => [0, 480, 481][Math.floor(b / 3 ** i) % 3])
      for (let d = -1; d < 7; d++) check(p, shifts, d)
    }
    for (const applicability of [undefined, 'standard', 'review'])
      for (const holiday of [undefined, 'none', 'mon', 'review'])
        for (let b = 0; b < 128; b++) {
          const f: Facts = {}
          if (applicability) f.applicability = applicability
          if (holiday) f.holiday = holiday
          days.forEach((k, i) => {
            if ((b >> i) & 1) f[k] = i === 6 ? 0 : 480
          })
          if (applicability === 'review' || holiday === 'review') p(f, 'review')
          else if (!applicability || !holiday || b !== 127) p(f, 'missing')
          else if (holiday === 'none') p(f, 'calculated', { legalExtra: 480 })
          else p(f, 'calculated', { legalExtra: 0, holidayWork: 480 })
          if (b === 127)
            for (const k of days) for (const v of [-1, 1.5, 1441, '480']) p({ ...f, [k]: v }, 'invalid')
        }
  },
}
