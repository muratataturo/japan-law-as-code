import test from 'node:test'
import assert from 'node:assert/strict'
import { ask, answer, progress, selectTopic } from '../src/consult/dialog.ts'
import { route } from '../src/router/index.ts'

test('日常の表現からテーマを探し、書いていない適用関係や家族構成は尋ねる', () => {
  for (const [text, id, values, next] of [
    [
      '大阪でバイトを始めました。時給は1,120円でいいですか？',
      'wage',
      { prefecture: '大阪府', hourly: 1120 },
      'day',
    ],
    [
      'パートで週3日、働き始めて半年です。有休って何日つきますか',
      'leave',
      { period: 'weekly', days: 3, months: 6 },
      'total',
    ],
    ['8時間半働いたけど1時間の休憩って必要なの？', 'break', { work: 510 }, 'rest'],
    ['8時間働いたけれども30分の休憩しか取れませんでした', 'break', { work: 480, rest: 30 }, 'applicability'],
    ['定期購入を解約したいのですが違約金は払うべきでしょうか', 'cancellation', {}, 'applicability'],
    ['父が亡くなった。残されたのは母と私と弟です。遺産をどう分ければいい？', 'inheritance', {}, 'spouse'],
  ] as const) {
    const r = ask(text)
    assert.equal(r.kind, 'dialog', text)
    assert.equal(r.session.rule.id, id, text)
    assert.deepEqual(r.session.facts, values, text)
    assert.equal(progress(r.session).key, next, text)
  }
  for (const q of [
    'アルバイトの希望時給は1200円でいいですか？',
    '時給1,200円でいいか求人の相場を教えて',
    '定期購入の解約方法を教えて',
    'サブスクを解約したい。どの電話番号にかける？',
  ]) {
    assert.equal(route(q).state, 'outside', q)
  }
  for (const q of ['夫と荷物をどう分ければいい？', '遺産はどうやって運用すればいい？']) {
    assert.ok(!route(q).matches.some((m) => m.id === 'inheritance'), q)
  }
})

test('複数の明示的な論点を区別し、次のテーマに前の回答や例外を引き継がない', () => {
  for (const q of [
    '休憩と時給の相談',
    '時給と休憩について',
    '休憩についてと時給について、それぞれ相談したい',
    '東京で時給は1,200円です。8時間勤務で45分休憩。大丈夫？',
  ]) {
    const r = ask(q)
    assert.equal(r.kind, 'choose', q)
    assert.deepEqual(
      r.matches
        .filter((m) => m.direct)
        .map((m) => m.id)
        .sort(),
      ['break', 'wage'],
      q,
    )
  }
  const text = '東京で時給は1,200円です。8時間勤務で45分休憩。大丈夫？'
  const session = selectTopic('break', text, ['wage', 'break', 'wage'])
  assert.deepEqual(session.otherTopics, ['wage'])
  const finished = answer(session, 'applicability', 'standard')
  assert.equal(progress(finished).stage, 'ready')
  const next = selectTopic('wage', finished.question, finished.otherTopics)
  assert.deepEqual(next.facts, { hourly: 1200, prefecture: '東京都' })
  assert.equal(next.otherTopics, undefined)
  assert.equal(progress(next).key, 'day')
  assert.equal(selectTopic('income', text, ['wage', 'break']).otherTopics, undefined)
  assert.equal(selectTopic('break', text, ['break', 'unknown']).otherTopics, undefined)
  assert.throws(() => selectTopic('unknown', text))
  assert.ok(!route('給与明細の休憩時間と時給計算は？').matches.some((m) => m.id === 'wage'))
  assert.ok(!route('休憩中に時給は出る？').matches.some((m) => m.id === 'wage'))
  assert.ok(!route('時給の希望額と休憩が取れる職場').matches.some((m) => m.id === 'wage'))
})

test('3テーマでも確認済みの論点を重ねず、手入力のテーマに前の候補を残さない', () => {
  const text = '休憩と最低賃金、有給休暇について'
  const r = ask(text)
  assert.equal(r.kind, 'choose')
  const ids = r.matches.filter((m) => m.direct).map((m) => m.id)
  const first = selectTopic('break', text, ids)
  assert.deepEqual([...(first.otherTopics ?? [])].sort(), ['leave', 'wage'])
  const second = selectTopic('wage', text, first.otherTopics)
  assert.deepEqual(second.otherTopics, ['leave'])
  assert.equal(selectTopic('leave', text, second.otherTopics).otherTopics, undefined)
  const manual = selectTopic('income', text, first.otherTopics)
  assert.equal(manual.otherTopics, undefined)
  assert.deepEqual(manual.facts, {})
})
