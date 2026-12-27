import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule, decide } from '../src/registry.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { phoneFineExamples } from '../src/examples/phone-fine.ts'
import { phoneFacts, phoneReplies } from '../src/consult/phone-fine.ts'
import { phoneRequest } from '../src/router/phone-fine.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { clarify } from '../src/consult/clarify.ts'
import { acceptsText, replaceFact } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { cite } from '../src/source.ts'
import { mobileExamples, mobileJourneys } from '../checks/mobile-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'

const ids = (s: string) => topicsFor(s).topics.map((x) => x.id)
const id = 'phonefine'
const rule = getRule(id)!
const plain = { mobileUse: 'plain' }
const compare = { ...plain, mobileKind: 'compare' }
const normal = { ...compare, mobileCar: 'car' }
const feeByCar = { car: 18000, large: 25000, moto: 15000, special: 12000, moped: 12000, bike: 12000 }

test('保持と交通の危険は別の条文。罰金の上限を反則金に使わない', () => {
  assert.match(cite('traffic.71.1').text, /停止しているときを除き/)
  assert.match(
    cite('traffic.118.1').text,
    /手で保持して.*注視した者（第百十七条の四第一項第二号に該当する者を除く/,
  )
  assert.match(cite('traffic.117_4.1').text, /第七十一条.*交通の危険を生じさせた者/)
  assert.match(cite('traffic.128.2').text, /公訴を提起されず/)
  assert.deepEqual(decide(id, normal).values, {
    holdingYen: 18000,
    holdingPoints: 3,
    holdingMax: 100000,
    holdingMonths: 6,
    dangerPoints: 6,
    dangerMax: 300000,
    dangerMonths: 12,
  })
  for (const [mobileCar, fee] of Object.entries(feeByCar)) {
    const a = decide(id, { ...plain, mobileKind: 'holding', mobileCar })
    const b = decide(id, { ...plain, mobileKind: 'danger', mobileCar })
    const both = decide(id, { ...compare, mobileCar })
    assert.equal(a.values.holdingYen, fee)
    assert.ok(a.refs.includes('traffic.128.2'))
    assert.ok(!b.refs.includes('traffic.128.2'))
    assert.ok(b.refs.includes('traffic.117_4.1'))
    assert.deepEqual(both.values, { ...a.values, ...b.values })
    assert.deepEqual(b.values, {
      dangerMonths: 12,
      dangerMax: 300000,
      ...(mobileCar === 'bike' ? {} : { dangerPoints: 6 }),
    })
    assert.deepEqual(a.values, {
      holdingMonths: 6,
      holdingMax: 100000,
      holdingYen: fee,
      ...(mobileCar === 'bike' ? {} : { holdingPoints: 3 }),
    })
  }
})

test('35件を再計算。反則金なしと免許点数なしを別々に記録し、違う表の行を拒否する', async () => {
  assert.equal(phoneFineExamples.length, 35)
  for (const e of phoneFineExamples) {
    const r = await issue(id, e.facts, 'test', e.id)
    const d = r.record.decision
    assert.equal(await replay(r, 'test'), 'match', e.id)
    assert.equal(d.status, e.status, e.id)
    assert.deepEqual(d.values, e.expected, e.id)
    if (d.status !== 'calculated') {
      assert.equal(r.record.schedule, undefined)
      continue
    }
    const rows = r.record.schedule!.rows
    assert.equal(rows.length, e.facts.mobileKind === 'compare' ? 2 : 1)
    for (const [i, row] of rows.entries()) {
      const held = e.facts.mobileKind === 'holding' || (e.facts.mobileKind === 'compare' && i === 0)
      const bike = e.facts.mobileCar === 'bike'
      assert.equal(row.vehicle, e.facts.mobileCar)
      assert.equal(row.fine?.code, held ? 'f6-2' : undefined)
      assert.equal(row.basePoints?.code, bike ? undefined : held ? 'p1-9-5' : 'p1-8-3')
      if (held) {
        const f = row.fine!
        assert.equal(f.yen, Number(f.police!.thousandYen) * 1000)
        assert.equal(f.link, '#laws/traffic/f6-2/' + row.vehicle)
      } else assert.equal(Object.hasOwn(row, 'fine'), false)
      if (bike) assert.equal(Object.hasOwn(row, 'basePoints'), false)
    }
  }
  const r = await issue(id, normal, 'test')
  r.record.schedule!.rows[0].fine!.code = 'f16-2'
  assert.equal(await replay(r, 'test'), 'modified')
  r.sha256 = await digest(r.record)
  assert.equal(await replay(r, 'test'), 'mismatch')
  const s = await issue(id, normal, 'test')
  s.record.decision.values.dangerPoints = 9
  s.sha256 = await digest(s.record)
  assert.equal(await replay(s, 'test'), 'mismatch')
})
test('6つの除外で無用な入力を消し、判定APIでは残った値を拒否。固定画面は車種を聞かない', () => {
  for (const mobileUse of ['injury', 'minor', 'drink', 'licence', 'combined', 'other']) {
    const x = replaceFact(rule, normal, 'mobileUse', mobileUse)
    assert.deepEqual(x.facts, { mobileUse })
    assert.equal(decide(id, x.facts).status, 'review')
    assert.equal(decide(id, { ...normal, mobileUse }).status, 'invalid')
  }
  for (const mobileKind of ['fixed', 'other']) {
    const x = replaceFact(rule, normal, 'mobileKind', mobileKind)
    assert.deepEqual(x.facts, { ...plain, mobileKind })
    assert.equal(decide(id, x.facts).status, 'review')
    assert.equal(decide(id, { ...normal, mobileKind }).status, 'invalid')
  }
  for (const mobileCar of [null, '', undefined])
    assert.equal(decide(id, { ...compare, mobileCar }).status, 'missing')
  for (const mobileCar of [0, 18000, 'sedan', '自転車', [], {}, true])
    assert.equal(decide(id, { ...compare, mobileCar }).status, 'invalid')
})
test('短答、否定、先送りを混同しない。持っただけ・危険だったか不明で保持や交通の危険を選ばない', () => {
  for (const [key, choices] of Object.entries(phoneReplies)) {
    const field = key.split('.')[1]
    assert.equal(acceptsText(rule.fields[field], field, rule), true)
    for (const [value, texts] of Object.entries(choices))
      for (const t of texts) {
        assert.deepEqual(readReply(rule, field, {}, t), { kind: 'answer', value }, key + ' ' + t)
        assert.equal(readReply(rule, field, {}, t + 'とは言っていない').kind, 'error', t)
      }
    assert.equal(readReply(rule, field, {}, 'あとで').kind, 'skip')
  }
  for (const a of [
    '画面を見た',
    '1秒',
    '手に持って操作',
    '事故なし',
    '危険だったか不明',
    '保持か交通の危険',
    '保持ではない',
  ])
    assert.notEqual(readReply(rule, 'mobileKind', {}, a).kind, 'answer', a)
})

test('違反名が確かな場合だけ仮入力し、同時の違反は個別確認に回す', () => {
  const examples: [string, Record<string, string>][] = [
    ['普通車で携帯電話使用等（保持）の罰金と点数は？', { mobileKind: 'holding', mobileCar: 'car' }],
    ['大型車で携帯電話使用等（交通の危険）の罰金は？', { mobileKind: 'danger', mobileCar: 'large' }],
    [
      '一般原付で携帯電話使用等の保持と交通の危険を比較してください',
      { mobileKind: 'compare', mobileCar: 'moped' },
    ],
    ['16歳未満の自転車で携帯電話使用等（保持）の違反金いくら', { mobileUse: 'minor' }],
    ['自転車でスマホを見ていて事故を起こした場合の反則金は？', { mobileUse: 'injury' }],
    ['ながらスマホで酒気帯び運転の反則金は？', { mobileUse: 'drink' }],
    ['普通車でながらスマホと速度超過なら合計何点？', { mobileUse: 'combined' }],
    ['普通車で携帯電話使用等（保持）か交通の危険か分からない。反則金は？', { mobileCar: 'car' }],
    ['普通車で走行中にスマホを手に持って通話、事故なし。何点？', { mobileCar: 'car' }],
    ['普通車で固定したカーナビを注視すると反則金はいくら？', { mobileCar: 'car' }],
    ['自転車でスマホの画面を1秒見た。何点？', { mobileCar: 'bike' }],
    ['原付で走行中のながらスマホの違反点数を教えて', {}],
    ['特定小型原付でながらスマホ、反則金は？', {}],
    ['普通車か大型車でながらスマホ。何点？', {}],
    ['バイクでスマホの画面を見たら何点？', {}],
    ['信号待ちでスマホを持っただけ。違反なら反則金はいくら？', {}],
    ['手で保持しているだけのスマホ運転で何点？', {}],
    ['ながらスマホの違反点数は何点？', {}],
  ]
  for (const [q, f] of examples) {
    assert.ok(phoneRequest(q), q)
    assert.ok(ids(q).includes(id), q)
    assert.deepEqual(phoneFacts(q), f, q)
    assert.ok(!ids(q).includes('pointdoc'), q)
  }
})
test('曖昧な相談の3択から目的を保って進む。固定画面では乗り物の候補を先に確認できる', () => {
  for (const q of [
    'ながらスマホについて教えて',
    '運転中のスマホについて知りたい',
    '携帯電話使用等の違反について教えて',
  ]) {
    const c = clarify(q)!
    assert.equal(c.options.length, 3)
    assert.deepEqual(
      c.options.map((v) => ids(v.question)),
      [['drivephone'], [id], [id]],
    )
    assert.deepEqual(phoneFacts(c.options[1].question), {})
    assert.deepEqual(phoneFacts(c.options[2].question), { mobileKind: 'compare' })
  }
  const c = clarify('スマホを固定して画面を見たら違反ですか？点数も知りたい')!
  assert.deepEqual(
    c.options.map((v) => v.vehicle),
    ['cycle', 'car', 'motor', 'moped', 'scooter'],
  )
  assert.deepEqual(
    c.options.map((v) => phoneFacts(v.question).mobileCar),
    ['bike', 'car', 'moto', 'moped', undefined],
  )
  for (const o of c.options) assert.ok(ids(o.question).includes(id), o.label)
})
test('56件の対象外・別の目的・否定・別地域や時期を料金表に振り分けない', () => {
  const qs = [
    'スマホの料金はいくら？',
    'ながらスマホで歩行者が払う罰金',
    '歩きスマホの罰則',
    '自転車から降りてスマホで通話、反則金は？',
    '電車でスマホを使用したら罰金ですか？',
    '運転中の車の助手席でスマホを見たら何点',
    '高校での携帯電話使用等の違反金は？',
    'スマホで免許の点数を確認したい',
    '運転中にスマホの電源をつけて良いか',
    'スマホ運転の反則金をどこで払う？',
    '自転車でながらスマホの反則金の納付期限は？',
    '交通反則金をスマホで払える？',
    '運転中にスマホを充電するのにいくら？',
    'スマホの画面を修理するなら何円？',
    'カーナビの値段はいくらですか',
    '赤信号無視の点数をスマホで調べたい',
    '免許証不携帯の罰金はいくら',
    '自転車の灯火と携帯電話の料金の比較',
    '携帯電話使用等（保持）ではないのに罰金？',
    '自転車のながらスマホをしていないのに反則金を受けた',
    'ながらスマホの反則金以外で知りたい',
    'スマホ運転の違反点数はいらない',
    'ながらスマホ運転の罰則は聞いてない',
    '自転車でながらスマホをしたら点数が消える時期は？',
    '運転中のながらスマホの事故件数は',
    '日本以外でながらスマホの罰金はいくらですか',
    'アメリカの携帯電話使用等の違反金',
    '2023年のながらスマホの罰則',
    '改正前の自転車ながらスマホの反則金',
    '令和5年の原付のスマホ運転の罰則',
    '去年のながらスマホの罰則',
    '罰則の英訳がほしい 携帯電話使用等',
    'ながらスマホの罰金を経費にできる？',
    '自転車のながらスマホが禁止されたのはいつから？',
    'スマホを見ながら歩いて違反金取られた',
    '運転中のスマホが壊れたら賠償金はいくら？',
    '運転中はスマホを見ないのに罰金ですか？',
    'ながらスマホで青切符を受けたらどうやって支払いますか？',
    'スマホ操作でない場合の信号無視の反則金',
    '自転車のながらスマホの点数はいつ消える？',
    'ながらスマホは何点で免停？',
    'スマホ運転の取締りはどこでやってる？',
    '自転車のながらスマホの反則金が払えない',
    '自動車を運転中に携帯電話の着信料はいくら？',
    '普通車のながらスマホは事故率が高い？',
    '携帯電話使用等の違反統計は何件ですか',
    'スマホ運転で交通の危険がないなら禁止されない？',
    '自転車でスマホの画面を見るのは違反？',
    'ながらスマホ運転の反則金の支払期限だけを知りたい',
    '運転している人にスマホで電話してもいい？',
    '営業車を運転中のスマホで就業規則の違反金を払う？',
    'スマホで道路交通法の条文を検索する料金はいくら',
    '普通車でスマホを持っているだけでも禁止？',
    '自転車を押しながらスマホで通話したら反則金は？',
    '自転車のながらスマホ違反の反則金を分割できる？',
    'ながらスマホの罰金ではなく何が違反になるか知りたい',
  ]
  for (const q of qs) {
    assert.equal(phoneRequest(q), undefined, q)
    assert.ok(!ids(q).includes(id), q)
  }
})
test('複合質問36件で論点、入力候補、空欄を一つずつ検査', () => {
  assert.equal(mobileExamples.length, 36)
  assert.equal(mobileJourneys.length, 36)
  assert.equal(mobileExamples.flatMap((c) => c.expected).length, 77)
  let n = 0,
    fill = 0
  for (const c of mobileExamples) {
    const result = inspectQuestion(c)
    assert.equal(result.match, true, c.question)
    n += result.fieldChecks.length
    fill += result.fieldChecks.filter((x) => x.expected !== null).length
  }
  assert.deepEqual([n, fill], [222, 86])
})
