import test from 'node:test'
import assert from 'node:assert/strict'
import { passingExamples } from '../src/examples/passing.ts'
import { decide, getRule } from '../src/registry.ts'
import { passingIds } from '../src/router/passing.ts'
import { passingReplies } from '../src/consult/passing.ts'
import { readReply } from '../src/consult/reply.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { proposals } from '../src/consult/dialog.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { passingExamples as requests, passingJourneys } from '../checks/passing-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { checkVariants } from '../checks/compound-variants.ts'
const facts = (rule: string, q: string) => proposals(getRule(rule)!, q)
const selected = (q: string) => {
  const s = begin(q)
  return s.kind === 'dialog'
    ? [s.session.rule.id]
    : s.kind === 'plan'
      ? s.plan.items.map((i) => i.session.rule.id)
      : []
}
test('追越しの153事例。優先道路でも横断歩道上・手前の追越しまで許さない', () => {
  assert.equal(passingExamples.length, 153)
  assert.equal(new Set(passingExamples.map((e) => e.id)).size, 153)
  assert.equal(passingExamples.filter((e) => e.id.includes('-old-')).length, 11)
  assert.equal(passingExamples.filter((e) => e.kind === 'table').length, 21)
  for (const e of passingExamples) {
    const d = decide(e.rule, e.facts)
    assert.equal(d.status, e.status, e.id)
    assert.deepEqual(d.values, e.expected, e.id)
    if (d.status !== 'invalid') assert.ok(d.refs.length, e.id)
  }
  for (const [status, n] of [
    ['invalid', 31],
    ['calculated', 50],
    ['unmet', 33],
    ['review', 17],
    ['missing', 22],
  ] as const)
    assert.equal(passingExamples.filter((x) => x.status === status).length, n)
  const pri = decide('passzone', {
    passTarget: 'motor',
    passPlace: 'junction',
    passDistance: 2500,
    passPriority: 'designated',
  })
  assert.equal(pri.values.zone, 'priority')
  assert.ok(pri.refs.includes('traffic.36.2'))
  for (const action of ['change', 'straight', 'closed']) {
    const d = decide('crosspass', { distance: 1000, action })
    assert.equal(d.values.banned, action === 'closed' ? 0 : 1)
    assert.ok(d.refs.includes(action === 'change' ? 'traffic.30.1' : 'traffic.38.3'))
  }
})
test('追い越す相手と自分を混同しない。よくある短い回答は一意に登録値に対応する', () => {
  for (const [field, values] of Object.entries(passingReplies)) {
    const [id, key] = field.split('.')
    const rule = getRule(id)!
    assert.ok(acceptsText(rule.fields[key], key, rule), field)
    for (const [value, labels] of Object.entries(values))
      for (const label of labels) {
        assert.deepEqual(readReply(rule, key, {}, label), { kind: 'answer', value }, field + ' ' + label)
        assert.equal(
          readReply(rule, key, {}, label + 'とは言っていません').kind,
          'error',
          field + ' ' + label,
        )
      }
  }
  assert.deepEqual(facts('passzone', '自転車横断帯の手前30mで普通車を追い越す'), {
    passPlace: 'cross',
    passTarget: 'motor',
    passDistance: 3000,
  })
  assert.deepEqual(facts('passzone', '普通車から自転車を踏切で追い越したい'), {
    passPlace: 'rail',
    passTarget: 'small',
  })
  assert.deepEqual(facts('passzone', '交差点の手前で普通車で自転車を追い越す'), {
    passPlace: 'junction',
    passTarget: 'small',
  })
  assert.deepEqual(facts('passzone', '交差点まで30mで一般原動機付自転車を追い越す'), {
    passPlace: 'junction',
    passTarget: 'motor',
    passDistance: 3000,
  })
  assert.deepEqual(facts('passzone', '交差点まで30mで特定小型原動機付自転車を追い越す'), {
    passPlace: 'junction',
    passTarget: 'small',
  })
  assert.equal(facts('passzone', '交差点の手前で原付を追い越す').passTarget, undefined)
  assert.equal(
    facts('passdouble', '前車が自動二輪車を追い越そうとしている。二重追越し？').doubleTarget,
    'car',
  )
  assert.equal(facts('passdouble', '前の車はトラック。二重追越し？').doubleTarget, undefined)
  assert.equal(facts('passside', '右折待ちの車を左から追い越す？').frontPosition, undefined)
})
test('30mと6mの1cm前後を入力。チャットの単位変換と生の整数の型を区別', () => {
  const f = { passPlace: 'rail', passTarget: 'motor' }
  for (const [label, cm] of [
    ['29m99cm', 2999],
    ['30', 30],
    ['３０ｍ', 3000],
    ['三十メートル', 3000],
    ['30メートル1センチ', 3001],
    ['30.01m', 3001],
    ['０ｍ', 0],
  ] as const) {
    assert.deepEqual(
      readReply(getRule('passzone')!, 'passDistance', f, label),
      { kind: 'answer', value: cm },
      label,
    )
    assert.equal(decide('passzone', { ...f, passDistance: label }).status, 'invalid')
    const out = decide('passzone', { ...f, passDistance: cm })
    assert.equal(out.status, cm <= 3000 ? 'unmet' : 'calculated')
  }
  for (const label of ['30.001m', '30ft', '30mから31m', '30m?', 'だいたい30m', '30m以内', '−1cm', '1000m1cm'])
    assert.equal(readReply(getRule('passzone')!, 'passDistance', f, label).kind, 'error', label)
  for (const [label, cm] of [
    ['5.99m', 599],
    ['６００ｃｍ', 600],
    ['6m1cm', 601],
  ] as const) {
    assert.deepEqual(
      readReply(getRule('passcentre')!, 'leftWidth', { centreMark: 'free' }, label),
      { kind: 'answer', value: cm },
      label,
    )
    assert.equal(
      decide('passcentre', { centreMark: 'free', leftWidth: cm }).status,
      cm === 599 ? 'missing' : 'unmet',
    )
  }
})
test('交差点と横断歩道の距離は両方の手前側を別々に読む。どちらか曖昧なときは他方に渡さない', () => {
  const site = '優先道路の標識がある交差点の手前25mで普通車を追い越したい。'
  for (const [ending, expected] of [
    ['横断歩道まで10m', 1000],
    ['自転車横断帯の30m手前', 3000],
    ['横断歩道まで約10m', undefined],
    ['横断歩道を過ぎて10m', undefined],
    ['横断歩道から10m', undefined],
    ['横断歩道の手前10m以内', undefined],
    ['横断歩道は10m先', undefined],
    ['10m先に横断歩道もある', undefined],
    ['横断歩道まで30m。横断歩道の手前10m。', undefined],
  ] as const) {
    const q = site + ending
    const v = facts('passzone', q)
    assert.equal(v.passDistance, 2500, q)
    assert.equal(v.passPriority, 'designated', q)
    const c = facts('crosspass', q)
    assert.equal(c.distance, expected, q)
    assert.equal(c.action, undefined, q)
  }
  for (const sample of [
    '交差点と横断歩道の手前30m',
    '横断歩道や交差点に差しかかる。車間距離は30m',
    '横断歩道の手前30mまたは交差点の手前20m',
    '交差点手前30m。横断歩道まで10mかもしれない',
  ]) {
    assert.equal(facts('crosspass', sample).distance, undefined, sample)
    assert.equal(facts('passzone', sample).passDistance, undefined, sample)
  }
})
test('道路幅だけから優先や左側幅員を、車線数だけからトンネルの通行帯を決めない', () => {
  for (const q of [
    '大通りの交差点で追い越し',
    '明らかに広い道路の交差点',
    '交差点の相手の道路は優先道路の標識あり',
    '交差点で相手側に一時停止あり',
    '交差点で優先道路の標識がない',
    '交差点で優先道路ですか？',
    '交差点内に中央線があるかどうか',
  ])
    assert.equal(facts('passzone', q).passPriority, undefined, q)
  for (const q of [
    'トンネルを走る。センターラインあり',
    '車線のあるトンネル',
    '片側2車線のトンネル',
    '車両通行帯があるか知らないトンネル',
    'トンネル内に通行帯があるのか？',
  ])
    assert.equal(facts('passzone', q).tunnelBands, undefined, q)
  for (const q of [
    '道路幅5m',
    '片側車線幅3m',
    '左側部分の幅員約5m',
    '左側部分は6m未満',
    '左側部分5mと6m',
    '左側部分の幅員6mではない',
    '左側部分-5m',
    '左側部分は5.999m',
  ])
    assert.equal(facts('passcentre', q).leftWidth, undefined, q)
  for (const q of [
    '黄色い線',
    '自分側が白で反対側が黄色の中央線',
    '黄色の中央線ではない',
    'はみ出し禁止ではないかも',
    'センターラインは黄色かどうか',
  ])
    assert.equal(facts('passcentre', q).centreMark, undefined, q)
})
test('78件の複合相談を163論点に分け、回答候補234欄と保留233欄を別々に照合', () => {
  const rows = requests.map((x) => inspectQuestion(x))
  assert.equal(rows.length, 78)
  for (const r of rows) assert.ok(r.match, r.question)
  assert.deepEqual(
    passingJourneys.map((j) => j.question),
    requests.map((e) => e.question),
  )
  assert.equal(
    passingJourneys.reduce((n, j) => n + j.cases.length, 0),
    163,
  )
  const fields = rows.flatMap((r) => r.fieldChecks)
  assert.equal(fields.length, 467)
  assert.equal(fields.filter((f) => f.expected === null).length, 233)
  const variants = requests.map((e) => checkVariants(e.question))
  assert.equal(
    variants.reduce((n, v) => n + v.rows.length, 0),
    406,
  )
  for (const v of variants) assert.equal(v.matched, v.rows.length)
})
test('運転者でない相談、海外・罰金・設置依頼・スポーツ・通過後を追越しの可否に振り分けない', () => {
  const questions = [
    '自転車同士で黄色い中央線を越えて追い越していい？',
    '黄色い点字ブロックの横を歩行者が追い越してよいの？',
    '中国の高速道路で追い越し車線を走り続けてもいい？',
    'イギリスで右から追い越ししていいの？',
    '交差点での追越しで反則金はいくら？',
    '交差点追越しの過失割合を教えて',
    '追越車線の追い越しに違反した時の違反点数は？',
    '追い越しをさせない車がいたら通報できますか？',
    '車に乗ったまま自転車の追い越しの事故を起こした',
    '交差点でランナーを追い越して良い？',
    '交差点で歩行者を追い越していい？',
    '路肩を歩いている。踏切の手前で前の人を追い越したい',
    '自転車でトンネルの中の車を追い越せますか？',
    '高速道路の追越車線は何km/hで走る？',
    '信号のない交差点で自転車に乗って追い越すのはいい？',
    '駐車車両を避けるためのはみ出しは追越し禁止でもOK？',
    '停車中の路面電車をどう追い越す？',
    '日本以外で交差点の手前は追越しできる？',
    '自転車を追い越すなという追い越し禁止の標識を町内に設置したい',
    '追越し禁止の標識を撤去できる？',
    'マラソンの追い越し禁止ルールを翻訳',
    '高校駅伝で交差点から30mの追い越しは違反？',
    '追い抜きと追い越しを英語で教えて',
    '追い越し禁止の区間でトラックが追い越してきました。通報先は？',
    '高速道路の追い越し車線で車が立ち往生、何をすればいい？',
    '追越禁止の標識がない場合は原付の私が追い越せる？',
    '追越し禁止の標識の色は何色？',
    '追い越し禁止標識の画像を見せて。',
    '交差点で追い越してもらう際の合図は？',
    '車の横をバイクが追い抜いたことで起きた事故での罰金',
    '急な下り坂を走行中の追い越しではなく下り坂の徐行についての質問',
    '追い越し禁止と書いてある看板を作りたい',
    '追い越し車線の落下物の通報先は？',
    '小説に出てくる交差点で追い越す場面を探して',
  ]
  for (const q of questions) {
    assert.deepEqual(
      selected(q).filter((id) => passingIds.has(id)),
      [],
      q,
    )
    assert.deepEqual(
      guidesFor(q)
        .filter((g) => g.id.startsWith('pass-'))
        .map((g) => g.id),
      [],
      q,
    )
  }
})
test('運転者の行動と前車の右折を区別。停車中の車を走行車や駐車場所の相談にしない', () => {
  assert.deepEqual(selected('横断歩道の手前に停車中の車。追い抜いていい？'), ['crossblind'])
  assert.deepEqual(selected('交差点で右折待ちの車を左から追い越すのはあり？'), ['passzone', 'passside'])
  assert.deepEqual(selected('交差点の手前30mで右折のため中央に寄ろうとしている普通車を追い越せる？'), [
    'passzone',
    'passside',
  ])
  assert.deepEqual(selected('踏切の29m99cm手前で一般原付を追い越す。車線変更のウインカーは何秒前ですか？'), [
    'passzone',
    'siglane',
  ])
  assert.deepEqual(
    selected('踏切の29m99cm手前で一般原付で追い越す。車線変更のウインカーは何秒前ですか？'),
    [],
  )
})
