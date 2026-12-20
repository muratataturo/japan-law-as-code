import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { archiveUrl, digest, govArchive, sampleCorpus } from '../checks/external/sampling.ts'

import { focusCorpus } from '../checks/external/focus.ts'

const path = '.local/external'
const archive = path + '/data.jsonl'
const plan = 'checks/external/split.json'
const args = process.argv.slice(2)
const action = args[0] ?? 'check'
if (
  args.length > 1 ||
  !['check', 'download', 'dev', 'audit', 'reserve', 'focus', 'init-focus', 'init'].includes(action)
)
  throw Error('download / check / dev / audit / reserve / focus のいずれかを指定してください。')
mkdirSync(path, { recursive: true })
if (action === 'download' && !existsSync(archive)) {
  const resp = await fetch(archiveUrl, { signal: AbortSignal.timeout(120_000) })
  if (!resp.ok) throw Error('FAQを取得できませんでした。HTTP ' + resp.status)
  const bytes = new Uint8Array(await resp.arrayBuffer())
  assert.equal(digest(bytes), govArchive.sha256, '配布ファイルのハッシュが異なります。')
  writeFileSync(archive, bytes, { flag: 'wx' })
}
if (!existsSync(archive)) throw Error('npm run external:sample -- download を先に実行してください。')
const bytes = readFileSync(archive)
assert.equal(digest(bytes), govArchive.sha256)
const corpus = sampleCorpus(bytes.toString('utf8'))
const { groups, protocol } = corpus
if (action === 'init') writeFileSync(plan, JSON.stringify(protocol, null, 2) + '\n', { flag: 'wx' })
assert.deepEqual(protocol, JSON.parse(readFileSync(plan, 'utf8')))
console.log(protocol.stats)
for (const g of ['dev', 'audit', 'reserve'] as const) console.log(g, groups[g].length)
const focusFile = 'checks/external/focus.json'
const focus = focusCorpus(corpus)
if (action === 'init-focus')
  writeFileSync(focusFile, JSON.stringify(focus.plan, null, 2) + '\n', { flag: 'wx' })
assert.deepEqual(focus.plan, JSON.parse(readFileSync(focusFile, 'utf8')))
console.log('focus', focus.rows.length)
if (action === 'dev' || action === 'audit' || action === 'reserve' || action === 'focus') {
  // Do not expose the other splits, answers or suggestions while assigning gold labels.
  const data =
    (action === 'focus' ? focus.rows : groups[action])
      .map(({ line, question }) => JSON.stringify({ id: String(line), question, expected: null }))
      .join('\n') + '\n'
  const dest = path + '/' + action + '.jsonl'
  writeFileSync(dest, data, { flag: 'wx' })
  console.log(dest)
}
