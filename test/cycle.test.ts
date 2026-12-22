import assert from 'node:assert/strict'
import test from 'node:test'
import type { Facts } from '../src/engine.ts'
import { cycleRules } from '../src/rules/cycle.ts'
import { cycleIds } from '../src/router/cycle.ts'
import { cycleReplies } from '../src/consult/cycle-inputs.ts'
import { roadFacts } from '../src/consult/road.ts'
import { mayLeaveUnconfirmed } from '../src/consult/prompts.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'
import { decide, getRule } from '../src/registry.ts'
import { single } from '../checks/questions.ts'
import { overview, showPrinciple } from '../src/consult/plan/overview.ts'
import { begin } from '../src/consult/plan/index.ts'

// Developer-written regression examples, separate from the frozen tests.
const questions: Record<string, string[]> = {
  cyclefit: [
    '普通自転車ってどのくらいの大きさまで？',
    '普通自転車の条件は何ですか',
    '自転車の寸法の規定を知りたい',
    '長さは１８５センチ、幅は６１センチ、普通自転車でしょうか',
    '普通自転車って車体の幅に制限がある？',
    '側車付きの自転車も普通自転車になるの',
    'トレーラーを牽引すると普通自転車の扱い？',
    '普通自転車のハンドルの幅は何cmまで大丈夫？',
    '長さ2メートルでも普通自転車として扱われますか',
    '普通自転車の法的な定義は？',
    '普通自転車の構造に決まりはありますか',
    '普通自転車には何輪まで許されますか',
  ],
  cyclebrake: [
    'ブレーキなしの自転車で公道を走ってもいい？',
    'チャリのブレーキは前輪だけでもいいですか？',
    'ピスト車に制動装置は必要ですか',
    '自転車のブレーキがきかないと道交法違反になる？',
    '自転車の後輪しかブレーキが効かないんだけど乗れる？',
    '自転車の制動距離に基準はありますか',
    '自転車のブレーキ、止まるまで4mでも平気？',
    '自転車のブレーキが片方壊れている。走ってもいい？',
    '自転車は制動装置を備えないといけない？',
    '自転車のブレーキが必要な車輪はどれ？',
    '自転車のブレーキは何メートルで止まれればよいですか？',
    'クロスバイクのブレーキの法令上の条件は？',
  ],
  cyclelamp: [
    '夜間、自転車に乗るときはライトが必要？',
    'チャリで夜に無灯火だと違反ですか',
    '自転車のライトはいつからつけるの？',
    '昼間でもトンネルで自転車の前照灯を点けますか？',
    '日中に霧が出ている。自転車のライトはつける？',
    '昼間でもトンネルを自転車で通るなら点灯？',
    '夜、自転車で明るい道を走るならライトなしでもいい？',
    '日没後はチャリのヘッドライトをつけますか',
    '自転車で無灯火は違反になりますか',
    '自転車で街灯があっても夜間はライトを点けますか',
    '夜明け前の自転車で点灯が必要？',
    'ママチャリのライトは何時からつけるべき？',
  ],
  cyclerear: [
    '夜間の自転車は反射器が必要ですか？',
    '自転車のリアライトが点灯していれば反射板なしで走れる？',
    'ママチャリのテールライトを点灯したらリフレクターはいりませんか？',
    '夜間にチャリで尾灯なし、後ろの反射器材もなし。乗れる？',
    '自転車は昼間も後ろに反射板をつける義務がありますか？',
    '自転車の後方に付ける反射器の色を教えて',
    '自転車の尾灯はつけないと違反ですか',
    '反射板のない自転車で夜間の公道は大丈夫？',
    '自転車で赤い反射板は基準に合いますか',
    '自転車のリフレクターは何m後ろから見える必要がある？',
    '自転車に後方の反射器は必須？',
    'ロードバイクの尾灯があれば反射板はいらない？',
  ],
  cyclepath: [
    '自転車道があっても車道を通れますか',
    '自転車道がある場合、普通自転車は必ず利用しなければならない？',
    '自転車道がある道路で、ほかの車道を自転車で横断する場合は？',
    '自転車道のある道で自転車が車道を走るのは違反？',
    '普通自転車は自転車道を使わなくてもよいの？',
    '自転車道を走らなくていい例外を知りたい',
    '工事で自転車道を通れないときどうする？',
    '自転車道を走る義務はありますか',
    '自転車道と車道のどちらを通るのが原則？',
    '普通自転車専用通行帯しかない場所でも自転車道の通行ルールが適用される？',
    '縁石で分けられた自転車道があっても普通自転車で車道を通行できますか',
    '普通自転車で自転車道を外れてもいいのはどんな条件？',
  ],
  cyclecross: [
    '自転車で横断歩道を渡るときは押す必要ある？',
    '自転車横断帯が見えるのに横断歩道を自転車に乗って渡れる？',
    '自転車で乗ったまま横断歩道を通ることはできますか',
    '自転車横断帯の通行は義務ですか',
    '自転車は近くに自転車横断帯があれば必ずそれを使うの？',
    '自転車で交差点を通るときは付近の自転車横断帯を通るの？',
    '横断歩道はチャリに乗ったままでもいい？',
    '自転車で歩行者がいる横断歩道を渡っていい？',
    '自転車のまま横断歩道を渡りたい',
    '付近に自転車横断帯がない横断歩道を自転車で通行できる？',
    '自転車は横断歩道で降りなくてもいいの？',
    '横断歩道で自転車から降りる義務はありますか',
  ],
  cycleturn: [
    '自転車の右折は二段階ですか',
    '信号機のない交差点で自転車の右折はどうする？',
    '自転車の左折の方法を教えて',
    'チャリは交差点の右折レーンを通るもの？',
    '二段階右折はママチャリにも必要？',
    '自転車は交差点で直接右折してもいいの？',
    'ロードバイクで交差点を左に曲がるには？',
    '自転車は2段階右折するの？',
    '自転車で交差点を左折するのに徐行する？',
    '自転車で車道を右に曲がるときはどこに寄る？',
    '交差点に自転車横断帯があるときに自転車で右折する方法は？',
    '自転車の左折は左側端に寄せますか？',
  ],
}
const other = [
  '自転車のブレーキパッドの寿命は？',
  '自転車のフロントブレーキの効きを良くする修理方法は',
  '自転車のブレーキの音がきしむのはなぜ',
  'ブレーキなしで走れる自転車のゲーム',
  '自転車を買うので必要なライトのおすすめ',
  '自転車で夜のライトアップを見に行く',
  '自転車用ライトが夜につかなくなった時の電池交換',
  '原付のブレーキは自転車用でも使えますか',
  '夜の自転車の反射板を落とした。拾得物を探したい',
  '自転車のヘルメットに付ける反射材に基準がある？',
  '自転車に乗る時の服の反射材は何色が良い？',
  '自転車の前照灯の取付方法を知りたい',
  '自転車用の反射板を買いたい。価格は？',
  '自転車のライトに必要な乾電池の種類は？',
  '自転車のライトの明るさに必要なルーメン数は？',
  '自転車の尾灯の修理をしてくれる店は？',
  '夜に自転車に乗るためのライトのデザイン',
  '自転車で夜間に点ける前照灯の色は？',
  '自転車で夜間に点けるライトが点滅式でもいいですか？',
  '自転車の尾灯は点滅だけでいい？',
  '前の自転車が急ブレーキをかけて車で追突した',
  '自転車のブレーキの調整に必要な工具',
  '自転車のブレーキ故障を修理したい',
  '自動車で右折するとき自転車が交差点にいる',
  '自動車の二段階右折と自転車の関係は？',
  '交差点で右折レーンの車から自転車を撮影した',
  '自転車の右折の合図の出し方',
  '自転車で右折禁止の交差点はどう進む？',
  '歩行者用信号の青点滅で自転車で右折していいの？',
  '自転車通行可の標識がない歩道での自転車の右折の仕方',
  '交差点で左折するトラックと自転車の事故の過失割合',
  '自転車が横断歩道を渡ろうとする場合、車は止まる？',
  '交差点で自動車が右折しようとして、自転車をはねた',
  '自転車道は歩行者が通行できますか',
  '自転車道の幅は何m必要か',
  '普通自転車専用通行帯がある道路の幅は何m必要？',
  '自転車道の工事費用を知りたい',
  '道路が陥没して自転車道を通れない。通報先を教えて',
  '自転車道が通行止めになっているのはいつまで？',
  '歩道の工事で通れない時に自転車道を歩いてもいいの？',
  '自転車道のルートを検索して',
  '自転車道の通行量の統計',
  '自転車道を走っている自転車と衝突したときの対応',
  '自転車道の出口はどこでしょうか',
  '普通自転車専用通行帯のある道路で自転車道の設置を要望',
  '普通自転車のハンドルに幅60cmの荷物を載せてもいい？',
  '普通自転車のタイヤ幅40mmでもこのラックに入るか',
  '普通自転車の自転車置き場の寸法の基準',
  '普通自転車保険の契約条件',
  '普通自転車を幅50cmの箱で送る送料は？',
  '普通自転車の車体価格はどれくらい',
  '自転車の寸法を測るアプリ',
  '自転車に乗って横断歩道を渡ると青切符の金額は？',
  '自転車を押して歩くときは横断歩道を渡る？',
  '乗用車で横断歩道を右折して自転車と事故を起こした',
  '歩行者が横断歩道を渡るとき自転車は止まる？',
  '自転車横断帯の隣を徒歩で渡ってもいいですか',
  '自転車横断帯と横断歩道の設置基準を知りたい',
  '普通自転車で交差点を二段階右折するゲーム',
  '自転車を押して交差点を右折する歩行者',
  'イギリスで自転車の左折の方法は？',
  '海外の自転車に必要なブレーキは何個？',
  '自転車で夜間走行する際のライトの罰則',
  '自転車ブレーキ基準に違反したときの反則金',
  '電動キックボードのライトは自転車の基準でいい？',
  '乗っていた自転車の後輪ブレーキだけ盗まれた',
  '自転車道の通行方法を英語に翻訳して',
  '横断歩道の手前で停まっている自転車を追い越せる？',
  '歩行者自転車専用信号で自転車は右折か直進できますか？',
  '自転車道のある道路での駐停車',
  '商店街の店の照明が夜の自転車に眩しいときの苦情',
  '自転車のブレーキを点検するための手順を教えて',
  '自転車が故障。車でけん引しても大丈夫？',
]
test('自転車の口語84問、分類用21問と各ルールの案内から対象の判定を1つだけ開く', () => {
  assert.equal(new Set(Object.values(questions).flat()).size, 84)
  assert.deepEqual(new Set(Object.keys(questions)), cycleIds)
  for (const r of cycleRules) {
    const extra = single.filter((x) => x.id === r.id)
    assert.equal(extra.length, 3)
    for (const q of [r.question, ...questions[r.id], ...extra.map((x) => x.question)]) {
      assert.deepEqual(observe(q).selected, [r.id], q)
      assert.ok(showPrinciple(q, r.id))
    }
    assert.ok(overview(r.id).refs.some((c) => c.key === r.primary))
  }
})
test('部品、修理、通行止め、他の運転者など73問でこの判定を始めない', () => {
  assert.equal(new Set(other).size, 73)
  for (const s of other)
    assert.deepEqual(
      observe(s).selected.filter((x) => cycleIds.has(x)),
      [],
      s,
    )
  for (const s of [
    '自転車のブレーキは何メートルで止まれればよいですか？',
    '普通自転車で自転車道を外れてもいいのはどんな条件？',
    '自転車のライトを夜に修理してくれる店が知りたい',
  ])
    assert.deepEqual(guidesFor(s), [], s)
})
test('車体の長さと幅はラベルと単位のある実測値だけ。端数を丸めない', () => {
  const r = getRule('cyclefit')!
  for (const [s, longCm, wideCm] of [
    ['幅６０ＣＭで全長は１．９ｍ', 190, 60],
    ['全長1メートル90センチ、幅0.59m', 190, 59],
    ['全長191センチメートル幅55cm', 191, 55],
    ['長さは1.80m、幅が60cm', 180, 60],
  ] as const)
    assert.deepEqual(roadFacts('cyclefit', s + 'の普通自転車ですか？'), { longCm, wideCm }, s)
  for (const s of [
    '全長180、幅60',
    '全長-1cm',
    '幅は60.1cm',
    '幅0.605m',
    '幅は約60センチ',
    '全長1.90m以下',
    '全長190cmと192cm',
    '幅60cmか61cm',
    '幅60cm、幅61cm',
    '幅60センチくらい',
    '全長190cm、幅60cmの荷物を運ぶ',
    '長さ1m100cm',
    '幅-60cm',
    'タイヤの幅40cm',
    '全長190cm、他の自転車の幅55cm',
    '全長190cmではなく160cm',
    '全長が1.9mの写真と幅の図を参照',
    '長さ0m、幅60cm',
    '全長1.805メートル',
    '幅は60.5センチを四捨五入',
  ])
    assert.deepEqual(roadFacts('cyclefit', s + 'の普通自転車ですか？'), {}, s)
  for (const s of ['180', '１８０センチ', '1.80m', '1m80cm', '180cm'])
    assert.deepEqual(readReply(r, 'longCm', {}, s), { kind: 'answer', value: 180 }, s)
  for (const s of [
    '1.801m',
    '180.1cm',
    '1.8',
    '60cmと61cm',
    '60cm以下',
    '0cm',
    '-60',
    '60001cm',
    '0.5cm',
    '1m80',
  ])
    assert.equal(readReply(r, 'longCm', {}, s).kind, 'error', s)
  assert.deepEqual(
    optionsFor(r, 'wideCm', {}).map((x) => x.label),
    ['55cm', '59cm', '60cm', '61cm'],
  )
})
test('見通しや安全性を補わず、地点や対象を分け、不明な状態を保持する', () => {
  const cases: [string, string, Facts][] = [
    ['cyclebrake', '自転車のブレーキは前輪だけです。', { braking: 'front' }],
    ['cyclebrake', '自転車で後輪にブレーキが効かない。', {}],
    ['cyclebrake', '前後とも効く自転車のブレーキです。制動距離は4m。', {}],
    ['cyclebrake', '乾いた舗装路を自転車で走る場合、ブレーキで3m以内ならよい？', {}],
    ['cyclelamp', '濃霧で日中に自転車でライトが必要？', { phase: 'day' }],
    ['cyclelamp', '日没後、自転車ライトは必要？トンネルではありません。', { phase: 'night' }],
    ['cyclelamp', '夜間も日中も自転車でライトは必要ですか', {}],
    ['cyclelamp', '昼間に自転車で走る。夜間に車のライトが必要？', {}],
    ['cyclelamp', '日出後か日没直前の自転車でライトはいつ必要？', {}],
    ['cyclerear', '自転車に赤い反射板があれば尾灯なしでいい？', {}],
    ['cyclerear', '自転車の尾灯は夜に赤く光る。反射器材も必要？', {}],
    ['cyclerear', '夜間に自転車で尾灯なし、反射板なし。走れますか', { rearUse: 'off', reflector: 'absent' }],
    [
      'cyclepath',
      '普通自転車で自転車道のある道路から他の車道を横断したい。',
      { way: 'path', reason: 'cross' },
    ],
    ['cyclepath', '工事で自転車道を通れない。車道は走れる？', {}],
    ['cyclepath', '自転車道と普通自転車専用通行帯にどんな違い？', {}],
    ['cyclecross', '付近に自転車横断帯がない横断歩道を自転車で渡る', { band: 'zebra' }],
    ['cyclecross', '横断歩道に人がいないから自転車に乗ったまま渡れる？', {}],
    ['cyclecross', '自転車で交差点に自転車横断帯があるときはどこを通る？', { band: 'junction' }],
    ['cycleturn', '自転車で交差点を左折するとき、どう寄せる？', { direction: 'left' }],
    ['cycleturn', '信号のある交差点で自転車を二段階右折するときは？', { direction: 'right' }],
    ['cycleturn', '自転車で右折と左折の方法を両方教えて', {}],
    [
      'cycleturn',
      '自転車で交差点に自転車横断帯がある場合、二段階右折する？',
      { direction: 'right', corner: 'band' },
    ],
    ['cycleturn', '自転車で右折する場合と自転車で左折する場合の違いは？', {}],
  ]
  for (const [id, s, facts] of cases) assert.deepEqual(roadFacts(id, s), facts, s)
})
test('7テーマの42通りで入力を入れ替えない。同じ質問中の前照灯と後部反射器にも対応', () => {
  for (const a of cycleRules)
    for (const b of cycleRules) {
      if (a.id === b.id) continue
      const q = a.question + ' ' + b.question
      const t = begin(q)
      assert.equal(t.kind, 'plan', q)
      assert.deepEqual(t.plan.items.map((i) => i.session.rule.id).sort(), [a.id, b.id].sort(), q)
      for (const rule of [a, b])
        assert.deepEqual(
          t.plan.items.find((i) => i.session.rule.id === rule.id)?.session.facts,
          roadFacts(rule.id, rule.question),
          q,
        )
    }
  const q = '夜間は自転車に前照灯と反射板が必要？'
  assert.deepEqual(observe(q).selected.sort(), ['cyclelamp', 'cyclerear'])
  assert.deepEqual(roadFacts('cyclelamp', q), { phase: 'night' })
  assert.deepEqual(roadFacts('cyclerear', q), {})
})
test('未確認で結果が変わらない場合だけ案内し、語句から基準を満たすとは推定しない', () => {
  for (const r of cycleRules)
    for (const [key, field] of Object.entries(r.fields)) {
      assert.ok(acceptsText(field, key, r))
      if (field.type !== 'choice') continue
      for (const [value, words] of Object.entries(cycleReplies[r.id + '.' + key]))
        for (const w of words) assert.deepEqual(readReply(r, key, {}, w), { kind: 'answer', value }, w)
    }
  for (const [id, key, facts, allowed] of [
    ['cyclefit', 'structure', { longCm: 190, wideCm: 61 }, true],
    ['cyclefit', 'structure', { longCm: 190, wideCm: 60 }, false],
    ['cyclebrake', 'performance', { braking: 'front' }, true],
    ['cyclebrake', 'performance', { braking: 'both' }, false],
    ['cyclerear', 'reflector', { rearUse: 'off' }, false],
    ['cyclerear', 'reflector', { rearUse: 'on' }, true],
    ['cyclepath', 'reason', { way: 'none' }, true],
    ['cyclepath', 'reason', { way: 'path' }, false],
    ['cycleturn', 'corner', { direction: 'left' }, false],
  ] as [string, string, Facts, boolean][]) {
    const rule = getRule(id)!
    assert.equal(mayLeaveUnconfirmed(rule, key, facts), allowed, id + ' ' + key)
    const d = decide(id, { ...facts, [key]: 'review' })
    assert.equal(d.status, allowed ? 'calculated' : 'review')
  }
  assert.equal(readReply(getRule('cyclerear')!, 'reflector', {}, '赤色').kind, 'error')
  assert.equal(readReply(getRule('cyclebrake')!, 'performance', {}, '3m').kind, 'error')
})

test('信号の進行方向が複数なら信号の判定と右折の案内を併記し、右折を選んだと決めつけない', () => {
  const q = '歩行者・自転車専用の歩行者用信号機で青信号なら自転車で右折か直進できますか？'
  assert.deepEqual(observe(q).selected, ['lightphase'])
  assert.deepEqual(new Set(guidesFor(q).map((g) => g.id)), new Set(['bike-signal', 'bike-turn']))
  assert.deepEqual(roadFacts('cycleturn', q), {})
})
