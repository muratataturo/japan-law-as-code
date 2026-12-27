import test from 'node:test'
import assert from 'node:assert/strict'
import { checkVariants, variantInput } from '../checks/compound-variants.ts'
import { compoundExamples } from '../checks/compound.ts'
import { begin, planNotices, proposedComparison } from '../src/consult/plan/index.ts'
import { progress } from '../src/consult/dialog.ts'
import { suggestedGift } from '../src/consult/plan/gift.ts'
import { asksForSum } from '../src/consult/plan/tax-sum.ts'
import { inspectQuestion } from '../checks/compound-report.ts'

const original = '実働8時間1分、途中の休憩45分、時給1,300円。最低賃金と休憩を確認したい'
test('複合質問全件の表記違い。テーマ、全入力候補、確認項目と注意書きが変わらず、手書きの期待値とも一致', () => {
  const unique = new Set<string>()
  let checked = 0
  const ranges = new Map<string, number>()
  for (const example of compoundExamples) {
    const result = checkVariants(example.question)
    assert.ok(result.rows.length >= 2)
    assert.equal(result.matched, result.rows.length, example.question)
    for (const row of result.rows) {
      assert.notEqual(row.text, example.question)
      assert.ok(row.text.length <= 300)
      assert.deepEqual(row.differences, [], row.text)
      assert.deepEqual(row.result, result.original, row.text)
      assert.ok(inspectQuestion({ ...example, question: row.text }).match, row.text)
      checked++
      unique.add(row.text)
      ranges.set(row.label, (ranges.get(row.label) ?? 0) + 1)
    }
  }
  assert.deepEqual(
    [...ranges.values()].sort((x, y) => x - y),
    [1029, 1452, 1700, 1700, 2026, 2026],
  )
  assert.equal(checked, 9933)
  assert.equal(checked, unique.size)
})
test('挨拶を後置しても分と時を保つ。追加の希望・訂正は読み飛ばさない', () => {
  const result = variantInput(original)
  assert.deepEqual(result.facts, { break: { work: 481, rest: 45 }, wage: { hourly: 1300 } })
  for (const ending of [
    ' よろしくお願いします。',
    '。どうぞよろしくお願いいたします。',
    '！よろしくおねがいします',
    '　何卒よろしくお願い致します。',
  ]) {
    assert.deepEqual(variantInput(original + ending), result, ending)
  }
  for (const ending of [
    '。訂正、休憩は60分。よろしくお願いします。',
    '。休憩45分ではなく60分。よろしくお願いします。',
    '。よろしくお願いします。実働は7時間です。',
  ]) {
    assert.notDeepEqual(variantInput(original + ending).facts?.break, result.facts?.break, ending)
  }
})
test('一致判定はテーマだけで決めない。同じ文の変換では数値、警告、比較、最初の質問の違いも検出する', () => {
  const r = checkVariants(original, {
    begin(text) {
      const v = begin(text)
      if (v.kind === 'plan' && text.endsWith('よろしくお願いします。')) {
        v.plan.items[0].session.facts.rest = 0
        delete v.plan.items[0].session.facts.work
        v.plan.notices.push('検査用の差分')
      }
      return v
    },
    planNotices,
    progress,
    suggestedGift,
    asksForSum,
    proposedComparison,
  })
  assert.equal(r.matched, r.rows.length - 1)
  assert.deepEqual(r.rows.at(-1)?.differences, ['入力候補', '最初に聞き返す項目', '注意書き'])
  const pay = '年収500万と年収868万の税金を比較したい'
  const p = checkVariants(pay, {
    begin,
    planNotices,
    progress,
    suggestedGift,
    asksForSum,
    proposedComparison(plan) {
      return plan.question.startsWith('教えてください。') ? undefined : proposedComparison(plan)
    },
  })
  assert.equal(p.matched, p.rows.length - 1)
  assert.deepEqual(p.rows.find((i) => !i.match)?.differences, ['年収の比較候補'])
  assert.ok(checkVariants('対象のテーマがわからない').rows.every((i) => !i.match))
})
