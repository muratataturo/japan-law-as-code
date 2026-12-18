import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { issue, digest, replay, type Receipt } from '../src/receipt.ts'
import { compareVersions } from '../src/compare-versions.ts'
import { engineId } from '../scripts/engine-id.ts'

const old = () =>
  issue('break', { applicability: 'standard', work: 481, rest: 45 }, '0'.repeat(64), 'break-overtime')
const stable = { status: false, values: false, wording: false, scope: false, citations: false }
const renamed = async (r: Receipt) => ({ ...r, sha256: await digest(r.record) })

test('前版の実ログから出典・説明の変更を取り出す。保存時の判定を照合済みにはしない', async () => {
  const raw = JSON.parse(readFileSync('checks/archive/damages-7b38469.json', 'utf8')) as Receipt
  const clone = structuredClone(raw)
  assert.equal(raw.sha256, '44ecc3182b5f233a30a25fcf9b5b17f3b4a64dfe3afda363e02b5d9404239df8')
  assert.equal(await replay(raw, engineId), 'version')
  const delta = await compareVersions(raw, engineId)
  assert.equal(delta.result, 'version')
  assert.deepEqual(delta.changes, { ...stable, wording: true, citations: true })
  assert.deepEqual(delta.current.record.facts, raw.record.facts)
  assert.equal(delta.current.record.example, undefined)
  assert.equal(await replay(delta.current, engineId), 'match')
  assert.deepEqual(raw, clone)
  assert.equal(await replay(raw, engineId), 'version')
})

test('ハッシュに整合する旧記載が実行結果と違う場合、差分を値ごとに表示する', async () => {
  const r = await old()
  assert.deepEqual((await compareVersions(r, engineId)).changes, stable)
  r.record.decision.status = 'met'
  r.record.decision.values = { extra: 2, required: 45 }
  r.record.decision.steps = []
  r.record.scope = '旧テスト範囲'
  r.record.citations = []
  const diff = await compareVersions(await renamed(r), engineId)
  assert.deepEqual(diff.changes, { status: true, values: true, wording: true, scope: true, citations: true })
  assert.deepEqual(diff.values, [
    { key: 'extra', before: 2, after: null },
    { key: 'required', before: 45, after: 60 },
    { key: 'shortfall', before: null, after: 15 },
  ])
  assert.equal(diff.current.record.decision.status, 'unmet')
  const ledger = await old()
  ledger.record.engine = engineId
  ledger.record.ledger = 'a'.repeat(64)
  assert.deepEqual((await compareVersions(await renamed(ledger), engineId)).changes, stable)
})

test('比較対象はハッシュが合い、現在の項目へ対応付けできる異版だけ', async () => {
  const good = await old()
  const current = await issue('break', good.record.facts, engineId)
  for (const raw of [null, {}, current, { ...good, sha256: 'bad' }])
    await assert.rejects(() => compareVersions(raw, engineId))
  for (const change of [
    { facts: { work: 1, unknown: 2 } },
    { facts: [45] },
    { facts: { work: {} } },
    { scope: true },
    { citations: [{ key: 'test' }] },
    { decision: { ...good.record.decision, status: 'bogus' } },
    ...['steps', 'issues', 'fieldsToCheck'].map((key) => ({
      decision: { ...good.record.decision, [key]: [{}] },
    })),
  ]) {
    const record = { ...good.record, ...change }
    const raw = { record, sha256: await digest(record) }
    await assert.rejects(() => compareVersions(raw, engineId))
  }
})

test('CLI で前版のレビュー付きログを比較し、再照合の終了コードは保つ', async () => {
  const r = await old()
  const run = (operation: string, input: unknown) =>
    spawnSync(process.execPath, ['scripts/law.ts', operation, '-'], {
      encoding: 'utf8',
      input: JSON.stringify(input),
    })
  const file = { receipt: r, review: { note: '前のメモ' } }
  const check = run('verify', file)
  assert.equal(check.status, 1)
  assert.equal(JSON.parse(check.stdout).result, 'version')
  const diff = run('compare', file)
  assert.equal(diff.status, 0)
  assert.deepEqual(JSON.parse(diff.stdout), await compareVersions(r, engineId))
  assert.equal(diff.stdout.includes('前のメモ'), false)
  assert.equal(run('compare', { ...r, sha256: '' }).status, 2)
})
