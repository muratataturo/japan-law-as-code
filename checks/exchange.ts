import type { Facts } from '../src/engine.ts'
import type { Suite } from './scenarios.ts'

const source = 'checks/exchange.ts'
const stay: Suite = {
  rule: 'swapstay',
  source,
  method: '0日から40000日までの全日数と通算90日の境界、免許・車種と証明の組合せを独立に検査',
  generate(check) {
    for (const swapPermit of ['domestic', 'provisional', 'nine', 'learner', 'ten', 'expired', 'unknown']) {
      for (const swapClass of ['first', 'different', 'second', 'unknown']) {
        for (const stayBasis of ['enough', 'short', 'unclear', 'count']) {
          const allowed = ['domestic', 'provisional', 'nine'].includes(swapPermit)
          const exact = stayBasis === 'count' && swapClass === 'first' && allowed
          const max = exact ? 40001 : 0
          for (let n = exact ? -1 : 0; n <= max; n++) {
            const f: Facts = { swapPermit, swapClass, stayBasis }
            if (stayBasis === 'count') f.stayDays = n
            if (n < 0 || n > 40000) check(f, 'invalid')
            else if (swapPermit === 'unknown') check(f, 'review')
            else if (!allowed) check(f, 'unmet', { covers: 0 })
            else if (swapClass === 'unknown') check(f, 'review')
            else if (swapClass !== 'first') check(f, 'unmet', { covers: 0 })
            else if (stayBasis === 'unclear') check(f, 'review')
            else {
              const met = stayBasis === 'enough' || (exact && n > 89)
              check(f, met ? 'met' : 'unmet', {
                covers: Number(met),
                ...(exact ? { confirmedDays: n, stayGap: n > 89 ? 0 : 90 - n } : {}),
              })
            }
          }
        }
      }
    }
  },
}
const confirm: Suite = {
  rule: 'swapcheck',
  source,
  method: '両方の免除対象28か国・地域と米国7州、インディアナ州、一覧外、発給地不明を免許歴と直積',
  generate(check) {
    const both =
      'is ie gb it au at nl ca kr gr ch se es si cz dk de nz no hu fi fr be pl pt mc lu tw oh or co va hi md wa'.split(
        ' ',
      )
    for (const swapIssuer of [...both, 'in', 'other', 'unknown']) {
      for (const k of ['', 'general', 'retry', 'previous', 'special', 'unknown']) {
        const f: Facts = { swapIssuer }
        if (k) f.swapSpecial = k
        if (both.includes(swapIssuer)) check(f, 'calculated', { knowledgeNeeded: 0, skillNeeded: 0 })
        else if (swapIssuer === 'unknown') check(f, 'review')
        else if (!k) check(f, 'missing')
        else if (k !== 'general') check(f, 'review')
        else check(f, 'calculated', { knowledgeNeeded: 1, skillNeeded: Number(swapIssuer !== 'in') })
      }
    }
  },
}
const marks: Suite = {
  rule: 'swapmarks',
  source,
  method: '両方・知識だけ・実技だけで全得点と範囲外、未入力の直積。知識未達時に技能の入力を求めない',
  generate(check) {
    for (const swapPart of ['both', 'knowledge', 'skill'])
      for (let a = -2; a <= 51; a++)
        for (let b = -2; b <= 101; b++) {
          const f: Facts = { swapPart }
          if (a !== -2) f.swapCorrect = a
          if (b !== -2) f.swapScore = b
          if (a === -1 || a > 50 || b === -1 || b > 100) check(f, 'invalid')
          else if (swapPart !== 'skill' && a === -2) check(f, 'missing')
          else if (swapPart !== 'skill' && a <= 44) check(f, 'unmet', { covers: 0, correctGap: 45 - a })
          else if (swapPart !== 'knowledge' && b === -2) check(f, 'missing')
          else if (swapPart !== 'knowledge' && b <= 69)
            check(f, 'unmet', {
              covers: 0,
              skillGap: 70 - b,
              ...(swapPart === 'both' ? { correctGap: 0 } : {}),
            })
          else
            check(f, 'met', {
              covers: 1,
              ...(swapPart !== 'skill' ? { correctGap: 0 } : {}),
              ...(swapPart !== 'knowledge' ? { skillGap: 0 } : {}),
            })
        }
  },
}
export const exchangeSuites = [stay, confirm, marks]
