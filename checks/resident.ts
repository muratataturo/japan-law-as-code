import type { Suite } from './scenarios.ts'

const standard = { applicability: 'standard' }
const review = { applicability: 'review' }

// Partition into complete blocks, then assign the remaining yen to instalment one.
// The implementation under test instead truncates each share before subtracting.
function quotient(total: number, periods: number, unit: number) {
  const carry = total % (periods * unit)
  const later = (total - carry) / periods
  return { total, periods, first: later + carry, later }
}
const common = (rule: 'resbill' | 'respay', periods: number, unit: number): Suite => ({
  rule,
  method:
    '通知年額100円〜300万円を100円刻みで走査。回数×端数単位で割った余りを初回だけに加算し、小額・1円差・上限も検査。',
  generate(p) {
    for (let annual = 100; annual <= 3000000; annual += 100) {
      const f = { ...standard, annual }
      if (annual < periods * unit) p(f, 'review')
      else p(f, 'calculated', quotient(annual, periods, unit))
      p({ ...standard, annual: annual - 1 }, 'invalid')
    }
    for (const annual of [50_200_300, 999999900, 1_000_000_000])
      p({ ...standard, annual }, 'calculated', quotient(annual, periods, unit))
    p({ ...standard, annual: 1_000_000_100 }, 'invalid')
    p(standard, 'missing')
    p({ ...review, annual: 50000 }, 'review')
  },
})

export const residentSuites: Suite[] = [
  {
    rule: 'resplace',
    method:
      '1901〜2099年度について前年末、元日、1月2日、年度初日、年末を対照。2025〜2027年は年間の全日付も照合。',
    generate(p) {
      for (let fiscal = 1901; fiscal <= 2099; fiscal++) {
        const cutoff = String(fiscal) + '-01-01'
        const incomeYear = fiscal - 1
        const start = Date.UTC(fiscal, 0, 1)
        const days = (Date.UTC(fiscal + 1, 0, 1) - start) / 86400000
        const offsets =
          fiscal >= 2025 && fiscal <= 2027
            ? Array.from({ length: days + 1 }, (_, i) => i - 1)
            : [-1, 0, 1, (Date.UTC(fiscal, 3, 1) - start) / 86400000, days - 1]
        for (const offset of offsets) {
          const moved = new Date(start + offset * 86400000).toISOString().slice(0, 10)
          p({ ...standard, fiscal, moved }, 'calculated', {
            cutoff,
            incomeYear,
            current: Number(offset <= 0),
          })
        }
      }
      p({ ...standard, fiscal: 2026, moved: '2025-02-29' }, 'invalid')
      p({ ...standard, fiscal: 2026 }, 'missing')
      p({ ...review, fiscal: 2026, moved: '2026-01-02' }, 'review')
    },
  },
  common('resbill', 4, 1000),
  common('respay', 12, 100),
  {
    rule: 'respension',
    method: '仮徴収済み合計と年税額を別々に変え、過大徴収、残額0、端数を10月に寄せる場合を検査。',
    generate(p) {
      for (let annual = 100; annual <= 600000; annual += 100) {
        for (const provisional of new Set([
          0,
          100,
          24000,
          99600,
          Math.round(annual / 200) * 100,
          annual - 100,
          annual,
          annual + 100,
        ])) {
          const f = { ...standard, annual, provisional }
          if (provisional > annual) p(f, 'review')
          else p(f, 'calculated', quotient(annual - provisional, 3, 100))
        }
      }
      p({ ...standard, annual: 54000, provisional: 1 }, 'invalid')
      p({ ...standard, annual: 54000 }, 'missing')
      p({ ...review, annual: 54000, provisional: 24000 }, 'review')
    },
  },
  {
    rule: 'resexit',
    method:
      '残額100〜100万円を100円刻みで設定。退職月・申出の別に5月末までの支払いを残額の1円前・同額・1円後で照合。',
    generate(p) {
      for (let balance = 100; balance <= 1000000; balance += 100) {
        for (const timing of ['winter', 'requested']) {
          for (const diff of [-1, 0, 1]) {
            p(
              { ...standard, balance, timing, payable: balance + diff },
              'calculated',
              diff === 1 ? { required: 1, lump: balance } : { required: 0, lump: 0 },
            )
          }
        }
      }
      for (const timing of ['absent', 'last']) p({ ...standard, timing }, 'unmet', { covers: 0 })
      p({ ...standard, timing: 'winter', balance: 100 }, 'missing')
      p({ ...standard, timing: 'winter', balance: 99, payable: 200 }, 'invalid')
      p({ ...standard, timing: 'review' }, 'review')
      p(review, 'review')
    },
  },
]
