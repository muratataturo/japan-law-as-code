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
import {
  workPages,
  workQuestion,
  listings,
  thirdSource,
  roadArchive,
  thirdSample,
  thirdProtocol,
  type ThirdItem,
} from '../checks/external/third.ts'
import plan from '../checks/external/third-plan.json' with { type: 'json' }

export const thirdDir = '.local/external/third'
export const thirdFile = 'checks/external/third.json'
export const html = (key: string) =>
  new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(thirdDir + '/' + key + '.html'))

async function priorExamples() {
  const name = 'checks/external/third-plan.json'
  assert(
    readFileSync(name).equals(execFileSync('git', ['show', thirdProtocol + ':' + name])),
    '計画に変更があります。',
  )
  return pinnedExamples(plan.candidate)
}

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
export async function readThird(check = true) {
  const second = readSecond()
  const raw = readFileSync('.local/external/data.jsonl')
  assert.equal(digest(raw), govArchive.sha256)
  const corpus = sampleCorpus(raw.toString('utf8'))
  const focus = focusCorpus(corpus)
  const previous = [...Object.values(corpus.groups).flat(), ...focus.rows]
  const cities = municipalCorpus(councilQuestions(), previous)
  const earlier = [
    ...previous,
    ...cities.rows.map((r) => ({ question: r.question, url: council.source })),
    ...second.rows,
    ...secondSources.flatMap((s) => pageItems(s, readFileSync(secondDir + '/' + s.key + '.html', 'utf8'))),
  ]
  const { examples, sources } = await priorExamples()
  const work: ThirdItem[] = workPages(html('work')).map((url, i) => {
    const position = i + 1,
      id = 'work-' + position
    return {
      id,
      url,
      position,
      owner: thirdSource('work').owner,
      section: 'work',
      question: workQuestion(html(id)),
    }
  })
  const entries = [
    ...work,
    ...listings('tax', html('tax')),
    ...listings('family', html('family')),
    ...listings('privacy', html('privacy')),
    ...roadArchive(corpus.pool),
  ]
  const result = thirdSample(entries, earlier, examples, sources)
  if (check)
    assert.deepEqual(
      result.manifest,
      JSON.parse(readFileSync(thirdFile, 'utf8')),
      '第3回の原問・抽出範囲・重複判定に変更があります。',
    )
  return { ...result, prior: [...earlier, ...entries] }
}
