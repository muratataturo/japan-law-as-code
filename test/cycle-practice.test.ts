import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guidesFor } from '../src/consult/guides.ts'
import { cyclePractice } from '../src/consult/cycle-practice.ts'
import { clarify } from '../src/consult/clarify.ts'
import { observe } from '../checks/external/score.ts'

// Authored regressions. Never count them as held-out questions.
const examples: Record<keyof typeof cyclePractice, string[]> = {
  'bike-vehicle': [
    '自転車は軽車両ですか？',
    '自転車も車の仲間？',
    '自転車って法律上の車両？',
    '自転車は法律上の軽車両？',
    '自転車も道交法では車両に含まれますか',
    '自転車は自動車や原付と違い、車両に含まれないの？',
  ],
  'bike-inspection': [
    '普通の自転車には車検が必要？',
    '自転車の点検項目を教えて',
    '自転車に乗る前、何をチェックする？',
    '自転車にも定期点検の義務がある？',
  ],
  'bike-bell': [
    '自転車はベルなしで乗っていいの？',
    '警音器のない自転車に乗れますか',
    'ロードバイクにもベルは必要ですか',
    '自転車からベルを外して走るのは違反ですか？',
  ],
  'bike-sides': [
    '自転車の横から見える反射材も必要ですか？',
    '自転車の側方に反射器材を付けるの？',
    '自転車の反射板は側面にも付けるべき？',
  ],
  'bike-light-purpose': [
    '夜に自転車のライトを点けるのはどうして？',
    '自転車の前照灯の役割は？',
    '自転車のライトは前を照らすだけですか',
    '自転車で点灯するのは周りに存在を知らせるためでもある？',
  ],
  'bike-helmet-fit': [
    '自転車のヘルメットは浅く被ってもいい？',
    '自転車ヘルメットのあごひもはどうしますか？',
    '自転車用ヘルメットの被り方を教えて',
  ],
  'bike-setoff': [
    '自転車が発進する前に前後を確認する？',
    '自転車で走り出すときは前だけ見ればいい？',
    'チャリをこぎ出す前に左右を見る？',
  ],
  'bike-meet': [
    '歩道で自転車同士がすれ違うときは？',
    '自転車で歩道を走行中、向かいの自転車とすり違うときはどちらによけるの？',
    '歩道で自転車どうしが行き違うときの注意は？',
  ],
  'bike-path-definition': [
    '自転車道の定義が知りたい',
    '車道の青い塗装だけで自転車道ですか？',
    '自転車道って何？',
  ],
  'road-green': [
    '青信号でも周囲の安全確認をしますか？',
    '自転車で信号が青なら周囲への注意は不要？',
    '信号機の色が青でも交差点で左右を確認しますか？',
  ],
  'road-turning-vehicle': [
    '左折するトラックの左側を通ってもいい？',
    '前の車が左折するとき左から抜いていい？',
    '自転車で前を走る車の左折に巻き込まれないには？',
  ],
  'road-sudden': [
    '車が気付くと思って急に道路を渡っていい？',
    '自転車で突然道路を横断してもいい？',
    '車が見てくれるから自転車でいきなり横断しても事故にはならない？',
  ],
  'road-change': [
    '自転車でみだりに進路を変えてもいいですか？',
    '後続車の邪魔になる進路変更は違反？',
    '車の運転で急な進路変更をして危険を生じさせてもいい？',
  ],
  'car-corner': [
    '普通車で右折するとき交差点のどこを通りますか',
    '自動車の右折方法を教えて',
    '車で交差点を右に曲がるときはどこに寄ればいい？',
  ],
  'car-lights': [
    '自動車は夜間ライトが必要ですか',
    '普通乗用車のヘッドライトは昼間の濃霧でもつけるの？',
    '日没後に車のライトをつけなければいけない？',
  ],
}
const ids = (q: string) => guidesFor(q).map((g) => g.id)
test('装備・交差点・安全確認の質問に、無関係な年齢や走行条件を尋ねない', () => {
  for (const [id, examplesForGuide] of Object.entries(examples))
    for (const q of examplesForGuide) {
      assert.deepEqual(ids(q), [id], q)
      assert.deepEqual(observe(q).selected, id === 'car-lights' ? ['carlamp'] : [], q)
      assert.equal(clarify(q), undefined, q)
    }
})
test('別の装備、旧法、事故の責任や費用の質問には当てはめない', () => {
  for (const q of [
    '工事用ヘルメットの正しいかぶり方は？',
    'スキーでヘルメットを浅くかぶっていい？',
    '海外で自転車は車両に含まれる？',
    '原動機付自転車に車検は必要？',
    '電動キックボードのベルの装備は？',
    'ロードバイクのベルの値段を教えて',
    '自動車の車検と自転車の保険の料金は？',
    '車で自転車を積んで車検に行けますか？',
    '自転車に乗る子供の服の側面に反射板をつけるには',
    '歩道ですれ違う自転車がぶつかったときの過失割合',
    '自動車が発進する前に自転車を確認する必要がありますか',
    '原付で交差点を右折した後の事故の過失割合は？',
    '交差点の左折事故で車の巻き込みの割合は？',
    '青信号の点滅で注意することは？',
    '車のライトの取付方法を知りたい',
    '海外で車のライトは夜間必要？',
    'ヘルメットの浅い傷は直せる？',
    '車の車検で自転車を運べる？',
    '自転車に乗る前に雨雲をチェックする必要がある？',
    '自転車のライトはどうして点滅する？',
    '2018年に自転車は軽車両に含まれた？',
    '令和6年に自転車のベルは必要でしたか',
    '自転車保険で自動車の車検が安くなる？',
    '自転車のライトをつける目的は防犯ですか？',
    '道路交通法の自転車でなく原付のベルの装備が必要？',
    '高速道路のトンネルで日中もライトを点灯する？',
    '踏切の手前で止まって右に曲がる交差点の地図がほしい',
    '交差点で右折できる矢印はどれ？',
    '信号のない交差点で右折する時の優先順位は？',
    '車のライトをつけたのに夜間に歩行者が見えなかった事故の責任は？',
    '雪山を自転車で走る前に天気をチェックすべき？',
    '自転車に乗る前の体調チェックは義務？',
    '昼間、トンネルの作業用ライトは必要？',
  ]) {
    assert.deepEqual(ids(q), [], q)
    assert.equal(clarify(q), undefined, q)
  }
})
test('右折と点灯は車種を推定せず、元の質問を維持して分岐する', () => {
  for (const [q, rule, guide] of [
    ['交差点を右折するときは、どこに寄ればいい？', 'cycleturn', 'car-corner'],
    ['信号がない交差点で右に曲がるときは中央に寄るの？', 'cycleturn', 'car-corner'],
    ['昼間のトンネルでライトが必要？', 'cyclelamp', 'car-lights'],
    ['濃霧の一般道を走行中、昼間でもライトをつける？', 'cyclelamp', 'car-lights'],
  ]) {
    assert.deepEqual(ids(q), [], q)
    assert.deepEqual(observe(q).selected, [], q)
    const options = clarify(q)!.options
    assert.deepEqual(
      options.map((x) => x.label),
      ['自転車', '普通乗用車'],
    )
    const [bike, car] = options.map((x) => x.question)
    for (const text of [bike, car]) {
      assert.ok(text.endsWith(q))
      assert.equal(clarify(text), undefined)
    }
    assert.deepEqual(observe(bike).selected, [rule], q)
    assert.deepEqual(observe(car).selected, guide === 'car-lights' ? ['carlamp'] : [], q)
    assert.deepEqual(ids(car), [guide], q)
  }
})
test('用途のない装備の相談で自転車を確定させない', () => {
  for (const [q, id] of [
    ['ヘルメットのかぶり方を知りたい', 'bike-helmet-fit'],
    ['ライトは前を照らすだけですか？', 'bike-light-purpose'],
  ]) {
    assert.deepEqual(ids(q), [], q)
    assert.deepEqual(observe(q).selected, [], q)
    const option = clarify(q)!.options[0]
    assert.ok(option.question.endsWith(q))
    assert.equal(clarify(option.question), undefined)
    assert.deepEqual(ids(option.question), [id])
  }
})
test('同じ乗り物に関する複数の質問と、それぞれの根拠を残す', () => {
  for (const [q, selected, guides] of [
    ['自転車のヘルメットは義務？かぶり方は？', ['helmet'], ['bike-helmet-fit']],
    ['自転車に乗って歩道を通っていい？歩道で自転車同士がすれ違うときは？', ['sidewalk'], ['bike-meet']],
    [
      '自転車に車検は必要ですか？ベルは必要？自転車用ヘルメットのかぶり方は？',
      [],
      ['bike-inspection', 'bike-bell', 'bike-helmet-fit'],
    ],
    ['自転車からベルを外していい？自転車のベルを歩行者に鳴らしてもいい？', ['horn'], ['bike-bell']],
  ] as const) {
    assert.deepEqual(observe(q).selected, selected, q)
    assert.deepEqual(ids(q), guides, q)
  }
  assert.ok(!ids('自転車は軽車両なので歩道でも車両用の信号に従う？').includes('bike-vehicle'))
  assert.match(cyclePractice['bike-bell'].limit, /鳥取県/)
  assert.match(cyclePractice['bike-meet'].answer, /教則/)
  assert.match(cyclePractice['bike-sides'].limit, /後方/)
  assert.match(cyclePractice['car-corner'].limit, /一方通行/)
  assert.match(cyclePractice['car-lights'].limit, /例外/)
})
