import test from 'node:test'
import assert from 'node:assert/strict'
import { begin, createPlan, editFact, focusTopic, itemFor, respond } from '../src/consult/plan/index.ts'
import { schoolDraft, schoolConfirm, schoolResult } from '../src/consult/plan/school.ts'
import { confirmedInputs, issueConsult, verifyConsult } from '../src/consult/plan/record.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { decide } from '../src/registry.ts'
import { observe } from '../checks/external/score.ts'

test('学校と看護休暇は同じ子であることを明示して確定し、両方の記録を再計算できる', async () => {
  const response = begin('2017年4月2日生まれ。小学校の入学年度と子の看護休暇がいつまで使えるか知りたい')
  assert.equal(response.kind, 'plan')
  const p = response.plan
  assert.equal(schoolDraft(p)?.born, '2017-04-02')
  assert.equal(schoolResult(p), undefined)
  assert.throws(() => schoolConfirm(p, '2017-04-02', false))
  assert.throws(() => schoolConfirm(p, '2017-04-31', true))
  assert.throws(() => schoolConfirm(p, '2016-04-01', true))
  const result = schoolConfirm(p, '2017-04-02', true)
  assert.deepEqual(schoolResult(result), {
    born: '2017-04-02',
    elementary: '2024-04-01',
    middle: '2030-04-01',
    end: '2033-03-31',
    cutoff: '2027-03-31',
  })
  assert.deepEqual(itemFor(result, 'nurseage').origins.born, { from: 'schoolstart', kind: 'answer' })
  const receipt = await issueConsult(confirmedInputs(result), engineId, consultId)
  assert.equal(await verifyConsult(receipt, engineId, consultId), 'match')
  const edited = respond(editFact(focusTopic(result, 'schoolstart'), 'born'), 'born', '2017-04-01')
  assert.equal(itemFor(edited, 'nurseage').confirmed, false)
  assert.equal(itemFor(edited, 'nurseage').session.facts.born, undefined)
  assert.equal(schoolResult(focusTopic(edited)), undefined)
})
test('きょうだいの混同を避け、聞かれた順が逆でも1日の差を区別する', () => {
  const ids = ['nurseage', 'schoolstart']
  for (const s of ['別の子', '兄弟', '下の子と上の子', '2人の子'])
    assert.equal(schoolDraft(createPlan(s, ids)), undefined)
  const p = schoolConfirm(createPlan('', ids), '2017-04-01', true)
  assert.equal(schoolResult(p)?.cutoff, '2026-03-31')
  assert.equal(schoolResult(p)?.elementary, '2023-04-01')
  assert.equal(itemFor(p, 'schoolstart').origins.born.from, 'nurseage')
})
test('制度名や期間の語があっても、統計や書類の入手先、助成金、求人は自動判定しない', () => {
  for (const s of [
    '産後パパ育休の申請書はどこでもらえますか',
    '育休の終了予定日を変更するには必要書類は？',
    '保育園の入所不承諾通知は育休延長に使える？',
    '育児休業給付金の延長に必要な書類は？',
    '育休プラスの給付はいくら？',
    '子の看護休暇は有給ですか',
    '保育所の入園式はいつ？',
    '小学校の入学式は何日ですか',
    '小学校の入学通知が来ない',
    '学校の転入学の手続きは？',
    '介護休業の情報提供の様式を印刷したい',
    '育児短時間勤務の給料は？',
    '40歳から介護保険料はいくら？',
    '介護の求人で夜勤免除の職場を探しています',
    '育児休業の延長の申請書はどこでもらえますか',
    '育休は何日前に保育園に申告する？',
    '育児と仕事を両立するときの助成金の金額は？',
    '育休の取得率はどれくらい？',
    '3歳未満の子の在宅勤務の助成金は？',
    '介護のための会社の有給休暇と看護師の求人一覧',
  ])
    assert.deepEqual(observe(s).selected, [], s)
  assert.deepEqual(observe('育児休業中の保険料はどうなりますか').selected, ['leavepremium'])
  assert.deepEqual(observe('育児休業給付は何日分？').selected, ['benefitdays'])
  assert.deepEqual(observe('育休はいつまでに会社に申請すれば良いですか？').selected, ['parentnotice'])
})
test('特例の残日数にうるう日を反映し、本人が取得できたはずの日数を超える入力は保留せず訂正へ', () => {
  const facts = {
    born: '2023-03-01',
    partner: '2023-03-01',
    planned: '2023-05-01',
    usedDays: 61,
    applicability: 'standard',
  }
  const r = decide('parentplus', facts)
  assert.equal(r.values.remaining, 305)
  assert.equal(r.values.end, '2024-02-29')
  assert.equal(decide('parentplus', { ...facts, usedDays: 62 }).status, 'invalid')
})
