import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { digest } from '../src/receipt.ts'
import { verifyFile } from '../src/check-log.ts'
import {
  begin,
  confirm,
  respond,
  focusTopic,
  includeTopic,
  removeTopic,
  createPlan,
  setComparison,
  type Plan,
} from '../src/consult/plan/index.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { issueLinked, verifyLinked, type WithFamily } from '../src/consult/plan/family-record.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { extendConsult, proposeFollowUp } from '../src/consult/plan/followup.ts'
import {
  chooseSum,
  selectedSum,
  taxSum,
  sourcesFor,
  automaticChoice,
  type TaxChoice,
} from '../src/consult/plan/tax-sum.ts'
import data from '../docs/tax-sum.json' with { type: 'json' }

const query = '課税所得850万円。一般贈与100万円と特例贈与400万円。所得税と贈与税の合計は？'
const entries: { id: string; facts: import('../src/engine.ts').Facts }[] = [
  { id: 'income', facts: { taxable: 8500000, applicability: 'standard' } },
  { id: 'gift', facts: { general: 1000000, preferred: 4000000, applicability: 'standard' } },
]
const salary = {
  id: 'salary',
  facts: { gross: 50000000, profile: 'standard', insurance: 1500000, locality: 'taito' },
}
const base: TaxChoice = { basis: 'income', include: ['income'] }
const all: TaxChoice = { basis: 'salary', include: ['income', 'surtax', 'residence', 'forest'] }
function parse(q: string) {
  const v = begin(q)
  assert.equal(v.kind, 'plan')
  return v.plan
}
function pair() {
  const p = confirm(respond(focusTopic(parse(query), 'income'), 'applicability', 'standard'))
  return confirm(respond(focusTopic(p, 'gift'), 'applicability', 'standard'))
}
function annual(locality = 'taito') {
  let p = createPlan('年収5000万円の税金と贈与税の合計は？', ['salary', 'gift'])
  p = focusTopic(p, 'salary')
  for (const [key, v] of Object.entries({ ...salary.facts, locality })) p = respond(p, key, v)
  p = focusTopic(confirm(p), 'gift')
  for (const [key, v] of Object.entries(entries[1].facts)) p = respond(p, key, v)
  return confirm(p)
}
const record = (p: Plan) =>
  issueLinked(
    confirmedInputs(p),
    engineId,
    consultId,
    p.family,
    p.compareGross,
    p.gift,
    selectedSum(p)?.input,
  )

test('合計の明示、両方の確認、0円の区別、取消と入力の変更', async () => {
  const p = pair()
  assert.deepEqual(confirmedInputs(p), entries)
  assert.equal(selectedSum(parse(query)), undefined)
  const total = selectedSum(p)!
  assert.deepEqual(total.rows, [
    {
      lines: [
        { key: 'income', amount: 1319000 },
        { key: 'gift', amount: 494000 },
      ],
      total: 1813000,
    },
  ])
  assert.match(total.detail, /本税/)
  assert.match(total.detail, /森林環境税は含みません/)
  assert.equal(selectedSum(chooseSum(p, null)), undefined)
  assert.equal(selectedSum(removeTopic(p, 'gift')), undefined)
  const changed = respond(focusTopic(p, 'income'), 'taxable', 0)
  assert.equal(selectedSum(changed), undefined)
  assert.equal(selectedSum(confirm(changed))?.rows[0].total, 494000)
  const low = confirm(
    respond(respond(focusTopic(confirm(changed), 'gift'), 'preferred', 0), 'general', 1100000),
  )
  assert.equal(selectedSum(low)?.rows[0].total, 0)
  const review = respond(focusTopic(p, 'gift'), 'applicability', 'review')
  assert.equal(selectedSum(review), undefined)
  assert.equal((await record(review)).sum, undefined)
  assert.equal(proposeFollowUp(review, '合計は？').kind, 'unavailable')
  assert.equal((await record(chooseSum(p, null))).sum, undefined)
})

test('追質問での税目指定、文脈、金額や対象が変わるときの保留', () => {
  const p = annual()
  for (const text of [
    '合計は？',
    '合わせるといくら？',
    '結局合計でいくら？',
    '全部で何円？',
    '２つの合計を教えて',
    '税金を合算するといくらですか？',
    '合計でいくらになる？',
  ]) {
    const a = proposeFollowUp(p, text)
    assert.equal(a.kind, 'sum', text)
    assert.deepEqual(a.sum.input, all)
    assert.deepEqual(selectedSum(extendConsult(p, text, [])), a.sum)
  }
  for (const [q, amount] of [
    ['所得税と贈与税の合計を教えて', 16645500],
    ['贈与税と所得税の本税を合わせると？', 16645500],
    ['住民税と贈与税を合わせていくら？', 5153000],
    ['所得税と復興特別所得税と贈与税の合計は？', 16984681],
    ['贈与税と森林環境税の合計は？', 495000],
  ] as const) {
    const a = proposeFollowUp(p, q)
    assert.equal(a.kind, 'sum', q)
    assert.equal(a.sum.rows[0].total, amount)
  }
  assert.throws(() => extendConsult(p, '合計は？', ['salary']))
  for (const q of [
    '合計額は不要です',
    '年収5000万の税金と贈与税の合計はいらない',
    '贈与税と所得税を合計しないで',
    '年収5000万の税金の合計と贈与税の対象は？',
    '年収5000万円の税金と贈与税。社保も合わせていくら？',
    '所得税と贈与税と消費税の合計は？',
    '所得税と贈与税を除いて合計いくら？',
    '一般と特例の贈与税の合計、所得税も別に確認',
    '所得税と贈与税の違いは？',
    '贈与税の総額は？年収500万円なら？',
  ])
    assert.equal(automaticChoice(p, q), undefined, q)
  for (const q of [
    '所得税と贈与税の合計、贈与が300万円なら？',
    '所得税と贈与税は年収6000万にすると合計いくら？',
    '住宅ローンがあれば合計いくら？',
  ])
    assert.notEqual(proposeFollowUp(p, q).kind, 'sum', q)
  assert.equal(proposeFollowUp(pair(), '贈与税と住民税の合計は？').kind, 'unavailable')
})

test('給与の比較では各年収に1回。地域の保留・別計算・二重計上を区別する', async () => {
  const p = setComparison(focusTopic(annual(), 'salary'), 60000000)
  const q = selectedSum(p)!
  assert.deepEqual(q.input, all)
  assert.deepEqual(
    q.rows.map((r) => [r.gross, r.total]),
    [
      [50000000, 21644681],
      [60000000, 27239181],
    ],
  )
  assert.ok(q.rows.every((r) => r.lines.filter((l) => l.key === 'gift').length === 1))
  const log = await record(p)
  assert.deepEqual(log.sum, q)
  assert.equal((answerMemo(log).match(/【選んだ税額の参考合計】/g) ?? []).length, 1)
  assert.equal(await verifyLinked(log, engineId, consultId), 'match')
  const held = annual('defer')
  assert.deepEqual(selectedSum(held)?.input.include, ['income', 'surtax'])
  assert.equal(selectedSum(held)?.rows[0].total, 16984681)
  assert.match(selectedSum(held)!.detail, /保留/)
  assert.equal(automaticChoice(held, '贈与税と住民税の合計は？'), undefined)
  assert.throws(() => chooseSum(held, all))
  const choice = chooseSum(p, all)
  assert.equal(selectedSum(confirm(respond(focusTopic(choice, 'salary'), 'locality', 'defer'))), undefined)
  const plus = confirm(
    respond(respond(includeTopic(p, 'income'), 'taxable', 8500000), 'applicability', 'standard'),
  )
  assert.equal(sourcesFor(plus).length, 2)
  assert.equal(selectedSum(plus), undefined)
  assert.equal(proposeFollowUp(plus, '全部でいくら？').kind, 'unavailable')
  assert.equal(selectedSum(chooseSum(plus, base))?.rows.length, 1)
  assert.equal(selectedSum(chooseSum(plus, base))?.rows[0].total, 1813000)
  assert.deepEqual(selectedSum(chooseSum(plus, all)), q)
  const extra = includeTopic(chooseSum(p, all), 'estate')
  assert.equal(proposeFollowUp(extra, '全部でいくら？').kind, 'unavailable')
  assert.equal(selectedSum(chooseSum(extra, all))?.rows[0].total, 21644681)
})

test('給与の全15通りの部分集合と地域保留での3通りを明細から照合。欠落・重複・不正な集計を拒む', () => {
  const both = [salary, entries[1]]
  const amounts = [16151500, 339181, 4659000, 1000]
  const second = [20651500, 433681, 5659000, 1000]
  for (const p of [annual(), annual('defer')]) {
    const keys = sourcesFor(p)[0].options
    for (let mask = 1; mask < 2 ** keys.length; mask++) {
      const picked = keys.filter((_, i) => (mask & (1 << i)) !== 0)
      const sum = taxSum(confirmedInputs(p), 60000000, { basis: 'salary', include: [...picked].reverse() })
      assert.deepEqual(sum.input.include, picked)
      assert.deepEqual(
        sum.rows.map((r) => r.total),
        [amounts, second].map((values) =>
          values.reduce((total, v, i) => total + (mask & (1 << i) ? v : 0), 494000),
        ),
      )
    }
  }
  for (const invalid of [
    null,
    {},
    [],
    false,
    0,
    { basis: 'salary' },
    { ...all, n: 0 },
    { basis: 'estate', include: ['income'] },
    { basis: 'income', include: ['residence'] },
    ...[
      [],
      ['income', 'income'],
      ['gift'],
      ['social'],
      ['estate'],
      ['taxable'],
      ['income', null],
      ['income', 'gift'],
      [{}],
      'forest',
    ].map((include) => ({ basis: 'salary', include })),
  ])
    assert.throws(() => taxSum([...entries, salary], undefined, invalid as TaxChoice))
  assert.throws(() => taxSum(both, undefined, base))
  assert.throws(() => taxSum([entries[0]], undefined, base))
  assert.throws(() => taxSum([salary, { id: 'gift' }], undefined, all))
  assert.throws(() =>
    taxSum([...entries, { id: 'salary', facts: { ...salary.facts, profile: 'review' } }], undefined, all),
  )
})

test('ログ改変、再ハッシュ、バージョン差、任意項目のない旧ログとCLIを照合', async () => {
  const logged = await record(pair())
  assert.equal(JSON.stringify(logged).includes(query), false)
  assert.equal((await verifyFile(logged, engineId, undefined, consultId)).result, 'match')
  const old = await issueLinked(entries, engineId, consultId)
  assert.ok(!('sum' in old))
  assert.equal(await verifyLinked(old, engineId, consultId), 'match')
  const { sha256, ...body } = structuredClone(logged)
  body.sum!.rows[0].total++
  assert.equal(await verifyLinked({ ...body, sha256 }, engineId, consultId), 'modified')
  const replay = async (v: Omit<WithFamily, 'sha256'>) =>
    verifyLinked({ ...v, sha256: await digest(v) }, engineId, consultId)
  assert.equal(await replay(body), 'mismatch')
  body.sum!.version = 'future'
  assert.equal(await replay(body), 'version')
  body.sum = structuredClone(logged.sum)
  body.sum!.input.include = ['income', 'income']
  assert.equal(await replay(body), 'invalid')
  const issued = execFileSync(process.execPath, ['scripts/law.ts', 'sum-taxes', 'docs/tax-sum.json'], {
    encoding: 'utf8',
  })
  assert.deepEqual(JSON.parse(issued), logged)
  const { status } = spawnSync(process.execPath, ['scripts/law.ts', 'sum-taxes', '-'], {
    input: JSON.stringify({ ...data, sum: { ...base, include: ['gift'] } }),
  })
  assert.notEqual(status, 0)
})

test('課税所得で本税、復興分、両者を別々に選択できる。地域の住民税は選択できない', async () => {
  const p = pair()
  const withSurtax = chooseSum(p, { basis: 'income', include: ['income', 'surtax'] })
  const only = chooseSum(p, { basis: 'income', include: ['surtax'] })
  assert.deepEqual(selectedSum(only)?.rows[0], {
    lines: [
      { key: 'surtax', amount: 27699 },
      { key: 'gift', amount: 494000 },
    ],
    total: 521699,
  })
  assert.equal(selectedSum(withSurtax)?.rows[0].total, 1840699)
  assert.deepEqual((await record(withSurtax)).sum?.rows, selectedSum(withSurtax)?.rows)
  assert.throws(() => chooseSum(p, { basis: 'income', include: ['income', 'residence'] }))
  assert.throws(() => chooseSum(p, { basis: 'income', include: ['forest'] }))
  const full = { ...p, question: query.replace('所得税と贈与税', '所得税と復興特別所得税と贈与税') }
  assert.deepEqual(selectedSum(full)?.rows, selectedSum(withSurtax)?.rows)
})
