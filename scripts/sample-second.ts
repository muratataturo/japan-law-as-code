import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { secondSections, secondSources } from '../checks/external/second.ts'
import { readSecond, archive, secondFile } from './read-second.ts'

const args = process.argv.slice(2)
const action = args[0] ?? 'check'
const actions: string[] = ['init', 'check', 'download', ...secondSections]
if (args.length > 1 || !actions.includes(action))
  throw Error('download / check / reserve / work / bicycle のいずれかを指定してください。')
if (action === 'download') {
  mkdirSync(archive, { recursive: true })
  for (const page of secondSources) {
    const path = archive + '/' + page.key + '.html'
    if (existsSync(path)) continue
    const response = await fetch(page.url, { redirect: 'error', signal: AbortSignal.timeout(45000) })
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html'))
      throw Error('取得できません。 ' + page.url + ' HTTP ' + response.status)
    writeFileSync(path, new Uint8Array(await response.arrayBuffer()), { flag: 'wx' })
  }
}
const { plan, rows } = readSecond(action !== 'init')
if (action === 'init') writeFileSync(secondFile, JSON.stringify(plan, null, 2) + '\n', { flag: 'wx' })
for (const g of plan.groups) console.log(g.section, g.size, g.sha256)
const part = rows.filter((r) => r.section === action)
if (part.length) {
  const path = archive + '/' + action + '.jsonl'
  // No answer, prediction, label or other subset in the file for review.
  writeFileSync(
    path,
    part.map(({ id, question }) => JSON.stringify({ id, question, expected: null }) + '\n').join(''),
    { flag: 'wx' },
  )
  console.log(path)
}
