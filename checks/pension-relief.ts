import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
const source = 'checks/pension-relief.ts'
const members: Suite = {
  source,
  rule: 'penrelief',
  method:
    '加入と支払の6区分、年齢4区分、世帯5区分、失業資料4区分を未入力も含めて直積。別の世帯主の所得は納付猶予で除外。変更前の不要な情報を含む組み合わせも検査。',
  generate(check) {
    const screens: Record<string, [string, string]> = {
      solo: ['solo', 'solo'],
      head: ['head', 'solo'],
      pair: ['pair', 'pair'],
      three: ['three', 'pair'],
    }
    for (const c of ['first', 'study', 'voluntary', 'paid', 'employee', 'other', ''])
      for (const a of ['young', 'middle', 'senior', 'other', ''])
        for (const h of ['solo', 'head', 'pair', 'three', 'other', ''])
          for (const j of ['job', 'pending', 'usual', 'other', '']) {
            const f: Facts = {}
            if (c) f.reliefClass = c
            if (a) f.reliefAge = a
            if (h) f.reliefFamily = h
            if (j) f.reliefJob = j
            if (
              !c ||
              (c === 'first' && (!a || (a !== 'other' && (!h || (h !== 'other' && !j))))) ||
              (c === 'study' && !j)
            ) {
              check(f, 'missing')
              continue
            }
            if (c === 'study') {
              if (a || h) check(f, 'invalid')
              else if (j === 'other') check(f, 'review')
              else check(f, 'calculated', { path: 'study', familyKey: 'solo', waitKey: 'off', evidence: j })
            } else if (c === 'first') {
              if ((a === 'other' && (h || j)) || (h === 'other' && j)) check(f, 'invalid')
              else if ([a, h, j].includes('other')) check(f, 'review')
              else {
                const [familyKey, wait] = screens[h]
                const ok = ['young', 'middle'].includes(a)
                check(f, 'calculated', {
                  path: ok ? 'both' : 'exempt',
                  familyKey,
                  waitKey: ok ? wait : 'off',
                  evidence: j,
                })
              }
            } else if (a || h || j) check(f, 'invalid')
            else if (c === 'other') check(f, 'review')
            else check(f, 'unmet', { path: c })
          }
  },
}
const two = (n: number) => String(n).padStart(2, '0')
const stamp = (y: number, m: number, d: number) => y + '-' + two(m) + '-' + two(d)
const end = (y: number, m: number) =>
  m === 2 ? (y % 4 === 0 ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31
function* dates() {
  for (let y = 2022; y <= 2029; y++)
    for (let m = 1; m <= 12; m++)
      for (let d = 1; d <= 31; d++) yield { y, m, d, key: stamp(y, m, d), exists: d <= end(y, m) }
}
const span: Suite = {
  source,
  rule: 'penwindow',
  method:
    '2022～2029年の各月の1～31日を全て試す。月末の場合だけ離職月を初月にし、失業年の翌々年まで1か月ずつ進めて申請年度の数と総月数を集計。',
  generate(check) {
    for (const { y, m, d, key, exists } of dates())
      for (const reliefScheme of ['regular', 'study', 'other']) {
        const f = { reliefScheme, reliefLeft: key }
        if (!exists || reliefScheme === 'other') {
          check(f, 'invalid')
          continue
        }
        if (y === 2022 || y === 2029) {
          check(f, 'review')
          continue
        }
        const monthEnd = d === end(y, m),
          yearEnd = monthEnd && m === 12
        const nextY = y + (yearEnd ? 1 : 0),
          nextM = monthEnd ? (m % 12) + 1 : m
        const lost = stamp(nextY, nextM, monthEnd ? 1 : d + 1)
        let first = m - (monthEnd ? 0 : 1),
          iy = y
        if (first === 0) {
          first = 12
          iy--
        }
        const from = stamp(iy, first, 1)
        const boundary = reliefScheme === 'regular' ? 6 : 3
        let months = 0,
          years = 0
        while (true) {
          months++
          if (first === boundary) {
            years++
            if (iy === nextY + 2) break
          }
          if (++first === 13) {
            iy++
            first = 1
          }
        }
        check(f, 'calculated', { lost, from, until: stamp(iy, first, end(iy, first)), months, years })
      }
    check({ reliefScheme: 'other' }, 'review')
  },
}
const basis: Suite = {
  source,
  rule: 'penyear',
  method:
    '免除・猶予と学生納付特例で異なる年度表を2022～2029年の全月全日候補と照合。年度の初日と末日、参照する前年を検査。',
  generate(check) {
    const ordinary = [
      ['2023-07-01', '2024-06-30', 2022],
      ['2024-07-01', '2025-06-30', 2023],
      ['2025-07-01', '2026-06-30', 2024],
      ['2026-07-01', '2027-06-30', 2025],
    ] as const
    const students = [
      ['2023-04-01', '2024-03-31', 2022],
      ['2024-04-01', '2025-03-31', 2023],
      ['2025-04-01', '2026-03-31', 2024],
      ['2026-04-01', '2027-03-31', 2025],
      ['2027-04-01', '2028-03-31', 2026],
    ] as const
    for (const { key, exists } of dates())
      for (const reliefScheme of ['regular', 'study', 'other']) {
        const f = { reliefScheme, coveredDay: key }
        if (!exists || reliefScheme === 'other') check(f, 'invalid')
        else if (key < '2024-03-01' || key > '2027-06-30') check(f, 'review')
        else {
          const [from, until, incomeYear] = (reliefScheme === 'study' ? students : ordinary).find(
            ([a, b]) => a <= key && key <= b,
          )!
          check(f, 'calculated', { from, until, incomeYear })
        }
      }
    check({ reliefScheme: 'other' }, 'review')
  },
}
const calendar: Suite = {
  source,
  rule: 'penlimit',
  method:
    '年金機構の表と別に、土日・振替休日・年末年始を除いて納付期限を翌営業日へ、窓口と郵送の受理期限を直前の営業日へ移す。対象月中の全日候補で同じ日になるか照合。',
  generate(check) {
    // No library for holidays: for these twelve due dates, only the New Year
    // closure requires a skip beyond a weekend. Include adjacent New Year days.
    function adjust(y: number, m: number, d: number, step: number) {
      const value = new Date(Date.UTC(y, m - 1, d))
      while (
        [0, 6].includes(value.getUTCDay()) ||
        (value.getUTCMonth() === 0 && value.getUTCDate() <= 3) ||
        (value.getUTCMonth() === 11 && value.getUTCDate() === 31)
      ) {
        value.setUTCDate(value.getUTCDate() + step)
      }
      return value.toISOString().slice(0, 10)
    }
    for (const { key, exists, y, m } of dates()) {
      const f = { coveredDay: key }
      if (!exists) check(f, 'invalid')
      else if ((y === 2024 && m > 2) || (y === 2025 && m <= 2)) {
        const due = adjust(y, m + 2, 0, 1)
        const [yy, mm, dd] = due.split('-').map(Number)
        const anniversary = stamp(yy + 2, mm, dd)
        const receipt = adjust(yy + 2, mm, dd, -1)
        check(f, 'calculated', { due, anniversary, receipt })
      } else check(f, 'review')
    }
  },
}
export const pensionReliefSuites = [members, span, basis, calendar]
