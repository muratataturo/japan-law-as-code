import type { Suite } from './scenarios.ts'

const source = 'checks/billing.ts'
const months: Suite = {
  source,
  rule: 'nhimonths',
  method: '4月始まりの12か月を列挙。加入以後、切替前の各月をひとつずつ拾い、転居・不明や未確認の地域を区別',
  generate(check) {
    const order = ['apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec', 'jan', 'feb', 'mar']
    const calendar = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3]
    for (const chargeTown of ['koto', 'taito', 'seta', 'nara', 'other']) {
      for (const chargeReason of ['employed', 'senior', 'full', 'other']) {
        for (const [start, chargeStart] of order.entries()) {
          for (const [stop, chargeStop] of [...order, ''].entries()) {
            const f = { chargeTown, chargeReason, chargeStart, ...(chargeStop ? { chargeStop } : {}) }
            if (
              chargeTown === 'other' ||
              chargeReason === 'other' ||
              (chargeReason === 'senior' && !['nara', 'koto'].includes(chargeTown))
            )
              check(f, 'review')
            else if (chargeReason !== 'full' && !chargeStop) check(f, 'missing')
            else if (chargeReason !== 'full' && start > stop) check(f, 'invalid')
            else {
              const due = calendar.filter((_, i) => i >= start && (chargeReason === 'full' || i < stop))
              check(f, 'calculated', {
                chargedMonths: due.length,
                ...(due.length ? { firstMonth: due[0], lastMonth: due[due.length - 1] } : {}),
              })
            }
          }
        }
      }
    }
  },
}
const bills: Suite = {
  source,
  rule: 'nhibill',
  method: '加入先、脱退届、残った世帯員を組み合わせ、不要な情報が入力されても他の判断に混ざらないことを検査',
  generate(check) {
    for (const noticeFor of ['job', 'senior', 'nara', 'other'])
      for (const filedExit of ['done', 'pending', 'unknown', ''])
        for (const familyNhi of ['none', 'remain', 'unknown', '']) {
          const f = { noticeFor, ...(filedExit ? { filedExit } : {}), ...(familyNhi ? { familyNhi } : {}) }
          if (noticeFor === 'other') check(f, 'review')
          else if (noticeFor !== 'senior' && !filedExit) check(f, 'missing')
          else if (noticeFor !== 'senior' && filedExit === 'unknown') check(f, 'review')
          else if (noticeFor === 'nara')
            check(f, 'calculated', {
              action: 'naraOctober',
              filingNeeded: Number(filedExit !== 'done'),
              lastMonth: 9,
            })
          else if (noticeFor === 'job' && filedExit === 'pending')
            check(f, 'calculated', { action: 'fileExit', filingNeeded: 1 })
          else if (!familyNhi) check(f, 'missing')
          else if (familyNhi === 'unknown') check(f, 'review')
          else
            check(f, 'calculated', {
              action: familyNhi === 'none' ? 'reconcile' : 'household',
              transition: noticeFor,
            })
        }
  },
}
const balances: Suite = {
  source,
  rule: 'nhibalance',
  method: '変更前後・充当・残額を1円単位で照合。少額の直積、限度額、同額とその前後、他の通知や未入力を確認',
  generate(check) {
    const sample = [
      ...Array.from({ length: 44 }, (_, n) => n),
      4999,
      5000,
      5001,
      29999,
      30000,
      30001,
      60000,
      80000,
      9999999,
      10000000,
      10000001,
      -1,
    ]
    for (const adjustedFee of sample)
      for (const receivedFee of sample)
        for (const oldDebt of [...sample, undefined]) {
          const f = {
            balanceScope: 'koto',
            adjustedFee,
            receivedFee,
            ...(oldDebt === undefined ? {} : { oldDebt }),
          }
          if ([adjustedFee, receivedFee, oldDebt ?? 0].some((v) => v < 0 || v > 10000000)) check(f, 'invalid')
          else if (adjustedFee >= receivedFee)
            check(f, 'calculated', { excess: 0, owing: adjustedFee - receivedFee })
          else if (oldDebt === undefined) check(f, 'missing')
          else {
            const excess = receivedFee - adjustedFee
            const total = adjustedFee + oldDebt
            const refund = receivedFee > total ? receivedFee - total : 0
            const remaining = total > receivedFee ? total - receivedFee : 0
            check(f, 'calculated', { excess, owing: 0, refund, remaining, applied: oldDebt - remaining })
          }
        }
    check({ balanceScope: 'other' }, 'review')
    check({ balanceScope: 'other', receivedFee: 4, adjustedFee: 1, oldDebt: 1 }, 'review')
  },
}
export const billingSuites = [months, bills, balances]
