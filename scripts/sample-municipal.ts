import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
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
const bytes = readFileSync(file)
assert.equal(digest(bytes), council.sha256)

// Only Python's standard ZIP and XML readers are needed to decode the pinned
// workbook. Read column C by reference, omit phonetic guides and answers.
const source = String.raw`
from io import BytesIO
import json, sys, zipfile, xml.etree.ElementTree as tree
with zipfile.ZipFile(BytesIO(sys.stdin.buffer.read())) as book:
    strings = tree.fromstring(book.read('xl/sharedStrings.xml'))
    sheet = tree.fromstring(book.read('xl/worksheets/sheet1.xml'))
    rows = []
    for cell in sheet.findall('.//{*}c'):
        ref = cell.get('r')
        if ref[0] != 'C' or ref == 'C1':
            continue
        item = strings[int(cell.findtext('{*}v'))]
        texts = item.findall('{*}t') + item.findall('{*}r/{*}t')
        rows.append([int(ref[1:]), ''.join(t.text or '' for t in texts).strip()])
    print(json.dumps(rows))
`
const column = JSON.parse(execFileSync('python3', ['-c', source], { input: bytes, encoding: 'utf8' }))
assert.equal(digest(JSON.stringify(column)), council.columnSha256)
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
