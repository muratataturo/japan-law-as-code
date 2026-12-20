import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'
import { begin } from '../src/consult/plan/index.ts'

const ids = (q: string) => observe(q).selected
const help = (q: string) => guidesFor(q).map((g) => g.id)

test('労働時間と休日を並べた質問で、共通の述語・別の文の上限・割増を保持', () => {
  for (const hours of ['労働時間', '法定労働時間', '実働時間']) {
    for (const link of ['と', 'や', '・', '、']) {
      for (const predicate of ['の決まり', 'についての基準', 'のルール']) {
        for (const reverse of [true, false]) {
          const q = (reverse ? '休日' + link + hours : hours + link + '休日') + predicate + 'は？'
          const pay = '残業は無制限？割増率も。'
          const order = reverse ? ['dayoff', 'hours'] : ['hours', 'dayoff']
          assert.deepEqual(ids(q), order, q)
          assert.deepEqual(ids(q + pay), [...order, 'overtime', 'premium'], q + pay)
          assert.deepEqual(ids(pay + q), ['overtime', 'premium', ...order], pay + q)
          assert.deepEqual(help(q + pay), ['hours-limits'], q + pay)
        }
      }
    }
  }
  assert.deepEqual(ids('労働時間と休みと休憩の最低基準を知りたい'), ['hours', 'dayoff', 'break'])
  assert.deepEqual(ids('休日と労働時間はどういう決まり？'), ['dayoff', 'hours'])
  assert.deepEqual(ids('労基法の勤務時間と休みのルールを説明して'), ['hours', 'dayoff'])
})
test('実際の働き方から手当を探す。平均賃金・休業日や会社の責任を断定しない', () => {
  for (const q of [
    '会社が休業して給料ゼロ。これって違法？',
    '客足が減って休まされた。補償はありますか',
    '会社都合で休みを取った。無給ですか？',
    '勤務先の都合で自宅待機。給与はどうなる？',
    '確定後のシフトを丸1日削られた。バイト代の補償は？',
  ]) {
    assert.deepEqual(ids(q), ['suspension'], q)
    const route = begin(q)
    assert.equal(route.kind, 'dialog')
    assert.deepEqual(route.session.facts, {}, q)
  }
  for (const q of [
    '会社都合で退職。失業手当は？',
    '自己都合で休んだけど給料は？',
    '会社が休業した場合の助成金を教えて',
    '会社都合で育児休業中の給与に変更',
    '会社都合で休業手当を払う企業の支援策は？',
    '会社が休業しているのに家賃がかかる',
  ])
    assert.ok(!ids(q).includes('suspension'), q)
})
test('説明だけの質問、法定基準との比較、両方の相談を別に扱う', () => {
  const cases: [string, string[], string[]][] = [
    ['振替休日と代休の違いは？', [], ['shift-swap']],
    ['休日出勤と代休、法定休日の最低日数は？', ['dayoff'], ['shift-swap']],
    ['就業規則の周知義務と届出の人数基準は？', ['regulations'], ['work-access']],
    ['社長が就業規則を見せてくれません', [], ['work-access']],
    ['年俸制だと残業代はもらえない？', [], ['yearly-salary']],
    ['年俸制でも残業代は必要？割増率も知りたい', ['premium'], ['yearly-salary']],
    ['年俸500万円の税金と残業代の扱いは？', ['salary'], ['yearly-salary']],
    ['年休と年5日の取得義務を今年の分で確認したい', ['leave', 'designation'], []],
    ['半日単位の年休は5日の取得義務に含める？', [], ['leave-count']],
    ['在宅勤務だと残業代はもらえない？', ['premium'], ['remote-hours']],
    ['最低賃金は誰が決める？', [], ['minimum-setting']],
    ['会社の休憩を細切れにしてもいい？', [], ['break-split']],
    ['賃金の額や支払い方法を法律で規制していますか？', ['wage'], ['pay-method']],
    ['労働時間や休日を教えてもらえず契約しました', [], []],
    ['労働時間の管理方法を教えて', [], []],
    ['法定休日の労働手当は何パーセント割増？', ['premium'], []],
  ]
  for (const [q, selected, advice] of cases) {
    assert.deepEqual(ids(q), selected, q)
    assert.deepEqual(help(q), advice, q)
  }
  assert.deepEqual(ids('カレンダーの振替休日の扱いは？'), ['holiday'])
})
test('解雇制限と解雇予告を分け、手当の例や一般の日数から本人の予告日数を入れない', () => {
  assert.deepEqual(ids('解雇の予告期間と制限期間を教えて'), ['notice', 'protection'])
  const q = '20日前に解雇予告されました。手当はいりますか？'
  const a = begin(q)
  assert.equal(a.kind, 'dialog')
  assert.deepEqual(a.session.facts, { notice: 20 })
  const many = begin('解雇は30日前に予告が必要なのに、20日前に予告されました。予告期間が不足するとどうなる？')
  assert.equal(many.kind, 'dialog')
  assert.deepEqual(many.session.facts, {})
  assert.deepEqual(help('突然解雇されました。これって有効？'), ['dismissal-validity', 'dismissal-days'])
  assert.deepEqual(ids('解雇が禁止される場合以外なら自由に解雇できるのですか？'), [])
})

test('シフトの変更は、確定と終日かを確認するまで法定下限の計算に進まない', () => {
  for (const text of [
    'シフトを削られた。バイト代の補償は？',
    '会社都合でシフトカットされました。休業手当を知りたい',
    'シフトを減らされた。賃金の補償はありますか？',
  ]) {
    assert.equal(begin(text).kind, 'choose', text)
    assert.deepEqual(help(text), ['shift-change'])
    const choices = clarify(text)!.options
    assert.equal(choices.length, 3)
    for (const [i, option] of choices.entries()) {
      assert.equal(clarify(option.question), undefined)
      assert.deepEqual(ids(option.question), i === 0 ? ['suspension'] : [], option.question)
      assert.deepEqual(help(option.question), ['shift-change'], option.question)
    }
  }
  for (const q of [
    'シフトを2時間減らされた。補償は？',
    'シフトを確定前に減らされた。補償は？',
    'シフトキーを変更しても給料の計算が合いません',
    '自己都合でシフトをキャンセルした。お金は？',
  ]) {
    assert.deepEqual(ids(q), [], q)
    assert.equal(clarify(q), undefined, q)
  }
})
