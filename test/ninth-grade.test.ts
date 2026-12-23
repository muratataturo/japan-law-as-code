import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assess9,
  compare9,
  summary9,
  type Original9,
  type Part9,
  type Reading9,
} from '../checks/external/ninth-grade.ts'
import { checkLabel9, combine9, originals9 } from '../checks/external/ninth-labels.ts'

const a: Original9 = {
  id: 'one',
  title: '相談1',
  group: 'work',
  section: 'alpha',
  position: 1,
  status: 'full',
  side: 'first',
  sha256: 'a',
  rules: ['work'],
  guides: [],
  facts: { work: { days: 15, gap: null } },
  reason: '勤務先の確認',
}
const b: Original9 = {
  ...a,
  id: 'two',
  title: '相談2',
  group: 'home',
  section: 'beta',
  status: 'partial',
  rules: [],
  guides: ['marry@case'],
  facts: undefined,
  reason: '変更届の案内',
  gap: '国外の場合',
}
const c: Original9 = {
  ...b,
  id: 'three',
  guides: [],
  status: 'clarify',
  gap: undefined,
  ask: ['免許証', '書類'],
}
const d: Original9 = { ...c, id: 'four', status: 'outside', ask: undefined }
const p1: Part9 = {
  origin: a.id,
  mode: 'dialog',
  rules: ['work'],
  guides: [],
  facts: { work: { days: 15 } },
  next: { work: 'gap' },
  article: false,
  suggestions: [],
}
const p2: Part9 = {
  origin: b.id,
  mode: 'choose',
  rules: [],
  guides: ['marry@case'],
  facts: {},
  next: {},
  article: false,
  suggestions: [],
}
const p3: Part9 = {
  ...p2,
  origin: c.id,
  guides: [],
  prompt: { kind: 'clarify', title: '何を変更しますか？', options: ['免許証', '住民登録'] },
}
const p4: Part9 = { ...p2, origin: d.id, guides: [], suggestions: ['example'] }
const trial = (...targets: Original9[]) => ({ id: targets.map((t) => t.id).join('+'), targets })
test('全体の対応範囲はラベルの段階で分ける。関係のある別の案内、候補、余計な判定に加点しない', () => {
  for (const x of [a, b, c, d]) checkLabel9(x, x.id)
  assert.throws(() => checkLabel9({ ...b, gap: undefined }, b.id))
  assert.throws(() => checkLabel9({ ...a, status: 'outside' }, a.id))
  assert.throws(() => checkLabel9({ ...c, ask: [] }, c.id))
  assert.equal(assess9(trial(a), [p1]).withInputs, true)
  assert.equal(assess9(trial(a), [{ ...p1, rules: ['work', 'extra'] }]).direct, false)
  assert.equal(assess9(trial(a), [{ ...p1, guides: ['extra'] }]).direct, false)
  assert.equal(assess9(trial(b), [{ ...p2, guides: ['marry'] }]).direct, false)
  assert.equal(assess9(trial(b), [p2]).status, 'partial')
  assert.equal(assess9(trial(b), [{ ...p2, guides: [], suggestions: b.guides }]).direct, false)
  assert.equal(assess9(trial(c), [p3]).clarified, true)
  assert.equal(
    assess9(trial(c), [{ ...p3, prompt: { kind: 'details', title: 'いつですか？', options: [] } }]).clarified,
    false,
  )
  assert.equal(assess9(trial(c), [{ ...p3, guides: ['extra'] }]).clarified, false)
  assert.equal(assess9(trial(d), [p4]).clean, true)
  assert.equal(assess9(trial(d), [{ ...p4, article: true }]).clean, false)
})
test('複合の前提が混ざる例、明示した値が失われる例、分割や対応順を誤る例を区別する', () => {
  const pair = trial(a, b)
  const solo = new Map<string, Reading9>([
    [a.id, [p1]],
    [b.id, [p2]],
  ])
  const read = (...list: Part9[]) => assess9(pair, list, solo)
  assert(read(p1, p2).withInputs)
  assert(!read(p2, p1).direct)
  assert(!read({ ...p1, origin: null }, p2).available)
  assert(!read(p1).aligned)
  assert(!read(p1, p2, p4).aligned)
  const leak = read({ ...p1, facts: { work: { days: 15, gap: 3 } } }, p2)
  assert(leak.direct && !leak.withInputs && leak.available)
  assert.deepEqual(leak.changes, [{ origin: a.id, field: 'work.gap', before: null, after: 3 }])
  assert.deepEqual(
    leak.fields.map((x) => x.state),
    ['ok', 'wrong'],
  )
  assert.deepEqual(
    read({ ...p1, facts: { work: {} } }, p2).fields.map((x) => x.state),
    ['missing', 'ok'],
  )
  assert.deepEqual(
    read({ ...p1, rules: [], facts: {} }, p2).fields.map((x) => x.state),
    ['unavailable', 'unavailable'],
  )
  assert(!read(p1, { ...p2, guides: ['marry'] }).sameRoute)
})
test('対象外の誤開始、提示した論点の一致、対応可能・部分対応の分母を混ぜない', () => {
  const data = compare9([
    { ...trial(a), reference: [p1], candidate: [{ ...p1, facts: { work: { days: 12 } } }] },
    { ...trial(b), reference: [p2], candidate: [{ ...p2, guides: ['other'] }] },
    { ...trial(c), reference: [{ ...p3, prompt: undefined }], candidate: [p3] },
    { ...trial(d), reference: [p4], candidate: [{ ...p1, origin: d.id }] },
  ])
  const { candidate: r, improve, decline } = summary9(data)
  assert.deepEqual(r.direct, { n: 1, total: 2 })
  assert.deepEqual(r.includingInputs, { n: 0, total: 2 })
  assert.deepEqual(r.precision, { n: 1, total: 3 })
  assert.deepEqual(r.startedOutside, { n: 1, total: 1 })
  assert.deepEqual(r.partial, { n: 0, total: 1 })
  assert.deepEqual(r.clarify, { n: 1, total: 1 })
  assert.deepEqual(r.changedInputs, { n: 0, total: 0 })
  assert.deepEqual(improve, ['three'])
  assert.deepEqual(decline, ['two', 'four'])
})
test('固定した初回210問。回答を参照せず同じ条件のもとで組を作り、別分野で一度だけ使用する', () => {
  const { originals } = originals9('first')
  assert.equal(originals.length, 210)
  const values = new Map(originals.map((x) => [x.id, x.title]))
  const pairs = combine9(originals, values)
  assert.equal(pairs.length, 45)
  assert.equal(new Set(pairs.flatMap((x) => x.ids)).size, 90)
  assert.deepEqual(combine9(originals.slice().reverse(), values), pairs)
  for (const { ids } of pairs) {
    const [a, b] = ids.map((k) => originals.find((x) => x.id === k)!)
    assert.notEqual(a.group, b.group)
    for (const x of [a, b]) assert(x.status === 'full' || x.status === 'partial')
  }
})
