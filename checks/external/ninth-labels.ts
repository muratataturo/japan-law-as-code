import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from './sampling.ts'
import { protocol9, type Entry9, type Side9, type Group9 } from './ninth.ts'
import sample from './ninth.json' with { type: 'json' }
import policy from './ninth-policy.json' with { type: 'json' }
import { applicable9, type Label9, type Original9, type Pair9, type Case9 } from './ninth-grade.ts'

export const selection9 = '803ebeae8259785ea36554e1d14f1dbcfb4beccf'
export const labelFile9 = (side: Side9) => 'checks/external/ninth-' + side + '-labels.jsonl'
export const labelPlan9 = (side: Side9) => 'checks/external/ninth-' + side + '-lock.json'
export const instruments9 = [
  'checks/external/ninth-grade.ts',
  'checks/external/ninth-labels.ts',
  'scripts/ninth-version.ts',
  'scripts/replay-ninth.ts',
]
export type Trial9 = Case9 & { question: string }
const matching = (values: string[], re: RegExp) =>
  Array.isArray(values) &&
  values.every((x) => typeof x === 'string' && re.test(x)) &&
  new Set(values).size === values.length
export function checkLabel9(t: Label9, id: string) {
  assert.equal(t.id, id)
  assert(['full', 'partial', 'outside', 'clarify'].includes(t.status), id)
  assert(
    typeof t.title === 'string' &&
      t.title.trim() &&
      t.title.length < 52 &&
      typeof t.reason === 'string' &&
      t.reason.trim(),
    id,
  )
  assert(
    matching(t.rules, /^[a-z][a-z0-9-]*$/) && matching(t.guides, /^[a-z][a-z0-9-]*(?:@[a-z0-9-]+)?$/),
    id,
  )
  assert.equal(!!(t.rules.length + t.guides.length), applicable9(t), id)
  assert.equal(t.status === 'partial', !!t.gap, id)
  assert.equal(t.status === 'clarify', !!t.ask, id)
  if (t.ask) assert(t.ask.length && matching(t.ask, /^\S{1,22}$/u), id)
  if (t.facts)
    for (const f of Object.values(t.facts))
      assert(
        Object.keys(f).length &&
          Object.values(f).every((x) => x === null || typeof x === 'string' || typeof x === 'number'),
        id,
      )
  assert.deepEqual(Object.keys(t.facts ?? {}).sort(), [...t.rules].sort(), id)
}
export function originals9(side: Side9) {
  const raw = readFileSync(labelFile9(side), 'utf8')
  const lines = raw.trimEnd().split('\n')
  const records = sample.records.filter((x) => x.status === 'selected' && x.side === side)
  assert.equal(lines.length, records.length)
  const originals: Original9[] = lines.map((line, i) => {
    const t: Label9 = JSON.parse(line)
    const { id, group, section, position, sha256 } = records[i]
    checkLabel9(t, id)
    return { ...t, side, group: group as Group9, section, position, sha256 }
  })
  return { originals, hash: digest(raw) }
}
const join9 = (a: string, b: string) => a + (/[。！？!?]$/u.test(a) ? '' : '。') + '別件です。' + b
// Use the most populous remaining group first. Within each group order
// by a salted ID digest. Never reuse either question, even in reverse order.
export function combine9(originals: Original9[], text: Map<string, string>): Pair9[] {
  const rank = (x: Original9) => digest(policy.seed + '/pair/' + x.id)
  const pool = originals.filter(applicable9).sort((a, b) => (rank(a) < rank(b) ? -1 : 1))
  const groups = policy.groups.map((g) => pool.filter((x) => x.group === g))
  const result: Pair9[] = []
  while (groups.filter((g) => g.length).length > 1) {
    const ranked = groups.filter((g) => g.length).sort((a, b) => b.length - a.length)
    const first = ranked[0].shift()!
    const value = text.get(first.id)!
    const partner = ranked.slice(1).find((g) => g.some((x) => join9(value, text.get(x.id)!).length <= 300))
    if (!partner) continue
    const [second] = partner.splice(
      partner.findIndex((x) => join9(value, text.get(x.id)!).length <= 300),
      1,
    )
    const ids: [string, string] = [first.id, second.id]
    const question = join9(value, text.get(second.id)!)
    result.push({ id: 'pair-' + ids.join('-'), ids, sha256: digest(question) })
  }
  return result
}

export function prepare9(entries: Entry9[], side: Side9, candidate: string, reference: string) {
  for (const sha of [candidate, reference]) assert.match(sha, /^[0-9a-f]{40}$/)
  if (side === 'first') {
    assert.equal(policy.reference, reference)
    assert.equal(policy.candidate, candidate)
  }
  const { originals, hash } = originals9(side)
  const rows = entries.filter((e) => e.side === side)
  assert.equal(originals.length, rows.length)
  const text = new Map<string, string>()
  const byId = new Map(originals.map((x) => [x.id, x]))
  const trials: Trial9[] = originals.map((x, i) => {
    const { id, question } = rows[i]
    assert(id === x.id && x.sha256 === digest(question), x.id)
    assert(!JSON.stringify(x).includes(question), id)
    text.set(id, question)
    return { id, targets: [x], question }
  })
  const pairs = combine9(originals, text)
  for (const { id, ids } of pairs) {
    const targets = ids.map((i) => byId.get(i)!)
    trials.push({ id, targets, question: join9(text.get(ids[0])!, text.get(ids[1])!) })
  }
  const slots = originals.flatMap((x) => Object.values(x.facts ?? {}).flatMap((f) => Object.values(f)))
  const lock = {
    format: 'jp-law-ask-ninth-labels/v1',
    side,
    protocol: protocol9,
    selection: selection9,
    candidate,
    reference,
    hash,
    instruments: Object.fromEntries(instruments9.map((file) => [file, digest(readFileSync(file))])),
    summary: {
      single: originals.length,
      byStatus: Object.fromEntries(
        ['full', 'partial', 'clarify', 'outside'].map((s) => [
          s,
          originals.filter((x) => x.status === s).length,
        ]),
      ),
      filled: slots.filter((v) => v !== null).length,
      blank: slots.filter((v) => v === null).length,
      pairs: pairs.length,
    },
    pairs,
  }
  return { trials, lock }
}
