import test from 'node:test'
import assert from 'node:assert/strict'
import { compoundExamples } from '../checks/compound.ts'
import { inspectAllQuestions, inspectQuestion } from '../checks/compound-report.ts'
import { rules } from '../src/registry.ts'

test('複合質問の検査。期待値は手作業の入力と照合し、過不足と年収の誤りを検出する', () => {
  const { rows, matched, themes, amounts } = inspectAllQuestions()
  assert.equal(rows.length, compoundExamples.length)
  assert.equal(new Set(rows.map((r) => r.question)).size, rows.length)
  assert.equal(matched, rows.length)
  assert.equal(themes, rules.length + 1)
  assert.equal(amounts, 48)
  assert.equal(rows.filter((r) => r.expectedGross === null).length, 13)
  assert.equal(rows.length, 200)
  assert.ok(rows.every((r) => r.parts.length >= 1 && r.parts.every((p) => p.first || p.proposed.length)))
  const q = { question: '年収5000万の税金と贈与税は？', expected: ['salary', 'gift'], gross: 50000000 }
  assert.equal(inspectQuestion(q).match, true)
  assert.equal(inspectQuestion({ ...q, expected: ['salary'] }).match, false)
  assert.equal(inspectQuestion({ ...q, expected: ['gift', 'salary', 'estate'] }).match, false)
  assert.equal(inspectQuestion({ ...q, gross: 5000000 }).match, false)
  assert.equal(inspectQuestion({ ...q, gross: null }).match, false)
  assert.equal(inspectQuestion({ ...q, question: '何か教えて' }).match, false)
})
