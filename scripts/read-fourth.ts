import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
import {
  fourthProtocol,
  fourthSource,
  fourthSections,
  cityEntries,
  fourListing,
  cityPage,
  fourthSample,
  type FourthEntry,
} from '../checks/external/fourth.ts'
import plan from '../checks/external/fourth-plan.json' with { type: 'json' }
import { pinnedExamples, historicalQuestions } from './external-history.ts'

export const fourthDir = '.local/external/fourth'
export const fourthFile = 'checks/external/fourth.json'

export function pagePath(url: string) {
  const source = plan.sources.find((s) => s.url === url)
  const file = source ? source.id : 'city-' + cityPage(url).split('/').at(-2)
  return fourthDir + '/' + file + '.html'
}
export async function readFourth(check = true, download = false) {
  const name = 'checks/external/fourth-plan.json'
  assert(
    readFileSync(name).equals(execFileSync('git', ['show', fourthProtocol + ':' + name])),
    '事前計画の指紋が一致しません。',
  )
  if (download) mkdirSync(fourthDir, { recursive: true })
  async function page(url: string) {
    const file = pagePath(url)
    if (!existsSync(file)) {
      if (!download) throw Error('原本を取得してください。npm run external:fourth -- download')
      const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) })
      if (!res.ok || !res.headers.get('content-type')?.includes('text/html'))
        throw Error('目次を取得できません。' + url + ' HTTP ' + res.status)
      const body = new Uint8Array(await res.arrayBuffer())
      new TextDecoder('utf-8', { fatal: true }).decode(body)
      writeFileSync(file, body, { flag: 'wx', mode: 0o600 })
      await setTimeout(1200)
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file))
  }
  const entries: FourthEntry[] = []
  for (const section of fourthSections) {
    const added =
      section === 'city'
        ? await cityEntries(page)
        : fourListing(section, await page(fourthSource(section).url))
    entries.push(...added)
  }
  const prior = historicalQuestions()
  const { examples, sources } = await pinnedExamples(plan.candidate)
  const result = fourthSample(entries, prior, examples, sources)
  if (check)
    assert.deepEqual(
      result.manifest,
      JSON.parse(readFileSync(fourthFile, 'utf8')),
      '第4回の出典・設問・順序・重複判定を確認してください。',
    )
  return result
}
