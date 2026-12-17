import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'

const paths = [
  'engine.ts',
  'registry.ts',
  'source.ts',
  'receipt.ts',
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
hash.update('data/wages.json\0').update(readFileSync('data/wages.json')).update('\0')
export const engineId = hash.digest('hex')
