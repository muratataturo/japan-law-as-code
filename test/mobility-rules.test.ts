import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assess } from '../src/engine.ts'
import { getRule } from '../src/registry.ts'
import { proposals } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { mayLeaveUnconfirmed } from '../src/consult/prompts.ts'
import { clarify } from '../src/consult/clarify.ts'
import { observe } from '../checks/external/score.ts'
import { mobilityIds, mobilityRequests } from '../src/router/mobility.ts'
import { mobilityRules, assistNumerator, assistRatio } from '../src/rules/mobility.ts'
import { mobilityExamples } from '../checks/compound.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
const today = '2026-12-18'
const select = (q: string) => observe(q).selected.filter((id) => mobilityIds.has(id))
const f = (id: string, q: string) => proposals(getRule(id)!, q, today)
const answer = (key: string, s: string) => {
  const rule = mobilityRules.find((r) => Object.hasOwn(r.fields, key))!
  return readReply(rule, key, {}, s, today)
}

test('名称・例文から対象の1件を選択。複数の制度ならそれぞれの欄に入力を分ける', () => {
  for (const r of mobilityRules) {
    assert.deepEqual(select(r.question), [r.id], r.question)
    assert.deepEqual(select(r.name), [r.id], r.name)
  }
  for (const row of mobilityExamples) assert.ok(inspectQuestion(row).match, row.question)
})
test('車種不明のキックボードでは時速6kmという情報だけで車両区分を決めない', () => {
  const q = '電動キックボードで時速6kmなら歩道を走れる？'
  assert.deepEqual(select(q), [])
  const [small, other, uncertain] = clarify(q)!.options
  assert.deepEqual(select(small.question), ['smallwalk'])
  assert.deepEqual(select(other.question), [])
  assert.deepEqual(select(uncertain.question), [])
  for (const q of [
    '特定小型原付で時速6kmを守っています。歩道を走れる？',
    '特定小型原付が歩道モードなら時速6キロでも乗れる？',
    '最高速度表示灯が点滅する特定小型原付は歩道を通れる？',
    '歩道通行可の標識があります。特定小型原付は通行可？',
  ]) {
    assert.deepEqual(f('smallwalk', q), {}, q)
  }
  assert.deepEqual(f('smallwalk', '特定小型原付、表示灯が点滅しないまま歩道を走れる？'), { slowMode: 'dark' })
})
test('別の目的・写真・過去時点・押し歩きでは乗車通行の結果を返さない', () => {
  for (const q of [
    '特定小型原付で歩道を横切ってもいい？',
    '特定小型原付を降りて押して歩道を通れますか？',
    '15歳に特定小型原付を貸せる？',
    '16歳未満の子が乗る特定小型原付を通報するには？',
    '2022年に特定小型原付に15歳で乗った場合は？',
    '特定小型原付で歩道に乗り上げた修理費はいくら？',
    '図にある電動キックボードは特定小型原付の要件を満たす？',
    '電動アシスト自転車の補助金の上限は？',
    '時速20キロの電動自転車を比較したい',
    'モペットで事故を起こした。惰性で走っていたが何点？',
    'フル電動自転車の電源を直す費用は？',
    '中国での特定小型原付の年齢制限は？',
  ])
    assert.deepEqual(select(q), [], q)
})
test('ワットと倍数は整数で表せる時だけ取り込む。千分の一の差を丸めない', () => {
  for (const [key, valid, wrong] of [
    [
      'motorWatts',
      {
        '０．６ｋＷ': 600,
        '600W': 600,
        '0.601キロワット': 601,
        '0.6000kW': 600,
        '定格出力は0.350kWです': 350,
      },
      [
        '0.6001kW',
        '0.59999kW',
        '0.001',
        '0W',
        '-600W',
        '600Wh',
        '600Wか601W',
        '600W未満',
        '1e3W',
        '0.6 kWh',
        '6 00W',
      ],
    ],
    [
      'assistPercent',
      { '0倍': 0, '1.86倍': 186, '人力の1.20倍': 120, '100%': 100, '３０１パーセント': 301 },
      ['1.861倍', '1.859倍', '1.5', '-3%', '2割', '0.5%', '100%以上', '1～2倍', '1.5倍くらい'],
    ],
    [
      'assistSpeed',
      { '１７ｋｍ／ｈ': 17, 時速10キロ: 10, 時速24km: 24 },
      ['12.5km/h', '0km/h', '10m/s', '10km/s', '-12', 'およそ12キロ', '時速10〜15km', '10km/h以下'],
    ],
    [
      'motorLength',
      { '1.90m': 190, '1m90cm': 190, '190センチ': 190 },
      ['1.901m', '190.1cm', '-19cm', '1.9m60cm'],
    ],
  ] as const) {
    for (const [s, value] of Object.entries(valid))
      assert.deepEqual(answer(key, s), { kind: 'answer', value }, s)
    for (const s of wrong) assert.equal(answer(key, s).kind, 'error', s)
  }
})
test('最高速度と走行中の速度、定格と最大出力、人力と総駆動力を区別する', () => {
  assert.deepEqual(f('smallmotor', '特定小型原付？ 全長1.9m、幅60cm、定格0.60kW、最高速度は時速20km'), {
    motorLength: 190,
    motorWidth: 60,
    motorWatts: 600,
    motorTop: 20,
  })
  assert.deepEqual(f('smallmotor', '時速6キロで走る、最大出力600Wの電動キックボードは特定小型原付？'), {})
  for (const s of [
    '定格0.6001kW',
    '定格600Wと定格601W',
    '定格600Wh',
    '幅は60.1cm',
    '全長1.901m',
    '幅60～61cm',
    '幅60cmか61cm',
    '幅61cm、幅60cm',
    '最高速度が時速20.1km',
    '最高速度は時速20km未満',
    '定格600Wより大きい',
  ])
    assert.deepEqual(f('smallmotor', s + 'の特定小型原付は？'), {}, s)
  for (const s of [
    '時速17.5km',
    '時速12kmと時速18km',
    '時速10km以上',
    '時速9kmから時速11km',
    '最高速度は時速20km',
    '航続距離20km',
    '平均時速17km',
    '時速−17km',
    '時速10m/s',
    '時速8〜15km',
  ])
    assert.deepEqual(f('assistlimit', s + 'の電動アシスト自転車の補助は何倍まで？'), {}, s)
  for (const s of [
    '総駆動力の120%',
    '電池残量は50%',
    '補助が1.201倍',
    '補助が120%から150%',
    '補助が110%と120%',
    '補助が100%前後',
    '坂道の勾配は12%',
    '補助が1倍よりも小さい',
  ])
    assert.deepEqual(f('assistcheck', '電動アシスト自転車の' + s), {}, s)
  assert.deepEqual(
    f('assistcheck', '二輪の電動アシスト自転車で時速１１キロ、補助力は人力の１．８６倍。基準以内？'),
    { assistSpeed: 11, assistKind: 'ordinary', assistPercent: 186 },
  )
})
test('年齢の主体と閾値。免許はいらないかという否定疑問は除外依頼と分ける', () => {
  for (const q of [
    '15歳と16歳',
    '15歳の同乗者',
    '16歳以上',
    '16歳からですか',
    '何歳？15歳',
    '15歳の友人',
    '15歳と母親',
  ])
    assert.deepEqual(f('smallage', q + 'で特定小型原付の運転は？'), {}, q)
  assert.deepEqual(f('smallage', '16歳で特定小型原付を運転してもいい？'), { riderAge: 16 })
  assert.deepEqual(f('smallage', '車体は特定小型原付と確認済み。運転者は満15歳。'), {
    riderAge: 15,
    smallClass: 'small',
  })
  for (const q of [
    'モペットで電源を切った場合は免許がいらない？',
    'モペットを人力で走らせれば免許不要ですか？',
  ])
    assert.deepEqual(select(q), ['pedaluse'])
  assert.ok(!mobilityRequests('ペダル付き電動バイクを漕いでいる写真です。免許は？').size)
  assert.deepEqual(f('pedaluse', 'モペットは電源を切るだけで免許がいらない？'), {})
  assert.deepEqual(f('pedaluse', 'モペットをモーターで走行してから降りて押して歩いた'), {})
})
test('走行速度1〜200km/hと2区分で図の折れ線、比率の結論と分数表記が一致', () => {
  for (const assistKind of ['ordinary', 'trailer'])
    for (let assistSpeed = 1; assistSpeed <= 200; assistSpeed++) {
      const peak = assistKind === 'ordinary' ? 2 : 3
      const f = { assistSpeed, assistKind }
      const cap = assistNumerator(assistSpeed, peak)
      const limit = assess(getRule('assistlimit'), f)
      assert.equal(limit.values.limit, assistRatio(cap))
      const near = Math.floor((100 * cap) / 14)
      for (const assistPercent of [near, near + 1]) {
        const d = assess(getRule('assistcheck'), { ...f, assistPercent })
        assert.equal(d.values.within, +(assistPercent === near))
        assert.equal(d.values.limit, limit.values.limit)
      }
    }
  assert.equal(mayLeaveUnconfirmed(getRule('assistlimit')!, 'assistKind', { assistSpeed: 24 }), true)
  assert.equal(mayLeaveUnconfirmed(getRule('assistlimit')!, 'assistKind', { assistSpeed: 23 }), false)
  assert.equal(
    mayLeaveUnconfirmed(getRule('smallwalk')!, 'walkPermit', { slowMode: 'dark', safeBody: 'review' }),
    true,
  )
  assert.equal(
    mayLeaveUnconfirmed(getRule('smallwalk')!, 'walkPermit', { slowMode: 'limited', safeBody: 'ready' }),
    false,
  )
})
