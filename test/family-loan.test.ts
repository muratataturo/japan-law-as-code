import test from 'node:test'
import assert from 'node:assert/strict'
import { begin, itemFor, planNotices, previewSalary, removeTopic } from '../src/consult/plan/index.ts'
import { proposeFollowUp, extendConsult } from '../src/consult/plan/followup.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { canGuideGift, suggestedGift } from '../src/consult/plan/gift.ts'
import { familyLoan, loanNotice } from '../src/consult/plan/family-transfer.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'

const intake = (q: string) => {
  const r = begin(q)
  assert.equal(r.kind, 'plan', q)
  return r.plan
}
test('親族からの借入れは返済実態の確認を促す。無利子という言葉だけでは利息上限の質問を足さない', () => {
  for (const q of [
    '父から借りた500万円に贈与税はかかる？',
    '父から500万円を借りました。無利子でも贈与扱い？',
    '親から500万円借りた場合と贈与された場合、贈与税はいくら違う？',
    '子供に無利子で500万円貸した場合、贈与になる？',
    '祖父からお金を借り入れたら贈与にあたりますか',
    '親から借りた100万円も課税される？',
    '年収5000万です。親から借りた100万円も課税される？',
    '祖父から500万円借りた。税金は？',
    '500万円を母から借りたら贈与になりますか？',
    '親子間の金銭貸借で贈与税は？',
  ]) {
    const p = intake(q)
    assert.deepEqual(confirmedInputs(p), [{ id: 'gift' }], q)
    assert.deepEqual(itemFor(p, 'gift').session.facts, {}, q)
    assert.ok(planNotices(p).includes(loanNotice), q)
    assert.equal(canGuideGift(q), false)
    assert.equal(suggestedGift(q), undefined)
  }
})

test('給与、利息の上限、遅延損害金と同時に尋ねても借入金を自動で贈与財産にしない', () => {
  const q = '父から500万借りた。給与年収700万円の所得税と家族から借りたお金の贈与税が気になります。'
  const p = intake(q)
  assert.deepEqual(itemFor(p, 'salary').session.facts, { gross: 7000000 })
  assert.deepEqual(itemFor(p, 'gift').session.facts, {})
  assert.ok(planNotices(p).includes(loanNotice))
  assert.ok(!planNotices(removeTopic(p, 'gift')).includes(loanNotice))
  const other = intake('父から500万円借りて無利子、贈与税と利息の上限、遅延損害金は？')
  assert.deepEqual(
    confirmedInputs(other)
      .map((x) => x.id)
      .sort(),
    ['damages', 'gift', 'interest'],
  )
  assert.deepEqual(itemFor(other, 'gift').session.facts, {})
  const pay = previewSalary(intake('年収5000万の税金は？'))
  const next = '親から500万円借りた。税金は？'
  const proposed = proposeFollowUp(pay, next)
  assert.equal(proposed.kind, 'topics')
  assert.deepEqual(proposed.added, ['gift'])
  assert.deepEqual(proposed.next.notices, [loanNotice])
  const add = extendConsult(pay, next, ['gift'])
  assert.equal(itemFor(add, 'salary'), itemFor(pay))
  assert.deepEqual(itemFor(add, 'gift').session.facts, {})
  assert.ok(planNotices(add).includes(loanNotice))
})

test('給与の税金、借入金の返済、銀行からの借入れ、家の賃借などと区別する', () => {
  for (const q of [
    '親から500万円借りた。年収750万円の所得税は？',
    '母からの借金100万、利息の上限は？',
    '親から借りた50万を返した。年収と税金は？',
    '家族から無利子で借りた',
    '親から300万円借りた',
  ]) {
    const x = topicsFor(q)
    assert.ok(!x.topics.some((t) => t.id === 'gift'), q)
    assert.ok(!x.notices.includes(loanNotice), q)
  }
  for (const q of [
    '親から贈与を受けた。銀行から借りたお金の利息は？',
    '親から家を借りた場合の期間は？',
    '母から本を借りました',
    '父から500万もらった。贈与税も教えて',
  ]) {
    assert.equal(familyLoan(q), undefined, q)
    assert.ok(!topicsFor(q).notices.includes(loanNotice), q)
  }
  assert.equal(suggestedGift('父から500万もらった。贈与税も教えて'), 5_000_000)
})
