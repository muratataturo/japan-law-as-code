import cabinet from '../data/cabinet-holidays.json' with { type: 'json' }
import type { Suite } from './scenarios.ts'
const applicability = 'standard'
const verdict = (v: boolean) => (v ? ('met' as const) : ('unmet' as const))
const group = (rule: string, method: string, generate: Suite['generate']): Suite => ({
  rule,
  method,
  generate,
})
const add = (date: string, n: number) => new Date(Date.parse(date) + 86400000 * n).toISOString().slice(0, 10)
function* dates(min: string, max: string) {
  for (let day = min; day <= max; day = add(day, 1)) yield day
}
// Independently enumerate the first instant beyond a whole-month term.
// When the target date overflows, JavaScript normalises it into the next month.
function anniversary(s: string, months: number) {
  const t = new Date(s)
  const expected = t.getUTCDate()
  t.setUTCMonth(t.getUTCMonth() + months)
  if (t.getUTCDate() !== expected) t.setUTCDate(1)
  return add(t.toISOString().slice(0, 10), -1)
}

const after = (day: string, months: number) => add(anniversary(day, months), 1)
const key = (s: string) => s.slice(0, 7)
const end = (s: string) => anniversary(key(s) + '-01', 1)
const datesAtWork = (rule: string, isBirth = false) =>
  group(
    rule,
    '就業日数0〜31日。時間境界の前後と分単位の端数、1日24時間を超す入力、出生時の全28通り。',
    (p) => {
      for (let n = 1; n <= (isBirth ? 28 : 1); n++)
        for (let workDays = 0; workDays <= 31; workDays++) {
          const cap = isBirth ? (80 * n) / 28 : 80
          const dayLimit = isBirth ? Math.floor((5 * n + 13) / 14) : 10
          for (const workMinutes of new Set([
            0,
            1,
            workDays - 1,
            workDays,
            60,
            1440 * workDays,
            1440 * workDays + 1,
            ...[-1, 0, 1, 59, 60, 61].map((x) => 60 * Math.floor(cap) + x),
          ])) {
            const f = { applicability, workDays, workMinutes, ...(isBirth ? { birthDays: n } : {}) }
            if ((isBirth && workDays > n) || workMinutes < workDays || workMinutes > workDays * 1440)
              p(f, 'invalid')
            else {
              const counted = isBirth ? workMinutes - (workMinutes % 60) : workMinutes
              const ok = workDays <= dayLimit || counted / 60 <= cap
              p(f, verdict(ok), {
                dayLimit,
                timeLimit: Math.floor((4800 * (isBirth ? n : 28)) / 28),
                byDays: +(workDays <= dayLimit),
                ...(isBirth ? { counted } : {}),
              })
            }
          }
        }
      p({ applicability: 'review' }, 'review')
    },
  )
function wages(rule: string) {
  const birth = rule === 'birthpay'
  const care = rule === 'carepay'
  return group(
    rule,
    '上下限の前後、各支給日数と180日の境、休業中賃金の減額点前後。各日別の率を加算して検算。',
    (p) => {
      const cap = care ? 18220 : 16540
      for (const wageDay of [0, 1, 3202, 3203, 3204, 9999, 10000, cap - 1, cap, cap + 1, 10000001])
        for (let n = 0; n <= (birth ? 29 : 32); n++)
          for (const used of birth || care
            ? [0]
            : [0, 149, 150, 151, 164, 169, 178, 179, 180, 181, 731, 732]) {
            const daily = wageDay < 3203 ? 3203 : wageDay > cap ? cap : wageDay
            let high = 0,
              total = 0
            for (let i = 1; i <= n; i++) {
              const rate = used + i <= 180 ? 67 : 50
              if (rate === 67) high++
              total += daily * rate
            }
            const before = Math.trunc(total / 100)
            const max = daily * n * 4
            const ceiling = Math.trunc(max / 5)
            const cut = ceiling - before
            for (const unitPay of new Set([
              -1,
              0,
              1,
              cut - 1,
              cut,
              cut + 1,
              ceiling - 1,
              ceiling,
              ceiling + 1,
              100000001,
            ])) {
              const f = {
                applicability,
                wageDay,
                unitPay,
                ...(birth ? { birthDays: n } : { paidDays: n }),
                ...(birth || care ? {} : { priorDays: used }),
              }
              if (
                n < 1 ||
                n > (birth ? 28 : 31) ||
                used > 731 ||
                unitPay < 0 ||
                unitPay > 100000000 ||
                wageDay < 1 ||
                wageDay > 10000000
              )
                p(f, 'invalid')
              else if (daily * n > cap * 30) p(f, 'review')
              else {
                const benefit =
                  unitPay >= ceiling ? 0 : unitPay > cut ? Math.trunc((max - 5 * unitPay) / 5) : before
                p(f, 'calculated', { daily, high, low: n - high, before, ceiling, benefit })
              }
            }
          }
      p({ applicability: 'review' }, 'review')
    },
  )
}
const deadlines = (rule: string, care: boolean) =>
  group(
    rule,
    '2022〜2027年の開始または終了日を毎日走査。内閣府の休日データと年末年始、土日を使って別経路で検算。',
    (p) => {
      for (const d of dates('2022-01-01', '2027-12-31')) {
        const start = care ? add(d, 1) : d
        const nominal = end(anniversary(start, care ? 2 : 4))
        let deadline = nominal
        while (
          [0, 6].includes(new Date(deadline).getUTCDay()) ||
          deadline in cabinet.days ||
          /-12-(29|30|31)$|-01-0[1-3]$/.test(deadline)
        )
          deadline = add(deadline, 1)
        const facts = { applicability, ...(care ? { endDay: d } : { fromDay: d }) }
        if (deadline > '2027-12-31') p(facts, 'review')
        else p(facts, 'calculated', { nominal, deadline })
      }
      p({ applicability: 'review' }, 'review')
    },
  )
function premiums(rule: string) {
  return group(
    rule,
    'うるう年の全開始日に対し終了日を前日から66日後まで動かし、期間中の月末を直接数えて比較。',
    (p) => {
      for (const fromDay of dates('2024-01-01', '2024-12-31')) {
        let lastDays = 0
        for (let n = 0; n <= 67; n++) {
          const throughDay = add(fromDay, n - 1)
          if (n && key(throughDay) !== key(add(throughDay, 1))) lastDays++
          const standard = { applicability, fromDay, throughDay }
          if (rule === 'leavebonus') {
            for (const bonusDay of new Set([add(fromDay, -1), fromDay, throughDay, add(throughDay, 28)])) {
              const e = end(bonusDay)
              const f = { ...standard, bonusDay }
              if (!n) p(f, 'invalid')
              else
                p(f, verdict(e >= fromDay && e <= throughDay && after(fromDay, 1) <= throughDay), {
                  end: e,
                  oneMonth: anniversary(fromDay, 1),
                })
            }
          } else if (!n) p(standard, 'invalid')
          else
            p(standard, 'calculated', {
              count: lastDays || (rule === 'leavepremium' && n >= 14 ? 1 : 0),
              calendarDays: n,
            })
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  )
}

function round(n: number, d: number) {
  const mod = n % d
  return (n - mod) / d + Number(mod >= d - mod)
}
export const parentBenefitsSuites: Suite[] = [
  group('benefitqual', '3種類の給付に対し0〜24か月を全て比較し、12か月の両側と期間外を検査。', (p) => {
    for (const scheme of ['child', 'birth', 'care'])
      for (let insuredMonths = -1; insuredMonths <= 25; insuredMonths++) {
        const f = { applicability, scheme, insuredMonths }
        if (insuredMonths < 0 || insuredMonths > 24) p(f, 'invalid')
        else
          p(f, verdict(insuredMonths > 11), {
            minimum: 12,
            shortfall: insuredMonths < 12 ? 12 - insuredMonths : 0,
          })
      }
    p({ applicability: 'review' }, 'review')
  }),
  group(
    'benefitend',
    '2000〜2031年に生まれる全日と3段階の年齢を、応当日の繰り上がりを用いて再計算。',
    (p) => {
      for (const born of dates('2000-01-01', '2031-12-31'))
        for (const [stage, n] of Object.entries({ ordinary: 12, first: 18, second: 24 })) {
          const reaches = anniversary(born, n)
          p({ applicability, born, stage }, 'calculated', { reaches, end: add(reaches, -1) })
        }
      p({ applicability: 'review' }, 'review')
    },
  ),
  group('benefitdays', '2024年の全開始日で0〜32日間、最終期間と継続中の期間を比較。', (p) => {
    for (const fromDay of dates('2024-01-01', '2024-12-31'))
      for (const unitKind of ['regular', 'final'])
        for (let n = 0; n <= 32; n++) {
          const f = { applicability, fromDay, throughDay: add(fromDay, n - 1), unitKind }
          if (n < 1 || n > 31 || (unitKind === 'regular' && n <= 27)) p(f, 'invalid')
          else p(f, 'calculated', { paidDays: unitKind === 'regular' ? 30 : n, calendarDays: n })
        }
    p({ applicability: 'review' }, 'review')
  }),
  datesAtWork('childwork'),
  datesAtWork('birthwork', true),
  group('carework', '0〜32日を就業日数と暦日数の双方で組み合わせ、全日勤務と10日上限を検査。', (p) => {
    for (let workDays = 0; workDays <= 32; workDays++)
      for (let calendarDays = 0; calendarDays <= 32; calendarDays++) {
        const f = { applicability, workDays, calendarDays }
        if (calendarDays === 0 || workDays > calendarDays || calendarDays > 31) p(f, 'invalid')
        else
          p(f, verdict(workDays < 11 && workDays < calendarDays), {
            rest: calendarDays - workDays,
            dayLimit: 10,
          })
      }
    p({ applicability: 'review' }, 'review')
  }),
  wages('leavepay'),
  wages('birthpay'),
  wages('carepay'),
  group('supportpay', '配偶者の3区分に本人0〜180日と賃金の上下限の前後を組み合わせる。', (p) => {
    for (const partner of ['enough', 'short', 'exception'])
      for (let supportDays = -1; supportDays <= 181; supportDays++)
        for (const wageDay of [1, 3202, 3203, 3204, 10000, 16539, 16540, 16541]) {
          const f = { applicability, partner, supportDays, wageDay }
          const daily = wageDay < 3203 ? 3203 : wageDay > 16540 ? 16540 : wageDay
          const days = partner === 'short' || supportDays <= 13 ? 0 : supportDays > 28 ? 28 : supportDays
          if (supportDays < 0 || supportDays > 180) p(f, 'invalid')
          else p(f, 'calculated', { daily, days, benefit: Math.trunc((days * 13 * daily) / 100) })
        }
    p({ applicability: 'review' }, 'review')
  }),
  group(
    'shortpay',
    '賃金率と支給率を剰余を使って独立に丸める。90％、100％、最低限度・上限の付近では1円刻みでも照合。',
    (p) => {
      for (const baseMonth of [
        96089, 96090, 100020, 199980, 300000, 456780, 484110, 484140, 496170, 496200, 496201,
      ]) {
        const points = new Set<number>()
        for (let v = 0; v <= 510000; v += 127) points.add(v)
        for (const point of [0, 25620, 25630, (baseMonth * 9) / 10, baseMonth, 484121, 440110])
          for (let d = -30; d <= 30; d++) points.add(Math.trunc(point) + d)
        for (const shortWage of points) {
          const f = { applicability, baseMonth, shortWage }
          if (shortWage < 0 || baseMonth < 96090 || baseMonth > 496200) {
            p(f, 'invalid')
            continue
          }
          const pct = round(shortWage * 10000, baseMonth)
          const rate = pct <= 9000 ? 1000 : pct >= 10000 ? 0 : round(90000000, pct) - 9000
          const before = Math.trunc((shortWage * rate) / 10000)
          const limited = shortWage >= 484121 ? 0 : before + shortWage > 484121 ? 484121 - shortWage : before
          const benefit = limited < 2563 ? 0 : limited
          p(f, 'calculated', { pct, rate, before, limited, benefit })
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  ),
  group('benefitfree', '5種類で0円から検査上限までの給付と範囲外、対象外手当の混在を検査。', (p) => {
    for (const kind of ['child', 'birth', 'support', 'care', 'short'])
      for (const benefit of [-1, 0, 1, 18004, 201000, 332454, 100000000, 100000001]) {
        const f = { applicability, kind, benefit }
        if (benefit < 0 || benefit > 100000000) p(f, 'invalid')
        else p(f, 'calculated', { included: 0, excluded: benefit })
      }
    p({ applicability: 'review' }, 'review')
  }),
  deadlines('leavefile', false),
  deadlines('carefile', true),
  premiums('leavepremium'),
  premiums('leavebonus'),
  premiums('motherpremium'),
  group(
    'carepension',
    'うるう年の全誕生日、申出月まで0〜61か月。直近24か月の各月を条件に当てて数える。',
    (p) => {
      for (const born of dates('2024-01-01', '2024-12-31')) {
        const reached = anniversary(born, 36)
        const stop = key(add(reached, 1))
        const months = Array.from({ length: 86 }, (_, i) => key(after(key(born) + '-01', i - 24)))
        for (let n = 0; n <= 61; n++) {
          const applied = after(born, n)
          const count = months.slice(n, n + 24).filter((k) => k >= key(born) && k < stop).length
          const previousMonth = after(key(born) + '-01', n)
          if (key(previousMonth) === key(applied))
            p({ applicability, born, applied }, 'calculated', { reached, count })
          else p({ applicability, born, applied: add(applied, -1) }, 'calculated', { reached, count })
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  ),
]
