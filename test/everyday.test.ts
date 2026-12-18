import test from 'node:test'
import assert from 'node:assert/strict'
import { everydayExamples } from '../checks/everyday-examples.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import {
  begin,
  confirm,
  respond,
  focusTopic,
  itemFor,
  planNotices,
  removeTopic,
} from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { suggestedGift } from '../src/consult/plan/gift.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'
import { asksForSum } from '../src/consult/plan/tax-sum.ts'
import { contractTerm } from '../src/consult/plan/calendar.ts'
import { progress } from '../src/consult/dialog.ts'

const q = (n: number) => everydayExamples[n - 1].question
function plan(text: string) {
  const v = begin(text)
  assert.equal(v.kind, 'plan', text)
  return v.plan
}
const labels = (text: string) =>
  topicsFor(text)
    .topics.map((t) => t.id)
    .sort()
const facts = (n: number, id: string) => itemFor(plan(q(n)), id).session.facts

test('追加30文。既存の歩合給ルールが扱う最低賃金を重ねて聞かない', () => {
  assert.equal(everydayExamples.length, 30)
  for (const example of everydayExamples) assert.ok(inspectQuestion(example).match, example.question)
  assert.deepEqual(labels(q(28)), ['break', 'wage-commission'])
  assert.deepEqual(facts(28, 'wage-commission'), {})
})

test('本人の額面年収を年金・他人・月額・複数の額面と区別。親からの受取と返金も区別する', () => {
  assert.deepEqual(salaryFacts(q(1)), { gross: 50000000 })
  assert.deepEqual(salaryFacts(q(29)), { gross: 5000000 })
  for (const text of [
    '株の配当の額面で年間5千万円。税金は？',
    '年金の額面で年間200万円です。税金は？',
    '年収は500万。年収にかかる税金は？いや年収700万なら？',
    '年収500万と年収600万の比較。年収にかかる税金は？',
    q(6),
  ])
    assert.deepEqual(salaryFacts(text), {}, text)
  assert.deepEqual(facts(6, 'gift'), {})
  assert.equal(suggestedGift(q(6)), 10000000)
  assert.equal(suggestedGift(q(5)), 2000000)
  assert.equal(asksForSum(q(5)), true)
  for (const text of [
    '給与年収500万、父に100万円返してもらった。税金は？',
    '給与年収500万、父に100万円もらったけれど、これは貸してた分の返金。税金は？',
    '月給60万円、母に200万贈与した。給与の税金と贈与税は？',
    '私の年収は500万円。父に100万円もらった人の税金も知りたい。',
    '年収が500万円。親と友人から200万と300万円ずつもらった。税金は？',
  ])
    assert.equal(suggestedGift(text), undefined, text)
  assert.deepEqual(labels('給与年収500万、父に100万円返してもらった。税金は？'), ['salary'])
})

test('休憩の実績、勤続期間、取得義務。週の回数を所定労働日数と決めず、希望する休みや出勤を義務にしない', () => {
  assert.deepEqual(facts(11, 'wage'), { hourly: 1200 })
  assert.deepEqual(facts(11, 'break'), { work: 420, rest: 30 })
  assert.deepEqual(facts(12, 'leave'), { months: 6 })
  assert.deepEqual(facts(12, 'designation'), {})
  for (const text of [
    '有給が年間5日しかありません。週に3日働いて何日付与されますか？',
    '週5日働くバイト、年休を年に5日休む予定です。何日付与？',
    '有給で年に5日は休みたい。休憩は何分？',
    '有給。会社が年に5日は出勤しろって言ってる。何日付与？',
  ]) {
    assert.ok(!labels(text).includes('designation'), text)
    const v = begin(text)
    if (v.kind === 'dialog') assert.notEqual(v.session.rule.id, 'designation')
  }
})

test('100万円を借り年利18%、遅れると年30%。別契約・複数の年率・月利・家賃などを一緒に確定しない', () => {
  const p = plan(q(17))
  assert.deepEqual(facts(17, 'interest'), { principal: 1000000, rate: 1800 })
  assert.deepEqual(facts(17, 'damages'), { principal: 1000000, rate: 3000 })
  const first = confirm(respond(respond(focusTopic(p, 'interest'), 'kind', 'single'), 'balance', 0))
  const both = confirm(respond(focusTopic(first, 'damages'), 'kind', 'private'))
  for (const [id, cap, excess] of [
    ['interest', 1500, 300],
    ['damages', 2190, 810],
  ] as const)
    assert.deepEqual(progress(itemFor(both, id).session).decision.values, { cap, excess })
  for (const text of [
    q(17).replace('年30％', '年30％か年35％'),
    q(17) + '別に銀行から50万円借りた。',
    '利息と遅延損害金。以前、友人から100万円借りた。今は返済済みです。',
  ]) {
    const p = plan(text)
    for (const id of ['interest', 'damages']) assert.deepEqual(itemFor(p, id).session.facts, {}, text)
  }
  const monthly = plan(q(17).replace('年30％', '月利3％'))
  for (const id of ['interest', 'damages'])
    assert.deepEqual(itemFor(monthly, id).session.facts, { principal: 1000000 })
  assert.ok(planNotices(monthly).some((m) => m.includes('月利')))
  for (const text of [
    '家賃が遅れたら年20%。借入金の利息の上限は？',
    q(17).replace('遅れたら', '荷物が遅れたら'),
  ]) {
    const v = plan(text)
    assert.equal(itemFor(v, 'interest').session.facts.rate, undefined, text)
    assert.equal(
      v.items.some((i) => i.session.rule.id === 'damages'),
      false,
    )
  }
})

test('控除の種類、消費者契約、未成年者の取消しは範囲を明示。テーマを外したら使わない注意を残さない', () => {
  for (const [n, id, word] of [
    [9, 'allowance', '控除の種類'],
    [20, 'consumer-delay', '消費者契約'],
    [30, 'minor', '返金'],
  ] as const) {
    const p = plan(q(n))
    assert.deepEqual(itemFor(p, id).session.facts, {})
    assert.ok(planNotices(p).some((t) => t.includes(word)))
    const dropped = removeTopic(p, id)
    if (n !== 20) assert.ok(!planNotices(dropped).some((t) => t.includes(word)))
  }
  assert.ok(!labels('ジムの予約に遅れた場合の違約金と退会費は？').includes('consumer-delay'))
  assert.ok(!labels('法人契約です。ジムの退会で違約金が掛かりますか？').includes('cancellation'))
  assert.deepEqual(labels('ジムの会費を借金して払った。貸付利息と遅延損害金は？'), ['damages', 'interest'])
  assert.ok(!labels('未成年の息子が参加する旅行の取消しとクーリングオフは？').includes('minor'))
  assert.deepEqual(facts(30, 'cooling'), { method: 'door' })
})

test('契約で指定された長さ以外の日時や取引慣習を補わない', () => {
  assert.deepEqual(facts(24, 'period'), { amount: 1, unit: 'months' })
  assert.deepEqual(facts(24, 'court-day'), {})
  assert.deepEqual(contractTerm('契約で指定された一か月の満了と民事訴訟の休日を確認したい'), {
    amount: 1,
    unit: 'months',
  })
  assert.deepEqual(contractTerm('契約で定めた3週間の末日が休日なら？'), { amount: 3, unit: 'weeks' })
  for (const text of [
    '契約で指定された1か月の満了と民事訴訟での2週間の期限を比べたい',
    '雇用契約で指定された1か月の満了が休日なら裁判になる？',
    '契約で指定された0日の満了',
    '契約で指定された101日の満了',
  ])
    assert.equal(contractTerm(text), undefined, text)
})
