import test from 'node:test'
import assert from 'node:assert/strict'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { observe } from '../checks/external/score.ts'
import { missingVehicle, trafficAnswers } from '../src/router/traffic-inquiry.ts'

const ask = [
  '青キップは誰が対象で、いつから始まりましたか？',
  '交通違反をしたらどうなるんですか',
  '悪質な違反はすぐに青切符ですか？',
  '指導警告と赤切符と青切符はどう違う？',
  '16歳未満の子の交通違反はどうなる？',
  'イヤホンを着けていると青きっぷになりますか？',
  'スマホの注視って何秒からですか？',
  '歩道を走ると青切符を切られますか？',
  'ヘルメットをしなかったら青切符ですか？',
  '青切符の対象年齢は？',
  '反則金を取られるのはどんな違反なの？',
  '無免許だと青切符の対象ですか',
  '青切符の取締りはいつから変わった？',
  '悪質で危険な違反は検挙の対象なの？',
  '16才未満が交通違反をしたらどうなる？',
  '指導警告が先？青キップが先？',
  '赤切符と青切符の違いを教えて',
  'イヤフォンだけで青切符の対象？',
  'ヘルメット未着用だと青キップになる？',
  'スマホの画面の注視ってどれくらい？',
  'スマホを注視すると青切符を切られますか',
  '運転中にスマホを何秒見たら違反になる？',
  '15歳以下の違反も同じなの？',
  '歩道通行で青切符になる？',
  '青切符を切るときってどんなとき？',
  '交通違反をしたときの流れは？',
  'スマホの画面を注視したら違反？',
  '16歳未満で交通違反をしたら捕まる？',
  '青切符と赤切符と指導警告、どう違うのでしょう？',
]
const controls = [
  '電車の青切符は発売がいつから？',
  'ゲームで16歳未満の規約違反はどうなる？',
  'スマホを何秒見たら画面は消えますか',
  'スマホで注視点を記録する検査です',
  'アニメキャラのヘルメットを買いたい',
  '職場でイヤホンは規則違反ですか',
  'イヤホンで音楽を聴いて仕事のミスが増えた',
  'バスの乗客がスマホを注視したらどうなる？',
  '助手席でスマホ画面を注視すると交通違反ですか',
  '赤切符の英訳と青切符の英訳は？',
  '自動車の青切符の納付期限を教えて',
  '給料日に年収での所得税を教えて',
  '16歳未満の労働条件違反はどうなる？',
  '16歳未満の門限違反はどうなる？',
  '自転車の交通違反の統計を知りたい',
  '青切符の用紙をなくしました',
  '路上駐車の反則金が未払い',
  '16歳未満で飲酒した違反はどうなるの？',
  'アメリカで自転車の違反は青切符の対象？',
  '令和7年の交通違反はどうなる？',
  '子どものスマホの画面注視は何秒が適当？',
]
const guides = (q: string) => guidesFor(q).map((g) => g.id)
const normalize = (s: string) => s.normalize('NFKC').replace(/\s/g, '')
test('見出しに頼らず車種を聞く。選んだ後は元の質問を残し、同じ聞き返しにも空の案内にも戻らない', () => {
  for (const question of ask) {
    assert.deepEqual(observe(question).selected, [], question)
    assert.deepEqual(guides(question), [], question)
    const prompt = clarify(question)
    assert.equal(prompt?.subject, 'road', question)
    const options = prompt!.options
    assert.deepEqual(
      options.map((o) => o.vehicle),
      /ヘルメット/.test(question)
        ? ['cycle', 'motor', 'moped', 'scooter']
        : ['cycle', 'car', 'motor', 'moped', 'scooter'],
      question,
    )
    for (const { question: q, vehicle } of options) {
      assert.ok(q.endsWith(question), q)
      assert.equal(clarify(q), undefined, q)
      const answer = guides(q)
      const selected = observe(q).selected
      assert.ok(answer.length || selected.length, q)
      if (vehicle !== 'cycle') {
        assert.ok(!selected.some((id) => ['helmet', 'sidewalk', 'blueticket'].includes(id)), q)
        assert.ok(!answer.some((id) => id.startsWith('bike-') || id.startsWith('cycle-')), q)
      } else {
        assert.ok(!answer.some((id) => id.startsWith('motor-') || id.startsWith('vehicle-')), q)
      }
      if (/イヤ/.test(q)) assert.ok(answer.includes(vehicle === 'cycle' ? 'bike-audio' : 'vehicle-audio'), q)
      if (/スマホ/.test(q)) {
        if (vehicle === 'cycle') assert.ok(answer.includes('bike-phone'), q)
        if (vehicle !== 'cycle' || /何秒|どれくらい/.test(question))
          assert.ok(answer.includes('screen-time'), q)
      }
      if (/ヘルメット/.test(q))
        assert.ok(
          answer.includes(
            vehicle === 'cycle' ? 'cycle-head' : vehicle === 'scooter' ? 'small-helmet' : 'motor-head',
          ),
          q,
        )
    }
  }
})
test('車種が明らかな相談、業務、助手席、鉄道、外国の事例や交通以外の違反を分ける', () => {
  for (const q of controls) {
    assert.equal(missingVehicle(normalize(q)), undefined, q)
    assert.equal(trafficAnswers(normalize(q)).size, 0, q)
    assert.ok(!observe(q).selected.includes('blueticket'), q)
    assert.ok(!clarify(q)?.options.some((o) => o.vehicle), q)
  }
  for (const q of [
    '自転車ではない。青切符の対象年齢は？',
    '自転車以外の交通違反も青切符の対象なの？',
    '自転車じゃないです。ヘルメット未着用で青切符？',
  ]) {
    assert.deepEqual(observe(q).selected, [], q)
    const c = clarify(q)
    assert.ok(c, q)
    assert.ok(
      c.options.every((o) => o.vehicle && o.vehicle !== 'cycle'),
      q,
    )
    for (const o of c.options) {
      assert.ok(guides(o.question).length, o.question)
      assert.ok(!guides(o.question).some((id) => /^(?:bike|cycle)-/.test(id)), o.question)
    }
  }
})
test('免許の点数や停止だけで自転車の年齢を聞かない。両方を求めたらどちらも残す', () => {
  for (const q of [
    '自転車で青切符をもらうと普通免許の点数に影響する？',
    '自転車の青きっぷで運転免許の停止処分になる？',
    '自転車の青キップは免停になることがある？',
    '自転車の青切符の違反点数は何点？',
  ]) {
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(guides(q), ['bike-points'], q)
  }
  for (const q of [
    '自転車の青切符は何歳からで、免許停止にもなる？',
    '自転車の違反で免停になる？青切符の対象年齢も教えて',
  ]) {
    assert.deepEqual(observe(q).selected, ['blueticket'], q)
    assert.deepEqual(guides(q), ['bike-points'], q)
  }
  assert.deepEqual(guides('自転車の青切符はいつから始まった？'), ['cycle-ticket'])
  assert.deepEqual(observe('自転車の青切符は何歳から？').selected, ['blueticket'])
  assert.deepEqual(guides('自転車の青切符の納付はいつまで？'), ['road-payment'])
})
test('年収と別の質問、質問の並べ替え、同じ質問内の複数条件を保持', () => {
  const a = '年収5000万円の税金はいくら？'
  const b = '青切符はいつから始まりましたか？'
  for (const q of [a + '別件です。' + b, b + '別件です。' + a, '①' + a + '②' + b, '1. ' + b + ' 2. ' + a]) {
    const parts = readRequests(q)
    assert.equal(parts.length, 2, q)
    const first = parts.find((p) => p.question.includes('年収'))?.initial
    assert.equal(first?.kind, 'plan')
    assert.equal(first.plan.items[0].session.facts.gross, 50000000)
    const question = parts.find((p) => p.question.includes('青切符'))!.question
    for (const option of clarify(question)!.options) {
      assert.ok(!option.question.includes('5000'))
      assert.ok(guides(option.question).length)
      assert.ok(!observe(option.question).selected.includes('salary'))
    }
  }
  assert.equal(readRequests('自転車の青切符は何歳から？支払いはいつまで？').length, 1)
})
test('歩道・ヘルメット・対象年齢が並ぶときは順番に依らず3項目を保つ', () => {
  for (const q of [
    '自転車の歩道通行とヘルメット、青切符の年齢を教えて',
    '自転車の青切符は何歳から？それとヘルメット、歩道通行も確認したい',
    '自転車のヘルメットと青キップの対象年齢、歩道通行の条件は？',
  ]) {
    assert.deepEqual(observe(q).selected.sort(), ['blueticket', 'helmet', 'sidewalk'], q)
    assert.ok(!guides(q).includes('cycle-head'), q)
  }
  assert.deepEqual(observe('高校生の自転車も青切符の対象になる？').selected, ['blueticket'])
  assert.deepEqual(observe('車の運転中のスマホ注視は何秒から違反？').selected, ['drivephone'])
})
