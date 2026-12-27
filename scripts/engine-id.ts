import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'

const paths = [
  'engine.ts',
  'registry.ts',
  'source.ts',
  'receipt.ts',
  'traffic-grid.ts',
  ...readdirSync('src/rules')
    .filter((x) => x.endsWith('.ts'))
    .map((x) => 'rules/' + x),
]
const hash = createHash('sha256')
for (const path of paths.sort())
  hash
    .update(path + '\0')
    .update(readFileSync('src/' + path))
    .update('\0')
for (const path of ['data/traffic-tables.json', 'checks/traffic-tables.json'])
  hash
    .update(path + '\0')
    .update(readFileSync(path))
    .update('\0')
hash.update('data/parking-table.json\0').update(readFileSync('data/parking-table.json')).update('\0')
hash.update('data/garage-tables.json\0').update(readFileSync('data/garage-tables.json')).update('\0')
hash.update('data/wages.json\0').update(readFileSync('data/wages.json')).update('\0')
hash.update('data/family-transition.json\0').update(readFileSync('data/family-transition.json')).update('\0')
export const engineId = hash.digest('hex')

// Version composed calculations separately so archives for a single rule keep their identity.
const consult = createHash('sha256')
for (const path of [
  'src/consult/plan/record.ts',
  'src/consult/plan/share.ts',
  'src/consult/plan/expense-comparison.ts',
  'src/consult/plan/visitor-summary.ts',
  'src/consult/salary/model.ts',
  'src/consult/salary/tax.ts',
  'src/consult/salary/sources.ts',
  'data/salary-sources.lock.json',
])
  consult
    .update(path + '\0')
    .update(readFileSync(path))
    .update('\0')
export const consultId = consult.digest('hex')

// The search index and the displayed evidence are versioned independently
// of the decision engine. The manifest binds each volume to its exact text.
const evidence = createHash('sha256')
for (const path of [
  'src/evidence-search.ts',
  'src/evidence-scope.ts',
  'src/law-aliases.ts',
  'src/evidence-record.ts',
  'src/article-number.ts',
  'src/law-volume.ts',
  'data/articles.lock.json',
])
  evidence
    .update(path + '\0')
    .update(readFileSync(path))
    .update('\0')
export const evidenceId = evidence.digest('hex')
