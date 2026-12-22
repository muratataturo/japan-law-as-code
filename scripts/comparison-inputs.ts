import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { literals } from './sixth-examples.ts'
import { pinnedExamples, historicalQuestions } from './external-history.ts'
import { cityEntries, fourListing, fourthSections, fourthSource } from '../checks/external/fourth.ts'
import { pagePath } from './read-fourth.ts'
import fourth from '../checks/external/fourth.json' with { type: 'json' }
import { fifthPages } from './fifth-pages.ts'
import { fifthListing, fifthSections } from '../checks/external/fifth.ts'
import fifth from '../checks/external/fifth.json' with { type: 'json' }
import { councilQuestions } from './read-council.ts'
import { council } from '../checks/external/municipal.ts'
import { digest, govArchive, archiveUrl } from '../checks/external/sampling.ts'

// Generation six is part of the frozen audit. Compose from the raw sources
// here so that no historical collector needs an edit to its exports or pins.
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
export async function throughFifth() {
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

export async function projectTexts(candidate: string) {
  const { examples, sources } = await pinnedExamples(candidate)
  const dir = resolve(mkdtempSync('.local/external/pinned-texts-'))
  const values = new Set<string>()
  try {
    const roots = ['src', 'web', 'checks', 'test', 'e2e']
    const tar = dir + '/fixed.tar'
    execFileSync('git', [
      'archive',
      '--format=tar',
      '-o',
      tar,
      candidate,
      ...roots,
      'data/salary-sources.lock.json',
    ])
    execFileSync('tar', ['-xf', tar, '-C', dir])
    for (const root of roots) {
      const files = readdirSync(dir + '/' + root, { recursive: true, withFileTypes: true })
      for (const f of files) {
        if (!f.isFile()) continue
        for (const t of literals(f.name, readFileSync(resolve(f.parentPath, f.name), 'utf8'))) values.add(t)
      }
    }
    const docs: { url: string }[] = JSON.parse(
      readFileSync(dir + '/data/salary-sources.lock.json', 'utf8'),
    ).documents
    return {
      examples,
      literals: [...values].sort(),
      sources: [...new Set([...sources, ...docs.map((s) => s.url)])].sort(),
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
