import assert from 'node:assert/strict'
import { councilQuestions } from './read-council.ts'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { digest, govArchive, sampleCorpus } from '../checks/external/sampling.ts'
import { focusCorpus } from '../checks/external/focus.ts'
import { council, municipalCorpus } from '../checks/external/municipal.ts'

const dir = '.local/external'
const file = dir + '/kosodate.xlsx'
const planFile = 'checks/external/municipal.json'
const action = process.argv[2] ?? 'check'
if (process.argv.length > 3 || !['check', 'download', 'init', 'municipal'].includes(action))
  throw Error('download / check / municipal を指定してください。')
mkdirSync(dir, { recursive: true })
if (action === 'download' && !existsSync(file)) {
  const response = await fetch(council.url, { signal: AbortSignal.timeout(60000) })
  if (!response.ok) throw Error('自治体FAQを取得できませんでした。HTTP ' + response.status)
  const data = new Uint8Array(await response.arrayBuffer())
  assert.equal(digest(data), council.sha256)
  writeFileSync(file, data, { flag: 'wx' })
}
if (!existsSync(file)) throw Error('npm run external:municipal -- download を先に実行してください。')
const column = councilQuestions(readFileSync(file))
const gov = readFileSync(dir + '/data.jsonl')
assert.equal(digest(gov), govArchive.sha256)
const corpus = sampleCorpus(gov.toString('utf8'))
const focus = focusCorpus(corpus)
assert.deepEqual(corpus.protocol, JSON.parse(readFileSync('checks/external/split.json', 'utf8')))
assert.deepEqual(focus.plan, JSON.parse(readFileSync('checks/external/focus.json', 'utf8')))
const { rows, plan } = municipalCorpus(column, [...Object.values(corpus.groups).flat(), ...focus.rows])
if (action === 'init') writeFileSync(planFile, JSON.stringify(plan, null, 2) + '\n', { flag: 'wx' })
assert.deepEqual(plan, JSON.parse(readFileSync(planFile, 'utf8')))
console.log(council.owner, plan.stats)
if (action === 'municipal') {
  const dest = dir + '/municipal.jsonl'
  writeFileSync(
    dest,
    rows.map((x) => JSON.stringify({ id: 'k' + x.line, question: x.question, expected: null })).join('\n') +
      '\n',
    { flag: 'wx' },
  )
  console.log(dest)
}
