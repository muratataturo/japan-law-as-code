import test from 'node:test'
import assert from 'node:assert/strict'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { digest } from '../src/receipt.ts'
import { verifyFile } from '../src/check-log.ts'
import { confirmedInputs, issueConsult } from '../src/consult/plan/record.ts'
import {
  familyEstimate,
  canCombineFamily,
  combineFamily,
  separateFamily,
  type FamilyInput,
} from '../src/consult/plan/family.ts'
import { issueLinked } from '../src/consult/plan/family-record.ts'
import { createPlan, focusTopic, itemFor, respond, removeTopic, editFact } from '../src/consult/plan/index.ts'

const f: FamilyInput = { net: 100_000_000, spouse: 'yes', children: 2 }
const start = () =>
  createPlan('配偶者と実子2人。法定相続分と相続税、休憩は？', ['inheritance', 'estate', 'break'])
const verify = (v: unknown) => verifyFile(v, engineId, undefined, consultId)

test('国税庁 No.4155。課税遺産総額1億5200万円の設例を控除前の金額から再現する', () => {
  const example = familyEstimate({ ...f, net: 200000000 })
  assert.equal(example.taxable, 152000000)
  assert.equal(example.tax, 15800000 + 5600000 * 2)
  assert.equal(example.amount, 48000000)
  assert.equal(example.shares, '配偶者 1/2、子（各人） 1/4')
  assert.match(example.source.url, /4152\.htm/)
  const ordinary = familyEstimate(f)
  assert.equal(ordinary.taxable, 52000000)
  assert.equal(ordinary.tax, 6300000)
  for (const diff of [-1000, 0, 1000, 2000, 3000, 4000]) {
    const r = familyEstimate({ ...f, net: 48000000 + diff })
    assert.equal(r.taxable, Math.max(diff, 0))
    assert.equal(r.tax, Math.max(0, Math.floor(diff / 2000) * 100 + 2 * Math.floor(diff / 4000) * 100))
  }
  assert.equal(familyEstimate({ ...f, net: 46000000, spouse: 'no', children: 1 }).tax, 1000000)
  for (const bad of [
    { children: 0 },
    { children: 1.4 },
    { children: 100 },
    { net: -1000 },
    { net: 1 },
    { net: Infinity },
    { net: 1000000001000 },
    { spouse: 'unknown' },
  ]) {
    assert.throws(() => familyEstimate({ ...f, ...bad } as FamilyInput))
  }
})

test('家族構成の再入力は関連3件だけを置き換える。対象外・単独回答との混在を避ける', () => {
  const p = respond(focusTopic(start(), 'break'), 'work', 480)
  const first = combineFamily(p, f)
  assert.deepEqual(
    first.items.map((i) => i.session.rule.id),
    ['inheritance', 'allowance', 'estate', 'break'],
  )
  assert.equal(itemFor(first, 'break').session.facts.work, 480)
  assert.throws(() => editFact(focusTopic(first, 'estate'), 'spouse'))
  assert.throws(() => respond(focusTopic(first, 'allowance'), 'others', 1))
  const next = combineFamily(first, { ...f, spouse: 'no', children: 3 })
  assert.equal(itemFor(next, 'estate').session.facts.spouse, 'no')
  assert.equal(itemFor(next, 'inheritance').session.facts.children, 3)
  assert.equal(itemFor(next, 'allowance').session.facts.others, 3)
  assert.equal(itemFor(first, 'estate').session.facts.spouse, 'yes')
  const removed = removeTopic(next, 'allowance')
  assert.equal(removed.family, undefined)
  assert.deepEqual(itemFor(removed, 'estate').session.facts, {})
  assert.deepEqual(itemFor(separateFamily(next), 'break').session.facts, { work: 480 })
  const existing = respond(focusTopic(start(), 'estate'), 'taxable', 5000000)
  assert.throws(() => combineFamily(existing, f))
  for (const q of ['養子', '代襲', '相続放棄', '遺言あり', '子なし', '子供0人', '課税遺産総額1億円']) {
    assert.equal(canCombineFamily(createPlan(q, ['inheritance', 'estate'])), false, q)
  }
})

test('相談ログは控除前の金額と3テーマの一致を検証し、通常ログも照合する', async () => {
  const plan = combineFamily(start(), f)
  const entries = confirmedInputs(plan)
  const record = await issueLinked(entries, engineId, consultId, f)
  const old = await issueConsult(entries, engineId, consultId)
  assert.deepEqual(old, await issueLinked(entries, engineId, consultId))
  for (const one of [record, old]) assert.deepEqual(await verify(one), { kind: 'consult', result: 'match' })
  assert.equal(record.family?.calculation.tax, 6300000)
  const { sha256, ...body } = structuredClone(record)
  body.family!.calculation.amount = 42000000
  assert.equal((await verify({ ...body, sha256 })).result, 'modified')
  assert.equal((await verify({ ...body, sha256: await digest(body) })).result, 'mismatch')
  await assert.rejects(() => issueLinked(entries, engineId, consultId, { ...f, net: 60000000 }))
  await assert.rejects(() => issueLinked(entries.slice(1), engineId, consultId, f))
  await assert.rejects(() => issueLinked(entries, engineId, consultId, { ...f, spouse: 'no' }))
})
