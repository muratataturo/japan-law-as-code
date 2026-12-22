import type { Suite } from './scenarios.ts'

// Independent expected values. Quotient and remainder avoid floating point,
// and the number of days in each month is not read from the implementation.
function amounts(base: number) {
  const whole = Math.trunc(base / 5),
    remainder = base % 5
  const benefit = 3 * whole + [0, 0, 1, 1, 2][remainder]
  return { benefit, addition: whole, perDay: benefit + whole }
}
const incidents = ['work', 'commute', 'unsure']
const answers = ['full', 'part', 'unsure']
export const accidentSuites: Suite[] = [
  {
    rule: 'acccover',
    method: '就労区分と負傷原因を全組み合わせで照合。業務と設備、私的行為と不明を区別する。',
    generate(p) {
      for (const workerCase of ['employee', 'part', 'unsure']) {
        for (const injuryCause of ['task', 'site', 'private', 'unsure']) {
          const f = { workerCase, injuryCause }
          if ([workerCase, injuryCause].includes('unsure')) p(f, 'review')
          else if (['task', 'site'].includes(injuryCause)) p(f, 'met', { related: 1 })
          else p(f, 'unmet', { related: 0 })
        }
      }
      p({ workerCase: 'unsure' }, 'review')
    },
  },
  {
    rule: 'commuteway',
    method: '通勤との関係と事故時の状況の判定表。前提が決まれば寄り道の追加入力が要らない条件も確認。',
    generate(p) {
      const stops = ['direct', 'minor', 'returning', 'during', 'private', 'unsure']
      for (const [journey, pattern] of [
        ['ordinary', '+++--?'],
        ['business', '------'],
        ['other', '------'],
        ['unsure', '??????'],
      ]) {
        for (const [i, stop] of stops.entries()) {
          const f = { journey, stop },
            flag = pattern[i]
          if (flag === '?') p(f, 'review')
          else p(f, flag === '+' ? 'met' : 'unmet', { onRoute: Number(flag === '+') })
        }
      }
      p({ journey: 'business' }, 'unmet', { onRoute: 0 })
      p({ journey: 'unsure' }, 'review')
    },
  },
  {
    rule: 'accmed',
    method: '労災指定の有無と業務・通勤の4様式を照合。健康保険から切替えの場合は数値や様式を確定しない。',
    generate(p) {
      const papers = [
        ['第5号', '第7号（1）'],
        ['第16号の3', '第16号の5（1）'],
      ]
      for (const [i, incident] of incidents.entries())
        for (const [j, careSite] of ['designated', 'other', 'mistaken', 'unsure'].entries()) {
          const f = { incident, careSite },
            form = papers[i]?.[j]
          if (form) p(f, 'calculated', { form, direct: Number(j === 0) })
          else p(f, 'review')
        }
    },
  },
  {
    rule: 'accdays',
    method:
      '全365日数、業務・通勤と前提不足、日数のみと金額試算。日ごとに待期か保険対象かを数え、日額の5通りの余りと上限まで検査。',
    generate(p) {
      let waiting = 0,
        paid = 0
      for (let lostDays = 1; lostDays <= 365; lostDays++) {
        if (lostDays < 4) waiting++
        else paid++
        for (const incident of incidents) {
          for (const absence of answers) {
            const f = { incident, absence, lostDays }
            if (incident === 'unsure' || absence !== 'full') {
              p(f, 'review')
              p({ ...f, payment: 'amount', dailyBasis: 6522 }, 'review')
              continue
            }
            const period = { waiting, paid, company: incident === 'commute' ? 0 : waiting }
            if (!paid) p(f, 'calculated', period)
            else p(f, 'missing')
            p({ ...f, payment: 'count' }, 'calculated', period)
            for (const dailyBasis of [
              4350, 4351, 6520, 6521, 6522, 6523, 6524, 7900, 9999, 10000, 10000000,
            ]) {
              const money = amounts(dailyBasis)
              p(
                { ...f, payment: 'amount', dailyBasis },
                'calculated',
                paid ? { ...period, ...money, subtotal: money.perDay * paid } : period,
              )
            }
          }
        }
      }
      for (let d = -100; d <= 0; d++) p({ incident: 'work', absence: 'full', lostDays: d }, 'invalid')
      p({ incident: 'work', absence: 'part' }, 'review')
      p({ incident: 'unsure' }, 'review')
      p({ incident: 'work', absence: 'full', lostDays: 3, dailyBasis: 0 }, 'invalid')
    },
  },
  {
    rule: 'accpay',
    method:
      '4,350円から12万円まで1円刻みで、基礎日額を5で割った商と余りから60％と20％の合計を検算。待期中や一部就労を区別する。',
    generate(p) {
      for (let dailyBasis = 0; dailyBasis <= 120000; dailyBasis++) {
        const f = { benefitDay: 'eligible', dailyBasis }
        if (dailyBasis < 4350) p(f, 'invalid')
        else p(f, 'calculated', amounts(dailyBasis))
      }
      for (const dailyBasis of [4350, 6522, 26500, 10000000]) {
        p({ benefitDay: 'waiting', dailyBasis }, 'calculated', { benefit: 0, addition: 0, perDay: 0 })
        p({ benefitDay: 'special', dailyBasis }, 'review')
        p({ benefitDay: 'unsure', dailyBasis }, 'review')
      }
      p({ benefitDay: 'waiting' }, 'calculated', { benefit: 0, addition: 0, perDay: 0 })
    },
  },
  {
    rule: 'accbase',
    method: '2026年8～12月の直前3暦月の日数を暦から数え、最低保障額と公的設例の前後を1円刻みで再計算する。',
    generate(p) {
      for (let injuryMonth = 8; injuryMonth <= 12; injuryMonth++) {
        const calendarDays =
          (Date.UTC(2026, injuryMonth - 1, 1) - Date.UTC(2026, injuryMonth - 4, 1)) / 86400000
        const check = (priorWages: number) => {
          const rounded = 1 + Math.trunc((priorWages - 1) / calendarDays)
          p({ wageCase: 'standard', injuryMonth, priorWages }, 'calculated', {
            calendarDays,
            rounded,
            basis: priorWages > 4350 * calendarDays ? rounded : 4350,
          })
        }
        for (const base of [4350 * calendarDays, 600000]) for (let d = -2500; d <= 2500; d++) check(base + d)
        for (const x of [1, 900000000]) check(x)
      }
      for (const wageCase of ['other', 'unsure']) p({ wageCase }, 'review')
      for (let m = 0; m < 8; m++) p({ wageCase: 'standard', injuryMonth: m, priorWages: 600000 }, 'invalid')
    },
  },
  {
    rule: 'acccharge',
    method:
      '日雇特例の100円、通常の200円と実費の境界を費用1〜500円で検査。第三者行為、負担済み、未受給なら個別の区分を尋ねない。',
    generate(p) {
      for (const firstPayment of ['both', 'outside', 'third', 'settled', 'unsure']) {
        for (const workerHealth of ['regular', 'special', 'unsure']) {
          for (let careTotal = 1; careTotal <= 500; careTotal++) {
            const f = { firstPayment, workerHealth, careTotal }
            if (['outside', 'third', 'settled'].includes(firstPayment)) p(f, 'calculated', { deduction: 0 })
            else if ([firstPayment, workerHealth].includes('unsure')) p(f, 'review')
            else {
              const limit = workerHealth === 'regular' ? 200 : 100
              p(f, 'calculated', { limit, deduction: careTotal < limit ? careTotal : limit })
            }
          }
        }
      }
      p({ firstPayment: 'third' }, 'calculated', { deduction: 0 })
      p({ firstPayment: 'both', workerHealth: 'unsure' }, 'review')
    },
  },
  {
    rule: 'accclaim',
    method: '同じ死亡日から数える遺族給付と葬祭料を含めて、請求の種類ごとの年数と起算点を照合。',
    generate(p) {
      const death = '被災労働者が亡くなった日の翌日'
      for (const [claimType, years, from] of [
        ['absence', 2, '賃金を受けない日ごとの翌日'],
        ['survivors', 5, death],
        ['funeral', 2, death],
        ['nursing', 2, '介護を受けた月の翌月1日'],
        ['disability', 5, '傷病が治った日（症状固定を含む）の翌日'],
        ['care', 2, '療養費を支出した日ごとの翌日'],
      ] as const)
        p({ claimType }, 'calculated', { years, from })
      p({ claimType: 'unsure' }, 'review')
      p({ claimType: 'death' }, 'calculated', { funeral: 2, survivors: 5 })
      p({ claimType: 'treatment' }, 'calculated', { care: 2, absence: 2 })
      p({ claimType: 'all' }, 'calculated', {
        care: 2,
        absence: 2,
        disability: 5,
        survivors: 5,
        funeral: 2,
        nursing: 2,
      })
    },
  },
  {
    rule: 'accassist',
    method: '事業主の証明拒否、加入未手続、退職後の請求と、本人が手続できない場合の助力を区別。',
    generate(p) {
      for (const difficulty of ['refused', 'unregistered', 'retired'])
        p({ difficulty }, 'calculated', { claim: 1 })
      p({ difficulty: 'assistance' }, 'calculated', { support: 1 })
      p({ difficulty: 'unsure' }, 'review')
    },
  },
  {
    rule: 'injuryreport',
    method:
      '12か月と休業0〜3,650日の組み合わせで報告の有無、遅滞なく報告、四半期の翌月末と年越しを確認。死亡時は日数を問わない。',
    generate(p) {
      const monthTable = [4, 4, 4, 7, 7, 7, 10, 10, 10, 1, 1, 1]
      for (let occurredMonth = 1; occurredMonth <= 12; occurredMonth++) {
        const month = monthTable[occurredMonth - 1]
        for (let awayDays = 0; awayDays <= 3650; awayDays++) {
          const f = { reportCase: 'injury', occurredMonth, awayDays }
          if ([1, 2, 3].includes(awayDays))
            p(f, 'calculated', { timing: 'quarter', month, nextYear: Number(month === 1) })
          else p(f, 'calculated', { timing: awayDays ? 'prompt' : 'none' })
        }
      }
      p({ reportCase: 'death' }, 'calculated', { timing: 'prompt' })
      p({ reportCase: 'unsure' }, 'review')
    },
  },
]
