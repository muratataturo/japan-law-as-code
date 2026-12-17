import assert from 'node:assert/strict'
import test from 'node:test'
import { spawnSync } from 'node:child_process'
import { engineId } from '../scripts/engine-id.ts'
import { generatedRow } from '../checks/generate.ts'
import matrix from '../checks/matrix.json' with { type: 'json' }
import { shapeFor } from '../src/shape.ts'
import { digest } from '../src/receipt.ts'
import { createCheck, verifyCheck, verifyFile } from '../src/check-log.ts'
import type { CheckLog } from '../src/check-log.ts'

async function row(rule: string, i: number) {
  return createCheck(rule, i, generatedRow(rule, i, shapeFor(rule)), engineId)
}
async function rehash({ sha256: _, ...body }: CheckLog) {
  return { ...body, sha256: await digest(body) }
}
test('各ルールの先頭・末尾・判定種別の最初の行は集計と整合する', async () => {
  assert.equal(matrix.engineId, engineId)
  assert.equal(
    matrix.results.reduce((n, r) => n + r.rows, 0),
    matrix.overall,
  )
  for (const meta of matrix.results) {
    const { rule, firstByStatus: by, counts, rows } = meta
    assert.match(meta.sequenceHash, /^[a-f0-9]{64}$/)
    assert.equal(
      Object.values(counts).reduce((a, b) => a + b, 0),
      rows,
    )
    assert.deepEqual(Object.keys(by).sort(), Object.keys(counts).sort())
    for (const [status, i] of Object.entries(by)) {
      const log = await row(rule, i)
      assert.equal(log.probe.expected.status, status)
      assert.equal(log.receipt.record.decision.status, status)
      assert.equal(await verifyCheck(log, engineId), 'match')
    }
    const last = await row(rule, rows)
    assert.equal(last.receipt.record.decision.status, 'invalid')
    assert.equal(await verifyCheck(last, engineId), 'match')
    assert.equal(await verifyCheck(await row(rule, 1), engineId), 'match')
  }
})
test('期待値や番号だけの書き換え、ハッシュの再計算、異なる版を区別する', async () => {
  const log = await row('income', 7001)
  assert.equal(log.probe.expected.values.tax, 974000)
  assert.deepEqual(await verifyFile(log, engineId), { kind: 'check', result: 'match' })
  const altered = structuredClone(log)
  altered.probe.expected.values.tax = 0
  assert.equal(await verifyCheck(altered, engineId), 'modified')
  assert.equal(await verifyCheck(await rehash(altered), engineId), 'mismatch')
  const moved = structuredClone(log)
  moved.probe.index++
  assert.equal(await verifyCheck(await rehash(moved), engineId), 'mismatch')
  moved.probe.index = 0
  assert.equal(await verifyCheck(await rehash(moved), engineId), 'invalid')
  const old = structuredClone(log)
  old.probe.sequenceHash = '0'.repeat(64)
  assert.equal(await verifyCheck(await rehash(old), engineId), 'version')
  assert.equal(await verifyCheck(log, 'other'), 'version')
  const { receipt } = log
  assert.equal((await verifyFile(receipt, engineId)).result, 'match')
  assert.deepEqual(await verifyFile({ receipt, review: { note: '人間の評価' } }, engineId), {
    kind: 'review',
    result: 'match',
  })
  assert.equal((await verifyFile({ receipt, probe: log.probe }, engineId)).result, 'invalid')
  assert.equal((await verifyFile({ receipt, sha256: 'xx' }, engineId)).result, 'invalid')
  const wrong = structuredClone(log)
  wrong.receipt.record.decision.headline = '変更'
  assert.equal(await verifyCheck(await rehash(wrong), engineId), 'modified')
  wrong.receipt.sha256 = await digest(wrong.receipt.record)
  assert.equal(await verifyCheck(await rehash(wrong), engineId), 'mismatch')
})
test('型違い・未定義項目を含む行の原状を保ち、範囲外の指定を拒否する', async () => {
  const rule = 'minor'
  const input = shapeFor(rule)
  for (const n of [0, -1, 2.5, NaN, Number.MAX_SAFE_INTEGER + 1, 10])
    assert.throws(() => generatedRow(rule, n, input))
  assert.throws(() => generatedRow('other', 1, input))
  assert.deepEqual((await row('income', 330006)).receipt.record.facts, {
    taxable: '2',
    applicability: 'standard',
  })
  assert.deepEqual((await row('income', 330010)).receipt.record.facts, {
    taxable: 7000000,
    applicability: 'standard',
    extra: 1,
  })
})
test('生成した検査ログを標準入力で照合し、不整合で非ゼロ終了する', async () => {
  const raw = spawnSync(process.execPath, ['scripts/matrix.ts', '--case=income:7001'], { encoding: 'utf8' })
  assert.equal(raw.status, 0, raw.stderr)
  const log = JSON.parse(raw.stdout)
  assert.deepEqual(log, await row('income', 7001))
  const check = (input: string) =>
    spawnSync(process.execPath, ['scripts/law.ts', 'verify', '-'], { input, encoding: 'utf8' })
  assert.equal(check(raw.stdout).status, 0)
  log.probe.expected.values.tax = 974001
  const result = check(JSON.stringify(log))
  assert.equal(result.status, 1)
  assert.equal(JSON.parse(result.stdout).result, 'modified')
})
