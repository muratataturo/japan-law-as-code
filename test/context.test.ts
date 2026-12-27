import assert from 'node:assert/strict'
import test from 'node:test'
import { decide } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { cite } from '../src/source.ts'
import { issue } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

// Independently list cases settled by a single supplied condition. Removing
// that very condition must give a missing input. An invalid value must still fail.
const decisive: Record<string, string> = {
  'medotc-none': 'action',
  'wardencard-young': 'age',
  'wardencard-notyet': 'training',
  'wardencard-hit': 'bar',
  'wardencard-recent': 'prior',
  'wardenwork-nohire': 'appointed',
  'wardenwork-display': 'display',
  'wardenwork-badge': 'badge',
  'wardenwork-alternativebadge': 'badge',
  'wardenwork-absent': 'carry',
  'wardencorp-cancel': 'previous',
  'wardencorp-officer': 'executives',
  'wardencorp-equipment': 'equipment',
  'wardencorp-team': 'team',
  'wardencorp-office': 'office',
  'wardencourse-image': 'image',
}

test('欠落・不正な欄から分岐を推測せず、正常な入力で使った項を候補に残す', () => {
  let count = 0
  for (const e of examples) {
    if (!['met', 'unmet', 'calculated'].includes(e.status)) continue
    const full = decide(e.rule, e.facts)
    for (const key of Object.keys(e.facts))
      for (const mode of ['missing', 'invalid']) {
        const facts: Record<string, unknown> = { ...e.facts }
        if (mode === 'missing') delete facts[key]
        else facts[key] = false
        const partial = decide(e.rule, facts)
        const label = [e.id, key, mode].join(' ')
        // A document cannot change the recorded age at separation. Explicitly
        // require the same decision, steps and references even without it.
        if (e.id === 'nhiloss-old' && key === 'lossPaper' && mode === 'missing') {
          assert.equal(full.status, 'unmet', label)
          assert.deepEqual(partial, full, label)
          assert.deepEqual(partial.values, { group: 'lossOld' }, label)
          continue
        }
        // Under articles 2 and 3 of the notice on fixed-term contracts, both
        // numeric criteria can fail, or continuous service alone can qualify.
        if (
          mode === 'missing' &&
          ((key === 'termPrior' &&
            ['termnotice-one-year', 'termnotice-two', 'termletter-short'].includes(e.id)) ||
            (key === 'termCount' &&
              ['termnotice-over', 'termnotice-first', 'termletter-plan'].includes(e.id)))
        ) {
          const excluded = key === 'termPrior'
          assert.equal(full.status, excluded ? 'unmet' : 'met', label)
          assert.equal(
            full.values[e.rule === 'termnotice' ? 'noticeRequired' : 'letterScope'],
            excluded ? 0 : 1,
            label,
          )
          assert.deepEqual(partial, full, label)
          continue
        }
        // Only an established exclusion can make another otherwise-required field irrelevant.
        if (
          mode === 'missing' &&
          ((Object.hasOwn(decisive, e.id) && decisive[e.id] !== key) ||
            (e.id === 'legalcare-before' && key !== 'divorce') ||
            (e.id === 'legalcare-settled' && ['care', 'minors'].includes(key)) ||
            (e.id === 'carepriority-before' && key !== 'arose') ||
            // Article 126(1)(ii) is independent of identity under item (i).
            (e.id === 'ticketnotice-risk' && key === 'identity'))
        ) {
          assert.equal(full.status, 'unmet', label)
          assert.deepEqual(partial, full, label)
          assert.deepEqual(partial.values, { covers: 0 }, label)
          continue
        }
        assert.equal(partial.status, mode, label)
        assert.equal(partial.steps.length, 0, label)
        assert.deepEqual(partial.values, {}, label)
        assert.ok(
          partial.refs.some((k) => full.refs.includes(k)),
          label,
        )
        assert.equal(new Set(partial.refs).size, partial.refs.length, label)
        for (const k of partial.refs) assert.ok(cite(k).text, label)
        count++
      }
  }
  assert.ok(count >= 1206)
})

test('既知の取引・議案・行為・投票区分だけで参照先を絞り込み、JSONにも記録する', async () => {
  assert.deepEqual(decide('voluntary', { retired: '2026-05-31' }).refs, ['health.3.4', 'health.37.1'])
  const cases = [
    ['stock', { kind: 'special' }, 'company.309.2'],
    ['stock', { kind: 'ordinary', total: -1 }, 'company.309.1'],
    ['election', { post: 'voter', born: '2000-02-30' }, 'election.9.1'],
    ['land', { stage: 'later' }, 'lease.4.1'],
    ['land', { stage: 'renew' }, 'lease.4.1'],
    ['minor', { action: 'business', extra: 'wrong' }, 'civil.6.1'],
    ['minor', { action: 'allowed', extra: 'wrong' }, 'civil.5.3'],
    ['damages', { kind: 'business' }, 'interest.7.1'],
    ['damages', { kind: 'private' }, 'interest.4.1'],
    ['cooling', { method: 'phone' }, 'sale.24.1'],
    ['cooling', { method: 'service' }, 'sale.48.1'],
    ['cooling', { method: 'online', sent: 'bad' }, 'sale.15_3.1'],
    ['cooling', { method: 'work' }, 'sale.58.1'],
    ['cooling', { method: 'chain' }, 'sale.40.1'],
    ['cooling', { method: 'purchase' }, 'sale.58_14.1'],
  ] as const
  for (const [id, facts, key] of cases) {
    const { record } = await issue(id, facts, engineId)
    assert.deepEqual(record.decision.refs, [key], id)
    assert.deepEqual(record.citations, [cite(key)], id)
    assert.ok(['invalid', 'missing'].includes(record.decision.status))
  }
  for (const kind of [undefined, 'special-not-valid', -1, []]) {
    assert.deepEqual(decide('stock', { kind }).refs, ['company.309.1', 'company.309.2'])
  }
})
