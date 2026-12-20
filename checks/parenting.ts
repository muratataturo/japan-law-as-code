import type { Suite } from './scenarios.ts'
const applicability = 'standard'
const verdict = (v: boolean) => (v ? ('met' as const) : ('unmet' as const))
const group = (rule: string, method: string, generate: Suite['generate']): Suite => ({
  rule,
  method,
  generate,
})
const add = (date: string, n: number) => new Date(Date.parse(date) + 86400000 * n).toISOString().slice(0, 10)
const label = (year: number, month: number, day: number) =>
  [year, String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-')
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
const year = (s: string) => Number(s.slice(0, 4))
const cohort = (s: string) => year(s) + (s.slice(5) < '04-02' ? 0 : 1)
const span = (rule: string, limit: number) =>
  group(rule, '育児・介護別に0〜121か月。1か月から1回の上限までを含め、範囲外を検査。', (p) => {
    for (const support of ['child', 'family'])
      for (let spanMonths = 0; spanMonths <= 121; spanMonths++) {
        const f = { applicability, spanMonths, support }
        if (spanMonths === 0 || spanMonths > 120) p(f, 'invalid')
        else p(f, verdict(spanMonths <= limit), { minimum: 1, limit })
      }
    p({ applicability: 'review' }, 'review')
  })
const minimum = (rule: string, key: string, max: number) =>
  group(rule, '制度が提供する労働日数の0日から全候補。前後の不正値と条件未確定を区別。', (p) => {
    for (let v = -1; v <= max + 1; v++) {
      const f = { applicability, [key]: v }
      if (v < 0 || v > max) p(f, 'invalid')
      else p(f, verdict(v >= 10), { minimum: 10, shortfall: v < 10 ? 10 - v : 0 })
    }
    p({ applicability: 'review' }, 'review')
  })
export const parentingSuites: Suite[] = [
  group('schoolstart', '西暦1800〜2199年の400年間の全誕生日を4月2日基準の学年群と照合。', (p) => {
    for (const born of dates('1800-01-01', '2199-12-31')) {
      const y = cohort(born)
      p({ born }, 'calculated', {
        elementary: y + 6 + '-04-01',
        middle: y + 12 + '-04-01',
        end: y + 15 + '-03-31',
      })
    }
    p({ born: '2026-02-29' }, 'invalid')
  }),
  group('nurseage', '2014〜2040年の全誕生日。満9歳到達日、学年群の終期と2025年施行境界。', (p) => {
    for (const born of dates('2014-01-01', '2040-12-31')) {
      const y = cohort(born)
      if (y < 2017) p({ born }, 'review')
      else p({ born }, 'calculated', { ninth: anniversary(born, 108), end: y + 9 + '-03-31' })
    }
    p({ born: '2027-04-31' }, 'invalid')
  }),
  group('nursecause', '予防、健診、行事、本人無症状の感染予防、荒天等の選択肢を全照合。', (p) => {
    for (const cause of ['illness', 'vaccine', 'checkup', 'closure', 'suspended', 'ceremony'])
      p({ cause }, 'met', { covered: 1 })
    for (const cause of ['storm', 'event']) p({ cause }, 'unmet', { covered: 0 })
    p({ cause: 'other' }, 'review')
    p({ cause: 'other-event' }, 'invalid')
    p({}, 'missing')
  }),
  group('parententry', '契約終了の見通し3区分と労使協定2区分の直積。', (p) => {
    for (const contractEnd of ['open', 'continuing', 'ending'])
      for (const agreement of ['excluded', 'none']) {
        const a = contractEnd === 'ending' ? 0 : 1,
          b = agreement === 'none' ? 1 : 0
        p({ contractEnd, agreement, applicability }, verdict(a + b === 2), {
          periodPass: a,
          agreementPass: b,
        })
      }
    p({ applicability: 'review' }, 'review')
    p({ applicability, agreement: 'bad', contractEnd: 'open' }, 'invalid')
  }),
  group('parentparts', '通常取得の分割回数1〜100回。撤回、前後の不正値を確認。', (p) => {
    for (let parts = 0; parts <= 101; parts++) {
      const f = { parts, applicability }
      if (!parts || parts > 100) p(f, 'invalid')
      else p(f, verdict(parts < 3), { limit: 2, remaining: parts === 1 ? 1 : 0 })
    }
    p({ applicability: 'review' }, 'review')
  }),
  group('parentend', '400年間の全誕生日で、1歳・1歳半・2歳の暦上限を月オーバーフロー方式で確認。', (p) => {
    for (const born of dates('1800-01-01', '2199-12-31'))
      for (const [stage, months] of Object.entries({ ordinary: 12, first: 18, second: 24 })) {
        p({ born, stage, applicability }, 'calculated', { months, end: anniversary(born, months) })
      }
    p({ applicability: 'review' }, 'review')
    p({ born: '2024-02-30', stage: 'first', applicability }, 'invalid')
  }),
  group(
    'parentplus',
    '平年・うるう年・月末の全誕生日。配偶者と本人の初日、残日数と年齢上限の交差を確認。',
    (p) => {
      for (const born of dates('2024-01-01', '2028-12-31')) {
        const one = anniversary(born, 12),
          ageEnd = anniversary(born, 14)
        const count = (Date.parse(add(one, 1)) - Date.parse(born)) / 86400000
        for (const offset of [0, 1, 28, 59, 60, 61, 62, 90, count - 1, count, count + 1]) {
          const planned = add(born, offset)
          for (const partner of new Set([born, planned, add(planned, 1), one]))
            for (const usedDays of new Set([0, Math.min(28, offset), offset])) {
              const f = { applicability, partner, planned, usedDays, born }
              if (usedDays > count) {
                p(f, 'invalid')
                continue
              }
              const remaining = count - usedDays
              if (partner > one || planned < partner || offset > count || !remaining) {
                p(f, 'unmet', { remaining })
                continue
              }
              const personalEnd = add(one, offset - usedDays)
              p(f, 'met', { remaining, ageEnd, personalEnd, end: [personalEnd, ageEnd].sort()[0] })
            }
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  ),
  group('parentnotice', '20年間の全申出日。1か月・2週間・1週間の経過日の前日、当日、翌日を照合。', (p) => {
    for (const applied of dates('2024-01-01', '2043-12-31')) {
      for (const [kind, latest] of Object.entries({
        extend: add(applied, 14),
        urgent: add(applied, 7),
        ordinary: anniversary(add(applied, 1), 1),
      }))
        for (const d of [-1, 0, 1])
          p({ kind, applied, planned: add(latest, d), applicability }, verdict(d >= 0), { latest })
    }
    p({ applicability: 'review' }, 'review')
    p({ kind: 'ordinary', applied: '2026-05-01', planned: '2026-04-30', applicability }, 'invalid')
  }),
  group('shortshift', '1日の所定時間を1分刻みで全て比較し、ちょうど6時間を除く。', (p) => {
    for (let scheduledMinutes = 0; scheduledMinutes <= 1441; scheduledMinutes++) {
      const f = { applicability, scheduledMinutes }
      if (!scheduledMinutes || scheduledMinutes > 1440) p(f, 'invalid')
      else
        p(f, verdict(scheduledMinutes >= 361), {
          standardMinutes: 6 * 60,
          over: Math.max(0, scheduledMinutes - 6 * 60),
        })
    }
    p({ applicability: 'review' }, 'review')
  }),
  group('flexwork', '法定の全5分類を0〜5種類で検査。不正値、条件未確認も含む。', (p) => {
    for (let measures = -1; measures <= 6; measures++) {
      const f = { measures, applicability }
      if (measures < 0 || measures > 5) p(f, 'invalid')
      else p(f, verdict(measures > 1), { minimum: 2, shortfall: [2, 1, 0, 0, 0, 0][measures], select: 1 })
    }
    p({ applicability: 'review' }, 'review')
  }),
  minimum('flexremote', 'remoteDays', 31),
  minimum('flexdays', 'supportDays', 366),
  span('familyexempt', 12),
  group(
    'familyhours',
    '育児・介護の月24時間と年150時間。各上限の2倍まで1分刻み、日数上限の直後も比較。',
    (p) => {
      for (const support of ['child', 'family'])
        for (const [window, hours] of Object.entries({ month: 24, year: 150 })) {
          const limit = hours * 60
          for (let extended = 0; extended <= 2 * limit; extended++)
            p({ support, window, extended, applicability }, verdict(extended <= limit), {
              limit,
              excess: extended > limit ? extended - limit : 0,
            })
          p({ support, window, extended: window === 'month' ? 44641 : 527041, applicability }, 'invalid')
        }
      p({ applicability: 'review' }, 'review')
    },
  ),
  span('familynight', 6),
  group('parentpublish', '0〜1万人と人数上限を確認。300人は対象外、301人は年1回以上。', (p) => {
    for (let employees = 0; employees <= 10000; employees++) {
      const required = employees < 301 ? 0 : 1
      p({ employees }, 'calculated', { required, minimum: required })
    }
    p({ employees: -1 }, 'invalid')
    p({ employees: 10_000_001 }, 'invalid')
  }),
  group('careoptions', '連続期間0〜1200か月に回数0〜10、上限値を組合せ。費用助成等は保留。', (p) => {
    for (let careMonths = 0; careMonths <= 1200; careMonths++)
      for (const uses of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1000]) {
        p({ careMonths, uses, applicability }, verdict(careMonths >= 3 * 12 && uses > 1), {
          monthsNeeded: Math.max(3 * 12 - careMonths, 0),
          usesNeeded: Math.max(0, 2 - uses),
        })
      }
    p({ applicability: 'review' }, 'review')
    p({ applicability, careMonths: 1201, uses: 1 }, 'invalid')
  }),
  group('careinfo', '20年分の誕生日を12通りの年度起算月で検査。40歳到達日・翌日と施行日の境界。', (p) => {
    for (const workerBirth of dates('1984-01-01', '2003-12-31')) {
      const birthday = add(anniversary(workerBirth, 480), 1),
        nextEnd = anniversary(birthday, 12)
      for (let yearStart = 1; yearStart <= 12; yearStart++) {
        const f = { workerBirth, yearStart }
        const y = year(birthday) - (label(year(birthday), yearStart, 1) >= birthday ? 1 : 0)
        const first = label(y, yearStart, 1)
        if (first < '2025-04-01') p(f, 'review')
        else p(f, 'calculated', { first, last: add(label(y + 1, yearStart, 1), -1), birthday, nextEnd })
      }
    }
    p({ workerBirth: '1986-04-01', yearStart: 13 }, 'invalid')
  }),
]
