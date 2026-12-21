import assert from 'node:assert/strict'
import test from 'node:test'
import { decide, getRule } from '../src/registry.ts'
import { issue, replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import { clarify } from '../src/consult/clarify.ts'
import { familyFacts } from '../src/consult/family-inputs.ts'
import { guidesFor } from '../src/consult/guides.ts'
import {
  begin,
  createPlan,
  respond,
  confirm,
  focusTopic,
  offers,
  reuse,
  itemFor,
} from '../src/consult/plan/index.ts'
import { readReply } from '../src/consult/reply.ts'

function topics(q: string) {
  const initial = begin(q)
  return initial.kind === 'plan'
    ? initial.plan.items.map((x) => x.session.rule.id)
    : initial.kind === 'dialog'
      ? [initial.session.rule.id]
      : []
}
test('日付等で適用外が確定したら追加の事実を要求しない。不正な入力は先に拒否する', async () => {
  for (const [id, facts] of [
    ['legalcare', { divorce: '2026-03-31' }],
    ['carepriority', { arose: '2026-03-31' }],
    ['legalcare', { divorce: '2026-04-01', arrangement: 'already' }],
  ] as const) {
    const d = decide(id, facts)
    assert.equal(d.status, 'unmet')
    assert.deepEqual(d.values, { covers: 0 })
    assert.ok(d.refs.some((k) => k.startsWith('civil.r6n33_3')))
    const r = await issue(id, facts, engineId)
    assert.deepEqual(r.record.facts, facts)
    assert.equal(await replay(r, engineId), 'match')
    for (let n = 1; n <= 100; n++) {
      const valid =
        id === 'carepriority'
          ? { beneficiaries: n, due: 90000, applicability: 'standard' }
          : { arrangement: 'none', minors: n, care: 'standard' }
      assert.deepEqual(decide(id, { ...valid, ...facts }), d)
    }
    assert.equal(decide(id, { ...facts, [id === 'legalcare' ? 'minors' : 'due']: -1 }).status, 'invalid')
  }
  assert.equal(decide('legalcare', { arrangement: 'already' }).status, 'missing')
  assert.equal(decide('legalcare', { divorce: '2026-04-01' }).status, 'missing')
  assert.equal(decide('carepriority', { arose: '2026-04-01' }).status, 'missing')
})
test('同一の離婚日は確認後にだけ再利用する。協議や監護の条件、定期金の発生日は複製しない', () => {
  let p = createPlan('', ['assetlimit', 'splitlimit', 'legalcare', 'carepriority'])
  p = focusTopic(p, 'assetlimit')
  p = respond(p, 'divorce', '2026-04-01')
  p = respond(p, 'applicability', 'standard')
  assert.deepEqual(offers(focusTopic(p, 'splitlimit')), [])
  p = confirm(p)
  for (const id of ['splitlimit', 'legalcare']) {
    const next = focusTopic(p, id)
    assert.deepEqual(itemFor(next).session.facts, {})
    assert.deepEqual(
      offers(next).map((o) => o.facts),
      [{ divorce: '2026-04-01' }],
    )
    assert.deepEqual(itemFor(reuse(next, 'assetlimit')).session.facts, { divorce: '2026-04-01' })
  }
  assert.deepEqual(offers(focusTopic(p, 'carepriority')), [])
  assert.throws(() => reuse(focusTopic(p, 'carepriority'), 'assetlimit'))
})
test('日付の提案は成立と発生を区別し、予定、否定、複数候補、別居、範囲を保留する', () => {
  for (const q of [
    '2026年4月1日に離婚の申立てをした',
    '2026年4月1日に離婚予定',
    '2026年4月1日に離婚を考えている',
    '2008年3月10日に離婚した友達がいる。私は去年結婚した',
    '離婚日は2026年4月1日か2026年3月31日',
    '離婚日は2026年4月1日または4月2日',
    '離婚日は2026年3月31日ではない',
    '2026/3/31か2026/4/1に離婚した',
    '2026/3/31か4/1に離婚した',
    '2026年3月31日に離婚し、別の人と2026年7月1日に離婚',
    '2026年4月1日に別居、4月末に離婚',
    '2026年4月1日に離婚届を受け取った',
    '2026年4月1日に離婚したい',
    '去年離婚、2026年4月1日に年金分割した',
    '離婚日は2026年4月1日以前',
    '令和8年2月29日に離婚した',
    '2026年4月1日より前に離婚した場合',
    '離婚日は2026年4月1日から2026年4月10日の間',
    '離婚日は2026年4月1日頃',
    '2026年4月1日に離婚したら',
    '2026年3月31日に離婚しませんでした',
    '2026年4月1日か2026年4月2日に離婚した',
  ])
    for (const id of ['legalcare', 'splitlimit', 'assetlimit']) assert.deepEqual(familyFacts(id, q), {}, q)
  for (const when of ['令和8年4月1日', '2026年4月1日', '2026/4/1', '２０２６－０４－０１']) {
    const q = '令和8年3月31日に離婚。' + when + 'に発生した養育費の先取特権と年金分割の期限'
    assert.deepEqual(familyFacts('carepriority', q), { arose: '2026-04-01' })
    assert.deepEqual(familyFacts('splitlimit', q), { divorce: '2026-03-31' })
  }
  for (const q of [
    '2026年4月1日に離婚',
    '2026年4月1日に養育費を合意した',
    '養育費の支払期日は2026年4月1日',
    '2026年4月1日に発生した事故。養育費の上限は？',
  ]) {
    assert.deepEqual(familyFacts('carepriority', q), {}, q)
  }
})
test('合計と1人当たり、概算、相場、養育する子と人数一般を混同しない', () => {
  for (const q of [
    '対象の子1人当たりの養育費は月5万円',
    '子2人それぞれに養育費月5万円',
    '子供2人で合計養育費月5万円から7万円',
    '養育費の合計月額の目安を月5万円と仮定',
    '子1人ずつ別々に月5万円',
    '子ども2人のうち片方だけ',
    '3人ではなく2人の子ども',
    '未成年の子ども3人、成年の子が4人',
    '養育費月5万円ずつ',
    '子ども2人、うち1人は3月に成人',
    '養育費の月額は-4万円',
    '求めたい養育費は月6万円',
    '子どもが2人増えた予定',
    '養育費は月100万円以下',
    '養育費は月5万円が相場ですか？',
    '養育費は月8万円ではありません',
    '養育費は月10万円にしたい',
    '養育費は月5万円もらう予定',
    '養育費は月5万円を申請したい',
  ])
    assert.equal(familyFacts('carepriority', q)?.due, undefined, q)
  for (const q of [
    '子供3人のうち未成年は2人',
    '子ども1人当たりの金額',
    '子どもが2人増える予定',
    '子ども1人の法定養育費と養育費の先取特権の上限',
  ])
    for (const id of ['carepriority', 'legalcare']) assert.deepEqual(familyFacts(id, q), {}, q)
  assert.deepEqual(familyFacts('carepriority', '子2人の養育費は月18万円。先取特権の上限は？'), {
    due: 180000,
    beneficiaries: 2,
  })
})
test('あいまいな養育費の質問は決め方、法定額、回収について聞き返す。別制度の質問から計算を開始しない', () => {
  const c = clarify('子ども2人の養育費はいくら？')
  assert.equal(c?.subject, 'support')
  assert.ok(c)
  assert.deepEqual(
    c.options.map((x) => topics(x.question)),
    [[], ['legalcare'], ['carepriority']],
  )
  assert.ok(guidesFor(c.options[0].question).some((g) => g.id === 'support-agreement'))
  for (const q of [
    '2026年4月1日から別居、養育費はいくらが相場？',
    '共同親権で子供の戸籍の氏の変更手続を片親で行いたい',
    '財産分与の割合と年金分割の対象期間を知りたい',
    '法定養育費の課税の扱いは？',
    '養育費の先取特権の申立書の書き方は？',
    '共同親権で両親の同意がなくても個人情報を開示？',
    '共同親権ではなく単独親権に変えたい',
    '年金分割に必要な書類は？',
    '婚姻費用の先取特権はいくらですか？',
    '3号分割に必要な厚生年金の加入期間は？',
    '養育費は何歳まで払えばいいの？',
    '養育費を決めずに離婚した。財産分与の金額は？',
    '法定養育費の支払いが困難です',
    '厚生年金の年金分割をしたら増える年金は何年分ですか？',
  ])
    assert.deepEqual(topics(q), [], q)
  assert.deepEqual(topics('年金分割ではなく財産分与の期限'), ['assetlimit'])
  assert.deepEqual(topics('財産分与の金額と年金分割の請求期限'), ['splitlimit'])
  assert.deepEqual(topics('養育費は不要で、財産分与の期限と年金分割の期限は？'), ['assetlimit', 'splitlimit'])
})
test('短い回答は質問された項目で解釈し、単一の事情から条件全体の充足を仮定しない', () => {
  const reply = (id: string, key: string, q: string) => readReply(getRule(id)!, key, {}, q)
  assert.deepEqual(reply('assetlimit', 'divorce', '令和8年3月31日に離婚しました'), {
    kind: 'answer',
    value: '2026-03-31',
  })
  assert.deepEqual(reply('legalcare', 'arrangement', '離婚時に決めた'), { kind: 'answer', value: 'already' })
  assert.deepEqual(reply('carepriority', 'applicability', '一部入金あり'), {
    kind: 'answer',
    value: 'review',
  })
  assert.deepEqual(reply('splitlimit', 'applicability', '調停中'), { kind: 'answer', value: 'review' })
  assert.equal(reply('jointcare', 'authority', '共同親権').kind, 'error')
  assert.equal(reply('jointcare', 'act', '転校').kind, 'error')
  assert.equal(reply('legalcare', 'care', '私が監護').kind, 'error')
})
