import type { Suite } from './scenarios.ts'
import { sheet } from './travel.ts'

// Hand-tabulated reduced fractions at each integer speed in the sloping interval.
// Each tuple specifies the largest whole percentage separately, without computing
// it from the law implementation or rounding a floating-point ratio.
type Expected = [string, number]
const basic: Expected[] = [
  ['2', 200],
  ['13/7', 185],
  ['12/7', 171],
  ['11/7', 157],
  ['10/7', 142],
  ['9/7', 128],
  ['8/7', 114],
  ['1', 100],
  ['6/7', 85],
  ['5/7', 71],
  ['4/7', 57],
  ['3/7', 42],
  ['2/7', 28],
  ['1/7', 14],
]
const cargo: Expected[] = [
  ['3', 300],
  ['39/14', 278],
  ['18/7', 257],
  ['33/14', 235],
  ['15/7', 214],
  ['27/14', 192],
  ['12/7', 171],
  ['3/2', 150],
  ['9/7', 128],
  ['15/14', 107],
  ['6/7', 85],
  ['9/14', 64],
  ['3/7', 42],
  ['3/14', 21],
]
function ratios(compare: boolean): Suite {
  return {
    rule: compare ? 'assistcheck' : 'assistlimit',
    method:
      '全整数速度1～200km/hと通常・リヤカー特例・種類未確認を組み合わせ、時速10～23kmは別表の既約分数を照合。' +
      (compare
        ? '0～301%の各整数と上端10000%で、手計算した許容最大%と比較。'
        : '時速24km以上では特例を問わずゼロ。'),
    generate(probe) {
      for (const assistKind of ['ordinary', 'trailer', 'review']) {
        for (let assistSpeed = 1; assistSpeed <= 200; assistSpeed++) {
          const row: Expected | undefined =
            assistSpeed > 23
              ? ['0', 0]
              : assistKind === 'review'
                ? undefined
                : (assistKind === 'trailer' ? cargo : basic)[Math.max(0, assistSpeed - 10)]
          const facts = { assistSpeed, assistKind }
          if (!compare) {
            if (row) probe(facts, 'calculated', { limit: row[0] + '倍' })
            else probe(facts, 'review')
            continue
          }
          for (const assistPercent of [...Array.from({ length: 302 }, (_, i) => i), 10000]) {
            const observation = { ...facts, assistPercent }
            if (row)
              probe(observation, 'calculated', {
                within: assistPercent > row[1] ? 0 : 1,
                limit: row[0] + '倍',
              })
            else probe(observation, 'review')
          }
        }
      }
    },
  }
}
export const mobilitySuites: Suite[] = [
  ratios(false),
  ratios(true),
  {
    rule: 'smallmotor',
    method:
      '4つの数値それぞれの下限・境界前後・上端を組み合わせる。機構不明時も一つでも数値が超過すれば基準外。',
    generate(probe) {
      const dimensions = [
        [1, 115, 189, 190, 191, 9999],
        [1, 46, 59, 60, 61, 9999],
        [1, 300, 599, 600, 601, 1000000],
        [1, 10, 19, 20, 21, 999],
      ]
      for (const [l, motorLength] of dimensions[0].entries())
        for (const [w, motorWidth] of dimensions[1].entries())
          for (const [r, motorWatts] of dimensions[2].entries())
            for (const [s, motorTop] of dimensions[3].entries())
              for (const motorGear of ['ready', 'manual', 'change', 'absent', 'review']) {
                const facts = { motorLength, motorWidth, motorWatts, motorTop, motorGear }
                if (Math.max(l, w, r, s) > 3) probe(facts, 'calculated', { qualifies: 0 })
                else if (motorGear === 'review') probe(facts, 'review')
                else probe(facts, 'calculated', { qualifies: +(motorGear === 'ready') })
              }
    },
  },
  {
    rule: 'smallage',
    method: '満0～130歳を1歳ずつ走査。年齢を満たしても区分が異なるか不明なら結論を保留。',
    generate(probe) {
      for (const smallClass of ['small', 'other', 'review'])
        for (let riderAge = 0; riderAge <= 130; riderAge++) {
          if (smallClass === 'small')
            probe({ smallClass, riderAge }, 'calculated', { eligible: riderAge > 15 ? 1 : 0 })
          else probe({ smallClass, riderAge }, 'review')
        }
    },
  },
  {
    rule: 'smallwalk',
    method: '表示と速度4通り・車体5通り・指定と指示4通り。個別の不適合と未確認を独立な表で検査。',
    generate(probe) {
      const body = ['ready', 'tow', 'remote', 'hard', 'review']
      const signs = ['yes', 'no', 'directed', 'review']
      // For a given light, row=body, column=designation. ? is an unresolved case.
      const negative = ['NNNN', 'NNNN', 'NNNN', 'NNNN', 'NNNN']
      const table = {
        limited: ['YNN?', 'NNNN', 'NNNN', 'NNNN', '?NN?'],
        faster: negative,
        dark: negative,
        review: ['?NN?', 'NNNN', 'NNNN', 'NNNN', '?NN?'],
      }
      for (const [slowMode, rows] of Object.entries(table))
        for (const [i, safeBody] of body.entries())
          for (const [j, walkPermit] of signs.entries()) {
            const outcome = rows[i][j]
            if (outcome === '?') probe({ slowMode, safeBody, walkPermit }, 'review')
            else probe({ slowMode, safeBody, walkPermit }, 'calculated', { permitted: +(outcome === 'Y') })
          }
    },
  },
  sheet(
    'pedaluse',
    '車両区分3通りと、ペダル・動力・惰性・押し歩き・不明の5通りを照合。',
    'pedalClass',
    'pedalMotion',
    ['human', 'motor', 'coast', 'push', 'review'],
    { licensed: 'YYY..', small: 'NNN..', review: '.....' },
    { Y: { driving: 1, licensed: 1 }, N: { driving: 1, licensed: 0 } },
  ),
]
