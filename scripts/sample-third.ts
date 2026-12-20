import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
import { thirdSections, thirdSource, workPages } from '../checks/external/third.ts'
import { thirdDir, thirdFile, readThird, html } from './read-third.ts'
const args = process.argv.slice(2)
const action = args[0] ?? 'check'
if (args.length > 1 || !['init', 'download', 'check', ...thirdSections].includes(action))
  throw Error('download / check / work / tax / family / privacy / road のどれかを指定してください。')

async function fetchPage(key: string, url: string) {
  const path = thirdDir + '/' + key + '.html'
  if (existsSync(path)) return
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) })
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html'))
    throw Error('取得できません。' + url + ' HTTP ' + response.status)
  writeFileSync(path, new Uint8Array(await response.arrayBuffer()), { flag: 'wx' })
  await setTimeout(1300)
}
if (action === 'download') {
  mkdirSync(thirdDir, { recursive: true })
  for (const section of thirdSections) {
    if (section !== 'road') await fetchPage(section, thirdSource(section).url)
  }
  const links = workPages(html('work'))
  for (const [i, url] of links.entries()) await fetchPage('work-' + (i + 1), url)
}
const { manifest, rows } = await readThird(action !== 'init')
if (action === 'init') writeFileSync(thirdFile, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
for (const s of manifest.groups) console.log(s.section, s.selected, '/', s.total, s.sha256)
const part = rows.filter((r) => r.section === action)
if (part.length)
  writeFileSync(
    thirdDir + '/' + action + '.jsonl',
    part.map(({ id, question }) => JSON.stringify({ id, question }) + '\n').join(''),
    { flag: 'wx' },
  )
