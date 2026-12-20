import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { parseCatalog } from '../../src/catalog.ts'
import type { VolumeManifest } from '../../src/law-volume.ts'
import plan from './plan.json' with { type: 'json' }

export const sha = (raw: Uint8Array | string) => createHash('sha256').update(raw).digest('hex')
export const inputs = ['selection.json', 'law_list.json'] as const
export type Input = (typeof inputs)[number]
export const urlFor = (input: Input) =>
  `https://raw.githubusercontent.com/${plan.dataset.repo}/${plan.dataset.revision}/data/${input}`
export function verifyInput(input: Input, bytes: Uint8Array) {
  assert.equal(sha(bytes), plan.dataset.files[input], input + ' が固定した原本と一致しません。')
}
export function lawKeys(source: Uint8Array, manifest: Uint8Array, catalog: Uint8Array) {
  verifyInput('law_list.json', source)
  assert.equal(sha(manifest), plan.baseManifestSha256)
  assert.equal(sha(catalog), plan.catalogSha256)
  const decode = (bytes: Uint8Array) => new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  const links: unknown = JSON.parse(decode(source))
  const volumes = (JSON.parse(decode(manifest)) as VolumeManifest).entries
  const entries = parseCatalog(decode(catalog))
  assert.ok(Array.isArray(links) && links.length === 24)
  const ids = links.flatMap(({ url }) => {
    const m = /^https:\/\/laws\.e-gov\.go\.jp\/law\/([A-Z0-9]+)$/.exec(url)
    return m ? [m[1]] : []
  })
  assert.equal(ids.length, 13)
  assert.equal(new Set(ids).size, ids.length)
  assert.equal(volumes.length, plan.sets.base)
  const existing = new Set(volumes.map((v) => v.id))
  const addition = ids.filter((id) => !existing.has(id))
  assert.deepEqual(addition, Object.values(plan.newLaws))
  assert.equal(existing.size + addition.length, plan.sets.expanded)
  return ids.map((id) => {
    const matches = entries.filter((row) => row[0] === id)
    assert.equal(matches.length, 1, id)
    const [, title, , , , revision] = matches[0]
    assert.ok(revision.startsWith(id + '_'))
    return { id, title, revision, added: !existing.has(id) }
  })
}
