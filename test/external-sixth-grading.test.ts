import test from 'node:test'
import assert from 'node:assert/strict'
import { grade6, metrics6, type Reading6, type Part6 } from '../checks/external/sixth-report.ts'
import { readSixthLabels, type Pair6 } from '../checks/external/sixth-labels.ts'
import type { Observation } from '../checks/external/score.ts'

const gold = readSixthLabels()
const labor = gold.find((x) => x.id === 'labor-2')!
const road = gold.find((x) => x.id === 'ish2-7')!
const gap = gold.find((x) => x.id === 'labor-4')!
function reading(parts: Part6[]): Reading6 {
  const observed = parts.map((p) => {
    const selected = Object.keys(p.fields)
    return { mode: selected.length ? 'dialog' : 'outside', selected, suggestions: [] } satisfies Observation
  })
  if (parts.length === 1) return { observed: observed[0], parts }
  return {
    observed: {
      mode: 'batch',
      selected: [...new Set(observed.flatMap((p) => p.selected))],
      suggestions: [],
      parts: observed,
    },
    parts,
  }
}
const part = (origin: string, fields: Part6['fields'] = {}, guides: string[] = []): Part6 => ({
  origin,
  fields,
  guides,
  article: false,
  next: Object.fromEntries(Object.keys(fields).map((k) => [k, 'key'])),
})
const a = part(labor.id, { suspension: { paid: 0 } })
const b = part(road.id, { crossyield: { state: 'intent' } }, road.guides)
const pair: Pair6 = {
  id: 'pair',
  section: 'two',
  title: '別件',
  tag: 'paired',
  expected: [...labor.expected, ...road.expected],
  guides: road.guides,
  parts: [labor, road],
}

test('未入力のままでも判定がなければ加点せず、入力の0は有効な値として扱う', () => {
  const hit = grade6(labor, reading([a]))
  assert.deepEqual(
    hit.fields.map((f) => f.state),
    ['correct', 'correct', 'correct'],
  )
  const skipped = grade6(labor, reading([part(labor.id)]))
  assert.deepEqual(
    skipped.fields.map((f) => f.state),
    ['unavailable', 'unavailable', 'unavailable'],
  )
  const wrong = grade6(labor, reading([part(labor.id, { suspension: { averagePay: 10000 } })]))
  assert.deepEqual(
    wrong.fields.map((f) => f.state),
    ['missing', 'wrong', 'correct'],
  )
  const m = metrics6([hit, skipped, wrong])
  assert.deepEqual(m.explicit, { exact: { n: 1, total: 3 }, missing: 1, wrong: 0, unavailable: 1 })
  assert.deepEqual(m.blank, { exact: { n: 3, total: 6 }, missing: 0, wrong: 1, unavailable: 2 })
  assert.deepEqual(m.withInputs, { n: 1, total: 3 })
})
test('両方を選んだ場合も、別件の取り違えや一括処理は順序・入力の一致に含めない', () => {
  const ok = grade6(pair, reading([a, b]))
  assert.ok(ok.direct && ok.fields.every((f) => f.state === 'correct'))
  const wrong = grade6(pair, reading([b, a]))
  assert.ok(wrong.row.exact && wrong.guides.exact && !wrong.direct && !wrong.assigned && !wrong.anyRelevant)
  assert.ok(wrong.fields.every((f) => f.state === 'unavailable'))
  const flat = grade6(
    pair,
    reading([{ ...part(labor.id, { ...a.fields, ...b.fields }, road.guides), origin: null }]),
  )
  assert.ok(flat.row.exact && !flat.direct && flat.fields.every((f) => f.state === 'unavailable'))
  const swappedGuide = grade6(
    pair,
    reading([
      { ...a, guides: b.guides },
      { ...b, guides: [] },
    ]),
  )
  assert.ok(
    swappedGuide.guides.exact &&
      !swappedGuide.guidesOrdered &&
      !swappedGuide.direct &&
      swappedGuide.topicsOrdered,
  )
})
test('回答を用意できない質問、候補、聞き返し、意図に合わない判定を区別する', () => {
  const outside = grade6(gap, reading([part(gap.id)]))
  const suggested = reading([{ ...part(road.id), ask: '別の質問ですか？' }])
  suggested.observed.suggestions = road.expected
  suggested.observed.mode = 'choice'
  const choice = grade6(road, suggested)
  const other = grade6(road, reading([{ ...a, origin: road.id }]))
  const m = metrics6([outside, choice, other])
  assert.deepEqual(m.direct, { n: 0, total: 2 })
  assert.deepEqual(m.noUnrequested, { n: 1, total: 1 })
  assert.deepEqual(m.noRelevant, { n: 2, total: 2 })
  assert.deepEqual(m.missedDirect, { n: 1, total: 2 })
  assert.equal(m.suggestionsOnly, 1)
  assert.equal(m.contextPrompt, 1)
  assert.equal(m.otherInputs, 1)
  assert.equal(metrics6([outside]).intervals.inScopeExact, null)
  assert.equal(metrics6([choice]).intervals.outOfScopeOpened, null)
})
test('ログの判定・案内・入力欄の対応が壊れた場合は停止する', () => {
  const read = reading([a])
  assert.throws(() => grade6(labor, { ...read, parts: [] }))
  assert.throws(() => grade6(labor, { ...read, parts: [b] }))
  assert.throws(() => grade6(labor, { ...read, parts: [{ ...a, next: {} }] }))
  assert.throws(() => grade6(labor, { ...read, parts: [{ ...a, article: true, guides: ['sample'] }] }))
  assert.throws(() => grade6(labor, { ...read, parts: [{ ...a, guides: ['sample', 'sample'] }] }))
  const all = reading([a, b])
  all.observed.selected.pop()
  assert.throws(() => grade6(pair, all))
})
