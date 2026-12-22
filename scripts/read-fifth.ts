import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fifthListing, fifthSections, sampleFifth } from '../checks/external/fifth.ts'
import { fifthPages, protocol5 } from './fifth-pages.ts'
import plan from '../checks/external/fifth-plan.json' with { type: 'json' }
import { historicalQuestions, pinnedExamples } from './external-history.ts'
import { cityEntries, fourListing, fourthSections, fourthSource } from '../checks/external/fourth.ts'
import { pagePath } from './read-fourth.ts'
import fourth from '../checks/external/fourth.json' with { type: 'json' }
import { digest } from '../checks/external/sampling.ts'

export const fifthFile = 'checks/external/fifth.json'
async function history() {
  const load = (url: string) => readFileSync(pagePath(url), 'utf8')
  const original = historicalQuestions()
  const extra = []
  for (const section of fourthSections) {
    const rows =
      section === 'city'
        ? await cityEntries(async (url) => load(url))
        : fourListing(section, load(fourthSource(section).url))
    const previous = fourth.groups.find((g) => g.section === section)!.records
    // Include the entire pool, including rejected items. Fail closed on drift.
    assert.equal(rows.length, previous.length)
    for (const [i, row] of rows.entries()) {
      const expected = previous[i]
      assert(
        row.id === expected.id &&
          row.listing === expected.listing &&
          row.url === expected.url &&
          digest(row.question) === expected.sha256,
        '第4回の比較対象の変更を確認してください。' + row.id,
      )
      extra.push(row)
    }
  }
  return [...original, ...extra]
}

export async function readFifth(check = true, download = false) {
  const pages = await fifthPages(download)
  const entries = fifthSections.flatMap((s) => fifthListing(s, pages))
  const previous = await history()
  const { examples, sources } = await pinnedExamples(plan.candidate)
  const { rows, records, groups } = sampleFifth(entries, previous, examples, sources)
  const manifest = {
    format: 'jp-law-ask-fifth-sample/v1',
    protocol: protocol5,
    candidate: plan.candidate,
    reference: plan.reference,
    comparison: { prior: previous.length, examples: examples.length, sources: sources.length },
    pages: pages.size,
    groups,
    records,
  }
  if (check)
    assert.deepEqual(
      manifest,
      JSON.parse(readFileSync(fifthFile, 'utf8')),
      '第5回の原本と抽出・除外記録が一致しません。',
    )
  return { manifest, rows }
}
