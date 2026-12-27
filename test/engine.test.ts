import assert from 'node:assert/strict'
import test from 'node:test'
import { unreachableInputs } from './inactive-cases.ts'
import { engineId } from '../scripts/engine-id.ts'
import { decide, rules, getRule } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { cite } from '../src/source.ts'
import { digest, issue, replay } from '../src/receipt.ts'

test('すべてのルールに通常の判定・情報不足・入力エラーと、出典をたどれる事例がある', () => {
  for (const rule of rules) {
    const group = examples.filter((e) => e.rule === rule.id)
    assert.ok(
      group.some((e) => ['met', 'unmet', 'calculated'].includes(e.status)),
      rule.id,
    )
    for (const status of ['missing', 'invalid']) {
      const cases = group.filter((e) => e.status === status)
      assert.ok(cases.length, rule.id + ' ' + status)
      for (const e of cases) {
        const d = decide(e.rule, e.facts)
        assert.equal(d.status, status, e.id)
        assert.ok(d.fieldsToCheck?.length, e.id)
        for (const key of d.fieldsToCheck) assert.ok(Object.hasOwn(rule.fields, key), e.id + ' ' + key)
        assert.deepEqual(d.values, {}, e.id)
        assert.ok(d.detail.trim(), e.id)
        assert.ok(d.refs.length, e.id)
      }
    }
    assert.ok(
      group.some((e) => e.source?.note && e.source.title && e.source.url),
      rule.id,
    )
  }
})

test('分岐で出ない欄を除くと判定は変わらない。古い回答を混ぜた異常系は拒否し、除去後の結論も照合', () => {
  const checked = new Set<string>()
  for (const e of examples) {
    const inactive = getRule(e.rule)!.inactive?.(e.facts) ?? []
    const active = Object.fromEntries(Object.entries(e.facts).filter(([key]) => !inactive.includes(key)))
    const clean = decide(e.rule, active)
    const stale = unreachableInputs.get(e.id)
    if (!stale) assert.equal(clean.status, e.status, e.id)
    else {
      checked.add(e.id)
      assert.equal(e.status, 'invalid', e.id)
      assert.deepEqual(
        Object.keys(e.facts).filter((k) => inactive.includes(k)),
        stale.hidden,
        e.id,
      )
      const raw = decide(e.rule, e.facts)
      assert.equal(raw.status, 'invalid', e.id)
      assert.deepEqual(raw.values, {}, e.id)
      assert.equal(clean.status, stale.status, e.id)
      assert.deepEqual(clean.values, stale.values, e.id)
    }
  }
  assert.deepEqual(checked, new Set(unreachableInputs.keys()))
})

test('全設例は一意で、期待値・判定・条文が整合する', () => {
  assert.equal(new Set(examples.map((e) => e.id)).size, examples.length)
  for (const e of examples) {
    assert.ok(getRule(e.rule), e.id)
    assert.equal(Boolean(e.source), ['official', 'table', 'case'].includes(e.kind), e.id)
    if (e.source) assert.equal(new URL(e.source.url).protocol, 'https:')
    const d = decide(e.rule, e.facts)
    assert.equal(d.status, e.status, e.id + ' ' + d.detail)
    for (const key of e.absent ?? []) {
      assert.ok(!Object.hasOwn(e.expected, key), e.id)
      assert.ok(!Object.hasOwn(d.values, key), e.id + ' ' + key)
    }
    for (const [k, value] of Object.entries(e.expected)) assert.equal(d.values[k], value, e.id + ' ' + k)
    if (d.status === 'review') {
      assert.ok(d.steps.length, e.id)
      for (const step of d.steps) assert.ok(step.detail && step.refs.length > 0, e.id)
      assert.deepEqual(d.values, {}, e.id)
    }
    if (!['invalid', 'missing', 'review'].includes(d.status)) {
      assert.ok(d.steps.length > 0, e.id)
      assert.ok(Object.keys(e.expected).length, e.id)
    }
    for (const ref of d.refs) assert.ok(cite(ref).text.length > 0, e.id)
    assert.deepEqual(d, decide(e.rule, structuredClone(e.facts)))
  }
})
test('未指定・不正な形式・未知の項目を暗黙に補完しない', () => {
  assert.equal(decide('unknown', {}).status, 'unsupported')
  for (const rule of rules) {
    const base = examples.find(
      (e) => e.rule === rule.id && ['calculated', 'met', 'unmet'].includes(e.status),
    )!.facts
    for (const raw of [
      null,
      [],
      false,
      0,
      '',
      new Date(),
      { ...base, undeclared: true },
      JSON.parse('{"__proto__":{}}'),
    ]) {
      assert.equal(decide(rule.id, raw).status, 'invalid')
    }
    for (const [key, field] of Object.entries(rule.fields)) {
      // An optional amount can be mandatory on a different branch.
      const required = examples.find(
        (e) =>
          e.rule === rule.id &&
          ['met', 'unmet', 'calculated'].includes(e.status) &&
          Object.hasOwn(e.facts, key) &&
          !rule.inactive?.(e.facts).includes(key),
      )
      assert.ok(required, rule.id + '.' + key)
      for (const value of [null, undefined, ''])
        assert.equal(
          decide(rule.id, { ...required.facts, [key]: value }).status,
          'missing',
          rule.id + ' ' + key,
        )
      const bad: unknown[] =
        field.type === 'integer'
          ? [field.min - 1, field.max + 1, 0.5, NaN, Infinity, '1', 1e25]
          : field.type === 'date'
            ? ['2026-02-29', '2025-13-10', '2025-04-31', '2024-1-1', '2025-01-01T00:00:00Z']
            : ['__proto__', 'constructor', 'unknown-key']
      for (const value of [...bad, [], {}, true])
        assert.equal(decide(rule.id, { ...base, [key]: value }).status, 'invalid', rule.id + ' ' + key)
    }
  }
})
test('全設例の記録を再生し、項目順に影響されない', async () => {
  for (const e of examples) {
    const receipt = await issue(e.rule, e.facts, engineId)
    const inverted = Object.fromEntries(Object.entries(e.facts).reverse())
    assert.equal(receipt.sha256, (await issue(e.rule, inverted, engineId)).sha256)
    assert.equal(await replay(JSON.parse(JSON.stringify(receipt)), engineId), 'match')
  }
})
test('再計算、版の違い、不整合、破損を区別する', async () => {
  const data = await issue(examples[0].rule, examples[0].facts, engineId)
  assert.equal(await replay(data, 'old'), 'version')
  assert.equal(await replay({}, engineId), 'invalid')
  data.record.decision.headline = '変更済み'
  assert.equal(await replay(data, engineId), 'modified')
  data.sha256 = await digest(data.record)
  assert.equal(await replay(data, engineId), 'mismatch')
})

test('未入力でも個別確認と分かる場合に値を仮置きしない。不正な入力は先に拒否する', () => {
  for (const [id, facts] of [
    ['break', { applicability: 'review' }],
    ['cooling', { method: 'online' }],
    ['cooling', { method: 'purchase', applicability: 'review' }],
    ['mail-return', { terms: 'terms' }],
    ['cancellation', { applicability: 'review', fee: 7006000 }],
    ['consumer-delay', { applicability: 'flat' }],
  ] as const) {
    const d = decide(id, facts)
    assert.equal(d.status, 'review', id)
    assert.deepEqual(d.values, {})
    assert.ok(d.issues.length && d.steps.length && d.refs.length)
  }
  assert.equal(decide('cooling', { method: 'online', sent: '2025-02-29' }).status, 'invalid')
  assert.equal(decide('cooling', { method: 'door' }).status, 'missing')
  assert.equal(decide('cancellation', { fee: 7006000, applicability: 'standard' }).status, 'missing')
})

test('同じ入力でも異なる公表例を区別する。編集した入力に元の出典を付けない', async () => {
  const facts = { applicability: 'review' }
  const a = await issue('break', facts, engineId, 'break-nap')
  const b = await issue('break', facts, engineId, 'break-customer-standby')
  assert.deepEqual(a.record.decision, b.record.decision)
  assert.notEqual(a.sha256, b.sha256)
  await assert.rejects(issue('break', { ...facts, work: 100 }, engineId, 'break-nap'))
  assert.equal(await replay(a, engineId), 'match')
  a.record.example!.source!.note = '差し替えた説明'
  a.sha256 = await digest(a.record)
  assert.equal(await replay(a, engineId), 'mismatch')
})
