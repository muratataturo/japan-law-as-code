import { strict as assert } from 'node:assert'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { councilQuestions } from '../scripts/read-council.ts'
import { pairSeed } from '../checks/external/pair.ts'
import plan from '../checks/external/fourth-plan.json' with { type: 'json' }

test('自治体の質問を読み込むときはExcelを開く前に指紋の不一致を検出する', () => {
  const dir = mkdtempSync(join(tmpdir(), 'faq-book-'))
  try {
    const file = join(dir, '原本 仮.xlsx')
    writeFileSync(file, 'not the registered archive')
    assert.throws(() => councilQuestions(file), /原本が記録と異なり/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('第4回では交通の内訳・正誤問題・自動合成を主集計に加えない', () => {
  assert.equal(plan.syntheticPairs, pairSeed)
  assert.notEqual(plan.candidate, plan.reference)
  for (const version of [plan.candidate, plan.reference]) assert.match(version, /^[0-9a-f]{40}$/)
  assert.deepEqual(
    plan.sources.map((s) => s.id),
    [...plan.primary, 'quiz'],
  )
  assert.deepEqual(plan.subgroups, ['traffic', 'quiz', 'two', 'mixed'])
  assert.equal(
    plan.sources.filter((s) => plan.primary.includes(s.id)).reduce((n, x) => n + x.count, 0),
    154,
  )
  assert.equal(plan.sources.at(-1)!.count, 8)
  for (const source of plan.sources) {
    assert.equal(new URL(source.url).protocol, 'https:')
    assert.equal(new URL(source.url).origin, new URL(source.terms).origin)
  }
})
