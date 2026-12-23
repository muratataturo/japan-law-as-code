import assert from 'node:assert/strict'
import test from 'node:test'
import { begin } from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { decide, getRule } from '../src/registry.ts'
import { readReply } from '../src/consult/reply.ts'
import { formatValue } from '../src/consult/options.ts'
import { centimeters } from '../src/consult/road.ts'
import { proposals } from '../src/consult/extract.ts'
import { wantsExplanation } from '../src/consult/plan/overview.ts'

test('年齢の基準や距離を聞かれたら一般原則を先に示し、個人の条件は別に確認する', () => {
  const examples: [string, string][] = [
    ['自動車の免許は何歳で取れる？', 'license'],
    ['自転車の青切符の対象年齢は？', 'blueticket'],
    ['幼児用補助装置の年齢制限は？', 'childseat'],
    ['車庫から何メートルまで駐車禁止？', 'nopark'],
    ['バス停の何m以内が駐停車禁止？', 'nostop'],
    ['自転車のヘルメットは義務ですか？', 'helmet'],
  ]
  for (const [q, id] of examples) {
    const result = begin(q)
    assert.ok(wantsExplanation(q), q)
    assert.ok(result.kind === 'dialog', q)
    assert.equal(result.session.rule.id, id, q)
    assert.equal(result.session.facts.age, undefined)
    assert.equal(result.session.facts.distance, undefined)
  }
})

test('関係が近い製品・補助・反則金・旧制度では不要な手続や断定に進まない', () => {
  for (const q of [
    '値段が高いチャイルドシートは安全なの？',
    'チャイルドシートにはどんな種類がある？',
    '自転車のヘルメットの補助金を申し込みたい',
    '原付で自転車用ヘルメットを使ってもいいですか',
    '自転車で歩道橋を通っていい？',
    '自転車の反則金はいつ払う？',
    '2025年の普通免許の受験年齢を教えて',
    '2026年3月に自転車の青切符は何歳から？',
    '20歳未満のタバコの広告規制は？',
    '車庫証明の取り方は？',
    '18歳で飲酒運転の罰金はいくら？',
  ]) {
    assert.deepEqual(topicsFor(q).topics, [], q)
    assert.equal(begin(q).kind, 'choose', q)
  }
  const deadline = '駐車違反の反則金の支払い期限は？'
  assert.deepEqual(
    topicsFor(deadline).topics.map((t) => t.id),
    ['ticketdays'],
  )
  assert.equal(begin(deadline).kind, 'dialog')
  for (const q of ['2026年4月に普通免許を取得できる年齢は？', '令和8年12月の自転車の青切符は何歳から？'])
    assert.equal(begin(q).kind, 'dialog', q)
})

test('年齢と距離の読み取りで別人、別の場所、概数、範囲、小数の一部を確定しない', () => {
  const f = (id: string, q: string) => proposals(getRule(id)!, q)
  assert.deepEqual(f('license', '１７歳６か月で普通免許の受験'), { age: 17, months: 6 })
  assert.deepEqual(f('childseat', '生後8か月の子にチャイルドシートは必要？'), { age: 0 })
  for (const q of [
    '生後何か月から必要？',
    '4歳と6歳です',
    '5歳未満',
    '私は17歳で親です',
    '5歳か6歳',
    '約4歳',
    '3歳から6歳',
    '4歳ではなく6歳',
    '3.5歳',
    '-5歳',
    '7歳の親が運転',
  ])
    assert.equal(f('childseat', q).age, undefined, q)
  assert.deepEqual(f('blueticket', '16歳の子を乗せる親が自転車の青切符の対象か'), {})
  for (const q of [
    '車庫から3.001m',
    '車庫から2mか3m',
    '車庫から4m以上',
    '車庫から約3m',
    '車庫から-4m',
    '車庫から3.5km',
    '車の幅は2mで車庫に近い',
  ])
    assert.equal(f('nopark', q).distance, undefined, q)
  assert.deepEqual(f('nostop', '横断歩道から五メートル離れた場所で停車する場合'), {
    place: 'crossing',
    distance: 500,
  })
  assert.deepEqual(f('nopark', '車庫から3．０１ｍの位置に駐車できる？'), { place: 'entrance', distance: 301 })
  assert.deepEqual(f('nostop', 'バス停の手前10mに停車したい'), { distance: 1000 })
  assert.deepEqual(f('nostop', '運行時間中、バス停の手前10mに停車したい'), { place: 'bus', distance: 1000 })
})

test('距離は整数cmで記録し、1cm単位でメートル表記との往復を検査する', () => {
  const rule = getRule('clearance')!
  for (let n = 0; n <= 1500; n++) {
    const m = formatValue(rule.fields.width, n)
    assert.equal(centimeters(m), n)
    for (const input of [m, n + 'cm', String(n)])
      assert.deepEqual(readReply(rule, 'width', {}, input), { kind: 'answer', value: n })
  }
  for (const invalid of ['3m100cm', '3.1m2cm', '3.499m', '３．５', '-3m', '1km', '4m以上', '3〜4m'])
    assert.equal(readReply(rule, 'width', {}, invalid).kind, 'error', invalid)
  assert.equal(centimeters('3メートル50センチ'), 350)
})

test('個人別の条件に応じて例外と根拠の項を変える。未確定時には数値を返さない', () => {
  const taxi = decide('childseat', { age: 3, ride: 'passenger' })
  assert.equal(taxi.values.required, 0)
  assert.ok(taxi.refs.includes('trafficOrder.26_3_2.3'))
  const bike = decide('sidewalk', { age: 34, bicycle: 'ordinary', ground: 'disability' })
  assert.ok(bike.refs.includes('trafficRules.9_2_3.1'))
  const instruction = decide('sidewalk', { age: 12, bicycle: 'directed', ground: 'sign' })
  assert.equal(instruction.values.allowed, 0)
  const unsure = decide('sidewalk', { age: 35, bicycle: 'ordinary', ground: 'review' })
  assert.equal(unsure.status, 'review')
  assert.deepEqual(unsure.values, {})
  const waiting = decide('stoptype', { purpose: 'wait', driver: 'review' })
  assert.equal(waiting.values.parked, 1)
  assert.equal(decide('stoptype', { purpose: 'review', driver: 'review' }).status, 'review')
})
