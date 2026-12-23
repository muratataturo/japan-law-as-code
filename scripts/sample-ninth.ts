import { writeFileSync } from 'node:fs'
import { readNinth, ninthFile } from './read-ninth.ts'
import policy from '../checks/external/ninth-policy.json' with { type: 'json' }
const args = process.argv.slice(2)
const mode = args[0] ?? 'check'
if (args.length > 1 || (mode !== 'init' && mode !== 'check' && mode !== 'history' && mode !== 'download'))
  throw Error('check、history または download を指定してください。')
const { manifest, rows } = await readNinth(mode)
if (mode === 'init') writeFileSync(ninthFile, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
for (const s of manifest.groups) console.log(s.section, s.selected, '/', s.total, s.sha256)
for (const side of policy.sides) {
  const list = rows.filter((x) => x.side === side)
  console.log(
    side,
    list.length,
    ...policy.groups.map((k) => k + ' ' + list.filter((x) => x.group === k).length),
  )
}
console.log(
  [...new Set(manifest.records.map((r) => r.status))]
    .map((status) => status + ' ' + manifest.records.filter((r) => r.status === status).length)
    .join('、'),
)
