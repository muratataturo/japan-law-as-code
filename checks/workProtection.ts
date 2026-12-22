import type { Suite } from './scenarios.ts'
import { sheet } from './travel.ts'

const cuts: Suite = {
  rule: 'wagecut',
  method:
    '整数除算の別計算。平均賃金1～30,000円の各1円と賃金総額の末尾0～9で両方の限度の前後各1円を交差。ゼロの組合せ・上端・範囲外も検査。',
  generate(probe) {
    function check(avgDaily: number, grossPeriod: number, largestCut: number, allCuts: number) {
      const facts = { cutScope: 'discipline', avgDaily, grossPeriod, largestCut, allCuts }
      if (allCuts < largestCut || (!largestCut && allCuts > 0)) return probe(facts, 'invalid')
      const singleLimit = Number(BigInt(avgDaily) / 2n)
      const totalLimit = Number(BigInt(grossPeriod) / 10n)
      const singleOver = largestCut > singleLimit ? largestCut - singleLimit : 0
      const totalOver = allCuts > totalLimit ? allCuts - totalLimit : 0
      probe(facts, singleOver + totalOver === 0 ? 'met' : 'unmet', {
        singleLimit,
        totalLimit,
        singleOver,
        totalOver,
      })
    }
    for (let daily = 1; daily <= 30000; daily++) {
      const gross = 30 * daily + (daily % 10)
      const first = Number(BigInt(daily) / 2n)
      const second = 3 * daily
      for (let single = Math.max(0, first - 1); single <= first + 1; single++)
        for (let total = second - 1; total <= second + 1; total++) check(daily, gross, single, total)
    }
    for (const a of [1, 2, 3, 9999, 10000, 99999999, 100000000])
      for (const g of [1, 9, 10, 11, 99999, 999999999, 1000000000])
        for (const v of [0, 1, 2, 3, 4999, 5000, 5001, 50000000, 50000001, 1000000000])
          for (const t of [
            0, 1, 2, 3, 4999, 5000, 5001, 9999, 10000, 10001, 100000000, 100000001, 1000000000,
          ])
            check(a, g, v, t)
    for (const cutScope of ['other', 'review']) {
      probe({ cutScope }, 'review')
      probe({ cutScope, avgDaily: 10000, grossPeriod: 300000, largestCut: 5001, allCuts: 30001 }, 'review')
    }
  },
}

export const workProtectionSuites: Suite[] = [
  cuts,
  sheet(
    'workpenalty',
    '労働契約に対する違約金・定額賠償・発生後の実損を区別。別契約・未確認を保留。',
    'breach',
    'damageTerm',
    ['fine', 'set', 'actual', 'review'],
    { labor: '110.', separate: '....', review: '....' },
    { 1: { prohibited: 1 }, 0: { prohibited: 0 } },
  ),
  sheet(
    'paydeduct',
    '賃金の一部控除と他の処理につき、法令・組合・代表者・協定の対象外・慣行・未確認の6通りを照合。',
    'deductKind',
    'deductBasis',
    ['law', 'union', 'representative', 'outside', 'none', 'review'],
    { part: '11100.', other: '......', review: '......' },
    { 1: { covered: 1 }, 0: { covered: 0 } },
  ),
  {
    rule: 'paycycle',
    method: '毎月・一定期日の2要件を独立に確認し、臨時・賞与等の例外と未確認を含む全24通りを検査。',
    generate(probe) {
      for (const payNature of ['ordinary', 'bonus', 'award', 'review']) {
        for (const [payPattern, row] of Object.entries({
          fixed: '11',
          skip: '01',
          window: '10',
          weekday: '10',
          neither: '00',
          review: '..',
        })) {
          const facts = { payNature, payPattern }
          if (payNature === 'review') probe(facts, 'review')
          else if (payNature === 'bonus' || payNature === 'award') probe(facts, 'calculated', { applies: 0 })
          else if (row === '..') probe(facts, 'review')
          else
            probe(facts, row === '11' ? 'met' : 'unmet', {
              applies: 1,
              monthly: Number(row[0]),
              fixed: Number(row[1]),
            })
        }
      }
    },
  },
  sheet(
    'exitproof',
    '退職時の法定5事項・その他・不明について請求の有無を全列挙。その他でも請求外の事項は記載不可。',
    'exitField',
    'itemRequest',
    ['yes', 'no', 'review'],
    {
      length: '10.',
      duties: '10.',
      position: '10.',
      wages: '10.',
      cause: '10.',
      other: '.0.',
      review: '...',
    },
    { 1: { include: 1 }, 0: { include: 0 } },
  ),
  {
    rule: 'dismissproof',
    method: '予告期間内の請求と退職事由を交差。退職後に初請求かつ在職中の組合せは矛盾として扱う。',
    generate(probe) {
      for (const [proofTiming, row] of Object.entries({
        notice: '110.',
        after: '!...',
        other: '....',
        review: '....',
      }))
        ['pending', 'dismissed', 'different', 'review'].forEach((proofExit, i) => {
          const facts = { proofTiming, proofExit }
          if (row[i] === '!') probe(facts, 'invalid')
          else if (row[i] === '.') probe(facts, 'review')
          else probe(facts, 'calculated', { required: Number(row[i]) })
        })
    },
  },
]
