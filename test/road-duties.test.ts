import test from 'node:test'
import assert from 'node:assert/strict'
import { roadDutyRules } from '../src/rules/roadDuties.ts'
import { decide, getRule } from '../src/registry.ts'
import { single } from '../checks/questions.ts'
import { observe } from '../checks/external/score.ts'
import { dutyIds } from '../src/router/road-duties.ts'
import { dutyReplies } from '../src/consult/road-duty-inputs.ts'
import { readReply } from '../src/consult/reply.ts'
import { mayLeaveUnconfirmed } from '../src/consult/prompts.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { roadFacts } from '../src/consult/road.ts'
import { overview, showPrinciple } from '../src/consult/plan/overview.ts'

test('道路の設問と別に書いた51の言い換えで、目的の判定以外を始めず原則も読める', () => {
  assert.deepEqual(dutyIds, new Set(roadDutyRules.map((r) => r.id)))
  for (const r of roadDutyRules) {
    const other = single.filter((e) => e.id === r.id)
    assert.equal(other.length, 3)
    for (const { question } of [r, ...other]) {
      assert.deepEqual(observe(question).selected, [r.id], question)
      assert.ok(showPrinciple(question, r.id))
    }
    assert.ok(overview(r.id).refs.some((ref) => ref.key === r.primary))
  }
})

test('支払・設置費・位置検索・別の主体・横断歩道を通過した後などを通行判定に使わない', () => {
  const negatives = [
    '横断歩道を渡らなかった場合の過失割合は？',
    '横断歩道の塗り直しを依頼したい',
    'この近くの横断歩道はどこ？',
    '自転車の横断歩道通行と過失割合は',
    '信号のない横断歩道の設置基準は？',
    '歩行者用の信号が赤だけど横断歩道で止まる？',
    '信号機のない横断歩道で自転車に乗って渡るなら車は止まる？',
    '歩行者は赤信号でも横断歩道を渡れるゲームを作りたい',
    '外国の警音器の規制を日本語に翻訳して',
    '海外でクラクションを鳴らすルールは？',
    'アメリカのスクールバスの横を通過しても良い？',
    'ベルを鳴らすアプリを作って',
    '救急車のサイレンは何デシベル？',
    '救急車が来たら搬送費がかかる？',
    '緊急車両が来たら道を譲らないと罰金はいくら？',
    '救急車を呼ぶべきか迷っています',
    'ホーンが鳴らない。修理費用は？',
    '踏切の遮断機の設置費用を教えて',
    '駅の踏切信号の故障をどこに通報する？',
    '踏切事故にあったら？',
    '踏切で車が動かなくなったらどうする？',
    '遮断機を破損させたときの損害賠償は？',
    '鉄道の踏切信号の種類や表示の意味を教えて',
    '路側帯と歩道の違いは？',
    '自転車を押して右側の路側帯を歩いてもいい？',
    '原付は右の路側帯を走れる？',
    'バイクで自転車の横を通る間隔の目安は？',
    '自転車同士で追い抜くときも間隔が必要？',
    '自転車を歩道に駐輪したら撤去されますか？',
    '夜に歩くのはどちら側だと安全な街ですか？',
    '歩道の右側の建物に行く道順を教えて',
    '小学生の集団登校で歩く歩道のルールは？',
    '歩行者信号が点滅したときは斜め横断できる？',
    '左折車と横断中の自転車の優先順位は？',
    '一時停止の道路標示の塗り直し費用は？',
    '止まれの標識の設置基準を教えて',
    '自動運転機能で止まれの標識を検出する方法は？',
    '高速道路は徐行の義務がありますか？',
    '交差点でどちらが優先かを確認する信号の設置費用はいくら？',
    '交差点で右から来た車の優先関係について過失割合を知りたい',
    'スクールバスの運転手は幼児の乗降時に何を確認する？',
    '歩行者が横断歩道を渡っている写真を撮るには？',
    '歩道を自転車が走っている場合の事故の相談先を教えて',
    '横断歩道手前の安全運転支援システムは自動で止まる？',
    '踏切で止まる時間を調べてください',
    '路線バスの発車時刻を調べられる時刻表はどこですか？',
    '救急車が来た時のサイレンの音を録音したい',
    '自転車は横断歩道で歩行者のように優先される？',
    '横断歩道上で自転車を追い抜いてもいい？',
    '横断歩道を通過した後10mで追い抜いていい？',
    '環状交差点で左から来る車が優先？',
    '歩道に自転車通行指定部分を作るための費用は？',
    'ベルを鳴らさずに歩道の人をどかしたいのでイヤホンで音楽を聴ける？',
    '踏切事故で立ち往生したら警報機を鳴らす？',
    '2026年3月の自転車との距離、車が自転車の右側を通過する時の間隔は？',
  ]
  assert.deepEqual(observe('歩行者は赤信号でも横断歩道を渡れる？').selected, ['lightphase'])
  assert.deepEqual(observe('路線バスが発車するとき後ろの車は優先する？').selected, ['busstart'])
  assert.deepEqual(observe('交差点で追い越しを禁止している範囲は？').selected, ['passzone'])
  assert.deepEqual(observe('一時停止を無視したら減点は何点？').selected, ['stoprate'])
  assert.equal(negatives.length, 55)
  for (const q of negatives) assert.deepEqual(observe(q).selected, [], q)
  for (const i of [6, 24, 26, 27, 43, 45])
    assert.deepEqual(
      guidesFor(negatives[i]).filter((g) => ['road-crossing', 'bike-strip', 'bike-passing'].includes(g.id)),
      [],
      negatives[i],
    )
  assert.deepEqual(observe('横断歩道の直前に駐車している車の横を通って前に出る場合は？').selected, [
    'crossblind',
  ])
  assert.deepEqual(observe('横断歩道の端から2mで駐車できる？').selected, ['nostop'])
})

test('選択肢を短く答える。入力欄の有無と登録値を全件で確認し、別の意味・否定を受け付けない', () => {
  for (const [field, options] of Object.entries(dutyReplies)) {
    const [id, k] = field.split('.')
    const rule = getRule(id)!
    assert.ok(acceptsText(rule.fields[k], k, rule))
    for (const [value, labels] of Object.entries(options))
      for (const label of labels) {
        assert.deepEqual(readReply(rule, k, {}, label), { kind: 'answer', value }, field + ' ' + label)
        assert.equal(readReply(rule, k, {}, label + 'とは限らない').kind, 'error')
      }
  }
  for (const [id, key, short] of [
    ['crossblind', 'signal', '赤'],
    ['crossyield', 'state', 'いない'],
    ['emergency', 'way', '一方通行'],
    ['bikestrip', 'strip', '左'],
    ['junction', 'road', '同じ幅'],
  ])
    assert.equal(readReply(getRule(id)!, key, {}, short).kind, 'error', short)
})

test('30m前後の書き分け。別の車両との間隔や幅・複数の距離を手前の距離として読まない', () => {
  for (const [distance, cm] of [
    ['29.99m', 2999],
    ['３０ｍ', 3000],
    ['３０メートル１センチ', 3001],
    ['3001cm', 3001],
  ]) {
    const q = '横断歩道の手前' + distance + 'で前の車を追い抜くことは可能？'
    assert.deepEqual(roadFacts('crosspass', q), { distance: cm }, q)
  }
  for (const text of [
    '手前-1m',
    '手前30.001m',
    '手前約30m',
    '手前30m以内',
    '手前30mより先',
    '手前30mか20m',
    '手前3 0m',
    '車間距離30m',
    '手前30mで幅5mの道路',
    '手前30mから5m',
  ]) {
    assert.deepEqual(roadFacts('crosspass', '横断歩道の' + text + 'で追い抜ける？'), {}, text)
  }
})

test('未確認を先に選べる場合は全回答で結果が同一。実際の信号や歩行者の情報は補わない', () => {
  const rail = getRule('railstop')!,
    strip = getRule('bikestrip')!
  for (const condition of ['clear', 'alarm', 'jam', 'review']) {
    assert.equal(mayLeaveUnconfirmed(rail, 'signal', { condition }), ['alarm', 'jam'].includes(condition))
    assert.equal(decide('railstop', { condition }).status, 'missing')
  }
  for (const signal of ['none', 'go', 'red', 'review'])
    assert.equal(mayLeaveUnconfirmed(rail, 'condition', { signal }), signal === 'red')
  for (const side of ['right', 'left', 'closed', 'review'])
    assert.equal(mayLeaveUnconfirmed(strip, 'crowd', { strip: side }), ['right', 'closed'].includes(side))
  assert.deepEqual(roadFacts('railstop', '踏切の警報機が鳴っています。入れますか？'), { condition: 'alarm' })
  assert.equal(decide('railstop', { condition: 'alarm', signal: 'review' }).values.banned, 1)
  assert.equal(decide('railstop', { condition: 'clear', signal: 'review' }).status, 'review')
})
