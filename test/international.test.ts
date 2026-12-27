import assert from 'node:assert/strict'
import test from 'node:test'
import { getRule, decide } from '../src/registry.ts'
import { proposals, progress, start, answer } from '../src/consult/dialog.ts'
import { optionsFor } from '../src/consult/options.ts'
import { readReply } from '../src/consult/reply.ts'
import { internationalIds } from '../src/router/international.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { begin } from '../src/consult/plan/index.ts'

const issue = getRule('idpissue')!
const photo = getRule('idpphoto')!
const duty = getRule('idpreturn')!
const advice = (s: string) =>
  guidesFor(s)
    .filter((g) => 'international' in g)
    .map((g) => g.id)
function selected(s: string) {
  const r = begin(s)
  return r.kind === 'dialog'
    ? [r.session.rule.id]
    : r.kind === 'plan'
      ? r.plan.items.map((i) => i.session.rule.id)
      : []
}

test('渡航・入国の向きと申請の目的が分からないときは選択後に手続を決める', () => {
  for (const q of ['国際免許ってどれくらい有効？', '国際運転免許証について教えて', '国際免許の期限は？']) {
    assert.deepEqual(selected(q), [])
    assert.deepEqual(advice(q), [])
    const card = clarify(q)!
    assert.match(card.prompt, /どこで/)
    assert.deepEqual(advice(card.options[0].question), [q.includes('について') ? 'idp-abroad' : 'idp-term'])
    assert.deepEqual(advice(card.options[1].question), ['idp-arrival'])
  }
  const q = '日本の免許の有効期限まで半年ですが申請できる？'
  const c = clarify(q)!
  assert.match(c.prompt, /何の手続/)
  assert.deepEqual(selected(q), [])
  assert.deepEqual(
    c.options.map((o) => selected(o.question)),
    [['idpissue'], ['renewearly'], ['renewwindow']],
  )
  assert.deepEqual(advice(c.options[0].question), ['idp-term'])
  for (const item of clarify('国外運転免許証について教えて')!.options)
    assert.ok(selected(item.question).length || advice(item.question).length, item.question)
})
test('同じ免許の語を含む、別の申請・否定・他の資格を割り込ませない', () => {
  for (const s of [
    '教員免許で国際免許取れますか',
    '国際免許ではなく国内の免許を申請するには？',
    '国際免許を再交付する場合の費用',
    '海外で船舶を運転できる操縦免許の申請',
    '日本の運転免許の更新期間は？',
    '国際免許証を紛失した',
    '国際免許の住所変更には何が必要？',
    '国際免許状を取得するには？',
  ]) {
    assert.deepEqual(
      selected(s).filter((r) => internationalIds.has(r)),
      [],
      s,
    )
    assert.deepEqual(advice(s), [], s)
  }
  assert.deepEqual(selected('国際免許を持っていますが、日本ではいつまで使えますか'), ['visitperiod'])
  assert.deepEqual(selected('国際免許で日本で車を運転できる？'), [])
  assert.deepEqual(advice('外国で国際免許を取得。日本の運転免許に切り替えたい'), ['swap-idp'])
  assert.deepEqual(advice('国際免許で日本で車を運転できる？'), ['idp-arrival'])
  assert.deepEqual(advice('海外旅行でレンタカーを借りたい。マイナ免許証だけで大丈夫？'), [
    'idp-abroad',
    'idp-wallet',
  ])
  assert.deepEqual(advice('海外用の国際免許、写真と必要書類、手数料は？'), [
    'idp-docs',
    'idp-picture',
    'idp-cost',
  ])
  assert.deepEqual(advice('国外運転免許証の代理人申請はできますか？'), ['idp-proxy'])
})
test('対応する国内免許と限定、併有、状態の候補を別々に確認する', () => {
  for (const [q, want] of [
    ['中型８ｔ限定のみで国際免許は作れる？', { domesticClass: 'eight', alsoDrive: 'none' }],
    ['準中型免許（5t限定）のみ。国外運転免許証の区分は？', { domesticClass: 'five', alsoDrive: 'none' }],
    [
      '大型二種免許、普通二輪、牽引免許あり。国外運転免許証の指定区分は？',
      { domesticClass: 'medium', alsoDrive: 'both' },
    ],
    ['普通自動二輪の免許のみ。国際免許を申請できますか', { domesticClass: 'bike' }],
    ['原付免許しか持ってないけど国際免許は作れる？', { domesticClass: 'excluded' }],
    ['大型特殊しかない。国際免許取れる？', { domesticClass: 'special' }],
    [
      '免停予定です。有効な普通免許で国外免許を申請出来ますか',
      { domesticClass: 'car', domesticState: 'review' },
    ],
    ['有効なパスポートと普通免許。国際免許を作るには？', { domesticClass: 'car' }],
    ['普通免許だけで国際免許を申請できる？パスポートは有効です', { domesticClass: 'car', alsoDrive: 'none' }],
    [
      '有効な普通免許だけで国際免許を申請できる？',
      { domesticClass: 'car', alsoDrive: 'none', domesticState: 'valid' },
    ],
    ['国際免許の申請で、普通免許に牽引も二輪もなし', { domesticClass: 'car' }],
    ['国際免許の申請、普通免許に二輪はないが牽引はある', { domesticClass: 'car' }],
    ['国内免許の残りが半年でも国際免許を取得できますか', {}],
    ['免許証の期限がまだ1年ないのですが、国際免許証の申請は可能でしょうか', {}],
  ] as const) {
    assert.ok(selected(q).includes('idpissue'), q)
    assert.deepEqual(proposals(issue, q), want, q)
  }
  for (const s of [
    '普通免許を持ってない',
    '中型かもしれない',
    '普通免許ではなく原付のみ',
    '普通二輪で行く。国際免許だけでいい？',
    '限定が不明',
    '夫婦で普通免許と二輪を持つ',
  ])
    assert.deepEqual(proposals(issue, s + '。国際免許を申請したい'), {}, s)
})
test('2つの附則で指定を変え、空欄と停止中に指定印を出さない', () => {
  for (const [c, ref] of [
    ['eight', 'trafficRules.h18co4_body.15'],
    ['five', 'trafficRules.h28co49_16.1'],
  ]) {
    let d = start(issue)
    d = answer(d, 'domesticClass', c)
    assert.equal(progress(d).key, 'domesticState')
    d = answer(d, 'domesticState', 'soon')
    assert.equal(progress(d).key, 'alsoDrive')
    const r = progress(answer(d, 'alsoDrive', 'both')).decision
    assert.equal(r.values.category, 'ABE')
    assert.ok(r.refs.includes(ref))
    assert.match(r.detail, /期間前更新/)
  }
  for (const f of [
    { domesticClass: 'five' },
    { domesticState: 'stopped' },
    { domesticClass: 'excluded' },
    { domesticState: 'review' },
  ])
    assert.equal(decide(issue.id, f).values.category, undefined)
  for (const [k, s, v] of [
    ['domesticClass', '８トン限定', 'eight'],
    ['domesticState', '有効で残り半年', 'soon'],
    ['alsoDrive', '二輪とけん引', 'both'],
  ])
    assert.deepEqual(readReply(issue, k, {}, s), { kind: 'answer', value: v }, s)
})
test('返納、提出、返還請求、対象外の停止を分ける', () => {
  for (const [text, fields] of [
    [
      '渡航中に日本の免許が停止。免停中に帰国したら国外免許の提出は？',
      { permitEvent: 'stop', atEvent: 'abroad', backDuring: 'yes' },
    ],
    ['免停が明けました。提出した国外運転免許証を返してもらえますか', { permitEvent: 'claim' }],
    ['日本で国外運転免許証の期限が切れた。返納期限は？', { permitEvent: 'expiry', atEvent: 'japan' }],
    ['出国後に日本の免許が失効。国外運転免許証はいつ返す？', { permitEvent: 'lapse', atEvent: 'abroad' }],
    ['海外で免停になったら国際免許証が使えるの？', {}],
  ] as const) {
    assert.deepEqual(selected(text), [duty.id], text)
    assert.deepEqual(proposals(duty, text), fields, text)
  }
  assert.equal(decide(duty.id, { permitEvent: 'stop', atEvent: 'abroad' }).status, 'missing')
  assert.equal(decide(duty.id, { permitEvent: 'stop', atEvent: 'abroad', backDuring: 'no' }).status, 'review')
  assert.deepEqual(decide(duty.id, { permitEvent: 'lapse', atEvent: 'abroad' }).values, {
    action: 'return',
    start: '帰国時',
  })
})
test('写真の縦横や撮影時期を補わず、逆転と古い写真を1項目でも検知する', () => {
  const read = (s: string) => proposals(photo, '国際免許の写真は' + s)
  for (const s of [
    '45×35mm',
    '横向きでなく正面',
    '1か月前か7か月前',
    '4か月前と8か月前のどっち？',
    '縦45mmか縦35mm',
    '6か月前かもしれない',
  ])
    assert.deepEqual(read(s), {}, s)
  assert.deepEqual(read('縦４．５ｃｍ×横３．５ｃｍ'), { photoHeight: 45, photoWidth: 35 })
  assert.deepEqual(read('縦35mm横45mm'), { photoHeight: 35, photoWidth: 45 })
  assert.deepEqual(read('6ヶ月前に撮影'), { photoPeriod: 'recent' })
  for (const s of ['縦35mm横45mm', '横34mm', '7か月前に撮影', '横向きです', '裏面に名前が未記入'])
    assert.equal(decide(photo.id, read(s)).status, 'unmet', s)
  assert.equal(decide(photo.id, read('宗教上の理由で頭部を覆った')).status, 'review')
  assert.equal(decide(photo.id, { photoWidth: 35, photoHeight: 45 }).status, 'missing')
  assert.equal(decide(photo.id, { photoWidth: 35.1, photoHeight: 45 }).status, 'invalid')
  assert.deepEqual(
    optionsFor(photo, 'photoWidth', {}).map((o) => o.value),
    [35, 24, 30, 45],
  )
})

test('画面が後続項目を省いても、直接渡された不正値は拒み、複数の不備はすべて表示する', () => {
  assert.equal(decide(issue.id, { domesticState: 'stopped', alsoDrive: 'cc' }).status, 'invalid')
  assert.equal(decide(duty.id, { permitEvent: 'claim', atEvent: 'Mars' }).status, 'invalid')
  assert.equal(decide(photo.id, { photoHeight: 30, photoWidth: -1 }).status, 'invalid')
  const multiple = decide(photo.id, {
    photoHeight: 45,
    photoWidth: 33,
    photoPeriod: 'old',
    photoBack: 'empty',
    photoFace: 'ok',
  })
  assert.equal(multiple.status, 'unmet')
  for (const word of ['縦45mm', '6か月以内', '裏面']) assert.ok(multiple.detail.includes(word))
})

test('複合相談で縦だけで不適合と判定できても、質問に横があれば両方の長さを記録する', () => {
  for (const [question, height, width] of [
    ['準中型5t限定のみで国外運転免許証の指定区分は？写真は縦30mm・横24mmでもいい？', 30, 24],
    ['国際免許の写真は縦35mm・横45mmでいい？原付免許だけで申請できる？', 35, 45],
  ] as const) {
    const entry = begin(question)
    assert.equal(entry.kind, 'plan')
    const d = entry.plan.items.find((x) => x.session.rule.id === photo.id)!.session
    assert.deepEqual(d.facts, { photoHeight: height, photoWidth: width })
    assert.equal(progress(d).decision.status, 'unmet')
  }
})
