import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { start, answer, progress } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { replaceFact } from '../src/consult/fields.ts'
import { ticketReplies, ticketFacts } from '../src/consult/ticket-inputs.ts'
import { ticketIds, ticketRequests } from '../src/router/ticket.ts'
import { ticketExclusions } from '../src/rules/ticket.ts'
import { ticketExamples } from '../src/examples/ticket.ts'
import { observe } from '../checks/external/score.ts'
import { readRequests } from '../src/consult/plan/requests.ts'

const person = 'ticketperson'
const rider = { age: 16, vehicle: 'cycle', condition: 'clear', cause: 'none', basis: 'listed' }
const year = (age: number) => decide(person, { ...rider, age })
test('年齢にほかの除外を重ねても信頼できる理由を列挙する。未知や矛盾を通過にしない', () => {
  for (let age = 0; age <= 125; age++) {
    assert.equal(year(age).status, age >= 16 ? 'met' : 'unmet')
    assert.equal(decide(person, { age }).status, age >= 16 ? 'missing' : 'unmet')
  }
  const parts = {
    age: 15,
    vehicle: 'car',
    permit: 'suspended',
    cause: 'caused',
    condition: 'drugs',
    basis: 'unsure',
  }
  assert.deepEqual(
    ticketExclusions(parts).map((x) => x.number),
    [1, 2, 3, 4],
  )
  const d = decide(person, parts)
  for (const n of [1, 2, 3, 4]) assert.ok(d.detail.includes('第' + n + '号'))
  for (const ref of ['traffic.125.2', 'traffic.107_2.1', 'traffic.117_2.1']) assert.ok(d.refs.includes(ref))
  assert.equal(decide(person, { ...parts, permit: 'invalid', age: -1 }).status, 'invalid')
  assert.equal(decide(person, { age: 15, cause: 'not-a-cause' }).status, 'invalid')
  assert.equal(decide(person, { age: 17, vehicle: 'cycle', permit: 'suspended' }).status, 'missing')
  assert.equal(decide(person, { ...rider, permit: 'suspended' }).status, 'met')
  assert.equal(decide(person, { ...rider, vehicle: 'car', permit: 'international' }).status, 'met')
  assert.equal(decide(person, { ...rider, condition: 'alcohol', vehicle: 'other' }).status, 'review')
  assert.equal(decide(person, { ...rider, condition: 'alcohol', vehicle: 'light' }).status, 'met')
  assert.match(
    decide(person, { ...rider, condition: 'alcohol', vehicle: 'light' }).detail,
    /酒気を帯びての運転は禁止/,
  )
  for (const [key, value] of Object.entries({
    cause: 'unsure',
    vehicle: 'other',
    condition: 'unsure',
    basis: 'unsure',
  }))
    assert.deepEqual(decide(person, { ...rider, [key]: value }).values, {})
})
test('車両や書面を変更したら、他の車両の資格や種別・出頭の入力を残さない', () => {
  const r = getRule(person)!
  const original = { ...rider, vehicle: 'car', permit: 'restricted' }
  const { facts } = replaceFact(r, original, 'vehicle', 'cycle')
  assert.equal(facts.permit, undefined)
  assert.equal(facts.basis, undefined)
  assert.equal(progress(start(r, '', facts)).key, 'basis')
  const cost = getRule('ticketsend')!
  const old = start(cost, '', { origin: 'same', appearance: 'neither' })
  const newer = answer(old, 'origin', 'other')
  assert.deepEqual(newer.facts, { origin: 'other' })
  assert.equal(progress(newer).decision.status, 'unmet')
  assert.equal(progress(answer(newer, 'origin', 'same')).key, 'appearance')
})
test('手元の事実だけで回答を省ける。保留や未確認からは手続を確定しない', () => {
  assert.equal(progress(start(getRule(person)!, '', { vehicle: 'car', permit: 'none' })).stage, 'ready')
  assert.equal(progress(start(getRule(person)!, '', { age: 16, vehicle: 'small' })).key, 'condition')
  const r = getRule('ticketnotice')!
  assert.equal(progress(answer(start(r), 'identity', 'place')).stage, 'ready')
  assert.equal(decide('ticketnotice', { identity: 'unsure', risk: 'present' }).status, 'unmet')
  const after = decide('ticketcredit', { after: 'disputed' })
  assert.equal(after.status, 'review')
  assert.deepEqual(after.values, {})
  assert.ok(after.refs.includes('traffic.125.2'))
  assert.equal(ticketExamples.filter((x) => x.kind === 'case').length, 3)
  for (const row of ticketExamples) {
    const d = decide(row.rule, row.facts)
    assert.equal(d.status, row.status, row.id)
    assert.deepEqual(d.values, row.expected, row.id)
  }
})
test('選択肢と短い回答のどちらでも同じ区分に進む。曖昧な返答は決めない', () => {
  for (const [name, groups] of Object.entries(ticketReplies)) {
    const [id, key] = name.split('.')
    const rule = getRule(id)!
    for (const text of ['不明', 'わからない', 'スキップ'])
      assert.deepEqual(readReply(rule, key, {}, text, '2026-12-18'), { kind: 'skip' })
    const f = rule.fields[key]
    if (f.type !== 'choice') assert.fail(name)
    assert.deepEqual(Object.keys(groups).sort(), Object.keys(f.choices).sort(), name)
    for (const [value, labels] of Object.entries(groups)) {
      for (const text of [...labels, f.choices[value]])
        assert.deepEqual(
          readReply(rule, key, {}, text, '2026-12-18'),
          { kind: 'answer', value },
          name + ' / ' + text,
        )
    }
  }
  for (const [key, text] of [
    ['condition', '酒を飲んだ'],
    ['permit', '国際免許証を持っている'],
    ['cause', '事故はあった'],
    ['vehicle', '電動のキックボード'],
    ['permit', '免許証を忘れた'],
  ])
    assert.notEqual(readReply(getRule(person)!, key, {}, text, '2026-12-18').kind, 'answer')
})
test('曖昧な条件や別人の年齢と資格を推測しない。事故があったことだけで因果関係を仮入力しない', () => {
  for (const q of [
    '自転車の違反で交通事故を起こしたか不明。反則者になる？',
    '私が自転車で事故。相手も違反していた。反則者の条件は？',
    '自転車でうっかり交通事故。反則者になりますか？',
    '違反で事故を起こしていないのに青切符の対象にならない？',
  ])
    assert.equal(ticketFacts(person, q)?.cause, undefined, q)
  for (const q of [
    '子供を乗せた親が運転。15歳の同乗者に青切符？',
    '16歳未満の子が違反',
    '15歳から16歳の境目は？',
    '16歳の子が運転者で15歳の子が事故の相手。反則者の要件は？',
    '15歳と聞いたが訂正。17歳でした',
  ])
    assert.equal(ticketFacts(person, q)?.age, undefined, q)
  for (const q of [
    '免許証を忘れたら無免許になって青切符の対象？',
    '普通車で無免許かどうか不明',
    '免許が停止中ではない。普通車の青切符の要件は？',
    '国際免許を持っているが日本で普通車を運転できる？',
  ])
    assert.equal(ticketFacts(person, q)?.permit, undefined, q)
  assert.deepEqual(ticketFacts(person, '普通車を無免許で運転していました'), {
    vehicle: 'car',
    permit: 'none',
  })
  assert.deepEqual(ticketFacts(person, '16歳。自転車での違反で交通事故を起こしました'), {
    vehicle: 'cycle',
    age: 16,
    cause: 'caused',
  })
  assert.deepEqual(ticketFacts('ticketnotice', '氏名と居所が不明'), { identity: 'neither' })
  assert.deepEqual(ticketFacts('ticketnotice', '居所も氏名も不明'), { identity: 'neither' })
  assert.deepEqual(ticketFacts('ticketnotice', '氏名は知っているが居所だけ不明'), { identity: 'place' })
})
test('金額の質問を他の相談へ波及させず、書面と預けたお金の扱いを取り違えない', () => {
  const q = '年収5000万円の税金はいくら。反則金の通告書に郵送料もかかりますか'
  assert.deepEqual(observe(q).selected, ['salary', 'ticketsend'])
  assert.deepEqual(observe('年収5000万なら税金はいくら？普通車の青切符の対象から外れる条件は？').selected, [
    'salary',
    person,
  ])
  assert.deepEqual(observe('自転車の違反で事故を起こしたら青切符？').selected, [person])
  assert.deepEqual(
    observe('反則金を仮納付したら別の種別で通告。支払い期限はいつまで、返金はある？').selected,
    ['ticketcredit', 'ticketdays'],
  )
  assert.deepEqual(observe('青切符の告知で居所と氏名が不明の例外を教えて').selected, ['ticketnotice'])
  assert.deepEqual(observe('自転車の青切符の対象年齢と、反則者から外れる条件を知りたい').selected, [
    'blueticket',
    person,
  ])
  assert.deepEqual(observe('反則金の送付費用と返還を一緒に確認したい').selected, [
    'ticketsend',
    'ticketcredit',
  ])
  assert.equal(readRequests('反則金の通告書の送付費用について。別件です。年収5000万の税金は？').length, 2)
})
test('送料、氏名、仮納付、免停という単語だけで開始しない。失効の争いや別制度と区別する', () => {
  for (const q of [
    '送料はいくら？',
    '青切符なし。宅配便の送料が気になる',
    '税金の郵送料と反則金の納付方法を教えて',
    '買ったものの送料と代金の返還について',
    '交通反則金を仮納付する場合、領収書は再度もらえますか',
    '青切符の英訳と居所の意味',
    '青キップの異議申立てが対象外となる場合は？',
    '令和8年3月の自転車事故は青切符の対象になる？',
    '自転車で事故を起こしたので今すぐ何をすればいいですか',
    '反則金の郵送料はいくらか',
    'フランスで交通違反。反則金を仮納付したら返金されますか？',
    '青切符の氏名の記載ミスを訂正したい',
    '反則金を仮納付したけど、何日で戻る？',
    '放置違反金の仮納付の返還と使用者の責任は？',
    '自転車の青キップで免停？',
    '普通車の当て逃げ事故と保険のこと',
    '家賃を仮払いして返金を請求した',
    'サッカーの反則金は仮納付後に返還されますか',
    'スマホの注視は何秒？',
    '反則金返還の振込先は？',
  ]) {
    assert.equal(ticketRequests(q).size, 0, q)
    assert.ok(!observe(q).selected.some((id) => ticketIds.has(id)), q)
  }
})
