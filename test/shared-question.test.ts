import test from 'node:test'
import assert from 'node:assert/strict'
import { sharedExamples } from '../checks/shared-examples.ts'
import { checkVariants, variantInput } from '../checks/compound-variants.ts'
import { begin, planNotices, removeTopic } from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { giftWithIncome, differentRecipientNotice } from '../src/consult/plan/shared.ts'
import { suggestedGift } from '../src/consult/plan/gift.ts'
import { asksForSum } from '../src/consult/plan/tax-sum.ts'
const q = (i: number) => sharedExamples[i - 1].question
const read = (i: number) => variantInput(q(i))
const labels = (s: string) => topicsFor(s).topics.map((t) => t.id)

test('末尾が共通の税の質問。各金額を別々に読み、依頼がある場合だけ税額を合計する', () => {
  for (const [i, amount, sum] of [
    [1, 2000000, false],
    [2, 2000000, true],
    [4, 3000000, false],
    [8, 3000000, true],
  ] as const) {
    const result = read(i)
    assert.deepEqual(result.facts?.gift, {})
    assert.equal(result.gift, amount)
    assert.equal(result.sum, sum)
    assert.ok(checkVariants(q(i)).rows.every((r) => r.result.gift === amount && r.result.sum === sum))
  }
  assert.equal(read(1).facts?.income.taxable, 4000000)
  assert.equal(read(4).facts?.income.taxable, 6500000)
  assert.equal(read(2).facts?.salary.gross, 6000000)
  assert.equal(read(3).gift, null)
  assert.ok(read(3).notices?.some((n) => n.includes('月々の振込額')))
  assert.deepEqual(read(5).comparison, [50000000, 60000000])
  assert.equal(read(6).facts?.salary.gross, undefined)
  assert.equal(asksForSum('贈与200万円と課税所得400万円の税額の合計は？'), true)
  for (const text of [
    '贈与200万。年収600万の税金の合計は？',
    '課税所得400万円、贈与200万円。贈与の税金の合計は？',
    '課税所得400万円と贈与200万円の税金の合計は不要です。',
    '年収650万円の税金と贈与300万円の合計額は？',
    '課税所得400万円と贈与200万円を合わせた金額で税金はいくら？',
    '贈与200万と課税所得400万の税金から社会保険料を引いた合計は？',
    '課税所得400万円と贈与200万円と消費税の合計は？',
    '年収500万円と贈与200万円。税金をそれぞれ教えてください。',
    '課税所得400万円の贈与。税金の合計は？',
  ])
    assert.equal(asksForSum(text), false, text)
  for (const text of [
    '課税所得400万と贈与200万円の申告書。税金は？',
    '年収600万円、200万円の贈与を受けていません。税金は？',
    '贈与200万は相続時精算課税です。年収400万と併せて税額は？',
  ])
    assert.equal(giftWithIncome(text), undefined, text)
})

test('別人の所得、贈った側、非課税、複数の贈与、返済を贈与候補にしない', () => {
  for (const text of [
    '年収600万円で娘に200万円の贈与をした。税金は合計いくら？',
    '課税所得400万円と贈与200万円は別の人のものです。税金の合計は？',
    '年収600万円。友人へ200万円を贈与しました。所得税と贈与税の合計を教えて',
  ]) {
    assert.equal(suggestedGift(text), undefined, text)
    assert.equal(asksForSum(text), false, text)
    const r = begin(text)
    assert.equal(r.kind, 'plan')
    assert.ok(planNotices(r.plan).includes(differentRecipientNotice))
    assert.ok(!planNotices(removeTopic(r.plan, 'gift')).includes(differentRecipientNotice))
  }
  for (const text of [
    '課税所得400万円、贈与200万円と150万円。税金はいくら？',
    '年収600万円と贈与200万円。非課税です。',
    '給与年収600万円。父から200万円もらいましたが借金の返済でした。税金は？',
  ])
    assert.equal(suggestedGift(text), undefined, text)
  assert.equal(suggestedGift('年収600万。父に200万円もらいました。税金は？'), 2000000)
})

test('年休の付与と時季指定を分ける。昼休みの実績、最低賃金と未対応の残業代を区別する', () => {
  assert.deepEqual(read(13).facts, { leave: { period: 'weekly', days: 4 }, designation: {} })
  assert.equal(read(14).facts?.designation.credited, undefined)
  for (const text of [
    '有給は何日付いて、何日使えますか？',
    '有休は何日ついて、5日休む予定です',
    '有給は何日つきますか。週5日働いています。',
  ])
    assert.ok(!labels(text).includes('designation'), text)
  assert.deepEqual(read(17).facts, { wage: { hourly: 1200 }, break: { work: 540, rest: 30 } })
  assert.deepEqual(read(18).facts?.break, {})
  assert.ok(read(19).notices?.some((s) => s.includes('残業代')))
})
test('契約の種類、当事者、期限を取り違えない。制度外や事実不明の場合は確認する', () => {
  for (const i of [23, 24]) {
    assert.deepEqual(read(i).topics, ['cancellation', 'consumer-delay'])
    assert.ok(read(i).notices?.some((n) => n.includes('消費者契約')))
  }
  for (const text of [
    'ジムを退会します。違約金と家賃滞納の利息を教えて',
    'ジムの予約に遅れた。違約金と解約料は？',
    '法人契約でジムを退会します。違約金と会費の延滞金はいくら？',
  ])
    assert.ok(!labels(text).includes('consumer-delay'), text)
  assert.deepEqual(labels('ジムの会費を借金して払った。貸付利息と遅延損害金は？').sort(), [
    'damages',
    'interest',
  ])
  assert.deepEqual(read(25).facts, { interest: { rate: 2000 }, damages: { rate: 2400 } })
  assert.ok(read(21).notices?.some((n) => n.includes('個別確認')))
  assert.deepEqual(read(21).facts?.minor, {})
  assert.ok(!labels('未成年者ではない。18歳で契約しました。取り消せる？クーリングオフも？').includes('minor'))
  assert.ok(read(27).notices?.some((n) => n.includes('日付だけ')))
  assert.deepEqual(read(27).facts, { period: {}, 'court-day': {} })
  assert.ok(!labels('契約上の期限と民事裁判の期日が日曜の時は同じ？').includes('court-day'))
  assert.ok(!labels('解雇予告の期日と労働契約の期日について。日曜なら？').includes('period'))
})
