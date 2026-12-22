import type { Suite } from './scenarios.ts'

// Use the alternate form (gross minus specified deductions) and an exhaustive
// table of the remaining allowance, independently of the production steps.
const offsets = (n: number) => Array.from({ length: 2 * n + 1 }, (_, i) => i - n)
const around = (base: number, n = 3) => offsets(n).map((delta) => base + delta)
export const filingSuites: Suite[] = [
  {
    rule: 'payfile',
    method:
      '年間2,000万円、他の所得20万円、控除後150万円の境界を別々に走査。2か所は他の所得を差し引いた残枠で照合し、控除を尋ねない分岐も検査。',
    generate(p) {
      for (const filingPay of [...around(20_000_000, 200), 1, 5_000_000]) {
        for (const filingOther of [0, 10_000, ...around(200_000, 40), 800_000]) {
          const facts = { filingPay, filingCase: 'one', filingOther }
          p(facts, 'calculated', { eligible: Number(!(filingPay >= 20_000_001 || filingOther >= 200_001)) })
        }
      }
      for (const filingPay of [...around(1_500_000, 5), ...around(1_800_000, 5), 20_000_000, 20_000_001]) {
        for (const filingOther of [0, 1, 50_000, 100_000, 199_999, 200_000, 200_001]) {
          const budget = 200_000 - filingOther
          for (const secondPay of new Set([
            0,
            1,
            30_000,
            150_000,
            200_000,
            200_001,
            250_000,
            ...around(budget, 5).filter((x) => x >= 0),
          ])) {
            for (const filingCredits of [
              0,
              1,
              300_000,
              500_000,
              ...around(filingPay - 1_500_000, 3).filter((x) => x >= 0),
            ]) {
              const full = { filingPay, filingCase: 'many', filingOther, secondPay, filingCredits }
              const ok =
                filingPay < 20_000_001 &&
                budget >= 0 &&
                (secondPay <= budget || filingPay - filingCredits <= 1_500_000)
              const answer = { eligible: Number(ok) }
              p(full, 'calculated', answer)
              if (filingPay <= 20_000_000 && filingPay > 1_500_000 && budget >= 0 && secondPay > budget) {
                p({ filingPay, filingCase: 'many', filingOther, secondPay }, 'missing')
              }
            }
          }
        }
      }
      for (const filingPay of around(20_000_000, 20))
        p({ filingPay }, filingPay > 20_000_000 ? 'calculated' : 'missing')
      for (const filingCase of ['review', 'special']) p({ filingCase }, 'review')
      for (const filingPay of [0, -1, 4.5, 10_000_000_001]) p({ filingPay }, 'invalid')
      p({ filingPay: 20_000_001, filingCredits: -1 }, 'invalid')
      p({ filingPay: 4_000_000, filingCase: 'one', secondPay: 500, filingOther: 0 }, 'invalid')
      p(
        {
          filingPay: 4_000_000,
          filingCase: 'many',
          secondPay: 4_000_001,
          filingOther: 100_000,
          filingCredits: 0,
        },
        'invalid',
      )
    },
  },
  {
    rule: 'pensionfile',
    method: '400万円と20万円それぞれの両側を1円ずつ走査。国内の対象、対象外の外国分、分類不明も区別。',
    generate(p) {
      for (const [i, filePension] of around(4_000_000, 100).entries()) {
        for (const [j, pensionOther] of around(200_000, 100).entries())
          p({ pensionKind: 'source', filePension, pensionOther }, 'calculated', {
            eligible: Number(Math.max(i, j) <= 100),
          })
        p({ pensionKind: 'source', filePension }, i <= 100 ? 'missing' : 'calculated')
      }
      p({ pensionKind: 'abroad' }, 'calculated', { eligible: 0 })
      for (const pensionKind of ['review', 'unusual']) p({ pensionKind }, 'review')
      for (const n of [-1, 1.2, 10_000_000_001]) {
        p({ pensionKind: 'abroad', filePension: n }, 'invalid')
        p({ pensionKind: 'source', pensionOther: n }, 'invalid')
      }
      p({ filePension: 0 }, 'invalid')
    },
  },
  {
    rule: 'townfile',
    method: '所得税の提出状況4区分と所得・報告6区分を独立表で照合。支払報告未確認と申告済みを区別。',
    generate(p) {
      const table = ['000000', '0011..', '......', '......']
      for (const [i, localReturn] of ['sent', 'none', 'exception', 'review'].entries()) {
        for (const [j, localIncome] of [
          'onlypay',
          'onlypension',
          'side',
          'various',
          'unreported',
          'review',
        ].entries()) {
          const answer = table[i][j]
          if (answer === '.') p({ localReturn, localIncome }, 'review')
          else p({ localReturn, localIncome }, 'calculated', { separate: Number(answer) })
        }
      }
      p({ localReturn: 'none' }, 'missing')
      p({ localReturn: 'no' }, 'invalid')
    },
  },
  {
    rule: 'yearadjust',
    method: '12月調整の対象者と申告書の組合せ、給与上限の前後1,000円を各1円刻みで比較。',
    generate(p) {
      for (const [i, adjustPay] of around(20_000_000, 1000).entries()) {
        for (const [j, adjustSituation] of [
          'year',
          'joined',
          'separate',
          'retired',
          'disaster',
          'review',
        ].entries()) {
          for (const [k, adjustForm] of ['filed', 'missing', 'review'].entries()) {
            const a = i > 1000 ? '0' : ['10.', '10.', '000', '...', '...', '...'][j][k]
            if (a === '.') p({ adjustPay, adjustSituation, adjustForm }, 'review')
            else p({ adjustPay, adjustSituation, adjustForm }, 'calculated', { eligible: Number(a) })
          }
        }
      }
      p({ adjustPay: 20_000_001 }, 'calculated', { eligible: 0 })
      p({ adjustPay: 20_000_000 }, 'missing')
      p({ adjustPay: -1 }, 'invalid')
      p({ adjustForm: 'ok' }, 'invalid')
    },
  },
  {
    rule: 'onestop',
    method:
      '寄附先を1〜2,500団体で全走査。申告と申請の状況を組み合わせ、5団体以内でも判断できない場合を含める。',
    generate(p) {
      for (let recipients = 1; recipients <= 2500; recipients++) {
        for (const [i, filingRoute] of ['none', 'income', 'local', 'must', 'review'].entries()) {
          for (const [j, noticeState] of ['all', 'missing', 'mismatch', 'review'].entries()) {
            const row =
              recipients < 6
                ? ['1...', '0000', '0000', '0000', '....']
                : ['0000', '0000', '0000', '0000', '....']
            const x = row[i][j]
            if (x === '.') p({ recipients, filingRoute, noticeState }, 'review')
            else p({ recipients, filingRoute, noticeState }, 'calculated', { eligible: Number(x) })
          }
        }
      }
      p({ filingRoute: 'none', recipients: 5 }, 'missing')
      p({ filingRoute: 'none', recipients: 6 }, 'calculated', { eligible: 0 })
      for (const recipients of [-1, 0, 5.5, 2501]) p({ filingRoute: 'income', recipients }, 'invalid')
    },
  },
  {
    rule: 'sideprofit',
    method: '経費と結果から収入を逆算。赤字、ゼロ、20万円の直前と直後、他の所得区分を含める。',
    generate(p) {
      for (const sideCosts of [0, 1, 500, 10_000, 99_999, 100_000, 200_000, 800_000, 5_000_000]) {
        for (const amount of [...around(0, 500), ...around(200_000, 500)]) {
          if (sideCosts + amount >= 0)
            p({ sideKind: 'ordinary', sideSales: amount + sideCosts, sideCosts }, 'calculated', { amount })
        }
      }
      for (const sideKind of ['payroll', 'business', 'mixed', 'review']) p({ sideKind }, 'review')
      p({ sideKind: 'ordinary', sideSales: 0 }, 'missing')
      for (const sideCosts of [-1, 1.5, 10_000_000_001]) p({ sideKind: 'ordinary', sideCosts }, 'invalid')
    },
  },
  {
    rule: 'fileday',
    method:
      '2022〜2026年分の原則の期間と繰延べ後の期限を暦表から照合。還付申告や延長は通常の期限を出さない。',
    generate(p) {
      const ends = ['2023-03-15', '2024-03-15', '2025-03-17', '2026-03-16', '2027-03-15']
      for (const [i, adjusted] of ends.entries()) {
        const incomeYear = 2022 + i
        p({ incomeYear, returnKind: 'ordinary' }, 'calculated', {
          first: 2023 + i + '-02-16',
          end: 2023 + i + '-03-15',
          adjusted,
        })
        for (const returnKind of ['refund', 'special', 'review']) p({ incomeYear, returnKind }, 'review')
      }
      p({ returnKind: 'ordinary' }, 'missing')
      for (const incomeYear of [2021, 2027, 2025.5]) p({ returnKind: 'ordinary', incomeYear }, 'invalid')
    },
  },
]
