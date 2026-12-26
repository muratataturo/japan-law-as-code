import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { getRule, decide } from '../src/registry.ts'
import { type Facts } from '../src/engine.ts'
import { expenseRequest, expenseIds } from '../src/router/health-expenses.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { entryField, replaceFact } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { proposals } from '../src/consult/extract.ts'
import {
  begin,
  itemFor,
  offers,
  focusTopic,
  confirm,
  respond,
  editFact,
  reuse,
  type Plan,
} from '../src/consult/plan/index.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { issueLinked, verifyLinked } from '../src/consult/plan/family-record.ts'
import { expenseSummary } from '../src/consult/plan/expense-comparison.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { digest } from '../src/receipt.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { medicalItems } from '../src/rules/health-expenses.ts'
const inputs = (id: string, q: string) => proposals(getRule(id)!, q)
const guides = (q: string) => guidesFor(q).map((g) => g.id)
const standard = { applicability: 'standard' }
const main = (netMedical: number, incomeTotal = 3000000) => ({ ...standard, netMedical, incomeTotal })
const self = (otcPaid: number) => ({ ...standard, otcPaid, action: 'done' })
const asPlan = (q: string): Plan => {
  const r = begin(q)
  assert.equal(r.kind, 'plan', q)
  return r.plan
}

test('支払額、給付、所得控除、還付、保存書類、対象支出は別の目的。表記が変わっても答えを広げない', () => {
  const positives: Record<string, string[]> = {
    medcost: [
      '医療費控除を試算したい',
      '総所得金額等199万9999円、補てん後の医療費10万円。医療費控除は？',
      '課税所得500万円、医療費20万円。医療費控除を計算して',
      '年収5000万円。医療費を100万円支払ったら医療費控除額はいくら？',
    ],
    mednet: [
      '医療費控除で入院給付金が入院費より多い場合は？',
      '医療費から差し引く保険金の額が知りたい',
      '給付の対象の入院費と入院給付金をどう分けて医療費控除するの？',
    ],
    medotc: [
      'セルフメディケーション税制の控除額はいくら？',
      'セルフメディケーション税制で対象の市販薬の購入費が年間4万円、いくら引ける？',
    ],
    medfile: ['医療費控除でのレシートって何年保管？', '確定申告で医療費の領収書は必要ですか？'],
    medvisit: ['通院に使ったタクシー代も医療費控除になる？', '医療費控除の対象になる通院の交通費は？'],
    meditem: [
      '入院中の食費は医療費控除で認められますか',
      '医療費控除で差額ベッド代を計上したい',
      '予防の薬を買ったら医療費控除になる？',
    ],
    mednotice: [
      '医療費のお知らせの額と自分の領収書に違いがあります。医療費控除ではどちらを使う？',
      '医療費通知に載らない分の医療費控除はどうする？',
    ],
  }
  assert.deepEqual(new Set(Object.keys(positives)), expenseIds)
  for (const [id, rows] of Object.entries(positives))
    for (const q of rows)
      for (const t of [
        q,
        q.replaceAll('の', ' の ').replaceAll('？', '?'),
        q.replace(/\d/g, (k) => String.fromCharCode(k.charCodeAt(0) + 65248)),
      ])
        assert.deepEqual(observe(t).selected, [id], t)
  for (const [q, id] of [
    ['医療費控除で保険金が後から決まる場合は？', 'expense-offset'],
    ['医療費控除の領収書をe-Taxで申告しても保存が必要ですか', 'expense-receipts'],
    ['医療費控除はいくら戻りますか？', 'expense-amount'],
    ['10万円未満の医療費で控除は受けられますか？', 'expense-amount'],
    ['医療費控除と高額療養費の違いは？', 'expense-insurance'],
    ['医療費控除とセルフメディケーション税制の併用は？', 'expense-election'],
    ['セルフメディケーション税制の対象医薬品を検索したい', 'expense-action'],
    ['歯の矯正と差額ベッド代を医療費控除にできる？', 'expense-covered'],
    ['インフルエンザ予防接種の費用自体が医療費控除になる？', 'expense-prevention'],
  ]) {
    assert.deepEqual(guides(q), [id], q)
    assert.deepEqual(observe(q).selected, [], q)
  }
})
test('異なる対象年、外国の法令、動物、手続の説明などに2026年分の医療費を自動適用しない', () => {
  for (const q of [
    '去年払った医療費の控除額はいくら？',
    '令和7年分の医療費控除を試算したい',
    '医療費控除は2024年分でいくら？',
    '米国で医療費控除を計算して',
    'アメリカのセルフメディケーション税制の控除額は？',
    '犬の入院費は医療費控除になる？',
    '猫の医療費控除の明細書は必要？',
    '医療費控除は不要です。確定申告の期限です',
    '医療費控除は使わず副業の所得を申告するには？',
    '医療費控除を使ったらふるさと納税のワンストップ特例は？',
    '出産手当金も医療費控除の対象額から引くの？',
    '医療費控除が住民税に与える影響を計算したい',
    '医療費控除があるときの住民税の試算方法を教えて',
    '病院の領収書と明細書をなくしました。再発行は？',
    '交通事故の通院費を加害者に請求できますか',
    '給付額が高額療養費の自己負担限度額を超えた',
    '医療費控除の金額の英訳を教えて',
    '海外赴任と医療費控除の計算',
    '事業経費の医療費控除額はいくら？',
  ]) {
    assert.deepEqual([...expenseRequest(q).rules.keys()], [], q)
    assert.deepEqual(
      observe(q).selected.filter((x) => expenseIds.has(x)),
      [],
      q,
    )
    assert.deepEqual(
      guides(q).filter((x) => x.startsWith('expense-')),
      [],
      q,
    )
  }
  assert.deepEqual(observe('医療費控除の確定申告書はいつまで？').selected, ['fileday'])
  assert.deepEqual(observe('医療費控除があるときの住民税の試算方法を教えて').selected, [])
  const mixed = '医療費控除で通院のバス代は含められますか？駐車違反の反則金と放置違反金の違いは何ですか？'
  assert.deepEqual(observe(mixed).selected, ['medvisit'])
  assert.deepEqual(guides(mixed), ['park-user'])
})
test('給与の額面や課税所得、純額でない支払額を年計や総所得金額等に読み替えない', () => {
  for (const q of [
    '年収5,000万円、課税所得3,000万円、合計所得金額4,000万。医療費は18万円',
    '総所得金額等約100万円、補てん後の医療費は12万か18万',
    '総所得金額等は100万円から200万円、補てん後の対象医療費は12万円前後',
    '私の総所得金額等は100万円、妻の医療費は18万円、保険金なし',
    '毎月の医療費は10万円。補てんなし',
    '対象医療費30万円、入院給付金12万円',
    '補てん後の医療費は10万、さらに別の医療費5万',
    '医療費30万円、給付は未確定',
    '補てん後の対象医療費は-1円',
    '去年の総所得金額等120万、補てん後の対象医療費は8万円。',
    '補てん後の医療費10万円ではなく12万円',
    '総所得金額等は20 0万円',
    '総所得金額等200万円、総所得金額等300万円',
    '補てん後の医療費は10億1円',
    '補てん後の医療費は0.25万',
    '補てん後の医療費は月に9万円',
  ])
    assert.deepEqual(inputs('medcost', q), {}, q)
  assert.deepEqual(
    observe('医療費控除額を教えて。年収５千万円、課税所得３千万、合計所得金額４千万円、医療費20万円')
      .selected,
    ['medcost'],
  )
  assert.deepEqual(inputs('medcost', '総所得金額等120万円、医療費は年間9万円で補てんなし。'), {
    netMedical: 90000,
    incomeTotal: 1200000,
  })
  assert.deepEqual(inputs('medcost', '総所得金額等が二百万円、補塡後の対象医療費１５万'), {
    incomeTotal: 2000000,
    netMedical: 150000,
  })
  assert.deepEqual(inputs('medcost', '年収5000万円。補てん後の医療費の合計が18万円'), { netMedical: 180000 })
  assert.deepEqual(inputs('mednotice', '通知額は176584円、実際の支払額153300円、通知外の医療費13560円'), {
    listed: 176584,
    actual: 153300,
    outsideNotice: 13560,
  })
  assert.deepEqual(inputs('mednet', '入院費20万、入院給付金5万円、ほかの医療費は3万円'), {
    coveredCost: 200000,
    benefit: 50000,
    unrelated: 30000,
  })
  assert.deepEqual(inputs('mednet', '入院費20万、保険金5万円と3万円'), { coveredCost: 200000 })
  assert.deepEqual(inputs('mednet', '年収5000万円、給付の対象の入院費12万円、保険金は15万円'), {
    coveredCost: 120000,
    benefit: 150000,
  })
})
test('本人の取組を推測せず、補てん前の薬代や健診費用は特例の金額に使わない', () => {
  for (const q of [
    '家族だけが健診を受けた',
    '家族だけが健診を受けた。私は予防接種を受けた',
    '家族だけが健診を受けたときは？',
    '健診2万円、風邪薬3万円',
    '対象薬5万円。補てん額は1万円',
    '対象の市販薬5万、保険金あり',
    'うち薬代5万円',
    '対象薬は2万円以上',
    '対象薬5万円と対象薬3万',
    '家族だけが健診を受けた。昨年は本人の取組なし',
  ])
    assert.deepEqual(inputs('medotc', q), {}, q)
  assert.deepEqual(inputs('medotc', '家族だけが健診を受けた。本人の取組なし。'), { action: 'family' })
  assert.deepEqual(inputs('medotc', '対象薬5万円'), { otcPaid: 50000 })
  assert.deepEqual(inputs('medotc', '購入費に補てんあり。補てん後の対象薬4万円'), { otcPaid: 40000 })
  assert.equal(decide('medotc', { action: 'none' }).status, 'unmet')
  assert.equal(decide('medotc', { action: 'none', otcPaid: -1 }).status, 'invalid')
  assert.equal(
    decide('medvisit', { mode: 'public', necessity: 'patient', alternative: 'invalid' }).status,
    'invalid',
  )
  assert.equal(decide('medvisit', { mode: 'public', necessity: 'patient' }).status, 'met')
  assert.equal(decide('medvisit', { mode: 'taxi', necessity: 'patient' }).status, 'missing')
  assert.equal(
    decide('medvisit', { mode: 'taxi', necessity: 'patient', alternative: 'check' }).status,
    'review',
  )
})
test('費目によって聞き返す目的を切り替え、変更後に古い回答や不要な欄を残さない', () => {
  const item = getRule('meditem')!,
    travel = getRule('medvisit')!
  for (const [code, [title, yes, no]] of Object.entries(medicalItems)) {
    const facts = { item: code }
    const field = entryField(item, 'basis', facts)
    assert.ok(field.label.includes(title))
    for (const [text, value] of [
      [yes, 'required'],
      [no, 'other'],
      ['ほかの状況・未確認', 'check'],
    ]) {
      assert.deepEqual(readReply(item, 'basis', facts, text), { kind: 'answer', value }, text)
    }
  }
  const drug: Facts = { item: 'drug', basis: 'required' }
  assert.deepEqual(replaceFact(item, drug, 'item', 'bed').facts, { item: 'bed' })
  assert.deepEqual(replaceFact(item, drug, 'item', 'drug').facts, drug)
  assert.deepEqual(
    replaceFact(travel, { mode: 'taxi', necessity: 'patient', alternative: 'unable' }, 'mode', 'public')
      .facts,
    { mode: 'public', necessity: 'patient' },
  )
  assert.deepEqual(inputs('medvisit', '通院のバス代とタクシー代'), {})
  assert.deepEqual(inputs('meditem', '差額ベッド代と出前を含む入院中の食事代'), {})
})
test('給付を一つの費用まで引いた結果だけ、別の確認を経て転記。訂正で計算と出所を無効にする', async () => {
  const q =
    '入院費20万円と入院給付金5万円、ほかの医療費3万円。補てん後の医療費の計算と通常の医療費控除額を試算したい'
  function initial(query: string) {
    let p = focusTopic(asPlan(query), 'mednet')
    p = respond(p, 'applicability', 'standard')
    return p
  }
  let plan = initial(q)
  assert.equal(offers(focusTopic(plan, 'medcost')).length, 0)
  plan = focusTopic(confirm(plan), 'medcost')
  assert.equal(offers(plan).length, 0)
  plan = respond(plan, 'applicability', 'standard')
  assert.deepEqual(
    offers(plan).map((a) => a.facts),
    [{ netMedical: 180000 }],
  )
  assert.equal(itemFor(plan).session.facts.netMedical, undefined)
  plan = reuse(plan, 'mednet')
  plan = confirm(respond(plan, 'incomeTotal', 3000000))
  const entries = confirmedInputs(plan)
  const record = await issueLinked(entries, engineId, consultId)
  assert.equal(await verifyLinked(record, engineId, consultId), 'match')
  assert.equal(record.topics.find((t) => t.id === 'medcost')?.decision?.values.deduction, 80000)
  assert.deepEqual(entries[1].origins, { netMedical: { kind: 'result', from: 'mednet' } })
  assert.ok(!JSON.stringify(record).includes(q))
  const wrong = structuredClone(entries)
  wrong[1].facts!.netMedical = 170000
  await assert.rejects(issueLinked(wrong, engineId, consultId), /引き継ぎ/)
  plan = focusTopic(plan, 'mednet')
  plan = respond(editFact(plan, 'benefit'), 'benefit', 85000)
  const next = focusTopic(confirm(plan), 'medcost')
  assert.deepEqual(itemFor(next).origins, {})
  assert.deepEqual(itemFor(next).session.facts, { ...standard, incomeTotal: 3000000 })
  assert.deepEqual(confirmedInputs(next)[1], { id: 'medcost' })
  assert.deepEqual(
    offers(next).map((a) => a.facts),
    [{ netMedical: 145000 }],
  )
  for (const tag of ['別の人の', '別の年の', '夫婦別の']) {
    let p = initial(q.replace('通常の', tag + '通常の'))
    for (const [k, v] of Object.entries({ coveredCost: 200000, benefit: 50000, unrelated: 30000 }))
      if (itemFor(p).session.facts[k] === undefined) p = respond(p, k, v)
    p = confirm(p)
    assert.deepEqual(offers(respond(focusTopic(p, 'medcost'), 'applicability', 'standard')), [], tag)
  }
})
test('通常と特例を合算しない。0円・同額・一方だけ確定・端数・要件不充足を分けて保存する', async () => {
  async function compare(ordinary: Facts, otc?: Facts) {
    return issueLinked(
      [{ id: 'medcost', facts: ordinary }, otc ? { id: 'medotc', facts: otc } : { id: 'medotc' }],
      engineId,
      consultId,
    )
  }
  const rows: [Facts, Facts, 'ordinary' | 'otc' | 'equal', number][] = [
    [main(180000), self(50000), 'ordinary', 42000],
    [main(90000, 1200000), self(50000), 'otc', 8000],
    [main(180000), self(92000), 'equal', 0],
    [main(100000), self(12000), 'equal', 0],
    [main(2100000, 1999999), self(100001), 'ordinary', 1912000],
    [main(100000, 2000000), self(12001), 'otc', 1],
  ]
  for (const [ordinary, otc, larger, difference] of rows) {
    const r = await compare(ordinary, otc)
    const e = r.expense
    assert.ok(e?.kind === 'compared')
    assert.equal(e.larger, larger)
    assert.equal(e.difference, difference)
    assert.equal(r.sum, undefined)
    assert.ok(!('total' in e))
    const text = answerMemo(r)
    assert.ok(text.includes(expenseSummary(e)))
    assert.ok(text.includes('同じ人の2026年分'))
    assert.match(text, /国税庁/)
    assert.equal(await verifyLinked(r, engineId, consultId), 'match')
    const altered = { ...r, expense: { ...e, difference: e.difference + 1 } }
    assert.equal(await verifyLinked(altered, engineId, consultId), 'modified')
    const { sha256: ignored, ...payload } = altered
    assert.notEqual(ignored, await digest(payload))
    assert.equal(
      await verifyLinked({ ...payload, sha256: await digest(payload) }, engineId, consultId),
      'mismatch',
    )
  }
  const open: [Facts, Facts | undefined, string, string][] = [
    [main(90000, 1200000), undefined, 'calculated', 'pending'],
    [main(100000, 1999999), self(12000), 'review', 'calculated'],
    [{ applicability: 'review' }, self(0), 'review', 'calculated'],
    [main(100000), { action: 'check' }, 'calculated', 'review'],
    [main(100000), { action: 'family' }, 'calculated', 'unmet'],
  ]
  for (const [a, b, first, second] of open) {
    const r = await compare(a, b)
    const e = r.expense
    assert.ok(e?.kind === 'open')
    assert.equal(e.ordinary.state, first)
    assert.equal(e.otc.state, second)
    assert.ok(!('difference' in e))
    assert.ok(!('larger' in e))
    assert.match(answerMemo(r), /未確定|保留|選べません/)
    assert.equal(await verifyLinked(r, engineId, consultId), 'match')
  }
  const only = await issueLinked([{ id: 'medcost', facts: main(0) }], engineId, consultId)
  assert.ok(!('expense' in only))
  assert.doesNotMatch(answerMemo(only), /医療費控除の比較/)
})
test('非整数の境界は保留し、上限やゼロで端数が消えるときだけ円単位で確定', () => {
  for (const [net, income, amount] of [
    [100000, 1999999, undefined],
    [99999, 1999999, 0],
    [100000, 1999980, 1],
    [2100000, 1999999, 2000000],
    [2099999, 1999999, undefined],
    [99999, 1, undefined],
    [0, 1, 0],
    [1, 0, 1],
    [100000, 2000000, 0],
  ] as const) {
    const d = decide('medcost', main(net, income))
    assert.deepEqual(d.values, amount === undefined ? {} : { deduction: amount })
    assert.equal(d.status, amount === undefined ? 'review' : 'calculated')
    assert.ok(d.refs.includes('income.73.1'))
  }
})
test('医療費があるのに「ほかの控除なし」を選ぶ複合再生は、ブラウザーを開く前にも失敗する', async () => {
  const { replayJourney } = await import('../checks/replay-journey.ts')
  const { journeys } = await import('../checks/compound-journeys.ts')
  const sample = journeys.find((j) => j.id === 'expense-salary')!
  await assert.rejects(
    replayJourney({ ...sample, cases: ['salary-50m', 'medcost-usual'] }, engineId, consultId),
    /給与の試算前提/,
  )
  const { record } = await replayJourney(sample, engineId, consultId)
  assert.equal(record.inputs.find((t) => t.id === 'salary')?.facts?.profile, 'example')
  assert.ok(answerMemo(record).includes('医療費控除を加える前'))
})
