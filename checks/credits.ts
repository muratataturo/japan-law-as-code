import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
// Independent cases by period, from the two diagrams published by the police.
// Keep only distinct reachable inputs. Missing or stale facts are checked separately.
export const creditsSuites: Suite[] = [
  {
    rule: 'pointcarry',
    source: 'checks/credits.ts',
    method:
      '前回の1〜5点と今回の1〜5点の全組に、前後の各期間を当てる。警視庁の2つの条件の該当と非該当、期間不明、古い入力の残存を検査。',
    generate(check) {
      check({ creditGoal: 'guide' }, 'calculated', { carryReason: 'conditions' })
      for (const creditGoal of ['prior', 'pair']) {
        const pair = creditGoal === 'pair'
        for (const creditScope of ['special', 'break']) {
          check({ creditGoal, creditScope }, 'review')
          check({ creditGoal, creditScope, creditAfter: 'year' }, 'invalid')
        }
        const start = { creditGoal, creditScope: 'simple' }
        check(start, 'missing')
        check({ ...start, creditAfter: 'unknown' }, 'review')
        for (const creditAfter of ['early', 'middle', 'year']) {
          const oldScores = !pair && creditAfter !== 'middle' ? [0] : [1, 2, 3, 4, 5]
          for (const old of oldScores) {
            const beforeOptions =
              creditAfter === 'middle' && [1, 2, 3].includes(old) ? ['clear', 'short', 'unknown'] : ['']
            for (const before of beforeOptions) {
              const f: Facts = { ...start, creditAfter }
              if (old) f.creditOld = old
              if (before) f.creditBefore = before
              if (before === 'unknown') {
                check(f, 'review')
                check({ ...f, creditNew: 1 }, 'invalid')
                continue
              }
              const carryReason = (
                { early: 'add', middle: before === 'clear' ? 'quarter' : 'add', year: 'year' } as Record<
                  string,
                  string
                >
              )[creditAfter]
              if (!pair) {
                check(f, carryReason === 'add' ? 'met' : 'unmet', { carryReason })
                check({ ...f, creditNew: 2 }, 'invalid')
              } else {
                check(f, 'missing')
                for (const creditNew of [1, 2, 3, 4, 5]) {
                  const creditTotal = carryReason === 'add' ? creditNew + old : creditNew
                  check({ ...f, creditNew }, 'calculated', {
                    carryReason,
                    creditTotal,
                    creditedOld: creditTotal - creditNew,
                  })
                }
                for (const creditNew of [-1, 0, 1.5, 6]) check({ ...f, creditNew }, 'invalid')
              }
            }
          }
        }
      }
    },
  },
  {
    rule: 'pointdoc',
    source: 'checks/credits.ts',
    method: '証明書の3用途、両方、返納後、未確認の全選択肢と入力の欠落・範囲外。',
    generate(check) {
      for (const creditRecord of ['current', 'history', 'both', 'clear'])
        check({ creditRecord }, 'calculated', { pointCertificate: creditRecord })
      for (const creditRecord of ['returned', 'other']) check({ creditRecord }, 'review')
      check({}, 'missing')
      check({ creditRecord: 'none' }, 'invalid')
    },
  },
  {
    rule: 'pointnotice',
    source: 'checks/credits.ts',
    method:
      '施行規則第8条の表にある2区分と累積1〜99点を全件照合。前歴2回以上、名称不明、対象と対象外の境界、不要欄も確認。',
    generate(check) {
      const creditNotice = 'case'
      for (const [creditHistory, targets] of [
        ['none', [4, 5]],
        ['once', [2, 3]],
      ] as const) {
        const f = { creditNotice, creditHistory }
        for (let noticeTotal = 1; noticeTotal <= 99; noticeTotal++)
          check({ ...f, noticeTotal }, targets.some((v) => v === noticeTotal) ? 'met' : 'unmet', {
            noticeBasis: creditHistory,
            noticeFrom: targets[0],
            noticeTo: targets[1],
          })
        check(f, 'missing')
        for (const noticeTotal of [0, 100, 1.1, '3']) check({ ...f, noticeTotal }, 'invalid')
      }
      check({ creditNotice, creditHistory: 'more' }, 'unmet', { noticeBasis: 'outside' })
      check({ creditNotice, creditHistory: 'unknown' }, 'review')
      for (const k of ['letter', 'list']) {
        check({ creditNotice: k }, 'calculated', { noticeBasis: k })
        check({ creditNotice: k, noticeTotal: 3 }, 'invalid')
      }
      check({ creditNotice: 'unsure' }, 'review')
    },
  },
]
