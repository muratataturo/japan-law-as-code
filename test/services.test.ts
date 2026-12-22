import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { answer, progress, start } from '../src/consult/dialog.ts'
import { proposals } from '../src/consult/extract.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { serviceReplies } from '../src/consult/service-inputs.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import {
  createPlan,
  contractWarnings,
  focusTopic,
  confirm,
  offers,
  respond,
  reuse,
  itemFor,
} from '../src/consult/plan/index.ts'
import { serviceIds } from '../src/router/services.ts'
import schedule from '../data/service-schedule.json' with { type: 'json' }

const eligible = { applicability: 'standard' }
const after = { ...eligible, phase: 'after' }
const esthetic = { ...after, service: 'esthetic' }
const fields = (id: string, question: string) => proposals(getRule(id)!, question)
const selected = (q: string) => topicsFor(q).topics.map((row) => row.id)

test('別表第四の行順で、期間、開始前、開始後の上限を独立した金額で照合する', () => {
  const rows = [
    ['esthetic', '一月', 20000, 20000, 14000],
    ['medical', '一月', 20000, 50000, 28000],
    ['language', '二月', 15000, 50000, 28000],
    ['tutor', '二月', 20000, 50000, 29000],
    ['cram', '二月', 11000, 20000, 20000],
    ['computer', '二月', 15000, 50000, 28000],
    ['match', '二月', 30000, 20000, 20000],
  ] as const
  assert.equal(schedule.rows.length, rows.length)
  for (const [i, [service, months, before, fixed, variable]] of rows.entries()) {
    const base = { service, usage: 'private', contractPrice: 50001 }
    assert.equal(schedule.rows[i][1], months)
    for (const [period, expected] of [
      ['brief', 0],
      ['middle', i < 2 ? 1 : 0],
      ['long', 1],
    ] as const) {
      assert.equal(decide('svcqual', { ...base, period }).values.covered, expected, service)
      assert.equal(decide('svcqual', { ...base, period, contractPrice: 50000 }).values.covered, 0, service)
    }
    assert.deepEqual(decide('svcfee', { service, ...eligible, phase: 'before' }).values, { ceiling: before })
    for (const [servicePrice, monthFee, damage] of [
      [600000, 60000, fixed],
      [200000, 29000, variable],
    ]) {
      const v = i === 3 || i === 4 ? { monthFee } : { servicePrice }
      const d = decide('svcfee', { ...after, service, supplied: 60000, ...v })
      assert.deepEqual(d.values, { damage, ceiling: 60000 + damage }, service)
      assert.ok(d.refs.includes('saleOrder.30.1'))
    }
  }
})
test('端数を保存し、権利販売、不整合、評価未確定で精算額を作らない', () => {
  assert.equal(
    decide('svcfee', { service: 'match', phase: 'before', servicePrice: -1, ...eligible }).status,
    'invalid',
  )
  assert.deepEqual(decide('svcfee', { ...esthetic, supplied: 35000, servicePrice: 55001 }).values, {
    damage: 2000.1,
    ceiling: 37000.1,
  })
  assert.equal(decide('svcfee', { ...esthetic, supplied: 55002, servicePrice: 55001 }).status, 'invalid')
  assert.equal(decide('svcfee', { ...esthetic, servicePrice: 55001 }).status, 'missing')
  assert.equal(
    decide('svcfee', { ...esthetic, supplied: 35000, servicePrice: 55001, applicability: 'review' }).status,
    'review',
  )
  assert.equal(
    decide('svcfee', { ...after, service: 'cram', supplied: 5000, servicePrice: 50000 }).status,
    'missing',
  )
})
test('支払期間、分割金、入会金込みの総額と、解約時の対価を混同しない', () => {
  for (const q of [
    'ローンの支払期間は12か月',
    '契約期間は2か月半',
    '契約期間は2か月以上',
    '契約期間は1か月、延長して6か月',
    '初回1か月無料',
  ]) {
    assert.equal(fields('svcqual', '美容医療の' + q + 'です。').period, undefined, q)
  }
  for (const q of [
    'サービスの総額は9万円から',
    'サービスの総額は9万円未満',
    'サービスの総額は9万円の予定',
    'サービスの総額は9万円と書いたけれど間違い',
    '関連商品を含むサービスの総額は9万円',
    '契約の総額は5万円',
    '支払済みの対価は7万円',
    '頭金は3万円',
  ]) {
    const v = fields('svcfee', 'エステの解約料について。' + q)
    assert.equal(v.servicePrice, undefined, q)
    assert.equal(v.supplied, undefined, q)
  }
  assert.equal(fields('svcfee', '学習塾の受講料を分割。月謝は2万円です。').monthFee, undefined)
  assert.equal(fields('svcqual', 'エステとパソコン教室の契約期間は？').service, undefined)
  assert.equal(fields('svcqual', '美容医療で契約期間は2か月。適用される？').service, undefined)
  assert.equal(fields('cashsale', '訪問販売の少額取引に該当する？').saleKind, undefined)
  assert.deepEqual(fields('svcfee', '英会話で、受講開始前の解約料は？'), {
    phase: 'before',
    service: 'language',
  })
})
test('7種類と各条件の自由入力、二択の曖昧な回答、途中での役務変更', () => {
  for (const [name, options] of Object.entries(serviceReplies)) {
    const [id, key] = name.split('.'),
      r = getRule(id)!
    assert.ok(acceptsText(r.fields[key], key, r), name)
    for (const [value, aliases] of Object.entries(options))
      for (const text of aliases)
        assert.deepEqual(readReply(r, key, {}, text), { kind: 'answer', value }, text)
  }
  const r = getRule('svcqual')!
  assert.ok(acceptsText(r.fields.period, 'period', r))
  assert.deepEqual(readReply(r, 'period', {}, '２ヶ月です'), { kind: 'answer', value: 'middle' })
  assert.equal(readReply(r, 'period', {}, '2か月か3か月').kind, 'error')
  const dialog = start(
    getRule('svcfee')!,
    'エステの解約料の上限を教えて。サービス開始後で、サービスの総額は15万円、提供済みの対価は5万円です。',
  )
  const done = answer(dialog, 'applicability', 'standard')
  assert.equal(progress(done).decision.values.ceiling, 60000)
  const cram = answer(done, 'service', 'cram')
  assert.deepEqual(cram.facts, { service: 'cram', phase: 'after' })
  assert.equal(progress(cram).decision.status, 'missing')
  assert.deepEqual(cram.proposed, ['phase'])
  assert.deepEqual(answer(done, 'phase', 'before').facts, { service: 'esthetic', phase: 'before' })
})
test('同時の現金全額決済と引渡しのみ3千円の境界を適用し、通知効力は発信に限定', () => {
  for (const saleKind of ['phone', 'door']) {
    for (const exchange of ['both', 'partial', 'delayed'])
      for (const salePrice of [2999, 3000, 3001]) {
        assert.equal(
          decide('cashsale', { saleKind, exchange, salePrice }).values.exempt,
          +(exchange === 'both' && salePrice === 2999),
        )
      }
    assert.equal(decide('cashsale', { saleKind, exchange: 'unclear' }).status, 'review')
  }
  for (const saleKind of ['phone', 'door', 'service']) {
    for (const channel of ['paper', 'online', 'oral', 'draft']) {
      assert.equal(
        decide('coolnotice', { ...eligible, saleKind, channel }).values.sent,
        +['paper', 'online'].includes(channel),
      )
    }
  }
})
test('誤配や契約関係の不明な荷物を一律に処分できると判断しない', () => {
  for (const request of ['contracted', 'unclear', 'none', 'extra', 'falseOrder']) {
    for (const dispatch of ['wrong', 'other', 'unclear'])
      assert.equal(decide('unordered', { request, dispatch, purpose: 'private' }).status, 'review')
  }
  assert.equal(
    decide('unordered', { request: 'none', purpose: 'trade', dispatch: 'proposal' }).status,
    'unmet',
  )
  const fake = decide('unordered', { request: 'falseOrder', dispatch: 'proposal' })
  assert.ok(fake.refs.includes('sale.59_2.1'))
  assert.equal(fake.values.barred, 1)
})
test('契約の種類だけを明示的に引き継ぎ、対象外のまま別の判定を併用しない', () => {
  let plan = focusTopic(createPlan('', ['svcqual', 'svcfee']), 'svcqual')
  plan = respond(
    respond(respond(respond(plan, 'service', 'esthetic'), 'period', 'brief'), 'contractPrice', 100000),
    'usage',
    'private',
  )
  assert.deepEqual(contractWarnings(plan), [])
  plan = focusTopic(confirm(plan), 'svcfee')
  assert.match(contractWarnings(plan)[0], /同じ契約/)
  assert.deepEqual(
    offers(plan).map((a) => a.facts),
    [{ service: 'esthetic' }],
  )
  assert.deepEqual(itemFor(reuse(plan, 'svcqual')).session.facts, { service: 'esthetic' })
  plan = focusTopic(plan, 'svcqual')
  plan = confirm(respond(plan, 'period', 'middle'))
  assert.deepEqual(contractWarnings(plan), [])
  let cash = focusTopic(createPlan('', ['cashsale', 'cooling']), 'cashsale')
  cash = confirm(respond(respond(respond(cash, 'saleKind', 'door'), 'exchange', 'both'), 'salePrice', 2999))
  assert.match(contractWarnings(cash)[0], /少額取引/)
})
test('紛らわしい単語だけでは質問を追加しない。期限と効力の順番、他法令の個別指定は残す', () => {
  for (const q of [
    '訪問看護ステーションで働く際の応募資格は？',
    '契約社員ですが塾の講師をやめたいです',
    '塾をやめたい。従業員として、退職はいつ？',
    '在宅勤務での通信販売は送料がかかりますか',
    'パソコンの買い替えの相場はいくらですか',
    '訪問販売の禁止条例を翻訳してください',
    '交通事故での誤配送。商品の返還請求をしたい',
    '注文していない小包、家族の注文か誤配かもしれません',
    '電話勧誘でのメール文例を教えて',
  ]) {
    assert.deepEqual(
      selected(q).filter((id) => serviceIds.has(id)),
      [],
      q,
    )
  }
  assert.deepEqual(selected('訪問販売でクーリング・オフは何日以内？メールで通知可能？'), [
    'cooling',
    'coolnotice',
  ])
  assert.deepEqual(selected('訪問販売の少額取引に該当する？'), ['cashsale'])
  assert.deepEqual(selected('塾をやめたいんですが残りの授業料はどうなりますか'), ['svcquit'])
  assert.deepEqual(selected('高齢の母の家に業者が来て商品を売りつけた。キャンセルできる？'), ['cooling'])
  assert.ok(selected('特定継続的役務の解約料と消費者契約法の平均的な損害の限度は？').includes('cancellation'))
})
