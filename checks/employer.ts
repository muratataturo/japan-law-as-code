import type { Suite, Probe } from './scenarios.ts'
import cabinet from '../data/cabinet-holidays.json' with { type: 'json' }

// Precompute by ordinal date. This reference does not call the rule's date
// utilities, national holiday generator, or forward search for the next open day.
const ms = 86400000
const origin = Date.UTC(2022, 0, 1)
const limit = (Date.UTC(2028, 0, 1) - origin) / ms
const iso = (n: number) => new Date(origin + n * ms).toISOString().slice(0, 10)
const next: string[] = []
let upcoming = ''
for (let i = limit - 1; i >= 0; i--) {
  const day = iso(i)
  // Jan 1, 2022 was a Saturday. Mon..Fri are residues 2..6.
  if (i % 7 >= 2 && !(day in cabinet.days) && !/-(12-(29|30|31)|01-0[1-3])$/.test(day)) upcoming = day
  next[i] = upcoming
}

function office(p: Probe, basis: 'normal' | 'leaving' | 'lost' | 'other') {
  for (let i = 0; i < limit; i++) {
    const eventDay = iso(i),
      f = { basis, eventDay }
    if (basis === 'normal') {
      const y = +eventDay.slice(0, 4),
        m = +eventDay.slice(5, 7)
      const tenth = (Date.UTC(y, m, 10) - origin) / ms
      if (next[tenth]) p(f, 'calculated', { acquired: eventDay, nominal: iso(tenth), deadline: next[tenth] })
      else p(f, 'review')
    } else {
      const first = i + (basis === 'leaving' ? 2 : 1)
      const due = first + 9
      if (!next[due]) p(f, 'review')
      else {
        const dates = { firstDay: iso(first), nominal: iso(due), deadline: next[due] }
        if (basis === 'other') p(f, 'calculated', dates)
        else p(f, 'calculated', { ...dates, lost: iso(first - 1) })
      }
    }
  }
  p({ basis, eventDay: '2280-01-01' }, 'review')
  p({ basis: 'review', eventDay: '2026-03-31' }, 'review')
}
function social(p: Probe, basis: 'normal' | 'leaving' | 'lost') {
  // Include leap-century exceptions and a full sample of week / month / year transitions.
  for (const n of [
    1800, 1899, 1900, 1999, 2000, 2022, 2023, 2024, 2025, 2026, 2027, 2099, 2100, 2199, 2200,
  ]) {
    const last = (Date.UTC(n + 1, 0, 1) - origin) / ms
    for (let i = (Date.UTC(n, 0, 1) - origin) / ms; i < last; i++) {
      const offset = i + Number(basis === 'leaving')
      // Both the supplied day and the derived qualification date must lie
      // inside the civil-date domain. The illustrative fifth days may roll over.
      if (offset >= (Date.UTC(2201, 0, 1) - origin) / ms) {
        p({ basis, eventDay: iso(i) }, 'review')
        continue
      }
      p({ basis, eventDay: iso(i) }, 'calculated', {
        event: iso(offset),
        included: iso(offset + 4),
        excluded: iso(offset + 5),
      })
    }
  }
  p({ basis, eventDay: '1799-12-31' }, 'review')
  p({ basis, eventDay: '2201-01-01' }, 'review')
  p({ basis: 'review', eventDay: '2026-04-01' }, 'review')
}
function evidence(p: Probe) {
  for (let age = 0; age <= 130; age++)
    p({ request: 'decline', age }, 'calculated', { attach: Number(age >= 59) })
  for (const request of ['silent', 'want', 'after', 'filed', 'review']) {
    if (request === 'review') p({ request }, 'review')
    else if (request === 'after' || request === 'filed')
      p({ request }, 'calculated', { provide: Number(request === 'after') })
    else p({ request }, 'calculated', { attach: 1 })
    for (const age of [0, 18, 58, 59, 60, 75, 130]) p({ request, age }, 'invalid')
  }
}
export const employerSuites: Suite[] = [
  {
    rule: 'jobenter',
    method:
      '毎日の資格取得に対して翌月10日を別に生成。内閣府CSVと曜日・年末年始から逆順に作った開庁日表と照合。',
    generate: (p) => office(p, 'normal'),
  },
  {
    rule: 'jobexit',
    method: '退職日と喪失日の2経路を全日付で比較。1日目を定め、9を足して開庁日表を参照。',
    generate: (p) => {
      office(p, 'lost')
      office(p, 'leaving')
    },
  },
  {
    rule: 'jobshift',
    method: '転勤日を全日付で動かし、開庁日表に照合。同一事業所で不要な日付を指定すれば拒否。',
    generate: (p) => {
      office(p, 'other')
      p({ basis: 'same' }, 'unmet', { transfer: 0 })
      p({ basis: 'same', eventDay: '2026-04-01' }, 'invalid')
    },
  },
  {
    rule: 'jobletter',
    method: '本人が希望しないときの全年齢と、希望・明示なし・提出前後の表を照合。不要な年齢の混入を拒否。',
    generate: evidence,
  },
  {
    rule: 'hirein',
    method: '15年分の日付を通算日に置き換え、取得当日を数える場合と数えない場合の5日目を比較。',
    generate: (p) => social(p, 'normal'),
  },
  {
    rule: 'hireout',
    method: '退職と喪失の2経路。世紀末を含む15年分の暦日を通算日から逆算。',
    generate: (p) => {
      social(p, 'leaving')
      social(p, 'lost')
    },
  },
]
