import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { examples } from '../src/examples/index.ts'
import { rules } from '../src/registry.ts'

const file = 'data/references.lock.json'
const update = process.argv.includes('--update')
const online = update || process.argv.includes('--online')
const strict = process.argv.includes('--strict')
const links = new Map<string, { examples: Set<string>; rules: Set<string>; fragments: Set<string> }>()
function add(href: string, kind: 'rules' | 'examples', id: string) {
  const url = new URL(href)
  assert.equal(url.protocol, 'https:')
  const fragment = url.hash
  url.hash = ''
  const key = url.href
  const item = links.get(key) ?? {
    examples: new Set<string>(),
    rules: new Set<string>(),
    fragments: new Set<string>(),
  }
  if (fragment) item.fragments.add(fragment)
  item[kind].add(id)
  links.set(key, item)
}
for (const e of examples) if (e.source) add(e.source.url, 'examples', e.id)
for (const rule of rules) for (const reading of rule.reading ?? []) add(reading.url, 'rules', rule.id)
const refs = [...links.keys()].sort().map((url) => {
  const r = links.get(url)!
  return {
    url,
    examples: [...r.examples].sort(),
    rules: [...r.rules].sort(),
    fragments: [...r.fragments].sort(),
  }
})
type Ref = (typeof refs)[number]
type Snapshot = { type: 'text/html' | 'application/pdf'; bytes: number; sha256: string; htmlTitle?: string }
type Row = Ref & Snapshot
function checkLock(value: unknown): asserts value is { checkedOn: string; documents: Row[] } {
  assert.ok(
    value &&
      typeof value === 'object' &&
      'checkedOn' in value &&
      typeof value.checkedOn === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(value.checkedOn),
  )
  assert.ok('documents' in value && Array.isArray(value.documents) && value.documents.length === refs.length)
  value.documents.forEach((row, index) => {
    const { type, bytes, sha256, htmlTitle, ...rest } = row
    assert.deepEqual(rest, refs[index], '参照 URL と設例の対応を確認してください。')
    assert.ok(Number.isSafeInteger(bytes) && bytes > 0)
    assert.match(sha256, /^[a-f0-9]{64}$/)
    assert.equal(type, refs[index].url.split('?')[0].endsWith('.pdf') ? 'application/pdf' : 'text/html')
    if (type === 'text/html') assert.ok(typeof htmlTitle === 'string' && htmlTitle.length)
  })
}
async function inspect(ref: Ref): Promise<Row> {
  const response = await fetch(ref.url, { signal: AbortSignal.timeout(45_000), redirect: 'manual' })
  if (response.status !== 200 || !response.body) throw Error('HTTP ' + response.status + ' ' + ref.url)
  const type = response.headers.get('content-type')?.split(';')[0]
  if (type !== 'application/pdf' && type !== 'text/html') throw Error('形式を確認してください ' + ref.url)
  const hash = createHash('sha256')
  let bytes = 0
  const head: Buffer[] = []
  for await (const chunk of response.body) {
    if (bytes < 512 * 1024) head.push(Buffer.from(chunk))
    bytes += chunk.byteLength
    if (bytes > 50_000_000) throw Error('50 MB を超える資料です ' + ref.url)
    hash.update(chunk)
  }
  const sample = Buffer.concat(head)
  const sha256 = hash.digest('hex')
  if (type === 'application/pdf') {
    assert.equal(sample.subarray(0, 5).toString(), '%PDF-', ref.url)
    return { ...ref, type, bytes, sha256 }
  }
  const header =
    (response.headers.get('content-type') ?? '') + ' ' + sample.subarray(0, 4096).toString('latin1')
  const encoding = /charset\s*=\s*["']?(?:shift[-_]?jis|sjis|windows-31j)/i.test(header)
    ? 'shift_jis'
    : /charset\s*=\s*["']?euc-jp/i.test(header)
      ? 'euc-jp'
      : 'utf8'
  const html = new TextDecoder(encoding).decode(sample)
  const htmlTitle = html
    .match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]
    .replace(/\s+/g, ' ')
    .trim()
  assert.ok(
    htmlTitle && !htmlTitle.includes('�') && !/not found|ページが見つかりません/i.test(htmlTitle),
    ref.url,
  )
  return { ...ref, type, bytes, sha256, htmlTitle }
}
async function scan() {
  const output: Row[] = []
  let next = 0
  const errors: string[] = []
  async function worker() {
    while (next < refs.length) {
      const index = next++
      const ref = refs[index]
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          output[index] = await inspect(ref)
          break
        } catch (e) {
          if (attempt === 2) {
            errors.push(ref.url + ' ' + String(e))
            break
          }
          await delay((attempt + 1) * 1200)
        }
      }
    }
  }
  await Promise.all([worker(), worker(), worker()])
  assert.deepEqual(errors, [], '取得できない出典があります。')
  return output
}
const matches = online ? await scan() : []
if (update) {
  const checkedOn = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date())
  const fresh = { checkedOn, documents: matches }
  checkLock(fresh)
  writeFileSync(file, JSON.stringify(fresh, null, 2) + '\n')
}
const stored: unknown = JSON.parse(readFileSync(file, 'utf8'))
checkLock(stored)
if (online) {
  const changed: string[] = []
  for (const [i, ref] of stored.documents.entries()) {
    const other = matches[i]
    assert.equal(other.type, ref.type, ref.url)
    assert.equal(other.htmlTitle, ref.htmlTitle, ref.url)
    if (ref.sha256 !== other.sha256) {
      if (strict || ref.type === 'application/pdf') changed.push(ref.url)
      else console.warn('HTMLのバイト列が変わりました。内容を要確認', ref.url)
    }
  }
  assert.deepEqual(changed, [], '出典の内容が保存時から変わりました。')
}
const pdf = stored.documents.filter((d) => d.type === 'application/pdf').length
console.log({
  checkedOn: stored.checkedOn,
  online,
  documents: refs.length,
  pdf,
  html: refs.length - pdf,
  withSource: examples.filter((e) => e.source).length,
})
