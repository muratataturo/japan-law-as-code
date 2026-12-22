import { writeFileSync } from 'node:fs'
import { readSeventh, seventhFile } from './read-seventh.ts'

const args = process.argv.slice(2)
const action = args[0] ?? 'check'
if (
  args.length > 1 ||
  (action !== 'check' && action !== 'download' && action !== 'history' && action !== 'init')
)
  throw Error('download、check または history を指定してください。')
const { manifest, rows } = await readSeventh(action)
if (action === 'init') writeFileSync(seventhFile, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
for (const g of manifest.groups) console.log(g.section, g.selected, '/', g.total, g.sha256)
for (const group of ['work', 'life', 'road']) console.log(group, rows.filter((r) => r.group === group).length)
console.log('合計', rows.length)
