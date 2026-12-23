import type { Probe, Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'

const groups = ['good', 'regular', 'first', 'violation', 'senior', 'unclear']
const terms = ['within', 'outside', 'unclear']
const locations = ['tokyo', 'other', 'unclear']
const holdings = ['paper', 'my', 'both', 'only', 'unclear']
const methods = ['venue', 'online', 'compare', 'unclear']
function flag(p: Probe, f: Facts, key: string, value: string) {
  if (value === '?') p(f, 'review')
  else p(f, value === '1' ? 'met' : 'unmet', { [key]: Number(value) })
}

export const lectureSuites: Suite[] = [
  {
    rule: 'lessonready',
    method:
      '通知区分6通り、時期・免許の状態6通り、一体化と連携4通り、電子証明書4通りを全て組み合わせる。途中で確認が終わる例も検査。',
    generate(p) {
      for (const [g, group] of groups.entries())
        for (const [t, timing] of ['open', 'early', 'applied', 'stop', 'expired', 'unclear'].entries())
          for (const [r, record] of ['linked', 'unlinked', 'paper', 'unclear'].entries())
            for (const [l, login] of ['valid', 'signing', 'expired', 'unclear'].entries()) {
              const table = ['11', '00', '00', '00', '00', '??']
              const row = table[t] + '000?'
              const check = row[g] !== '1' ? row[g] : ['11' + '0?', '0000', '0000', '????'][r][l]
              flag(p, { group, timing, record, login }, 'ready', check)
            }
      p({ group: 'first' }, 'unmet', { ready: 0 })
      p({ group: 'good', timing: 'stop' }, 'unmet', { ready: 0 })
      p({ group: 'regular', timing: 'open', record: 'paper' }, 'unmet', { ready: 0 })
    },
  },
  {
    rule: 'lessontime',
    method: '通知区分に対する通常の法定講習時間を分単位の期待値表と比較。高齢者と不明は保留。',
    generate(p) {
      for (const [i, group] of groups.entries()) {
        const minutes = [30, 60, 120, 120, null, null][i]
        if (minutes === null) p({ group }, 'review')
        else p({ group }, 'calculated', { minutes })
      }
    },
  },
  {
    rule: 'lessonafter',
    method: '本人確認を含む受講結果5通りと、受講後の引越し3通り。受講しただけで更新完了とは扱わない。',
    generate(p) {
      for (const [i, progress] of ['complete', 'paused', 'unconfirmed', 'other', 'unclear'].entries())
        for (const [j, moved] of ['yes', 'no', 'unclear'].entries())
          flag(p, { progress, moved }, 'completed', ['11?', '000', '???', '000', '???'][i][j])
      p({ progress: 'paused' }, 'unmet', { completed: 0 })
    },
  },
  {
    rule: 'lessonskip',
    method: '該当する講習・教育の区分と、満了日・申請日それぞれを基準にした6か月の内外・不明を交差させる。',
    generate(p) {
      for (const [i, prior] of ['senior', 'voluntary', 'approved', 'none', 'unclear'].entries())
        for (const [j, seniorTerm] of terms.entries())
          for (const [k, applicantTerm] of terms.entries()) {
            const grids = ['111000???', '10?10?10?', '10?10?10?', '000000000', '?????????']
            flag(p, { prior, seniorTerm, applicantTerm }, 'exempt', grids[i][j * 3 + k])
          }
      p({ prior: 'none' }, 'unmet', { exempt: 0 })
      p({ prior: 'approved', applicantTerm: 'within' }, 'met', { exempt: 1 })
    },
  },
  {
    rule: 'lessonfee',
    method:
      '更新窓口3通り、講習6区分、受け方4通り、更新後の保有形態等5通りの全組合せを警視庁の表から別に作った金額と比較。',
    generate(p) {
      // The amounts for each venue and holding are transcribed as a table
      // rather than recomputed from the rule's fee components.
      const totals = [
        [3350, 2600, 3450],
        [3650, 2900, 3750],
        [4250, 3500, 4350],
        [4250, 3500, 4350],
        [3050, 2300, 3150],
      ]
      for (const [a, place] of locations.entries())
        for (const [b, group] of groups.entries())
          for (const [c, method] of methods.entries())
            for (const [d, holding] of holdings.entries()) {
              const f = { place, group, method, holding }
              if (a || b >= 4 || c === 3 || d === 4 || (c === 1 && b >= 2)) {
                p(f, 'review')
                continue
              }
              const row = c === 1 ? 4 : b
              const expected: Facts = { lectureFee: [500, 800, 1400, 1400, 200][row] }
              if (d !== 3) {
                expected.renewalFee = [2850, 2100, 2950][d]
                expected.total = totals[row][d]
              }
              if (c === 2 && b < 2) {
                expected.onlineFee = 200
                expected.saving = [300, 600][b]
                if (d !== 3) expected.onlineTotal = totals[4][d]
              }
              p(f, 'calculated', expected)
            }
      p({ place: 'other' }, 'review')
      p({ place: 'tokyo', group: 'first', method: 'online' }, 'review')
    },
  },
]
