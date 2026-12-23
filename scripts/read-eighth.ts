import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
import { throughFifth, verifyPrevious, projectTexts } from './comparison-inputs.ts'
import { sixthPages } from './sixth-pages.ts'
import { sixthListing } from '../checks/external/sixth.ts'
import sources6 from '../checks/external/sixth-plan.json' with { type: 'json' }
import sixth from '../checks/external/sixth.json' with { type: 'json' }
import { seventhPages } from './seventh-pages.ts'
import { seventhListing } from '../checks/external/seventh.ts'
import sources7 from '../checks/external/seventh-plan.json' with { type: 'json' }
import seventh from '../checks/external/seventh.json' with { type: 'json' }
import { digest } from '../checks/external/sampling.ts'
import { eighthListing, sampleEighth, type Entry8 } from '../checks/external/eighth.ts'
import plan from '../checks/external/eighth-plan.json' with { type: 'json' }

export const protocol8 = '05751f03715da6f99106372b6d5dfe629c85461e'
export const eighthDir = '.local/external/eighth'
export const eighthFile = 'checks/external/eighth.json'

export function fixed8(commit: string, paths: string[]) {
  for (const path of paths) {
    assert.match(commit, /^[0-9a-f]{40}$/)
    const frozen = execFileSync('git', ['show', commit + ':' + path], { maxBuffer: 8 * 1024 * 1024 })
    assert(readFileSync(path).equals(frozen), '固定版と異なります。' + path)
  }
}

export async function eighthPages(download = false) {
  fixed8(protocol8, ['docs/external-eighth.md', 'checks/external/eighth-plan.json'])
  if (download) mkdirSync(eighthDir, { recursive: true })
  const decode = new TextDecoder('utf-8', { fatal: true })
  const entries: Entry8[] = []
  for (const { id, url } of plan.sources) {
    const path = eighthDir + '/' + id + '.html'
    const local = existsSync(path)
    if (!local && !download)
      throw Error('資料がありません。npm run external:eighth -- download で取得します。' + id)
    const max = 4 * 1024 * 1024
    async function get() {
      const address = new URL(url)
      assert(address.protocol === 'https:' && address.hostname.endsWith('.jp'))
      const res = await fetch(address, { redirect: 'error', signal: AbortSignal.timeout(30000) })
      if (!res.ok || !res.headers.get('content-type')?.toLowerCase().includes('text/html') || !res.body)
        throw Error('資料を取得できません。' + id + ' HTTP ' + res.status)
      const chunks: Uint8Array[] = []
      let size = 0
      for await (const chunk of res.body) {
        size += chunk.length
        assert(size <= max, id)
        chunks.push(chunk)
      }
      return Buffer.concat(chunks)
    }
    const body = local ? readFileSync(path) : await get()
    assert(body.length <= max, id)
    entries.push(...eighthListing(id, decode.decode(body)))
    if (!local) {
      writeFileSync(path, body, { flag: 'wx', mode: 0o600 })
      await setTimeout(1200)
    }
  }
  return entries
}
async function collect(entries: Entry8[]) {
  const { prior, complete, questions } = await throughFifth()
  const pages6 = await sixthPages(),
    pages7 = await seventhPages()
  const prev6 = sources6.sources.flatMap((s) => sixthListing(s.id, pages6.get(s.id)!))
  const prev7 = sources7.sources.flatMap((s) => seventhListing(s.id, pages7.get(s.id)!))
  verifyPrevious(prev6, sixth.records)
  verifyPrevious(prev7, seventh.records)
  const old = [...prior, ...complete, ...questions, ...prev6, ...prev7]
  const { examples, literals, sources } = await projectTexts(plan.candidate)
  const { records, groups } = sampleEighth(entries, old, [...examples, ...literals], sources)
  const summarize = (list: unknown[]) => ({ count: list.length, sha256: digest(JSON.stringify(list)) })
  return {
    format: 'jp-law-ask-eighth-sample/v1',
    protocol: protocol8,
    candidate: plan.candidate,
    reference: plan.reference,
    comparison: {
      prior: summarize(
        old.map(({ url, listing, question }: { url: string; listing?: string; question: string }) => [
          url,
          listing ?? url,
          question,
        ]),
      ),
      examples: summarize(examples),
      literals: summarize(literals),
      sources: summarize(sources),
    },
    groups,
    records,
  }
}
type Manifest8 = Awaited<ReturnType<typeof collect>>
export function verifyEighth(entries: Entry8[], records: Manifest8['records']) {
  assert.equal(entries.length, records.length)
  return entries.filter(({ question, ...where }, i) => {
    const { status, length, sha256, ...meta } = records[i]
    assert.deepEqual(where, meta)
    assert(question.length === length && digest(question) === sha256, '質問の指紋に差があります。' + where.id)
    return status === 'selected'
  })
}
export async function readEighth(action: 'init' | 'download' | 'history' | 'check' = 'check') {
  const entries = await eighthPages(action === 'download')
  const manifest: Manifest8 =
    action === 'init' ? await collect(entries) : JSON.parse(readFileSync(eighthFile, 'utf8'))
  assert.equal(manifest.protocol, protocol8)
  assert.equal(manifest.candidate, plan.candidate)
  assert.equal(manifest.reference, plan.reference)
  const rows = verifyEighth(entries, manifest.records)
  if (action === 'history')
    assert.deepEqual(await collect(entries), manifest, '比較対象・除外記録が違います。')
  return { manifest, rows }
}
