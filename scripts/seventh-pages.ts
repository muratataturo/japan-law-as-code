import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
import { digest } from '../checks/external/sampling.ts'
import plan from '../checks/external/seventh-plan.json' with { type: 'json' }

export const protocol7 = '72b0419a297505abe0904e040b03261b8bea3b0c'
export const seventhDir = '.local/external/seventh'
export const pdfHashes: Record<string, string> = {
  nursing: 'c07a2060cc5b939da736372ba20e281c3bfdf15826118d9bffd57e87bec7969e',
  hyo: 'fc51e87ac38f1caafd6cb921e3ec7c07e76a2c65c9d55dac0778ffa959b72da7',
}

export function verifyPDF(id: string, bytes: Buffer) {
  if (
    !Object.hasOwn(pdfHashes, id) ||
    bytes.subarray(0, 5).toString() !== '%PDF-' ||
    digest(bytes) !== pdfHashes[id]
  )
    throw Error('PDFの指紋が違います。抽出を中止しました。' + id)
}

export async function seventhPages(download = false) {
  for (const path of ['checks/external/seventh-plan.json', 'docs/external-seventh.md']) {
    assert(
      readFileSync(path).equals(execFileSync('git', ['show', protocol7 + ':' + path])),
      '第7回の事前計画の指紋が異なります。' + path,
    )
  }
  if (download) mkdirSync(seventhDir, { recursive: true })
  const pages = new Map<string, string>()
  const decode = new TextDecoder('utf-8', { fatal: true })
  for (const s of plan.sources) {
    const path = seventhDir + '/' + s.id + (s.pages ? '.pdf' : '.html')
    // No redirects, answer pages, cookies or uploads. Never replace a saved original.
    const saved = existsSync(path)
    if (!saved && !download) throw Error('原本がありません。npm run external:seventh -- download')
    async function get() {
      const res = await fetch(s.url, { redirect: 'error', signal: AbortSignal.timeout(30000) })
      if (
        !res.ok ||
        !res.headers
          .get('content-type')
          ?.toLowerCase()
          .includes(s.pages ? 'application/pdf' : 'text/html')
      )
        throw Error('設問を取得できません。' + s.id + ' HTTP ' + res.status)
      return Buffer.from(await res.arrayBuffer())
    }
    const body = saved ? readFileSync(path) : await get()
    if (body.length > 4 * 1024 * 1024) throw Error('原本の容量が想定を超えています。' + s.id)
    if (s.pages) verifyPDF(s.id, body)
    const text = s.pages
      ? execFileSync('pdftotext', ['-layout', '-', '-'], {
          input: body,
          encoding: 'utf8',
          timeout: 15000,
          maxBuffer: 4 * 1024 * 1024,
        })
      : decode.decode(body)
    if (!saved) {
      writeFileSync(path, body, { mode: 0o600, flag: 'wx' })
      await setTimeout(1200)
    }
    pages.set(s.id, text)
  }
  return pages
}
