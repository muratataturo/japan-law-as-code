import test from 'node:test'
import assert from 'node:assert/strict'
import { single, complex, challenge, outside } from '../checks/questions.ts'
import { groups, salaryQuestions, spoken } from '../checks/compound.ts'
import { rules } from '../src/registry.ts'
import { progress } from '../src/consult/dialog.ts'
import { salary } from '../src/consult/salary/model.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'
import {
  begin,
  createPlan,
  confirm,
  editFact,
  focusTopic,
  includeTopic,
  itemFor,
  offers,
  previewSalary,
  removeTopic,
  respond,
  reuse,
  type Plan,
} from '../src/consult/plan/index.ts'
import type { Facts } from '../src/engine.ts'

function intake(question: string) {
  const r = begin(question)
  assert.equal(r.kind, 'plan', question)
  return r.plan
}
function accept(plan: Plan, id: string, facts: Facts) {
  plan = focusTopic(plan, id)
  for (const [key, value] of Object.entries(facts)) plan = respond(plan, key, value)
  return confirm(plan)
}

test('給与年収の質問。金額を1回だけ提案し、概算例と回答済みの保険料を区別する', () => {
  for (const [q, gross] of salaryQuestions) {
    const p = intake(q)
    assert.equal(p.active, 'salary', q)
    const row = itemFor(p)
    assert.deepEqual(row.session.facts, { gross }, q)
    assert.equal(row.confirmed, false)
    assert.equal(progress(row.session).key, 'profile')
    assert.throws(() => confirm(p))
    assert.equal(itemFor(previewSalary(p)).session.facts.profile, 'example')
  }
  const social = intake('年収は5,000万円。社会保険料控除は150万円です。税金の内訳は？')
  assert.deepEqual(itemFor(social).session.facts, { gross: 50_000_000, insurance: 1_500_000 })
  assert.equal(progress(itemFor(previewSalary(social)).session).decision.values.total, 21_150_681)
  const skip = respond(social, 'insurance')
  assert.throws(() => previewSalary(skip))
  assert.equal('insurance' in itemFor(skip).session.facts, false)
  assert.equal(progress(itemFor(respond(skip, 'profile', 'review')).session).stage, 'review')
  for (const q of [
    '2025年の年収5000万と税金',
    '年収5000万で扶養あり。住民税は？',
    '年収500万円で副業。所得税は？',
    '月給30万の手取りは？',
  ]) {
    assert.ok(intake(q).notices.length, q)
  }
})

test('給与の仮入力。手取り、課税所得、事業の売上、範囲、年と月、複数人を混ぜない', () => {
  for (const q of [
    '手取り年収500万円の税金',
    '年収5000なら税金いくら',
    '年収-100万円',
    '課税所得5000万円の住民税',
    '給与所得5000万円',
    '年収が5,00万円',
    '年収5000万ではなく4000万',
    '年収5000万から6000万',
    '年収500万と年収700万',
    '年収500万と600万の違い',
    '年収0.5億円',
    '年収5 000万円',
    '年収１５０万〜２００万円',
    '年収は五百万円以上',
    '年収は約1000万円',
    '希望年収500万',
    '年収500万円台',
    '税引き後の年収5000万円',
    '世帯年収5000万円',
    '夫婦の合算年収5000万円',
    '去年の年収1000万円',
    '個人事業主で年収5000万',
    '事業所得の年収500万円',
    '年収1000万＋賞与100万',
    '社会保険料は毎月5万円',
    '社会保険料は月額5万',
    '口座に振り込まれた金額50万円',
    '年収は三十百万円',
  ])
    assert.deepEqual(salaryFacts(q), {}, q)
  assert.equal(begin('課税所得が500万円。所得税はいくら？').kind, 'dialog')
  assert.equal(begin('遅延損害金の上限は？').kind, 'choose')
  assert.equal(begin('今日の天気は？').kind, 'choose')
  assert.ok(intake('時給1200円で最低賃金と残業代は大丈夫？').notices[0].includes('残業代'))
})

test('7分野の複合質問。含まれる論点と候補にしない論点を照合する', () => {
  for (const [q, wanted] of groups)
    assert.deepEqual(
      intake(q)
        .items.map((p) => p.session.rule.id)
        .sort(),
      [...wanted].sort(),
      q,
    )
  for (const [q, wanted] of complex) {
    const result = begin(q)
    const matches =
      result.kind === 'plan'
        ? result.plan.items.map((p) => p.session.rule.id)
        : result.kind === 'choose'
          ? result.matches.map((m) => m.id)
          : []
    for (const id of wanted) assert.ok(matches.includes(id), q)
  }
  for (const { question, id } of [
    ...single,
    ...challenge.map(([question, id]) => ({ question, id })),
    ...outside.map((question) => ({ question, id: null })),
  ]) {
    const r = begin(question)
    assert.notEqual(r.kind, 'plan', question)
    if (r.kind === 'dialog') assert.equal(r.session.rule.id, id, question)
    else if (r.kind === 'choose' && !id) assert.equal(r.matches.length, 0, question)
  }
  const all = [...rules, salary]
  let count = 0
  for (const a of all)
    for (const b of all)
      if (a.id !== b.id) {
        const q = a.name + 'と' + b.name + 'についてそれぞれ教えて'
        assert.deepEqual(
          intake(q)
            .items.map((x) => x.session.rule.id)
            .sort(),
          [a.id, b.id].sort(),
          q,
        )
        count++
      }
  assert.equal(count, all.length * (all.length - 1))
})

test('税目別の課税額・契約別の年率を、語順にかかわらず分離する', () => {
  for (const q of [
    '元本50万円、年利18%、遅延損害金は年26%',
    '元本50万円、遅延損害金は年利26%、通常の利息は18%',
    '元本50万円。通常の金利18%。遅延損害金の年率26%。',
  ]) {
    const p = intake(q)
    assert.deepEqual(itemFor(p, 'interest').session.facts, { principal: 500000, rate: 1800 }, q)
    assert.deepEqual(itemFor(p, 'damages').session.facts, { principal: 500000, rate: 2600 }, q)
  }
  const late = intake('元本50万円、遅延損害金は年利25%。通常の利息も計算')
  assert.deepEqual(itemFor(late, 'interest').session.facts, { principal: 500000 })
  assert.deepEqual(itemFor(late, 'damages').session.facts, { principal: 500000, rate: 2500 })
  const taxes = intake(
    '課税所得は700万円。課税遺産総額1,000万円。一般贈与300万円。所得税と相続税と贈与税は？',
  )
  assert.deepEqual(itemFor(taxes, 'income').session.facts, { taxable: 7000000 })
  assert.deepEqual(itemFor(taxes, 'estate').session.facts, { taxable: 10000000 })
  assert.deepEqual(itemFor(taxes, 'gift').session.facts, { general: 3000000 })
  const timing = intake('2026年6月5日に処分があった。審査請求と取消訴訟の期限、祝日を知りたい')
  for (const id of ['appeal', 'suit'])
    assert.deepEqual(itemFor(timing, id).session.facts, { made: '2026-06-05' })
  assert.deepEqual(itemFor(timing, 'holiday').session.facts, {})
})

test('同じ処分の日付は明示選択で使い、元の回答を変更したら再確認。上書きした項目は保持する', () => {
  const p = accept(createPlan('審査請求と取消訴訟', ['appeal', 'suit']), 'appeal', {
    made: '2026-01-10',
    learned: '2026-01-12',
    applicability: 'standard',
  })
  const dest = focusTopic(p, 'suit')
  assert.deepEqual(itemFor(dest).session.facts, {})
  const next = reuse(dest, 'appeal')
  assert.deepEqual(itemFor(next).session.facts, { made: '2026-01-10', learned: '2026-01-12' })
  assert.equal(progress(itemFor(next).session).key, 'applicability')
  assert.equal(offers(next).length, 0)
  const fixed = accept(next, 'suit', { learned: '2026-01-13', applicability: 'standard' })
  const updated = respond(editFact(focusTopic(fixed, 'appeal'), 'made'), 'made', '2026-01-09')
  assert.equal(itemFor(updated, 'suit').confirmed, false)
  assert.deepEqual(itemFor(updated, 'suit').session.facts, {
    learned: '2026-01-13',
    applicability: 'standard',
  })
  assert.equal(offers(focusTopic(updated, 'suit')).length, 0)
  assert.equal(offers(focusTopic(confirm(updated), 'suit')).length, 0)
  assert.deepEqual(itemFor(removeTopic(fixed, 'appeal'), 'suit').session.facts, {
    learned: '2026-01-13',
    applicability: 'standard',
  })
  assert.deepEqual(itemFor(includeTopic(fixed, 'income')).session.facts, {})
  assert.throws(() => includeTopic(fixed, 'unknown'))
})

test('年休の計算結果を次の確認に使える。未判定、保留、偶然同じ名前の金額は使わない', () => {
  const leave = accept(createPlan('年休', ['leave', 'designation']), 'leave', {
    months: 6,
    total: 100,
    attended: 100,
    minutes: 2400,
    period: 'weekly',
    days: 5,
    applicability: 'standard',
  })
  const p = focusTopic(leave, 'designation')
  assert.deepEqual(offers(p)[0].facts, { grant: 10 })
  const credited = reuse(p, 'leave')
  assert.equal(itemFor(credited).session.facts.grant, 10)
  assert.deepEqual(itemFor(credited).origins.grant, { from: 'leave', kind: 'result' })
  assert.equal(progress(itemFor(credited).session).key, 'credited')
  assert.deepEqual(offers(respond(p, 'grant')), [])
  const taxes = accept(createPlan('二つの税', ['income', 'estate']), 'income', {
    taxable: 7000000,
    applicability: 'standard',
  })
  assert.throws(() => reuse(focusTopic(taxes, 'estate'), 'income'))
  assert.deepEqual(offers(focusTopic(taxes, 'estate')), [])
  assert.deepEqual(offers(focusTopic(createPlan('年休', ['leave', 'designation']), 'designation')), [])
})

test('引き継ぎは用途を限定する。税込額、法的前提、日付、年率、異なる会議の値を一括でコピーしない', () => {
  const family = { spouse: 'yes', children: 2, grandchildren: 0, ancestors: 0, full: 0, half: 0 }
  for (const [from, to, original, shared] of [
    ['inheritance', 'estate', { ...family, applicability: 'standard' }, family],
    ['adult', 'election', { born: '2005-08-15', on: '2026-01-02' }, { born: '2005-08-15' }],
    [
      'interest',
      'damages',
      { principal: 100000, rate: 1500, kind: 'single', balance: 0 },
      { principal: 100000 },
    ],
    ['quorum', 'repass', { seats: 465, present: 320 }, { seats: 465, present: 320 }],
  ] as [string, string, Facts, Facts][]) {
    const p = focusTopic(accept(createPlan('', [from, to]), from, original), to)
    assert.deepEqual(itemFor(p).session.facts, {})
    assert.deepEqual(offers(p)[0].facts, shared)
    assert.deepEqual(itemFor(reuse(p, from)).session.facts, shared)
    assert.equal(itemFor(reuse(p, from)).confirmed, false)
  }
  for (const q of ['2025年の年収5000万の税金', '年収5億円の税金', '年収500万円、社保600万円。税金は？']) {
    assert.throws(() => previewSalary(intake(q)), q)
  }
})

test('口語の複合相談。条件が足りないときも論点ごとに確認し、他の自治体を台東区とみなさない', () => {
  for (const [q, wanted] of spoken)
    assert.deepEqual(
      intake(q)
        .items.map((p) => p.session.rule.id)
        .sort(),
      [...wanted].sort(),
      q,
    )
  for (const q of [
    '年収5,000万円、横浜市住まいです。税金の内訳が知りたい',
    '年収800万、札幌市の住民税と所得税は？',
  ]) {
    const p = intake(q)
    assert.ok(
      p.notices.some((n) => n.includes('ほかの自治体')),
      q,
    )
    assert.throws(() => previewSalary(p))
  }
  const limited = intake('年収5000万の税金と社保、手取りとふるさと納税の限度は？')
  for (const label of ['ふるさと納税', '保険料', '振込額'])
    assert.ok(limited.notices.some((t) => t.includes(label)))
  assert.deepEqual(
    itemFor(intake('月給20万、1日8時間勤務で休憩30分。最低賃金と休憩はどうですか'), 'break').session.facts,
    { work: 480, rest: 30 },
  )
  assert.deepEqual(
    itemFor(
      intake('東京のコンビニで時給1200円、8時間バイトして休憩は30分です。違法？有休も取れる？'),
      'break',
    ).session.facts,
    { work: 480, rest: 30 },
  )
})

test('元本・通常の利率・延滞時の利率を区別し、他の残高・月利・希望の時給は転記しない', () => {
  for (const [q, base, delay] of [
    ['元本100万、利息が20%、返済が遅れたら25%。高すぎる？', 2000, 2500],
    ['20万円を年利20%で借りた。延滞すると年30%。それぞれ上限超え？', 2000, 3000],
    ['元本100万円。延滞すると年利18.5%。通常の金利は15%。利息の上限は？', 1500, 1850],
  ] as const) {
    const p = intake(q)
    assert.equal(itemFor(p, 'interest').session.facts.rate, base, q)
    assert.equal(itemFor(p, 'damages').session.facts.rate, delay, q)
    if (q.startsWith('元本')) assert.equal(itemFor(p, 'interest').session.facts.principal, 1000000)
  }
  for (const topic of ['damages', 'interest']) {
    const other = intake('他の対象元本30万円、年利18%。貸付の遅延損害金25%の上限は？')
    assert.equal(itemFor(other, topic).session.facts.principal, undefined)
    const monthly = intake('元本30万円、通常の利息は月利2%、遅延損害金は3%です')
    assert.equal(itemFor(monthly, topic).session.facts.rate, undefined)
  }
  for (const q of ['希望時給1200円、休憩と有給は？', '求人の時給1200円。休憩と年次有給休暇は？'])
    assert.ok(!intake(q).items.some((x) => x.session.rule.id === 'wage'))
})

test('受取金と年収が別のテーマでも、返済、相続、贈与の区分や課税額を推測しない', () => {
  for (const q of [
    '年収5000万円の税金。親から300万円を返してもらった',
    '年収500万円の税金と親から受け取る生活費',
    '親から300万もらったが、実際は借金の返済。年収800万の所得税は？',
    '父から500万円借りた。年収750万円の所得税は？',
  ])
    assert.deepEqual(
      intake(q).items.map((x) => x.session.rule.id),
      ['salary'],
      q,
    )
  const r = begin('親から500万もらったのは相続です。相続税は？')
  assert.equal(r.kind, 'dialog')
  assert.equal(r.session.rule.id, 'estate')
  const t = intake('年収5000万の税金と、親から500万もらった分の税金について教えて')
  assert.deepEqual(itemFor(t, 'salary').session.facts, { gross: 50000000 })
  assert.deepEqual(itemFor(t, 'gift').session.facts, {})
  assert.match(t.notices.join(''), /贈与の候補/)
  const business = intake('売上5000万円の所得税と消費税、全部でいくら？')
  assert.deepEqual(itemFor(business, 'income').session.facts, {})
  assert.match(business.notices.join(''), /事業の売上/)
  const other = intake('給与以外の副収入がある。年収800万の所得税、贈与税は？')
  assert.deepEqual(itemFor(other, 'salary').session.facts, {})
  assert.throws(() => previewSalary(focusTopic(other, 'salary')))
})
