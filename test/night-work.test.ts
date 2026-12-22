import assert from 'node:assert/strict'
import test from 'node:test'
import { nightWindow } from '../src/consult/plan/night-work.ts'
import { proposals } from '../src/consult/dialog.ts'
import { getRule } from '../src/registry.ts'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'

const select = (q: string) => observe(q).selected
const answers = (q: string) => guidesFor(q).map((g) => g.id)
const facts = (q: string) => proposals(getRule('premium')!, q)
const shift = (range: string) => range + 'まで勤務。深夜は割増になりますか？'

test('勤務時間と深夜割増を別々の質問として残し、料金や募集条件を除く', () => {
  for (const ask of [
    '勤務時間の法律上の上限を教えて',
    '実働時間に制限がありますか',
    '働く時間は何時間まで？',
    '勤務時間の上限は法律で決まってる？',
  ]) {
    const pay = '夕方からアルバイトで働きます。深夜は割増になるそうですが？'
    assert.deepEqual(select(ask), ['hours'], ask)
    for (const s of [ask + '。' + pay, pay + ask]) {
      assert.deepEqual(new Set(select(s)), new Set(['hours', 'premium']), s)
    }
  }
  for (const q of [
    'タクシーの深夜割増は何時から？',
    '深夜バスの深夜割増率',
    '宿泊施設の夜間割増料金は？',
    'カラオケの深夜割増はいくら？',
    '映画館でバイト。別件でタクシーの深夜割増は？',
    '窓口の勤務時間は何時？',
    '契約書に書く所定勤務時間の上限',
    '公務員の勤務時間の上限は？',
    '留学生のアルバイト許可の勤務時間の上限は？',
    '夜勤の連続勤務時間の上限を教えて',
  ]) {
    assert.deepEqual(select(q), [], q)
  }
  assert.deepEqual(select('タクシーの深夜割増と運賃は？別件で法定休日に働くと何割増し？'), ['premium'])
})
test('通常の深夜帯に重なる部分だけを表示する。給与の金額や労働の区分は補わない', () => {
  for (const [time, expected] of [
    ['１８時から２３時', [1080, 1380, 1320, 1380]],
    ['21時59分から22時01分', [1319, 1321, 1320, 1321]],
    ['22時から翌5時', [1320, 1740, 1320, 1740]],
    ['21:30〜翌6:30', [1290, 1830, 1320, 1740]],
    ['4時59分〜5時30分', [299, 330, 299, 300]],
    ['22時半-翌日1時', [1350, 1500, 1350, 1500]],
  ] as const) {
    const q = shift(time)
    assert.deepEqual(Object.values(nightWindow(q) ?? {}), expected, q)
    assert.deepEqual(select(q), ['premium'], q)
  }
  assert.deepEqual(facts(shift('18時から23時')), { night: 'yes' })
  for (const time of [
    '18時から22時',
    '5時から21時',
    '22時から5時',
    '21時から29時',
    '25時〜翌8時',
    '4時から23時',
    '22時00分から22時00分',
    '15時から22時60分',
    '18:30から22:80',
    '-1時から5時',
    '18時から23時、1時間休憩',
    '18時から23時または19時から22時',
    '22時から翌6時に通勤し、別の時間',
  ]) {
    const q = shift(time)
    assert.equal(nightWindow(q), undefined, q)
    assert.deepEqual(facts(q), {}, q)
  }
  for (const q of [
    '深夜残業と休日出勤は何割増し？',
    '深夜帯かどうか分からないが時給は割増になる？',
    '労働時間のうち深夜以外の割増は？',
  ])
    assert.deepEqual(facts(q), {}, q)
})
test('社内預金と賃金の現物支給を案内し、利率や課税の質問を区別する', () => {
  const goods = '会社が給料の一部を自社製品で現物支給するのは合法？'
  const deposit = '社内預金ってどんな仕組み？'
  assert.deepEqual(answers(goods), ['pay-method'])
  assert.deepEqual(answers(deposit), ['work-savings'])
  for (const q of [goods + deposit, deposit + goods]) {
    assert.deepEqual(new Set(answers(q)), new Set(['pay-method', 'work-savings']))
    assert.deepEqual(select(q), [])
  }
  for (const q of [
    '社内預金の最低利率は？',
    '社内預金の利息は課税される？',
    '給与を現物支給したときの源泉徴収手続き',
    '社会保険で給与の現物支給の評価額は？',
  ]) {
    assert.equal(
      answers(q).some((x) => ['pay-method', 'work-savings'].includes(x)),
      false,
      q,
    )
  }
})
