import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
import plan from '../checks/external/fifth-plan.json' with { type: 'json' }

export const protocol5 = 'ec4a1ae74621fa14aa4370cdf6ad1e5760ae602f'
export const fifthDir = '.local/external/fifth'

// Only use the committed, enumerated source list. Never open answer links.
export async function fifthPages(download = false) {
  const path = 'checks/external/fifth-plan.json'
  assert(
    readFileSync(path).equals(execFileSync('git', ['show', protocol5 + ':' + path])),
    '第5回の事前計画の指紋が異なります。',
  )
  if (download) mkdirSync(fifthDir, { recursive: true })
  const pages = new Map<string, string>()
  const decode = new TextDecoder('utf-8', { fatal: true })
  for (const s of plan.sources) {
    const many = s.url.includes('{n}')
    for (let n = 1; n <= (many ? s.count : 1); n++) {
      const file = fifthDir + '/' + s.id + (many ? '-' + n : '') + '.html'
      const url = s.url.replace('{n}', String(n))
      if (!existsSync(file)) {
        if (!download) throw Error('原本がありません。npm run external:fifth -- download')
        const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) })
        if (!response.ok || !response.headers.get('content-type')?.includes('text/html'))
          throw Error('設問を取得できません。' + s.id + ' HTTP ' + response.status)
        const body = new Uint8Array(await response.arrayBuffer())
        decode.decode(body)
        writeFileSync(file, body, { mode: 0o600, flag: 'wx' })
        await setTimeout(1200)
      }
      pages.set(url, decode.decode(readFileSync(file)))
    }
  }
  return pages
}
