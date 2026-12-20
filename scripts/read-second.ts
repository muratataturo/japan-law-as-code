import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { secondSources, secondSample } from '../checks/external/second.ts'
import { digest, govArchive, sampleCorpus } from '../checks/external/sampling.ts'
import { focusCorpus } from '../checks/external/focus.ts'
import { municipalCorpus } from '../checks/external/municipal.ts'
import { councilQuestions } from './read-council.ts'
import auditSplit from '../checks/external/split.json' with { type: 'json' }
import focusSplit from '../checks/external/focus.json' with { type: 'json' }
import municipalSplit from '../checks/external/municipal.json' with { type: 'json' }

export const secondFile = 'checks/external/second.json'
export const archive = '.local/external/second'
export function readSecond(check = true) {
  const data = readFileSync('.local/external/data.jsonl')
  assert.equal(digest(data), govArchive.sha256)
  const corpus = sampleCorpus(data.toString('utf8'))
  const focus = focusCorpus(corpus)
  assert.deepEqual(corpus.protocol, auditSplit)
  assert.deepEqual(focus.plan, focusSplit)
  const questions = councilQuestions(readFileSync('.local/external/kosodate.xlsx'))
  const cities = municipalCorpus(questions, [...Object.values(corpus.groups).flat(), ...focus.rows])
  assert.deepEqual(cities.plan, municipalSplit)
  const pages = new Map(
    secondSources.map(({ key }) => [
      key,
      new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(archive + '/' + key + '.html')),
    ]),
  )
  const result = secondSample(pages, corpus.groups.reserve, [
    ...corpus.groups.dev,
    ...corpus.groups.audit,
    ...focus.rows,
    ...cities.rows,
  ])
  if (check)
    assert.deepEqual(
      result.plan,
      JSON.parse(readFileSync(secondFile, 'utf8')),
      '第2回の質問または収集範囲に変更があります。',
    )
  return result
}
