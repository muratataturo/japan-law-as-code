import type { Suite } from './scenarios.ts'

// Use a second, month-end based oracle. It never calls the implementation's
// next-day plus N-month helper. A non-leap Feb 28 followed by a leap-year
// target ends Feb 29 because the period starts on March 1.
const iso = (t: number) => new Date(t).toISOString().slice(0, 10)
function periods(rule: string): Suite {
  return {
    rule,
    method:
      '2008年4月1日から基準日までの全離婚日。各月の末日を独立に調べ、年を進めて比較。通常・特例と範囲外を分離。',
    generate(p) {
      for (let t = Date.UTC(2008, 3, 1); t <= Date.UTC(2026, 11, 18); t += 86_400_000) {
        const dt = new Date(t),
          divorce = iso(t),
          year = dt.getUTCFullYear(),
          month = dt.getUTCMonth()
        const years = t <= Date.UTC(2026, 2, 31) ? 2 : 5
        const first = iso(t + 86400000)
        const nextLast = new Date(Date.UTC(year + years, month + 1, 0)).getUTCDate()
        const endDay = t === Date.UTC(year, month + 1, 0) ? nextLast : Math.min(nextLast, dt.getUTCDate())
        const end = iso(Date.UTC(year + years, month, endDay))
        p({ divorce, applicability: 'standard' }, 'calculated', { years, first, end })
        p({ divorce, applicability: 'review' }, 'review')
      }
      for (const divorce of ['2008-03-31', '2026-12-19']) p({ divorce, applicability: 'standard' }, 'review')
    },
  }
}
const times = ['2026-03-31', '2026-04-01', '2026-12-18', '2026-12-19']
export const familyChangeSuites: Suite[] = [
  {
    rule: 'legalcare',
    method: '子1〜100人、施行日・基準日の4時点、取決めと監護の全6通り。加算で月額を検査。',
    generate(p) {
      for (const [i, divorce] of times.entries())
        for (const arrangement of ['none', 'already', 'review'])
          for (const care of ['standard', 'review']) {
            let monthly = 0
            for (let minors = 1; minors <= 100; minors++) {
              monthly += 20000
              const facts = { divorce, arrangement, care, minors }
              if (i === 3) p(facts, 'review')
              else if (!i || arrangement === 'already') p(facts, 'unmet', { covers: 0 })
              else if (care === 'review' || arrangement === 'review') p(facts, 'review')
              else p(facts, 'calculated', { covers: 1, monthly })
            }
          }
    },
  },
  {
    rule: 'carepriority',
    method: '各月分の発生日4時点、子1〜100人と特例。金額の上下限と人数別上限の前後1円を比較。',
    generate(p) {
      for (const [i, arose] of times.entries())
        for (const applicability of ['standard', 'review']) {
          let cap = 0
          for (let beneficiaries = 1; beneficiaries <= 100; beneficiaries++) {
            cap += 80000
            for (const due of [1, cap - 1, cap, cap + 1, 99999999]) {
              const f = { arose, applicability, beneficiaries, due }
              if (!i) p(f, 'unmet', { covers: 0 })
              else if (i === 3 || applicability === 'review') p(f, 'review')
              else p(f, 'calculated', { cap, secured: due > cap ? cap : due, covers: 1 })
            }
          }
        }
    },
  },
  periods('assetlimit'),
  periods('splitlimit'),
  {
    rule: 'jointcare',
    method: '父母の親権・別段の指定と、日常行為・急迫・他方行使不能・通常・判断保留の全組合せ。',
    generate(p) {
      for (const authority of ['both', 'review'])
        for (const [act, v] of Object.entries({ daily: 1, urgent: 1, unable: 1, major: 0, review: -1 })) {
          const f = { authority, act }
          if (authority === 'review' || v < 0) p(f, 'review')
          else p(f, 'calculated', { single: v })
        }
    },
  },
]
