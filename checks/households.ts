import type { Suite, Probe } from './scenarios.ts'

// Independent oracle: enumerate a Gregorian calendar with integer counters.
// No Date object, period helper or code from src/rules is used here.
const standard = { applicability: 'standard' }
const lengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const days = (y: number, m: number) =>
  m === 2 && y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : lengths[m - 1]
const iso = (y: number, m: number, d: number) =>
  y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0')
const next = (y: number, m: number) => (m === 12 ? iso(y + 1, 1, 1) : iso(y, m + 1, 1))
const short = (y: number, m: number, d: number, n: number) => {
  if (d + n < 1) return m === 1 ? iso(y - 1, 12, 31) : iso(y, m - 1, days(y, m - 1))
  const last = days(y, m)
  if (d + n <= last) return iso(y, m, d + n)
  return m === 12 ? iso(y + 1, 1, d + n - last) : iso(y, m + 1, d + n - last)
}
function each(lo: number, hi: number, visit: (y: number, m: number, d: number, s: string) => void) {
  for (let y = lo; y <= hi; y++)
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= days(y, m); d++) visit(y, m, d, iso(y, m, d))
}
function bad(p: Probe, k: string, applicability = 'standard') {
  p({}, 'missing')
  p({ applicability }, 'missing')
  p({ applicability: 'review' }, 'review')
  for (const v of [
    '',
    '2026-02-29',
    '2026-04-31',
    '2100-02-29',
    '2026-13-01',
    '2026/1/1',
    '２０２６-０２-０１',
    '2026-00-15',
    'abc',
    1,
  ])
    p({ applicability, [k]: v }, v === '' ? 'missing' : 'invalid')
}
function care(p: Probe) {
  // Fiscal months remaining from January to December, read off a calendar.
  const remaining = [3, 2, 1, 12, 11, 10, 9, 8, 7, 6, 5, 4]
  each(1959, 2132, (y, m, d, born) => {
    const input = { ...standard, born }
    if (born === '1959-01-01') return p(input, 'review')
    const reached = short(y + 65, m, d, -1)
    const year = Number(reached.slice(0, 4)),
      index = Number(reached.slice(5, 7))
    p(input, 'calculated', {
      reached,
      start: iso(year, index, 1),
      end: iso(year + Number(index >= 4), 3, 31),
      months: remaining[index - 1],
    })
  })
  bad(p, 'born')
}
function join(p: Probe) {
  each(2024, 2197, (y, m, d, lostOn) => {
    const remaining = days(y, m) - d + 1
    const day14 =
      remaining >= 14
        ? iso(y, m, d + 13)
        : m === 12
          ? iso(y + 1, 1, 14 - remaining)
          : iso(y, m + 1, 14 - remaining)
    p({ ...standard, lostOn }, 'calculated', { start: lostOn, day14 })
  })
  bad(p, 'lostOn')
}
function exit(p: Probe) {
  each(2024, 2197, (y, m, d, joinedOn) => {
    p({ ...standard, joinedOn }, 'calculated', {
      lastUse: short(y, m, d, -1),
      switchOn: joinedOn,
      statutoryLoss: short(y, m, d, 1),
    })
  })
  bad(p, 'joinedOn')
}
function end(p: Probe) {
  each(2024, 2110, (y, m, d, s) => {
    const last = days(y, m)
    const lostOn = d <= days(y + 2, m) ? iso(y + 2, m, d) : next(y + 2, m)
    p({ applicability: 'expires', volFrom: s }, 'calculated', { lastUse: short(y + 2, m, d, -1), lostOn })
    p({ applicability: 'request', acceptedOn: s }, 'calculated', {
      lastUse: iso(y, m, last),
      lostOn: next(y, m),
    })
    p({ applicability: 'employee', joinedOn: s }, 'calculated', { lastUse: short(y, m, d, -1), lostOn: s })
  })
  bad(p, 'volFrom', 'expires')
  bad(p, 'acceptedOn', 'request')
  bad(p, 'joinedOn', 'employee')
}
function add(p: Probe) {
  each(2024, 2043, (y, m, d, born) => {
    const fifteenth = short(y, m, d, 15)
    const old = born < '2024-10-01'
    p({ applicability: 'planning', born }, old ? 'review' : 'calculated', old ? {} : { fifteenth })
    for (let n = -1; n <= 18; n++) {
      const applied = short(y, m, d, n),
        input = { ...standard, born, applied }
      if (n < 0) {
        p(input, 'invalid')
        continue
      }
      if (old) {
        p(input, 'review')
        continue
      }
      const late = d + n > days(y, m)
      const first = late && n > 15 ? next(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1) : next(y, m)
      p(input, 'calculated', { fifteenth, first, exception: Number(late && n <= 15) })
    }
  })
  bad(p, 'born')
  bad(p, 'applied')
}
function rank(p: Probe) {
  // A cohort is born from April 2 to the following April 1, inclusive.
  each(2007, 2083, (year, m, d, born) => {
    const y = year - Number(m < 4 || (m === 4 && d === 1))
    const last = iso(y + 19, 3, 31),
      siblingEnd = iso(y + 23, 3, 31)
    for (const coveredDay of [last, iso(y + 18, 10, 1)])
      p({ ...standard, born, coveredDay }, 'met', { last, siblingEnd, paidChild: 1, sibling: 0, counted: 1 })
    p({ ...standard, born, coveredDay: iso(y + 23, 4, 1) }, 'unmet', {
      last,
      siblingEnd,
      paidChild: 0,
      sibling: 0,
      counted: 0,
    })
    for (const coveredDay of [iso(y + 19, 4, 1), siblingEnd]) {
      const base = { ...standard, born, coveredDay }
      p({ ...base, dailyCare: 'no' }, 'unmet', { last, siblingEnd, paidChild: 0, sibling: 0, counted: 0 })
      p({ ...base, dailyCare: 'yes', livingCosts: 'no' }, 'unmet', {
        last,
        siblingEnd,
        paidChild: 0,
        sibling: 0,
        counted: 0,
      })
      p({ ...base, dailyCare: 'yes', livingCosts: 'yes' }, 'met', {
        last,
        siblingEnd,
        paidChild: 0,
        sibling: 1,
        counted: 1,
      })
    }
  })
  const base = { ...standard, born: '2005-04-01', coveredDay: '2026-11-01' }
  for (const dailyCare of ['yes', 'no', 'unknown'])
    for (const livingCosts of ['yes', 'no', 'unknown']) {
      const good = dailyCare === 'yes' && livingCosts === 'yes'
      p(
        { ...base, dailyCare, livingCosts },
        good
          ? 'met'
          : dailyCare === 'no' || (dailyCare === 'yes' && livingCosts === 'no')
            ? 'unmet'
            : 'review',
      )
    }
  p({ ...base, dailyCare: 'yes' }, 'missing')
  p({ ...base, dailyCare: 'no', livingCosts: 'x' }, 'invalid')
  p({ ...base, coveredDay: '2005-03-31' }, 'invalid')
  bad(p, 'born')
}
function reduce(p: Probe) {
  each(2024, 2110, (y, m, _, changedOn) => {
    const old = changedOn < '2024-10-01'
    p({ ...standard, changedOn }, old ? 'review' : 'calculated', old ? {} : { first: next(y, m) })
  })
  bad(p, 'changedOn')
}
export const householdsSuites: Suite[] = [
  {
    rule: 'careturn',
    method:
      '1959〜2132年の全生年月日について、到達日の前月・前年度への移動を調べ、年度末までの月数を暦の表と照合',
    generate: care,
  },
  {
    rule: 'nhistart',
    method: '2024〜2197年の全資格喪失日を1日目として、月末・年末をまたぐ国保の14日目を比較',
    generate: join,
  },
  {
    rule: 'nhiexit',
    method: '2024〜2197年の全加入日について、国保での受診の末日と8条1項の翌日を独立に比較',
    generate: exit,
  },
  {
    rule: 'volend',
    method: '2024〜2110年の毎日に2年満了・本人申出・再就職の3事由を割り当て、最終日と資格喪失日を比較',
    generate: end,
  },
  {
    rule: 'childmore',
    method: '2024〜2043年の全出生日に請求前と前日から18日後までの請求を設定し、月末と15日目の交差を確認',
    generate: add,
  },
  {
    rule: 'childrank',
    method:
      '2007〜2083年の全生年月日を4月2日から翌4月1日の集団に分け、18歳・22歳年度末前後の世話と生計費の条件を比較',
    generate: rank,
  },
  {
    rule: 'childdrop',
    method: '2024〜2110年の全事由発生日から暦の翌月を求め、制度拡充の前後を照合',
    generate: reduce,
  },
]
