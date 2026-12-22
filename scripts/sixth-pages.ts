import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
import { digest } from '../checks/external/sampling.ts'
import plan from '../checks/external/sixth-plan.json' with { type: 'json' }

export const protocol6 = '8895cccff80f9778c661e24060b7729ce0479bb5'
export const sixthDir = '.local/external/sixth'
export const pdfHashes: Record<string, string> = {
  hyogo: '3272f0bdcf588660149f653ff51a688f1985fe148b63dd28bf47c17511bcf642',
  ish1: '7092b32c6d656725558c2dc2c9fe5e213ace3ea3569c67e06a658aad6c930a4a',
  ish2: 'c6ea7e7584546df34e7694e420305d6c53534ba13ea12292d6356d07dad2f492',
  ish3: '65b06a761f06bc44f2cc5a161f24a603da699e9d0db5466f2f60d0abd061e11f',
  ish4: 'b8f489c71682b0425bdf24cf3773a816dcfd829100379dd0651416883d30a58b',
  saitama: '9ffadfcc7a38d55d32bc2ff57919a4ac7ed20e519f225e41eefe9f8849f46e5b',
  tottori: 'd2bd218f74dcb0e637ff83f0875ff6c0b48be73fe7878b494806e2501c3943f8',
}

export function verifyPDF(id: string, bytes: Buffer) {
  if (
    !Object.hasOwn(pdfHashes, id) ||
    bytes.subarray(0, 5).toString() !== '%PDF-' ||
    digest(bytes) !== pdfHashes[id]
  )
    throw Error('PDFの指紋が違います。抽出を中止しました。' + id)
}

export async function sixthPages(download = false) {
  for (const path of ['checks/external/sixth-plan.json', 'docs/external-sixth.md']) {
    assert(
      readFileSync(path).equals(execFileSync('git', ['show', protocol6 + ':' + path])),
      '第6回の事前計画の指紋が異なります。' + path,
    )
  }
  if (download) mkdirSync(sixthDir, { recursive: true })
  const pages = new Map<string, string>()
  const decode = new TextDecoder('utf-8', { fatal: true })
  for (const s of plan.sources) {
    const path = sixthDir + '/' + s.id + (s.pages ? '.pdf' : '.html')
    // No redirects, answer pages, cookies or uploads. Never replace a saved original.
    const saved = existsSync(path)
    if (!saved && !download) throw Error('原本がありません。npm run external:sixth -- download')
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
    if (s.pages) verifyPDF(s.id, body)
    const text = s.pages
      ? execFileSync('pdftotext', ['-bbox-layout', '-f', '1', '-l', String(s.pages), '-', '-'], {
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
