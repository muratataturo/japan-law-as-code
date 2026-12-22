import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mobilityGuides } from '../src/consult/mobility-guides.ts'
import { mobilityAnswers } from '../src/router/mobility.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'
import { clarify } from '../src/consult/clarify.ts'
import { readRequests } from '../src/consult/plan/requests.ts'

const ids = (q: string) => guidesFor(q).map((g) => g.id)
const selected = (q: string) => observe(q).selected
// Local variants are authored after inspecting the failures, never a new test of generalization.
const examples: Record<keyof typeof mobilityGuides, string[]> = {
  'electric-check': [
    '電動自転車の車両区分は不明。歩道で走れる？',
    '電動自転車で車種が分からないけど免許がいるの？',
  ],
  'assist-rate': [
    '電動アシスト自転車は24km/h以上でも補助があっていい？',
    '駆動補助機付自転車の補助率の基準を教えて',
    '電動アシスト自転車は市販ならどれも適合してる？',
    '時速17キロの電動自転車のアシスト比率は？',
    '電動アシスト自転車の型式認定を確認したい',
  ],
  'assist-license': ['電動アシスト自転車にも原付免許が必要？', '電動アシスト自転車って何歳から乗れますか？'],
  'pedal-drive': [
    'モペットで人力走行するのは運転に当たりますか？',
    '電源オフのペダル付き電動バイクは免許不要ですか？',
    'モペッドはバッテリーを外せば自転車扱い？',
    'フル電動自転車をこぐときに免許は要りますか？',
    '自転車でモーターだけでも走れます。免許は必要？',
  ],
  'pedal-road': [
    'モペットで歩道を走っていい？',
    'ペダル付き電動バイクのヘルメットは必要ですか？',
    'フル電動自転車にナンバーは要りますか？',
  ],
  'kick-check': [
    '特定小型原付に該当しない電動キックボードなら歩道に乗れる？',
    '特定小型原付じゃない電動キックボードは免許いるの？',
  ],
  'small-type': [
    '特定小型原動機付自転車の最高速度は？',
    '特定小型原付の定格出力は600Wまでですか？',
    '特定小型原付は何センチの幅ですか？',
    '特定小型原付は普通自転車扱いですか？',
  ],
  'small-age': [
    '特定小型原付は15歳でも乗っていい？',
    '16歳になった。特定小型原付に免許って必要？',
    '特定小型原動機付自転車を中学生に貸していいですか？',
  ],
  'small-path': [
    '特定小型原動機付自転車の歩道モードは時速6kmなら大丈夫？',
    '特定小型原付で歩道を走るのに標識は必要？',
    '特例特定小型原動機付自転車の最高速度表示灯の点滅とは？',
  ],
  'small-road': [
    '特定小型原付で車道を通るときは左側ですか',
    '特定小型原付はどこを走ればいい？',
    '特定小型原動機付自転車は自転車道を使えるの？',
  ],
  'small-helmet': ['特定小型原動機付自転車はノーヘルで大丈夫？', 'ヘルメットは特定小型原付にも必要？'],
  'small-passenger': [
    '特定小型原付は2人で乗ってもいい？',
    '原付はふたり乗りしてもいい？',
    '特定小型原動機付自転車に同乗したい',
  ],
  'small-prepare': ['特定小型原付のナンバープレートが必要なのはなぜ？', '特定小型原付は自賠責が必要ですか？'],
  'small-turn': ['特定小型原付は二段階右折しますか？', '特定小型原動機付自転車で右に曲がる方法は？'],
  'general-turn': [
    '一般原動機付自転車の二段階右折の条件は？',
    '信号のない交差点、一般原付で右に曲がるには？',
  ],
  'general-moped': ['一般原付なら免許は必要ですか？', '一般原動機付自転車のヘルメットは義務ですか？'],
}
test('車名が示す範囲に限り案内し、自転車の判定を紛れ込ませない', () => {
  const checks: Record<string, string[]> = {
    'assist-rate': ['assistlimit', 'assistlimit', '', 'assistlimit', ''],
    'pedal-drive': ['pedaluse', 'pedaluse', 'pedaluse', 'pedaluse', 'pedaluse'],
    'small-age': ['smallage', 'smallage', ''],
    'small-path': ['smallwalk', 'smallwalk', 'smallwalk'],
  }
  for (const [id, qs] of Object.entries(examples))
    for (const q of qs) {
      assert.deepEqual(ids(q), [id], q)
      assert.equal(clarify(q), undefined, q)
      const extra = checks[id]?.[qs.indexOf(q)]
      assert.deepEqual(selected(q), extra ? [extra] : [], q)
    }
})
test('費用・修理・罰則・手続などを車両区分の相談と取り違えない', () => {
  for (const q of [
    '電動アシスト自転車の補助金はいくら？',
    '特定小型原付のヘルメットの値段',
    '特定小型原付で右折中の事故の過失は？',
    '特定小型原付のナンバープレートをなくしました',
    '原付免許の試験はどこで受ける？',
    '原付二種は免許不要ですか？',
    'モペットの電池交換はいくら？',
    '特定小型原付の自賠責保険料っていくらですか？',
    '電動キックボードのレンタル料は何円？',
    '外国の電動キックボードの運転免許は日本で使える？',
    '2024年の特定小型原付の歩道に関する規則は？',
    'モペット風の自転車のペダルを修理する方法',
    '特定小型原付で歩道を通った時の罰金は何円？',
    '電動キックボードの充電器はどこで買える？',
    '電動アシスト自転車のモーターの故障を調べたい',
    '特定小型原付のナンバーの色は？',
    '特定小型原付の最高速度表示灯を交換したい',
    '小型特殊自動車の免許の更新について質問',
    '電動自転車が盗まれたらどうすれば良いですか？',
    '特定小型原付の二人乗りの取締り件数は？',
    '電動アシスト自転車のおすすめは？',
    '電動キックボードを駐車する場所は？',
    '特定小型原付で飲酒運転をしたら罰則は？',
    '原付で運転免許証の再交付を受けるには？',
    '50ccの原付で右折したときの過失割合は？',
    '原付で歩道を走った際の違反点数は何点？',
    '普通自転車と特定小型原動機付自転車を並べたイラストを描いて',
    'モペットのペダルを買いたい',
    '原付で横断歩道の手前に駐車していい？',
    '電動キックボードを運転するゲームの年齢制限を教えて',
  ]) {
    assert.equal(mobilityAnswers(q).size, 0, q)
    assert.equal(clarify(q), undefined, q)
    assert.ok(!ids(q).some((id) => Object.hasOwn(mobilityGuides, id)), q)
    assert.ok(!selected(q).some((id) => ['sidewalk', 'helmet', 'blueticket'].includes(id)), q)
  }
  assert.deepEqual(selected('原付で横断歩道の手前に駐車していい？'), ['nostop'])
})
test('電動自転車の区分は使う人に確認し、選び直しても元の質問を保つ', () => {
  for (const [q, first, other] of [
    ['電動自転車に免許は要りますか？', 'assist-license', 'pedal-drive'],
    ['電動ママチャリでも何歳から運転できますか？', 'assist-license', 'pedal-drive'],
    ['電動自転車にも自賠責・ナンバーは必要？', 'assist-license', 'pedal-road'],
    ['電動自転車で歩道は走れる？', 'sidewalk', 'pedal-road'],
    ['電動自転車のヘルメットは義務ですか？', 'helmet', 'pedal-road'],
  ]) {
    assert.deepEqual(selected(q), [], q)
    assert.deepEqual(ids(q), [], q)
    const choices = clarify(q)!.options
    assert.equal(choices.length, 3)
    const [assist, pedal, unknown] = choices.map((option) => option.question)
    for (const { question } of choices) {
      assert.ok(question.endsWith(q))
      assert.equal(clarify(question), undefined)
    }
    if (first.startsWith('assist')) assert.deepEqual(ids(assist), [first], q)
    else assert.deepEqual(selected(assist), [first], q)
    assert.deepEqual(ids(pedal), [other], q)
    assert.deepEqual(selected(pedal), [], q)
    assert.deepEqual(ids(unknown), ['electric-check'], q)
    assert.deepEqual(selected(unknown), [], q)
  }
})
test('「原付」「電動キックボード」で年齢・通行場所・右折方法を一つに決めない', () => {
  for (const [q, a, b] of [
    ['電動キックボードは歩道を通れますか？', 'small-path', 'general-moped'],
    ['原動機付自転車なら何歳から運転できる？', 'small-age', 'general-moped'],
    ['電動キックボードのヘルメットは必要？', 'small-helmet', 'general-moped'],
    ['原付で交差点を右折する場合はどうする？', 'small-turn', 'general-turn'],
    ['電動キックボードで二人乗りはできる？', 'small-passenger', 'small-passenger'],
  ]) {
    assert.deepEqual(selected(q), [], q)
    assert.deepEqual(ids(q), [], q)
    const choice = clarify(q)!.options
    const [small, regular, unknown] = choice.map((x) => x.question)
    assert.deepEqual(ids(small), [a])
    assert.deepEqual(ids(regular), [b])
    assert.ok(ids(unknown).includes('small-type'))
    for (const { question } of choice) {
      assert.ok(question.endsWith(q))
      const extra =
        question === small
          ? ({ 'small-age': 'smallage', 'small-path': 'smallwalk' } as Record<string, string>)[a]
          : undefined
      assert.deepEqual(selected(question), extra ? [extra] : [], question)
      assert.equal(clarify(question), undefined, question)
    }
  }
})
test('同じ車両についての一連の質問、車種ごとの比較、別件を区別する', () => {
  for (const [q, row] of [
    [
      '特定小型原動機付自転車に乗りたい。16歳なら免許なしで歩道を通れる？ヘルメットは？',
      ['small-age', 'small-path', 'small-helmet'],
    ],
    ['電動アシスト自転車の比率と運転免許は？', ['assist-rate', 'assist-license']],
    ['一般原付と特定小型原付で右折の違いは？', ['small-turn', 'general-turn']],
    ['モペットでペダルのみならヘルメットや免許はいらない？', ['pedal-drive', 'pedal-road']],
    [
      '特定小型原付は歩道を通行できますか？ 自賠責やナンバー、ヘルメットは？',
      ['small-path', 'small-helmet', 'small-prepare'],
    ],
  ] as const) {
    assert.deepEqual(ids(q), row, q)
    assert.deepEqual(
      selected(q),
      row[0] === 'small-age' ? ['smallage', 'smallwalk'] : row[0] === 'pedal-drive' ? ['pedaluse'] : [],
      q,
    )
  }
  const parts = readRequests('一般原付は何歳から？別件で自転車で歩道は走れる？')
  assert.deepEqual(
    parts.map((r) => r.initial.kind),
    ['choose', 'dialog'],
  )
})
test('画像の標識や車体が未確認なら、文章で明示された制度だけを説明する', () => {
  for (const [q, id] of [
    ['図のようなモペットをペダルだけで運転する場合は？', 'pedal-drive'],
    ['特定小型原付は図の標識で歩道に入れますか？', 'small-path'],
  ]) {
    assert.ok(ids(q).includes(id))
    assert.deepEqual(selected(q), [])
  }
  assert.match(mobilityGuides['small-path'].answer, /構造上時速6km/)
  assert.match(mobilityGuides['small-helmet'].title, /努力義務/)
  assert.match(mobilityGuides['pedal-drive'].limit, /特定小型原付/)
  assert.match(mobilityGuides['assist-rate'].answer, /24km以上/)
})
