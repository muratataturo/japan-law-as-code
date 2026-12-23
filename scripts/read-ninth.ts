import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
import {
  checkPlan9,
  ninthListing,
  protocol9,
  select9,
  type Entry9,
  type Sample9,
} from '../checks/external/ninth.ts'
import { digest } from '../checks/external/sampling.ts'
import sources from '../checks/external/ninth-sources.json' with { type: 'json' }
import policy from '../checks/external/ninth-policy.json' with { type: 'json' }
import { fixed8 } from './read-eighth.ts'
import { ninthHistory } from './ninth-history.ts'

export const ninthDir = '.local/external/ninth'
export const ninthFile = 'checks/external/ninth.json'
export const ninthFiles = [
  'checks/external/ninth-sources.json',
  'checks/external/ninth.ts',
  'scripts/ninth-history.ts',
  'scripts/read-ninth.ts',
  ninthFile,
]
const max = 2 * 1024 * 1024
async function fetchPage(id: string, url: string) {
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) })
  if (!res.ok || !res.body || !res.headers.get('content-type')?.toLowerCase().includes('text/html'))
    throw Error('公的資料を取得できません。' + id + ' HTTP ' + res.status)
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of res.body) {
    size += chunk.length
    assert(size <= max, id)
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

export function verifyNinth(entries: Entry9[], manifest: Sample9) {
  assert.equal(manifest.format, 'jp-law-ask-ninth-sample/v1')
  assert.equal(manifest.protocol, protocol9)
  assert.equal(manifest.sourceDigest, digest(JSON.stringify(sources)))
  assert.equal(manifest.candidate, policy.candidate)
  assert.equal(manifest.reference, policy.reference)
  assert.equal(entries.length, manifest.records.length)
  return entries.filter(({ question, ...meta }, i) => {
    const { status, sha256, length, ...rest } = manifest.records[i]
    assert.deepEqual(rest, meta)
    assert(
      Array.from(question).length === length && digest(question) === sha256,
      '質問の指紋が異なります。' + meta.id,
    )
    return status === 'selected'
  })
}
export async function readNinth(action: 'init' | 'download' | 'history' | 'check' = 'check') {
  fixed8(protocol9, ['docs/ninth-policy.md', 'checks/external/ninth-policy.json'])
  checkPlan9()
  const entries: Entry9[] = []
  const decoder = new TextDecoder('utf-8', { fatal: true })
  const init = action === 'init'
  const existing: Sample9 | undefined = init ? undefined : JSON.parse(readFileSync(ninthFile, 'utf8'))
  const download = action === 'download'
  if (download) mkdirSync(ninthDir, { recursive: true })
  for (const s of sources) {
    const path = ninthDir + '/' + s.id + '.html'
    const local = existsSync(path)
    if (!local && !download) throw Error('npm run external:ninth -- download で取得してください。' + s.id)
    const raw = local ? readFileSync(path) : await fetchPage(s.id, s.url)
    assert(raw.length <= max, s.id)
    const part = ninthListing(s, decoder.decode(raw))
    if (existing) {
      const rows = existing.records.filter((r) => r.section === s.id)
      assert.equal(rows.length, part.length, s.id)
      for (const [i, r] of part.entries())
        assert(digest(r.question) === rows[i].sha256, '質問が更新されています。' + r.id + ' ' + s.url)
    }
    entries.push(...part)
    if (!local) {
      writeFileSync(path, raw, { flag: 'wx', mode: 0o600 })
      await setTimeout(1000)
    }
  }
  const collect = async () => select9(entries, await ninthHistory())
  const manifest = existing ?? (await collect())
  const rows = verifyNinth(entries, manifest)
  if (action === 'history') assert.deepEqual(await collect(), manifest, '採録候補との照合が一致しません。')
  return { manifest, rows }
}
