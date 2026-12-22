import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { historicalQuestions } from './external-history.ts'
import { cityEntries, fourListing, fourthSections, fourthSource } from '../checks/external/fourth.ts'
import { pagePath } from './read-fourth.ts'
import fourth from '../checks/external/fourth.json' with { type: 'json' }
import { fifthPages } from './fifth-pages.ts'
import { fifthListing, fifthSections } from '../checks/external/fifth.ts'
import fifth from '../checks/external/fifth.json' with { type: 'json' }
import { councilQuestions } from './read-council.ts'
import { council } from '../checks/external/municipal.ts'
import { digest, govArchive, archiveUrl } from '../checks/external/sampling.ts'
import { sixthExamples } from './sixth-examples.ts'
import { protocol6, pdfHashes, sixthPages } from './sixth-pages.ts'
import { sixthListing, sampleSixth } from '../checks/external/sixth.ts'
import plan from '../checks/external/sixth-plan.json' with { type: 'json' }

export const sixthFile = 'checks/external/sixth.json'

type Trace = { id: string; url: string; listing: string }
export function verifyPrevious(
  rows: (Trace & { question: string })[],
  previous: (Trace & { sha256: string })[],
) {
  assert.equal(rows.length, previous.length)
  for (const [i, row] of rows.entries()) {
    const expected = previous[i]
    assert(
      row.id === expected.id &&
        row.url === expected.url &&
        row.listing === expected.listing &&
        digest(row.question) === expected.sha256,
      '比較する過去の質問が変わりました。' + row.id,
    )
  }
}
export async function history() {
  const prior = historicalQuestions()
  const load = (url: string) => readFileSync(pagePath(url), 'utf8')
  for (const section of fourthSections) {
    const rows =
      section === 'city'
        ? await cityEntries(async (url) => load(url))
        : fourListing(section, load(fourthSource(section).url))
    verifyPrevious(rows, fourth.groups.find((g) => g.section === section)!.records)
    prior.push(...rows)
  }
  const pages = await fifthPages()
  const items = fifthSections.flatMap((s) => fifthListing(s, pages))
  verifyPrevious(items, fifth.records)
  prior.push(...items)
  // Include the unselected rows in the original FAQ archives too. A row
  // with no usable link still contributes its wording to the exclusion set.
  const raw = readFileSync('.local/external/data.jsonl')
  assert.equal(digest(raw), govArchive.sha256)
  const complete = raw
    .toString('utf8')
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const { Question: question, url } = JSON.parse(line)
      assert.equal(typeof question, 'string')
      return { question, url: URL.canParse(url) ? url : archiveUrl }
    })
  const questions = councilQuestions().map(([, question]) => ({ question, url: council.source }))
  return { prior, complete, questions }
}

export async function readSixth(check = true, download = false) {
  const pages = await sixthPages(download)
  const entries = plan.sources.flatMap((s) => sixthListing(s.id, pages.get(s.id)!))
  const { prior, complete, questions } = await history()
  const { examples, literals, sources } = await sixthExamples()
  const { rows, records, groups } = sampleSixth(
    entries,
    [...prior, ...complete, ...questions],
    [...examples, ...literals],
    sources,
  )
  const manifest = {
    format: 'jp-law-ask-sixth-sample/v1',
    protocol: protocol6,
    candidate: plan.candidate,
    reference: plan.reference,
    comparison: {
      prior: prior.length,
      fullArchives: { faq: complete.length, council: questions.length },
      examples: examples.length,
      literals: literals.length,
      sources: sources.length,
      literalsSha256: digest(JSON.stringify(literals)),
      sourcesSha256: digest(JSON.stringify(sources)),
    },
    pdfHashes,
    groups,
    records,
  }
  if (check)
    assert.deepEqual(
      manifest,
      JSON.parse(readFileSync(sixthFile, 'utf8')),
      '第6回の原本と抽出・除外記録が一致しません。',
    )
  return { manifest, rows }
}
