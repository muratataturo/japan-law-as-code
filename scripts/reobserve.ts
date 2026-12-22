import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { readThirdVersion } from './third-version.ts'
import type { Proofs3, Retry3 } from '../checks/external/third-known.ts'
import type { Reading3 } from '../checks/external/third-report.ts'
import type { Label3, Pair3 } from '../checks/external/third-labels.ts'

// Blind scores remain fixed. These rechecks replay the same inputs on
// both snapshots and keep only the selected topics, evidence and prompts.
export async function reobserve(
  tmp: string,
  pins: { before: string; after: string },
  rows: ((Label3 | Pair3) & { reference: Reading3; candidate: Reading3 })[],
  inputs: ((Label3 | Pair3) & { question: string })[],
) {
  assert.equal(rows.length, inputs.length)
  const old = await readThirdVersion(tmp, pins.before, 'reference')
  const version = await readThirdVersion(tmp, pins.after, 'candidate')
  const { runtime, advice, dir } = version
  const previous = new Set(old.runtime.guides.map((g) => g.id))
  const introduced = runtime.guides
    .map((g) => g.id)
    .filter((id) => !previous.has(id))
    .sort()
  const uri = (file: string) => pathToFileURL(dir + '/src/consult/' + file).href
  const { clarify }: typeof import('../src/consult/clarify.ts') = await import(uri('clarify.ts'))
  const { missingDetails }: typeof import('../src/consult/missing-details.ts') = await import(
    uri('missing-details.ts')
  )
  const readings: Retry3[] = inputs.map(({ question, ...sample }, i) => {
    const { reference: _, candidate, ...original } = rows[i]
    assert.deepEqual(sample, original)
    assert.deepEqual(old.run(sample, question), candidate, '初見の判断と一致しません。' + sample.id)
    const reading = version.run(sample, question)
    const parts = reading.observed.parts ?? [reading.observed]
    const followups: NonNullable<Retry3['followups']> = []
    // Capture only visible follow-up prompts, never the submitted text
    // or the prefixed question that a choice would start.
    for (const [part, text] of runtime.splitRequests(question).entries()) {
      const item = parts[part]
      if (!['choice', 'outside'].includes(item.mode)) continue
      const { article, guides } = reading.routes[part]
      if (article) continue
      const c = (!guides.length || guides.includes('shift-change')) && clarify(text)
      if (c) {
        followups.push({ part, prompt: c.prompt, choices: c.options.map((x) => x.label) })
        continue
      }
      const weatherOnly = /天気|天候|明日の気温/.test(text) && !/法|規定|規制|条文|責任|手当|義務/.test(text)
      if (!runtime.articleIntent(text) && !item.suggestions.length && !guides.length && !weatherOnly) {
        const missing = missingDetails(text)
        if (missing) followups.push({ part, prompt: missing.title, choices: [] })
      }
    }
    return { id: sample.id, ...reading, ...(followups.length ? { followups } : {}) }
  })
  const raw = readings.map((x) => JSON.stringify(x) + '\n').join('')
  const urls = new Set(Object.values(advice).flatMap((g) => g.sources.map((s) => s.url)))
  const lock: Record<string, Proofs3[string] & { url: string }> = JSON.parse(
    readFileSync(dir + '/data/guide-links.lock.json', 'utf8'),
  )
  const sources = Object.fromEntries(
    Object.values(lock)
      .filter((x) => urls.has(x.url))
      .map(({ url, title, sha256, checked, bytes }) => [url, { title, sha256, checked, bytes }]),
  )
  return { readings, raw, introduced, advice, sources }
}
