// Re-run the public baseline from this repository without switching the working tree.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { checkVariants, type VariantReader } from '../checks/compound-variants.ts'
import { sharedExamples } from '../checks/shared-examples.ts'
import { spellingBaseline, contextExamples, type ConsultExample } from '../checks/compound.ts'
import { everydayExamples } from '../checks/everyday-examples.ts'
import { fieldExamples } from '../checks/field-examples.ts'
import { begin, planNotices } from '../src/consult/plan/index.ts'

type Start = typeof begin
function inspect(start: Start, text: string) {
  const result = start(text)
  const topics =
    result.kind === 'plan'
      ? result.plan.items.map((p) => p.session.rule.id)
      : result.kind === 'dialog'
        ? [result.session.rule.id]
        : []
  return { mode: result.kind, topics }
}
type Reader = { begin: Start; planNotices: typeof planNotices }
// Use the same hand-written expectations for each version. Compare the raw
// inputs and notices independently of any text formatting in the dashboard.
function inspectFields(reader: Reader, example: ConsultExample) {
  const result = reader.begin(example.question)
  const plan = result.kind === 'plan' ? result.plan : undefined
  const topics = plan?.items.map((p) => p.session.rule.id) ?? []
  const notices = plan ? reader.planNotices(plan) : []
  const expected = { ...example.fields }
  if (example.gross !== undefined) expected.salary = { ...expected.salary, gross: example.gross }
  const fields = Object.entries(expected).flatMap(([id, expectedFields]) => {
    const s = plan?.items.find((p) => p.session.rule.id === id)?.session
    return Object.entries(expectedFields).map(([key, value]) => {
      const actual = s?.facts[key] ?? null
      return {
        id,
        key,
        expected: value,
        actual,
        match: !!s && Object.hasOwn(s.rule.fields, key) && actual === value,
      }
    })
  })
  const missing = (example.warnings ?? []).filter((w) => !notices.some((n) => n.includes(w)))
  const match =
    topics.toSorted().join() === example.expected.toSorted().join() &&
    fields.every((f) => f.match) &&
    !missing.length
  return { topics, fields, missing, match }
}
const detailed = process.argv.includes('--fields')
const everyday = process.argv.includes('--everyday')
const variants = process.argv.includes('--variants')
const shared = process.argv.includes('--shared')
if ([everyday, detailed, variants, shared].filter(Boolean).length > 1)
  throw Error('比較する質問集を1つ指定してください。')
const commit = shared
  ? 'b189d47cdbbc9c264b91ff4c742e78206cb7d665'
  : variants
    ? 'cfb936e4c43ca77d381fc21a83e054915a56f235'
    : everyday
      ? 'ce495ad63311311398215f7aab771deedbd7b54a'
      : detailed
        ? '360c81a546d6d6f28841d2baf4d5b68f35ce0bfc'
        : 'b45c3f13f5e134ba5eb2db85db8bc8b092dd5754'
await mkdir('.local', { recursive: true })
const root = await mkdtemp('.local/intake-')
try {
  const file = resolve(root, 'previous.tar')
  execFileSync('git', ['archive', '--format=tar', '-o', file, commit, 'src', 'data'])
  execFileSync('tar', ['-xf', file, '-C', root])
  const prior: Reader = await import(pathToFileURL(resolve(root, 'src/consult/plan/index.ts')).href)
  const previous = prior.begin
  if (variants) {
    const moduleAt = (file: string) =>
      import(pathToFileURL(resolve(root, 'src/consult/' + file + '.ts')).href)
    const reader: VariantReader = {
      begin: previous,
      planNotices: prior.planNotices,
      proposedComparison: (await moduleAt('plan/index')).proposedComparison,
      progress: (await moduleAt('dialog')).progress,
      suggestedGift: (await moduleAt('plan/gift')).suggestedGift,
      asksForSum: (await moduleAt('plan/tax-sum')).asksForSum,
    }
    const tally = (read?: VariantReader) => {
      const rows = spellingBaseline.flatMap(({ question }) => {
        const sample = checkVariants(question, read)
        return sample.rows.map((variation) => ({ question, original: sample.original, ...variation }))
      })
      const failures = rows.filter((r) => !r.match)
      return { count: rows.length, matched: rows.length - failures.length, failures }
    }
    const before = tally(reader)
    const after = tally()
    console.log(JSON.stringify({ commit, questions: spellingBaseline.length, before, after }, null, 2))
    assert.equal(before.matched, 1344)
    assert.equal(before.count, 1347)
    assert.equal(after.count, before.count)
    assert.equal(after.matched, after.count)
  } else if (detailed) {
    const rows = fieldExamples.map((e) => ({
      question: e.question,
      expected: e.expected,
      before: inspectFields(prior, e),
      after: inspectFields({ begin, planNotices }, e),
    }))
    const report = {
      commit,
      questions: rows.length,
      before: rows.filter((r) => r.before.match).length,
      after: rows.filter((r) => r.after.match).length,
      rows,
    }
    console.log(JSON.stringify(report, null, 2))
    assert.equal(report.before, 34)
    assert.equal(report.after, rows.length)
  } else {
    const rows = (shared ? sharedExamples : everyday ? everydayExamples : contextExamples).map(
      ({ question, expected }) => ({
        question,
        expected,
        before: inspect(previous, question),
        after: inspect(begin, question),
      }),
    )
    const count = (key: 'before' | 'after') =>
      rows.filter((r) => r[key].topics.toSorted().join() === r.expected.toSorted().join()).length
    const report = { commit, questions: rows.length, before: count('before'), after: count('after'), rows }
    console.log(JSON.stringify(report, null, 2))
    assert.equal(report.before, shared ? 17 : everyday ? 22 : 18)
    assert.equal(report.after, rows.length)
  }
} finally {
  await rm(root, { recursive: true, force: true })
}
