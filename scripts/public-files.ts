import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { examples } from '../src/examples/index.ts'
import { engineId } from './engine-id.ts'
import matrix from '../checks/matrix.json' with { type: 'json' }
import lock from '../data/sources.lock.json' with { type: 'json' }
import volumes from '../data/articles.lock.json' with { type: 'json' }
import { volumePath } from '../src/law-volume.ts'

export const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
export const version = {
  format: 'jp-law-site/v1',
  commit,
  asOf: lock.asOf,
  engine: engineId,
  ledger: lock.provisionsSha256,
  catalog: lock.catalogSha256,
  examples: examples.length,
  exampleDigest: matrix.exampleDigest,
}
export const jsonBytes = (data: unknown) => Buffer.from(JSON.stringify(data, null, 2) + '\n')
export function bundleFiles() {
  const output = new Map<string, Buffer>()
  for (const path of [
    'data/catalog.jsonl',
    'data/articles.lock.json',
    'data/parking-table.json',
    'data/garage-tables.json',
    'data/traffic-tables.json',
    'data/wages.json',
    'data/sources.lock.json',
    'data/references.lock.json',
    'data/salary-sources.lock.json',
    'data/provisions.json',
    'data/family-transition.json',
    'checks/matrix.json',
    'checks/mutations.json',
    'checks/classifier.json',
    'proofs/results.json',
    'proofs/salary-results.json',
  ])
    output.set('data/' + path.split('/').at(-1), readFileSync(path))
  output.set('data/traffic-comparison.json', readFileSync('checks/traffic-tables.json'))
  for (const volume of volumes.entries) {
    const path = volumePath(volume)
    output.set(path, readFileSync(path))
  }
  output.set('data/examples.json', jsonBytes(examples))
  output.set('data/version.json', jsonBytes(version))
  return output
}
