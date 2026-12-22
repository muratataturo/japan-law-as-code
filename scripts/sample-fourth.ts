import { writeFileSync } from 'node:fs'
import { readFourth, fourthFile } from './read-fourth.ts'

const args = process.argv.slice(2)
const action = args[0] ?? 'check'
if (args.length > 1 || !['download', 'check', 'init'].includes(action))
  throw Error('download または check を指定してください。')
const { manifest, rows } = await readFourth(action !== 'init', action === 'download')
if (action === 'init') writeFileSync(fourthFile, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
for (const s of manifest.groups) console.log(s.section, s.selected, '/', s.total, s.sha256)
console.log('交通の内訳', rows.filter((r) => r.traffic).length)
