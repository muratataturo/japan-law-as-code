import assert from 'node:assert/strict'
import test from 'node:test'
import { getRule, decide } from '../src/registry.ts'
import { begin } from '../src/consult/plan/index.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { optionsFor } from '../src/consult/options.ts'
import { progress, proposals, answer, start } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { single } from '../checks/questions.ts'

function selection(q: string) {
  const r = begin(q)
  return r.kind === 'plan'
    ? r.plan.items.map((i) => i.session.rule.id)
    : r.kind === 'dialog'
      ? [r.session.rule.id]
      : []
}

test('単独相談で追加のテーマを選ばない。課税処分は訴訟分野を検出しても一般の計算を始めない', () => {
  // Keep the classifier corpus and its labels intact. One question about
  // revocation belongs to the litigation topic, but depends on tax procedure.
  const guided = []
  for (const { question, id } of single) {
    if (id === 'suit' && /課税処分/.test(question)) {
      assert.ok(topicsFor(question).withheld?.includes(id), question)
      assert.deepEqual(selection(question), [], question)
      assert.deepEqual(
        guidesFor(question).map((g) => g.id),
        ['tax-appeal'],
        question,
      )
      guided.push(question)
    } else assert.deepEqual(selection(question), [id], question)
  }
  assert.deepEqual(guided, ['課税処分取消の出訴期間は？'])
})

test('労働の制度の名前が同じでも、計算や比較で答えられない手続は自動選択しない', () => {
  for (const q of [
    '産後パパ育休の申請書はどこでもらえますか',
    '介護休業は申請に何が必要？',
    '介護休業給付金はいつ振り込まれますか',
    '育児時間の給与は有給ですか',
    '介護休暇の申請書をください',
    '就業規則のひな形をダウンロードしたい',
    '休業手当金は課税されるか',
    '子の看護等休暇を有給にしなければいけない？',
    'いまの会社は法定休日の振替をしてくれますか',
    '今月の残業代を計算して',
    '定年年齢の引上げで助成金の対象ですか',
    '産後休業期間中の社会保険の手続を教えてください',
    '休業手当が支給されたときの源泉徴収は？',
  ])
    assert.deepEqual(selection(q), [], q)
  assert.deepEqual(selection('休業手当の課税と法定休日の日数？'), ['dayoff'])
  assert.deepEqual(selection('法定休日に働いたら何割増し？'), ['premium'])
  assert.deepEqual(selection('育児休業給付は何日分？'), ['benefitdays'])
  assert.deepEqual(selection('産後パパ育休は何日？'), ['papaleave'])
  assert.deepEqual(selection('介護休業給付金と休憩は何分？'), ['break'])
  assert.deepEqual(selection('子の看護休暇は何日？介護休業給付金は？'), ['childcare'])
  assert.deepEqual(selection('授乳休憩は日に何回ですか'), ['feeding'])
  assert.deepEqual(selection('育児時間と法定休憩の違いは？'), ['feeding', 'break'])
})

test('適用に疑問があるときに残りの金額や個人情報を聞かず、理由と根拠を示す', () => {
  for (const id of [
    'regulations',
    'hours',
    'workload',
    'suspension',
    'finalpay',
    'retirement',
    'feeding',
    'childcare',
    'carebreak',
    'careleave',
    'papaleave',
  ]) {
    const initial = start(getRule(id)!)
    assert.equal(progress(initial).key, 'applicability')
    const { stage, decision } = progress(answer(initial, 'applicability', 'review'))
    assert.equal(stage, 'review', id)
    assert.ok(decision.steps[0].refs.length, id)
    assert.deepEqual(decision.values, {})
  }
  assert.equal(decide('protection', { reason: 'other' }).status, 'review')
  assert.equal(decide('premium', { band: 'review' }).status, 'review')
  assert.equal(decide('careleave', { applicability: 'review', careTimes: NaN }).status, 'invalid')
})

test('数詞の対象が一つなら仮入力し、別の人・休業・金額には転用しない', () => {
  const facts = (id: string, q: string) => proposals(getRule(id)!, q)
  assert.deepEqual(facts('regulations', '当店は常時十人。就業規則を届け出る？'), { workers: 10 })
  assert.deepEqual(facts('regulations', '全社で常時100人です。就業規則は必要？'), {})
  assert.deepEqual(facts('retirement', '定年は60歳か65歳かまだ不明'), {})
  assert.deepEqual(facts('premium', '深夜残業と休日出勤は何割増し？'), {})
  assert.deepEqual(facts('protection', '療養休業終了後30日目の解雇制限は？'), { elapsed: 30 })
  assert.deepEqual(facts('suspension', '平均賃金1万円、その日の休業手当は6000円'), {
    averagePay: 10000,
    paid: 6000,
  })
  assert.deepEqual(facts('careleave', '介護休暇は5日。介護休業は通算80日'), { careDays: 80 })
  assert.deepEqual(facts('careleave', '介護休業を父は通算50日。母の介護休業は通算20日'), {})
  assert.deepEqual(facts('careleave', '介護休業は1回につき10日ずつ合計3回'), {})
  assert.deepEqual(facts('childcare', '年休を5日取った。子の看護休暇は何日？'), {})
  assert.deepEqual(facts('overtime', '36協定の上限を確認したい。残業は月45時間。'), {
    window: 'month',
    extended: 2700,
  })
  assert.deepEqual(facts('overtime', '残業は月45時間か60時間で36協定の原則は？'), {})
})

test('期間と前の回答で候補を切り替え、全候補を単位つきで読み戻す', () => {
  for (const [id, key, facts] of [
    ['overtime', 'extended', { window: 'year' }],
    ['dayoff', 'daysOff', { cycle: 'four' }],
    ['careleave', 'careTimes', { careDays: 1 }],
    ['papaleave', 'birthTimes', { birthDays: 2 }],
    ['workload', 'combined', { span: 6 }],
  ] as const) {
    const rule = getRule(id)!
    const options = optionsFor(rule, key, facts)
    assert.ok(options.length)
    for (const { value, label } of options)
      assert.deepEqual(readReply(rule, key, facts, label, '2026-12-18'), { kind: 'answer', value })
    if (id === 'careleave')
      assert.deepEqual(
        options.map((o) => o.value),
        [1],
      )
    if (id === 'workload') assert.ok(options.some((o) => o.value === 28800))
    if (id === 'overtime') assert.ok(options.some((o) => o.value === 21600))
  }
})
