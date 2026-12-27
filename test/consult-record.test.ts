import assert from 'node:assert/strict'
import test from 'node:test'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { examples } from '../src/examples/index.ts'
import { rules } from '../src/registry.ts'
import { jsonFile } from '../src/log-file.ts'
import { verifyFile, maxLogBytes } from '../src/check-log.ts'
import { digest, replay } from '../src/receipt.ts'
import { confirmedInputs, issueConsult, verifyConsult } from '../src/consult/plan/record.ts'
import { confirm, createPlan, focusTopic, previewSalary, respond, reuse } from '../src/consult/plan/index.ts'
const issue = (entries: unknown) => issueConsult(entries, engineId, consultId)
const verify = (raw: unknown) => verifyConsult(raw, engineId, consultId)
const pay = {
  id: 'salary',
  facts: { gross: 50000000, insurance: 1500000, profile: 'example', locality: 'taito' },
}
test('全テーマの記録が同じ入力から再現でき、履歴の容量に収まる', async () => {
  const entries = rules.map((r) => ({
    id: r.id,
    facts: examples.find((e) => e.rule === r.id && ['met', 'unmet', 'calculated'].includes(e.status))!.facts,
  }))
  const record = await issue([...entries, pay])
  const file = jsonFile(record)
  assert.ok(Buffer.byteLength(file) <= maxLogBytes)
  assert.deepEqual(JSON.parse(file), record)
  assert.deepEqual(await verifyFile(JSON.parse(file), engineId, undefined, consultId), {
    kind: 'consult',
    result: 'match',
  })
  assert.equal(record.topics.length, rules.length + 1)
  for (const item of record.topics) {
    if (item.receipt) assert.equal(await replay(item.receipt, engineId), 'match')
  }
  const t = record.topics.at(-1)!
  assert.ok('references' in t)
  assert.equal(t.estimate?.total, 21150681)
  assert.equal(t.income?.record.decision.values.tax, t.estimate?.income)
  assert.equal(await replay(t.income, engineId), 'match')
  for (const step of t.estimate!.steps)
    for (const id of step.sources) assert.match(t.references.sources[id].sha256, /^[a-f0-9]{64}$/)
  assert.deepEqual(await issue(JSON.parse(file).inputs), record)
})
test('ログ書き出しは改行込みのUTF-8バイトで境界を判定し、超過時は値を変えず空白を省く', () => {
  const pretty = (data: unknown) => JSON.stringify(data, null, 2) + '\n'
  const small = { label: '根拠と入力', value: 0 }
  assert.equal(jsonFile(small), pretty(small))
  const spare = maxLogBytes - Buffer.byteLength(pretty(small))
  const edge = { ...small, label: small.label + '法'.repeat(Math.floor(spare / 3)) + 'a'.repeat(spare % 3) }
  assert.equal(Buffer.byteLength(jsonFile(edge)), maxLogBytes)
  const over = { ...edge, label: edge.label + 'b' }
  const saved = jsonFile(over)
  assert.ok(Buffer.byteLength(saved) <= maxLogBytes)
  assert.equal(saved, JSON.stringify(over) + '\n')
  assert.ok(JSON.parse(saved).label === over.label)
})

test('原文と未確定値を除外し、保留・0円・個別確認を分ける', async () => {
  const q = '自由記述を記録しない。年収5000万の税金と贈与税、休憩は？'
  let p = focusTopic(createPlan(q, ['salary', 'gift', 'break']), 'salary')
  p = respond(focusTopic(previewSalary(p), 'gift'), 'general', 12345678)
  p = respond(focusTopic(p, 'break'), 'applicability', 'review')
  const record = await issue(confirmedInputs(p))
  assert.deepEqual(record.inputs[1], { id: 'gift' })
  assert.equal(record.topics[1].pending, true)
  assert.equal(record.topics[2].decision?.status, 'review')
  assert.equal(record.inputs[0].facts?.insurance, 0)
  assert.doesNotMatch(JSON.stringify(record), /自由記述|12345678/)
  const held = await issue([{ id: 'salary', facts: { ...pay.facts, locality: 'defer' } }])
  assert.equal(held.topics[0].decision?.values.national, 16490681)
  assert.equal(held.topics[0].decision?.values.total, undefined)
  assert.equal(await verify(held), 'match')
  const review = await issue([{ id: 'salary', facts: { profile: 'review' } }])
  assert.equal(review.topics[0].decision?.status, 'review')
  assert.ok(!('income' in review.topics[0]))
})
test('年休の計算値を使った経路を照合する。対応外の共有・変更・不正・版違いも検出する', async () => {
  let p = focusTopic(createPlan('年休と年5日取得', ['leave', 'designation']), 'leave')
  for (const [k, v] of Object.entries({
    months: 6,
    total: 100,
    attended: 100,
    minutes: 2400,
    period: 'weekly',
    days: 5,
    applicability: 'standard',
  }))
    p = respond(p, k, v)
  p = reuse(focusTopic(confirm(p), 'designation'), 'leave')
  p = confirm(respond(respond(p, 'credited', 2), 'applicability', 'standard'))
  const record = await issue(confirmedInputs(p))
  assert.equal(await verify(record), 'match')
  assert.deepEqual(record.inputs[1].origins?.grant, { from: 'leave', kind: 'result' })
  assert.equal(await verifyConsult(record, 'old', consultId), 'version')
  assert.equal(await verifyConsult(record, engineId, 'old'), 'version')
  const { sha256, ...body } = structuredClone(record)
  body.inputs[1].facts!.grant = 11
  assert.equal(await verify({ ...body, sha256 }), 'modified')
  assert.equal(await verify({ ...body, sha256: await digest(body) }), 'invalid')
  body.inputs[1].facts!.grant = 10
  body.inputs[1].origins!.grant.kind = 'answer'
  await assert.rejects(() => issue(body.inputs))
  for (const bad of [
    null,
    {},
    [],
    [pay, pay],
    [{ id: 'break' }],
    [{ id: 'unknown' }],
    [pay, { id: 'wage', facts: {} }],
    [{ ...pay, raw: '生の質問' }],
    [{ ...pay, facts: { ...pay.facts, note: '余分な値' } }],
    [{ ...pay, origins: { gross: { from: 'income', kind: 'result' } } }],
    [pay, { id: 'gift', origins: {} }],
  ]) {
    await assert.rejects(() => issue(bad))
  }
})
test('税額や出典を変更したログはハッシュを作り直しても再現できない', async () => {
  const record = await issue([pay])
  const { sha256, ...body } = structuredClone(record)
  const salary = body.topics[0]
  assert.ok('estimate' in salary && salary.estimate)
  salary.estimate.income++
  assert.equal(await verify({ ...body, sha256 }), 'modified')
  assert.equal(await verify({ ...body, sha256: await digest(body) }), 'mismatch')
  salary.estimate.income--
  salary.references.sources.basic.url = 'https://example.test/'
  assert.equal(await verify({ ...body, sha256: await digest(body) }), 'mismatch')
  assert.equal(await verify(record), 'match')
})
