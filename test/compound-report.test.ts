import test from 'node:test'
import assert from 'node:assert/strict'
import { compoundExamples } from '../checks/compound.ts'
import { inspectAllQuestions, inspectQuestion } from '../checks/compound-report.ts'
import { rules } from '../src/registry.ts'

test('複合質問の検査。期待値は手作業の入力と照合し、過不足と年収の誤りを検出する', () => {
  const { rows, matched, themes, amounts, checkedQuestions, fields, warnings } = inspectAllQuestions()
  assert.equal(rows.length, compoundExamples.length)
  assert.equal(new Set(rows.map((r) => r.question)).size, rows.length)
  assert.equal(matched, rows.length)
  assert.equal(themes, rules.length + 1)
  assert.equal(amounts, 299)
  assert.equal(checkedQuestions, 1615)
  assert.equal(fields, 9746)
  assert.equal(warnings, 45)
  assert.equal(rows.flatMap((r) => r.fieldChecks).filter((c) => c.expected === null).length, 6670)
  assert.equal(rows.filter((r) => r.expectedGross === null).length, 25)
  assert.equal(rows.length, 2026)
  assert.ok(rows.every((r) => r.parts.length >= 1 && r.parts.every((p) => p.first || p.proposed.length)))
  const q = { question: '年収5000万の税金と贈与税は？', expected: ['salary', 'gift'], gross: 50000000 }
  assert.equal(inspectQuestion(q).match, true)
  assert.equal(inspectQuestion({ ...q, expected: ['salary'] }).match, false)
  assert.equal(inspectQuestion({ ...q, expected: ['gift', 'salary', 'estate'] }).match, false)
  assert.equal(inspectQuestion({ ...q, gross: 5000000 }).match, false)
  assert.equal(inspectQuestion({ ...q, gross: null }).match, false)
  assert.equal(inspectQuestion({ ...q, question: '何か教えて' }).match, false)
})

test('入力候補と注意書きだけが誤っている場合も検出する。存在しない項目と空欄を区別する', () => {
  const gift = compoundExamples.find((r) => r.question.includes('家族から借りたお金の贈与税'))!
  const changed = inspectQuestion({ ...gift, fields: { gift: { preferred: 5_000_000 } } })
  assert.equal(changed.amountMatch, true)
  assert.equal(changed.labelMatch, true)
  assert.equal(changed.match, false)
  assert.equal(changed.fieldChecks[0].expectedText, '500万円')
  assert.equal(changed.fieldChecks[0].actualText, '未入力')
  assert.equal(inspectQuestion({ ...gift, fields: { gift: { spellingError: null } } }).match, false)
  assert.equal(inspectQuestion({ ...gift, fields: { wage: { hourly: null } } }).match, false)
  assert.equal(inspectQuestion({ ...gift, warnings: [''] }).match, false)
  assert.equal(inspectQuestion({ ...gift, warnings: ['本来は出ない内容'] }).match, false)
  const { rows } = inspectAllQuestions()
  assert.ok(rows.every((r) => r.fieldChecks.every((f) => f.match && f.actual === f.expected)))
  const calendar = rows.find((r) => r.question.startsWith('4月1日から3か月後って'))!
  assert.equal(calendar.parts[0].first, '期間が始まる4月1日は何年ですか？')
  assert.equal(calendar.parts[1].id, 'court-day')
  assert.deepEqual(
    calendar.fieldChecks.map((f) => f.actual),
    [null, 3, 'months', null],
  )
})

test('追加入力の負担者、月額、休憩の希望や義務、別の勤務先を候補に混ぜない', () => {
  for (const text of [
    '母の社保は年150万円',
    '昨年の社会保険料は年150万円',
    '会社負担の社保年150万円',
    '社保は年150万か月10万円',
    '社保は年150万円、家族の社会保険料は年100万円',
  ]) {
    const row = inspectQuestion({
      question: '年収5000万円。' + text + '。所得税と住民税は？',
      expected: ['salary'],
      fields: { salary: { insurance: null } },
      warnings: ['負担者'],
    })
    assert.ok(row.match, text)
  }
  for (const text of [
    '東京で1日8時間半、休憩30分は必要？時給1200円は？',
    '時給1200円、来週の希望は1日8時間半、休憩30分',
    '1日8時間半、休憩30分取れなかった。最低賃金と休憩を確認したい',
  ]) {
    const row = inspectQuestion({
      question: text,
      expected: ['break', 'wage'],
      fields: { break: { rest: null, work: null } },
    })
    assert.ok(row.match, text)
  }
  for (const text of [
    '前職で週3日で半年勤務。休憩を除く週20時間',
    '今週の実働は週20時間。休憩を除く週20時間',
    '勤続1年。週4日か週3日で半年勤務。休憩を除く週20時間',
  ]) {
    const row = inspectQuestion({
      question: '有給を年5日取る必要がある？' + text + '。年休の付与日数も教えて',
      expected: ['leave', 'designation'],
      fields: { leave: { months: null, minutes: null, days: null } },
    })
    assert.ok(row.match, text)
  }
})
