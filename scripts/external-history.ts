import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { digest, govArchive, sampleCorpus } from '../checks/external/sampling.ts'
import { focusCorpus } from '../checks/external/focus.ts'
import { council, municipalCorpus } from '../checks/external/municipal.ts'
import { secondSources, pageItems } from '../checks/external/second.ts'
import { councilQuestions } from './read-council.ts'
import { readSecond, archive as secondDir } from './read-second.ts'
import { workPages, workQuestion, listings, roadArchive, type Prior } from '../checks/external/third.ts'
import { html, thirdDir } from './read-third.ts'
import thirdIndex from '../checks/external/third.json' with { type: 'json' }

// Third-round verification pins the original extractor byte for byte. Build
// the comparison pool here, including discarded questions (not only rows
// used for scoring). Check the row fingerprints against its frozen index.
export function historicalQuestions(): Prior[] {
  const second = readSecond()
  const raw = readFileSync('.local/external/data.jsonl')
  assert.equal(digest(raw), govArchive.sha256)
  const corpus = sampleCorpus(raw.toString('utf8'))
  const focus = focusCorpus(corpus)
  const previous = [...Object.values(corpus.groups).flat(), ...focus.rows]
  const cities = municipalCorpus(councilQuestions(readFileSync('.local/external/kosodate.xlsx')), previous)
  const earlier = [
    ...previous,
    ...cities.rows.map((r) => ({ question: r.question, url: council.source })),
    ...second.rows,
    ...secondSources.flatMap((s) => pageItems(s, readFileSync(secondDir + '/' + s.key + '.html', 'utf8'))),
  ]
  const entries: Prior[] = [
    ...workPages(html('work')).map((url, i) => ({ url, question: workQuestion(html('work-' + (i + 1))) })),
    ...listings('tax', html('tax')),
    ...listings('family', html('family')),
    ...listings('privacy', html('privacy')),
    ...roadArchive(corpus.pool),
  ]
  const recorded = thirdIndex.groups.flatMap((group) => group.records)
  assert.equal(entries.length, recorded.length)
  for (const [i, row] of entries.entries()) {
    assert.equal(row.url, recorded[i].url)
    assert.equal(digest(row.question), recorded[i].sha256)
  }
  return [...earlier, ...entries]
}

// Load the closed list of model examples and sources from the declared
// commit, never from a later tree where consultation logic has changed.
export async function pinnedExamples(candidate: string) {
  const dir = resolve(mkdtempSync(thirdDir + '/pinned-'))
  const tar = dir + '/fixed.tar'
  const uri = (file: string) => pathToFileURL(dir + '/' + file).href
  try {
    execFileSync('git', ['archive', '--format=tar', '-o', tar, candidate, 'src', 'checks', 'data'])
    execFileSync('tar', ['-xf', tar, '-C', dir])
    const q: typeof import('../checks/questions.ts') = await import(uri('checks/questions.ts'))
    const c: typeof import('../checks/compound.ts') = await import(uri('checks/compound.ts'))
    const examples = [
      ...q.single.map((r) => r.question),
      ...q.outside,
      ...q.complex.map((x) => x[0]),
      ...q.challenge.map((x) => x[0]),
      ...c.compoundExamples.map((x) => x.question),
    ]
    const refs = (file: string) => JSON.parse(readFileSync(dir + '/data/' + file + '.json', 'utf8'))
    const documents: { url: string }[] = refs('references.lock').documents
    const links: Record<string, { url: string }> = { ...refs('guide-links.lock'), ...refs('guide-locations') }
    return { examples, sources: [...documents, ...Object.values(links)].map((x) => x.url) }
  } finally {
    rmSync(dir, { force: true, recursive: true })
  }
}
