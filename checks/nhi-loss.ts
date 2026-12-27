import type { Suite } from './scenarios.ts'
const source = 'checks/nhi-loss.ts'
const qualification: Suite = {
  source,
  rule: 'nhiloss',
  method:
    '4種類の書類・0～120歳・2桁90通り・加入先4通りを直積。区の対象表を番号ごとの辞書にし、不明・再加入・年齢による保留を照合',
  generate(check) {
    const reason: Record<number, string> = {
      11: 'specific',
      12: 'specific',
      21: 'specific',
      22: 'specific',
      23: 'justified',
      24: 'lossOutside',
      25: 'lossOutside',
      31: 'specific',
      32: 'specific',
      33: 'justified',
      34: 'justified',
      40: 'lossOutside',
      45: 'lossOutside',
      50: 'lossOutside',
      55: 'lossOutside',
    }
    for (const lossPaper of ['regular', 'waiting', 'excluded', 'none'])
      for (let lossAge = 0; lossAge < 121; lossAge++)
        for (let lossCode = 10; lossCode <= 99; lossCode++)
          for (const lossCover of ['member', 'work', 'back', 'other']) {
            const f = { lossPaper, lossAge, lossCode, lossCover }
            const group = reason[lossCode]
            if (lossPaper === 'waiting') check(f, 'review')
            else if (lossPaper !== 'regular')
              check(f, 'unmet', { group: lossPaper === 'none' ? 'lossNone' : 'lossExcluded' })
            else if (lossAge > 64) check(f, 'unmet', { group: 'lossOld' })
            else if (lossAge <= 14 || !group) check(f, 'review')
            else if (group === 'lossOutside') check(f, 'unmet', { group })
            else if (lossCover === 'work') check(f, 'unmet', { group: 'lossWork' })
            else if (lossCover === 'member') check(f, 'met', { group })
            else check(f, 'review')
          }
  },
}
const duration: Suite = {
  source,
  rule: 'nhispan',
  method:
    '2023〜2029年の各日と月の末日候補を列挙。2024、2028年のうるう日と年末、年度末を含め、翌月以降に3月を2回数える',
  generate(check) {
    const pad = (x: number) => String(x).padStart(2, '0')
    for (let y = 2023; y <= 2029; y++) {
      const lengths = [31, y === 2024 || y === 2028 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
      for (let m = 1; m <= 12; m++)
        for (let day = 1; day <= 31; day++) {
          const f = { lossDay: [y, pad(m), pad(day)].join('-') }
          if (day > lengths[m - 1]) {
            check(f, 'invalid')
            continue
          }
          if (y === 2023 || y === 2029) {
            check(f, 'review')
            continue
          }
          let first = m,
            lastYear = y
          if (day === lengths[m - 1] && ++first === 13) {
            first = 1
            lastYear++
          }
          const from = lastYear + '-' + pad(first) + '-01'
          let march = 0,
            months = 0
          for (let t = first; ; t++) {
            if (t > 12) {
              lastYear++
              t = 1
            }
            months++
            if (t === 3 && ++march === 2) break
          }
          check(f, 'calculated', { from, until: lastYear + '-03-31', months })
        }
    }
  },
}
const income: Suite = {
  source,
  rule: 'nhiincome',
  method:
    '前年の給与所得は10通りの末尾と上限までの金額を検査。令和7年の給与収入は各区間と4千円刻みの前後で控除額から逆算し、100分の30を銭単位で照合',
  generate(check) {
    const inputs = new Set([0, 1, 50000000, 330000000])
    for (const base of [650000, 651000, 1900000, 3600000, 6600000, 8500000])
      for (let d = -10; d <= 10; d++) inputs.add(base + d)
    for (let i = 0; i <= 8500000; i += 4000) for (let j = -1; j <= 1; j++) if (i + j >= 0) inputs.add(i + j)
    for (let i = 0; i < 1000; i++) for (let j = 0; j < 10; j++) inputs.add(330000 * i + j)
    for (const n of inputs) {
      const adjusted = (s: number) => ({ salary: s, adjustedSen: Number((BigInt(s) * 100n * 3n) / 10n) })
      check({ lossBasis: 'net', lossSalary: n }, 'calculated', adjusted(n))
      const f = { lossBasis: 'gross', lossWage: n }
      if (n > 8500000) {
        check(f, 'review')
        continue
      }
      const rounded = n - (n % 4000)
      const value =
        n <= 650999
          ? 0
          : n <= 1899999
            ? n - 650000
            : n <= 3599999
              ? rounded - ((rounded / 10) * 3 + 80000)
              : n <= 6599999
                ? rounded - (rounded / 5 + 440000)
                : n - 1100000 - Math.ceil(n / 10)
      check(f, 'calculated', adjusted(value))
    }
    check({ lossBasis: 'other' }, 'review')
  },
}
export const lossSuites = [qualification, duration, income]
