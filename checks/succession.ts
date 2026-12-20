import type { Suite } from './scenarios.ts'
import cabinet from '../data/cabinet-holidays.json' with { type: 'json' }

// Independent of both the runtime period functions and Date's month rollover.
// Represent one day by its offset in a list, then cap by the destination
// month's length, carrying a month-end origin to the destination month-end.
function monthDays(y: number, m: number) {
  if (m === 2) return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28
  return [4, 6, 9, 11].includes(m) ? 30 : 31
}
function key(y: number, m: number, d: number) {
  return [y, ...[m, d].map((n) => String(n).padStart(2, '0'))].join('-')
}
function afterEvent(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number)
  const next = m + n - 1
  const year = y + Math.floor(next / 12),
    month = (next % 12) + 1
  const cap = monthDays(year, month)
  return key(year, month, d === monthDays(y, m) ? cap : Math.min(d, cap))
}
const standard = { applicability: 'standard' }
let sequence: string[] | undefined
function dates() {
  if (sequence) return sequence
  const list: string[] = []
  for (let y = 2019; y <= 2050; y++)
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= monthDays(y, m); d++) list.push(key(y, m, d))
  sequence = list
  return list
}
function* days(from: string, to: string) {
  const a = dates()
  const min = a.indexOf(from),
    max = a.indexOf(to)
  if (min === -1 || max < min) throw Error('期間検査の範囲が不正')
  for (let i = min; i <= max; i++) yield { day: a[i], next: a[i + 1], at: (offset: number) => a[i + offset] }
}
// January 1, 2022 was a Saturday. Count days instead of asking the
// system clock or regenerating holidays from the statutes under test.
function businessEnd(end: string) {
  if (end < '2022-01-01' || end > '2027-12-31') return
  const a = dates()
  const origin = a.indexOf('2022-01-01')
  for (let i = a.indexOf(end); i >= origin && a[i] < '2028-01-01'; i++) {
    const day = a[i],
      md = day.slice(5)
    if ((i - origin) % 7 >= 2 && md > '01-03' && md < '12-29' && !Object.hasOwn(cabinet.days, day)) return day
  }
}
const span = '2019-07-01'
const knownTo = '2029-12-31'
const source = '日付をうるう年規則から列挙し、月末から月末、他は翌月以降の同日と月末の早い方を使って検算。'
const holiday = '2022〜2027年の内閣府の休日データ、曜日と年末年始から繰延べを照合。'
export const successionSuites: Suite[] = [
  {
    rule: 'renounce',
    method: '2019年7月〜2029年末の全ての日に知った場合の3か月。' + source,
    generate(p) {
      for (const { day, next } of days(span, knownTo))
        p({ ...standard, known: day }, 'calculated', { first: next, end: afterEvent(day, 3) })
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'legitime',
    method:
      '2019年7月〜2029年末の開始日ごとに、前日から10年後までの認識日を抽出。1年と10年の先後と一致を照合。' +
      source,
    generate(p) {
      for (const { day: opened, at } of days(span, knownTo)) {
        const longEnd = afterEvent(opened, 120)
        for (const n of [-1, 0, 1, 365, 3285, 3286, 3287, 3288, 3289, 3653]) {
          const discovered = at(n),
            f = { ...standard, opened, discovered }
          if (n < 0) {
            p(f, 'invalid')
            continue
          }
          const shortEnd = afterEvent(discovered, 12)
          p(f, 'calculated', { shortEnd, longEnd, end: [shortEnd, longEnd].sort()[0] })
        }
      }
      p({ ...standard, opened: '2019-06-30', discovered: '2026-02-01' }, 'review')
      p({ applicability: 'review' }, 'review')
    },
  },
  ...(['lastreturn', 'estatefile'] as const).map(
    (rule): Suite => ({
      rule,
      method: '2019年7月〜2029年末の各日で申告と納付の期限を検査。' + source + holiday,
      generate(p) {
        for (const { day: known, next: first } of days(span, knownTo)) {
          const end = afterEvent(known, rule === 'lastreturn' ? 4 : 10)
          const adjusted = businessEnd(end)
          if (adjusted) p({ ...standard, known }, 'calculated', { first, end, adjusted })
          else p({ ...standard, known }, 'review')
        }
        p({ applicability: 'review' }, 'review')
      },
    }),
  ),
  {
    rule: 'giftfile',
    method: '2021〜2026年の全対象年。翌年2月1日の始期、3月15日の期限と週末の繰延べを照合。',
    generate(p) {
      const ends = [15, 15, 15, 17, 16, 15]
      for (const [n, d] of ends.entries()) {
        const y = 2022 + n
        p({ ...standard, givenYear: y - 1 }, 'calculated', {
          first: key(y, 2, 1),
          end: key(y, 3, 15),
          adjusted: key(y, 3, d),
        })
      }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'landheir',
    method:
      '義務化・経過措置と2つの認識日の先後を照合。2019年7月〜2029年末の各日とその前後から抽出。' + source,
    generate(p) {
      for (const { day, at, next } of days(span, knownTo)) {
        const v =
          day < '2024-04-01'
            ? { first: '2024-04-01', end: '2027-03-31' }
            : { first: next, end: afterEvent(day, 36) }
        for (const other of [day, at(-1), at(-60), '1970-01-01']) {
          p({ ...standard, known: other, acquired: day }, 'calculated', v)
          if (other !== day) p({ ...standard, known: day, acquired: other }, 'calculated', v)
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'landdivide',
    method:
      '法定相続分による登記と相続人申告登記の各場合について、2019年7月〜2029年末の分割日と施行日を照合。' +
      source,
    generate(p) {
      for (const { day: divided, next } of days(span, knownTo)) {
        const share = { divided, applicability: 'share' },
          notice = { divided, applicability: 'notice' }
        if (divided < '2024-04-01') {
          p(share, 'calculated', { first: '2024-04-01', end: '2027-03-31' })
          p(notice, 'invalid')
        } else {
          const v = { first: next, end: afterEvent(divided, 36) }
          p(share, 'calculated', v)
          p(notice, 'calculated', v)
        }
      }
      p({ applicability: 'review' }, 'review')
    },
  },
  {
    rule: 'landname',
    method: '2019年7月〜2029年末の変更日について施行日前の経過措置と2年の期間を照合。' + source,
    generate(p) {
      for (const { day: changed, next } of days(span, knownTo))
        p(
          { ...standard, changed },
          'calculated',
          changed < '2026-04-01'
            ? { first: '2026-04-01', end: '2028-03-31' }
            : { first: next, end: afterEvent(changed, 24) },
        )
      p({ applicability: 'review' }, 'review')
    },
  },
  ...['movein', 'movewithin', 'household'].map(
    (rule): Suite => ({
      rule,
      method: '2019年7月〜2029年末の全日について、異動日の翌日と14日目を暦の日付一覧で照合。',
      generate(p) {
        for (const { day: occurred, next, at } of days(span, knownTo))
          p({ ...standard, occurred }, 'calculated', { first: next, end: at(14) })
        p({ applicability: 'review' }, 'review')
      },
    }),
  ),
  {
    rule: 'moveout',
    method: '2020〜2029年の全転出日で前後15日の届出と比較。当日なら時刻を確認するまで保留。',
    generate(p) {
      for (const { day: leaving, at } of days('2020-01-01', knownTo))
        for (let n = -15; n <= 15; n++)
          p(
            { ...standard, leaving, submitted: at(n) },
            n < 0 ? 'met' : n > 0 ? 'unmet' : 'review',
            n === 0 ? {} : { advance: n < 0 ? 1 : 0 },
          )
      p({ applicability: 'review' }, 'review')
    },
  },
]
