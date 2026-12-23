import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { getRule, decide } from '../src/registry.ts'
import { readReply } from '../src/consult/reply.ts'
import { cargoFacts, cargoNumber } from '../src/consult/cargo-inputs.ts'
import { cargoIds } from '../src/router/cargo.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { start, answer, progress } from '../src/consult/dialog.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import type { Facts } from '../src/engine.ts'

// Development examples include an already scored FAQ. Never use them to claim unseen accuracy.
const questions = {
  loadlength: [
    '車の長さを超えるような物を積載して運転するときはどうすればいいの？',
    'トラックの積荷は後ろに何センチまではみ出せる？',
    'トラックより長い荷物を運びたい',
    '軽トラに長い木材を積んで後ろにはみ出してもいいの',
    'トラックの荷台から長尺物がはみ出す場合の制限',
    '車から後方に荷物が1m出てる。違反？',
    'バイクで長い釣り竿を積む時の制限は？',
    '原動機付自転車の積載物の長さの上限を教えて',
    '原付の荷台から後ろ側に何センチ出せる？',
    '車にボードを積みたい。前後の制限は？',
    '全長5ｍのトラックに6ｍの荷物を載せるのは大丈夫？',
    '積載物の長さは自動車の長さの何倍ですか？',
    '４ｍの車で４.８ｍの荷物を運ぶ。後ろだけ０.８ｍはみ出す場合',
    'トラックに積んだ貨物の長さ制限について',
    '車両の前後からはみ出せる荷物の長さは？',
  ],
  loadwidth: [
    'トラックの幅より広い物を積んだら違反？',
    'トラックに積む貨物の幅の制限を教えて',
    '車幅を超える荷物の制限を知りたい',
    '荷物を軽トラに積むとき横に何センチまで出していいの？',
    '積載物の左右へのはみ出しは？',
    'バイクの荷台と荷物の幅の上限',
    '原付に荷物を積む。左に何センチまではみ出していいの？',
    '車幅1.8mで荷物の幅は2.16m。両端に180mmずつ出ていい？',
    '積載物の横幅の上限は？',
    '車両から左右にどれだけはみ出してもいいですか？',
  ],
  loadheight: [
    'トラック荷台に積める高さ制限を教えて',
    '車の屋根に荷物を積む時の高さの上限',
    '軽トラに載せる荷物はどのくらい高くできますか',
    'バイクの荷物の高さ制限は地面からですか？',
    '積載物の高さは指定道路で変わりますか',
    '普通車の荷台の高さが1mのとき、荷物の高さは何mまで？',
    '軽自動車に積むものの高さは何メートル？',
    '小型特殊自動車の荷物を積んだ状態の高さの上限',
    '原動機付自転車の積載物の高さは？',
    '自動車に荷物を積載した時、地上から何メートルまでですか',
  ],
  loadmass: [
    '原付の積載重量の上限は？',
    '原動機付自転車は荷物を何kg載せていい？',
    'バイクに積める荷物の重さ',
    '原付でリヤカーを引くときの最大積載量は？',
    '積載装置付きのミニカーは何キロまで荷物を載せられる？',
    '荷台のある小型特殊自動車の荷物の重さ',
    '車検証に載っている最大積載量を超えてもいい？',
    'トラックの過積載になるか判定したい',
    '軽トラの荷物が350.001kgですが重量オーバーですか',
    '車検証の最大積載量は350kg、荷物の重さは350.001kg。過積載？',
  ],
}
const unrelated = [
  '車の幅と長さで車庫証明の要件を確認したい',
  '自転車の積載物の重量を教えて',
  '電動キックボードの積載物の大きさは？',
  '大型自動二輪の免許は何歳から取れますか',
  '航空機の手荷物の重量の制限は？',
  'トラックを運転するには何の免許がいる？',
  '普通免許で運転できる最大積載量を知りたい',
  '車両総重量が3.5tのトラックは普通免許で運転可能ですか',
  '最大積載量3tのトラックの高速料金',
  '最大積載量が2tなら重量税はいくら？',
  '荷物が重くて腰を痛めた。労災？',
  '運送会社に荷物が届かない。どこに相談？',
  '車の荷物が盗まれた。警察の手続きは？',
  '車を運ぶための陸送費の見積もり',
  '会社の車で荷物を運ぶときの残業代',
  '走行中のトラックから荷物が落ちて車に当たった。損害賠償は？',
  '道路に荷物が散乱していて危険、どこに通報？',
  'トラックに荷物を載せる作業中の労働時間の上限',
  '長い渋滞ではトラックの荷物の温度が心配',
  '車から荷物を出すための駐車は何分まで？',
  '荷物を積むために路上に駐車していいのは何分？',
  '車を荷物の近くに前後から駐車したい',
  '車の荷物を下ろすために横断歩道の手前で駐車してもよい？',
  '原付に荷物を積んで何キロで走っていい？',
  '荷物を積んで原付は時速何キロまで走るの？',
  'トラックで荷物を運ぶなら一日何キロ走れる？',
  '自動車を何キロ走らせたら荷物を降ろせますか',
  '車から荷物を運びたい。幅員何メートルの道に入れる？',
  '車高制限ありのトンネルを、荷物を積んだ車で通れる？',
  '高さ制限のある立体駐車場に荷物を載せた車で入れる？',
  '車幅と道路の幅について建築基準法上の道路に荷物を置ける？',
  '車に載せた荷物は資産計上できる？',
  '過積載の反則金や点数はいくら？',
  '過積載の責任は荷主にもありますか？',
  '過積載の通報先は？',
  '過積載で免許停止になる？',
  '大型トラックの荷台の長さは何メートル？車両本体の寸法だけ知りたい',
  '車体の高さが低いトラックの車検費用。荷台はそのままです',
  '運転前に車の荷物をチェックする習慣があります',
  'トラックの荷台の修理をしたい',
  '車で荷物を運ぶ契約を途中解約したい',
  '車両の積載量の説明を英語に翻訳して',
  '運転手付きトラックの荷台に乗せる荷物の予約',
  '車の荷物はどうして左にずれるの？',
  '車の荷物を右側の席に置き忘れた',
  '倉庫の荷物を車で移動するとき幅広い割引はある？',
  '原動機付自転車の免許と高速道路の制限速度を知りたい',
  'アメリカでトラックに積む荷物の高さの制限',
  '車の荷物を後ろの席に置くときシートベルトが要る？',
  '荷物の積み下ろしのための駐車許可申請書はどこ？',
]
test('積載制限の45問で寸法と重量を区別。50問の隣接分野に積載制限を持ち込まない', () => {
  for (const [id, qs] of Object.entries(questions)) {
    for (const q of qs) {
      assert.deepEqual(observe(q).selected, [id], q)
      assert.deepEqual(
        guidesFor(q).map((g) => g.id),
        q === questions.loadlength[0] ? ['cargo-limits'] : [],
        q,
      )
    }
  }
  for (const q of unrelated) {
    assert.deepEqual(
      observe(q).selected.filter((k) => cargoIds.has(k)),
      [],
      q,
    )
    assert.deepEqual(
      guidesFor(q)
        .map((g) => g.id)
        .filter((k) => k.startsWith('cargo-')),
      [],
      q,
    )
  }
})
const readings: [string, string, Facts][] = [
  [
    'length',
    'トラックの長さは5mで荷物の長さは6m。前に50cm、後ろに50cmはみ出します。',
    { base: 5000, extent: 6000, first: 500, second: 500, vehicle: 'car' },
  ],
  [
    'width',
    '積載物の幅は2.16ｍ。車幅1.8m、左へ18センチ、右側に180ミリ',
    { base: 1800, extent: 2160, first: 180, second: 180 },
  ],
  ['width', '車幅1.80mで両端は18cmずつ。荷物の幅は2.16m。', { base: 1800, extent: 2160 }],
  ['height', '荷台の高さは1.2m、荷物の高さは2m。', { bed: 1200, height: 2000 }],
  ['mass', '車検証の最大積載量は2.5t、荷物の重量は2,499.999kg', { capacity: 2500, weight: 2499999 }],
  ['mass', '荷物の重さは35kgを2個', {}],
  ['mass', '荷物の重さは３０．００１キロ', { weight: 30001 }],
  ['mass', '荷物の重量が350kgに満たない', {}],
  ['mass', '荷物の重量は350kg未満', {}],
  ['mass', '最大積載量は350kg前後', {}],
  ['mass', '最大積載量は350kgって本当？', {}],
  ['mass', '荷物の重さは3万g', {}],
  ['mass', '荷物の重さは50kgと30kg', {}],
  ['mass', '荷物の重さは2kg×5', {}],
  ['mass', '最大積載量は30kg、最大積載量は50kg', {}],
  ['mass', '最大積載量は350kgと思う', {}],
  ['mass', '荷物の重さは350kgですか？', {}],
  ['height', '荷物の高さは３ｍ２０ｃｍ', {}],
  ['height', '荷物の高さは1.9mと2.1m', {}],
  ['height', '荷物の高さは1m台', {}],
  ['height', '荷物の高さは1.2345m', {}],
  ['height', '荷物の高さは1.2mしかない', {}],
  ['height', '荷物の高さは2m/s', {}],
  ['height', '高さ制限2mの道を荷物の高さが1.4mで通れますか', { height: 1400 }],
  ['length', '車体の長さは500cmでなく490cm', {}],
  ['length', '積載物の長さは7mから8m', {}],
  ['length', '車体の長さは５ｍ、荷物の長さが４ｍ〜５ｍ', {}],
  ['length', '荷物の長さは3mを2本', {}],
  ['length', '後ろに30cm、後ろに31cm', {}],
  ['width', '左に20cm/h', {}],
  ['length', '荷物の長さは5m＋1m', {}],
  ['length', 'トラックの荷物の長さなら3mですか？', { vehicle: 'car' }],
  ['length', 'トラックとバイクの荷物の長さの上限', {}],
  ['length', 'バイクの積載装置の長さは40センチ', { base: 400 }],
  ['length', 'トラックの荷物の長さによる制限を教えて。年収5000万の税金は？', { vehicle: 'car' }],
  ['mass', '350kgの荷物と年収5000万円の税金', {}],
  ['height', '荷物の高さは2.2m、上限だけを知りたい', { mode: 'limit' }],
  ['length', '車体の長さは5m、荷物の長さは5.3m。上限だけ', { base: 5000, mode: 'limit' }],
  ['mass', '上限だけ？ 実測値と比較する？', {}],
]
test('寸法・重量の候補。対象、数量、比較、疑問、範囲、否定と年収の混同を検査する', () => {
  for (const [axis, q, f] of readings) assert.deepEqual(cargoFacts('load' + axis, q), f, q)
})
test('入力の単位変換は整数だけ。丸めると閾値をまたぐ小数や速度と範囲は保留する', () => {
  const ok: [string, string, string, number][] = [
    ['length', 'base', '１.１１１ｍです', 1111],
    ['width', 'first', '0', 0],
    ['length', 'second', '0.1000 M', 100],
    ['height', 'bed', '１２０センチメートル', 1200],
    ['width', 'extent', '179.9cm', 1799],
    ['width', 'base', '1,800mm', 1800],
    ['height', 'designated', '4.1m', 4100],
    ['mass', 'capacity', '1.235トン', 1235],
    ['mass', 'weight', '0.350001t', 350001],
    ['mass', 'weight', '３５０．００１ｋｇ', 350001],
    ['mass', 'weight', '30001グラム', 30001],
    ['mass', 'weight', '60.000キログラム', 60000],
    ['mass', 'weight', '１．００１キロ', 1001],
  ]
  for (const [axis, field, q, value] of ok)
    assert.deepEqual(readReply(getRule('load' + axis)!, field, {}, q), { kind: 'answer', value }, q)
  for (const [axis, field, qs] of [
    [
      'mass',
      'capacity',
      ['0.9999t', '−30kg', '１２.２kg', '5g', '2,00kg', '999999t', '２ ５ kg', '35kg前後'],
    ],
    [
      'mass',
      'weight',
      [
        '10kg+1g',
        '2.0001kg',
        '0.0000001t',
        '30キロ毎時',
        '2t車',
        '1m',
        '30km/h',
        '０g',
        '35kgと2kg',
        '2kg×3',
        '1e8',
      ],
    ],
    [
      'width',
      'extent',
      [
        '350kg',
        '1.8〜2m',
        '0m',
        '20m/s',
        '1,001.1mm',
        '1メートル2センチ',
        '少し',
        '0.0001m',
        '1.801メートルくらい',
      ],
    ],
    ['height', 'designated', ['3799mm', '4.1001m', '4101mm']],
  ] as const) {
    for (const q of qs) assert.equal(readReply(getRule('load' + axis)!, field, {}, q).kind, 'error', q)
  }
  for (const q of [
    '1constructor',
    '1toString',
    '1__proto__',
    '9007199254740993',
    '1.2kg',
    '1,000.9mm',
    '1,002,33',
  ])
    assert.equal(cargoNumber(q, 'mm'), undefined)
})
test('質問の変更で無効な実測値や別の車両の基準を外し、元のデータを変更しない', () => {
  const original = start(
    getRule('loadlength')!,
    'トラックの長さは5mで荷物の長さは6m。前に50cm、後ろに50cmはみ出します。',
  )
  assert.equal(progress(original).key, 'mode')
  const limits = answer(original, 'mode', 'limit')
  assert.deepEqual(limits.facts, { vehicle: 'car', base: 5000, mode: 'limit' })
  assert.deepEqual(progress(limits).decision.values, { sizeLimit: 6000, protrusionLimit: 500 })
  assert.deepEqual(answer(original, 'vehicle', 'bike').facts, { vehicle: 'bike', extent: 6000 })
  assert.deepEqual(progress(answer(original, 'mode', 'check')).decision.values, {
    sizeLimit: 6000,
    protrusionLimit: 500,
    withinSize: 1,
    withinFirst: 1,
    withinSecond: 1,
  })
  const starting = start(getRule('loadmass')!, '車検証の最大積載量は350kg、荷物の重さは30kg')
  assert.deepEqual(answer(starting, 'vehicle', 'moped').facts, { vehicle: 'moped', weight: 30000 })
  assert.deepEqual(answer(starting, 'vehicle', 'car').facts, { vehicle: 'car', capacity: 350, weight: 30000 })
  const tall = start(getRule('loadheight')!, '確認した指定の高さは4.1m、荷台の高さは1.1m')
  assert.deepEqual(answer(tall, 'vehicle', 'mini').facts, { vehicle: 'mini', bed: 1100 })
  assert.deepEqual(answer(tall, 'vehicle', 'designated').facts, {
    vehicle: 'designated',
    designated: 4100,
    bed: 1100,
  })
})
test('API は無効な組み合わせを無視しない。区分不明のときは他の条件が揃わなくても保留する', () => {
  const conflicts: [string, Facts][] = [
    ['loadlength', { vehicle: 'car', mode: 'limit', base: 5000, extent: 6000 }],
    ['loadwidth', { vehicle: 'car', mode: 'limit', base: 2000, first: 0, second: 0 }],
    ['loadheight', { vehicle: 'car', designated: 4100, mode: 'check', bed: 1200, height: 2600 }],
    ['loadheight', { vehicle: 'mini', mode: 'limit', bed: 1200, height: 2600 }],
    ['loadmass', { vehicle: 'moped', capacity: 2000, mode: 'limit' }],
    ['loadmass', { vehicle: 'car', capacity: 350, weight: 350001, mode: 'limit' }],
  ]
  for (const [id, facts] of conflicts) assert.equal(decide(id, facts).status, 'invalid', id)
  for (const id of cargoIds) assert.equal(decide(id, { vehicle: 'review' }).status, 'review', id)
})
test('1mmの偏りをログに残す。書き換えと再計算不一致を区別する', async () => {
  const log = await issue(
    'loadwidth',
    { vehicle: 'car', mode: 'check', base: 1800, extent: 2160, first: 179, second: 181 },
    engineId,
  )
  assert.equal(await replay(log, engineId), 'match')
  assert.deepEqual(log.record.decision.values, {
    sizeLimit: 2160,
    protrusionLimit: 180,
    withinSize: 1,
    withinFirst: 1,
    withinSecond: 0,
  })
  assert.equal(log.record.decision.status, 'unmet')
  for (const key of ['traffic.55.2', 'traffic.57.1', 'traffic.57.3', 'traffic.58.2', 'trafficOrder.22.1'])
    assert.ok(
      log.record.citations.some((c) => c.key === key),
      key,
    )
  log.record.decision.values.withinSecond = 1
  assert.equal(await replay(log, engineId), 'modified')
  log.sha256 = await digest(log.record)
  assert.equal(await replay(log, engineId), 'mismatch')
})
