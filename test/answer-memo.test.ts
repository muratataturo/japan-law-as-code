import assert from 'node:assert/strict'
import test from 'node:test'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { journeys } from '../checks/compound-journeys.ts'
import { replayJourney } from '../checks/replay-journey.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { issueLinked } from '../src/consult/plan/family-record.ts'
import {
  begin,
  previewSalary,
  planNotices,
  confirm,
  focusTopic,
  removeTopic,
} from '../src/consult/plan/index.ts'
import { extendConsult } from '../src/consult/plan/followup.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { applyGift } from '../src/consult/plan/gift.ts'
import { combineFamily } from '../src/consult/plan/family.ts'
import { cite } from '../src/source.ts'

test('全21相談例で回答メモと元の相談ログを照合し、根拠、未確定、個別確認、引き継ぎ元を区別する', async () => {
  for (const sample of journeys) {
    const { record } = await replayJourney(sample, engineId, consultId)
    const text = answerMemo(record)
    assert.equal(text, answerMemo(structuredClone(record)))
    assert.ok(text.includes(record.sha256))
    assert.ok(!text.includes(sample.question))
    assert.doesNotMatch(text, /undefined|NaN|\[object Object\]/)
    for (const t of record.topics) {
      assert.ok(text.includes(t.name))
      if (!t.decision) {
        assert.ok(text.includes('未確定のため入力を除外'))
        continue
      }
      const d = t.decision
      assert.ok(text.includes(d.headline))
      assert.ok(text.includes(d.detail))
      if (d.status === 'review') assert.match(text, /個別確認/)
      for (const key of d.refs) {
        const c = cite(key)
        assert.ok(text.includes(c.label))
        assert.ok(text.includes(c.url))
      }
    }
    for (const entry of record.inputs)
      for (const o of Object.values(entry.origins ?? {}))
        assert.ok(text.includes(o.kind === 'result' ? 'の結果から引き継ぎ' : 'の回答から引き継ぎ'))
  }
})

test('相談に加えた贈与は確認前だけ質問を表示。税額・税率区分・増減と出典をメモに残す', async () => {
  const a = begin('年収5000万の税金は？社会保険料は150万円')
  assert.equal(a.kind, 'plan')
  const base = extendConsult(previewSalary(a.plan), 'では6000万なら？', [])
  const pending = extendConsult(base, '親から500万もらった分も', ['gift'])
  assert.ok(planNotices(pending).some((n) => n.includes('贈与の候補')))
  assert.ok(!planNotices(removeTopic(pending, 'gift')).some((n) => n.includes('贈与の候補')))
  const draft = applyGift(pending, { amount: 5000000, donor: 'ascendant', age: 'adult' })
  const partial = await issueLinked(confirmedInputs(draft), engineId, consultId, undefined, base.compareGross)
  assert.doesNotMatch(answerMemo(partial), /特例贈与|直系尊属|贈与額 5,000,000/)
  const done = focusTopic(confirm(draft))
  assert.ok(!planNotices(done).some((n) => n.includes('贈与の候補')))
  const record = await issueLinked(
    confirmedInputs(done),
    engineId,
    consultId,
    undefined,
    done.compareGross,
    done.gift,
  )
  const text = answerMemo(record)
  for (const value of [
    '21,150,681円',
    '485,000円',
    '直系尊属',
    '特例贈与',
    '＋5,594,500円',
    '31,754,819円',
    '/shotoku/1900.htm',
    '/zoyo/4408.htm',
    '台東区',
    '年収だけを変更',
  ])
    assert.ok(text.includes(value), value)
})

test('地域保留をゼロで埋めず、家族構成と相続税では正味の遺産額、控除後の額、出典を併記する', async () => {
  const national = await issueLinked(
    [
      {
        id: 'salary',
        facts: { gross: 50000000, insurance: 1500000, profile: 'standard', locality: 'defer' },
      },
    ],
    engineId,
    consultId,
    undefined,
    60000000,
  )
  const memo = answerMemo(national)
  assert.match(memo, /国税2税の小計　16,490,681円/)
  assert.match(memo, /地域分が未確定/)
  assert.doesNotMatch(memo, /4税の合計　|差し引いた年間参考額/)
  const a = begin('遺産2億円、配偶者と子2人。相続税と分け方は？')
  assert.equal(a.kind, 'plan')
  const plan = combineFamily(a.plan, { spouse: 'yes', children: 2, net: 200000000 })
  const inheritance = answerMemo(await issueLinked(confirmedInputs(plan), engineId, consultId, plan.family))
  for (const value of ['200,000,000円', '152,000,000円', '27,000,000円', '/sozoku/4152.htm'])
    assert.ok(inheritance.includes(value), value)
})
