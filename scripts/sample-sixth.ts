import { writeFileSync } from 'node:fs'
import { readSixth, sixthFile } from './read-sixth.ts'

const args = process.argv.slice(2)
const action = args[0] ?? 'check'
if (args.length > 1 || !['download', 'check', 'init'].includes(action))
  throw Error('download または check を指定してください。')
const { manifest, rows } = await readSixth(action !== 'init', action === 'download')
if (action === 'init') writeFileSync(sixthFile, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
for (const g of manifest.groups) console.log(g.section, g.selected, '/', g.total, g.sha256)
console.log('合計', rows.length, 'うち交通', rows.filter((r) => r.road).length)
