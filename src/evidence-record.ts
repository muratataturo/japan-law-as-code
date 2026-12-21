import { selectScope } from './evidence-scope.ts'
import type { EvidenceHit } from './evidence-search.ts'
import type { VolumeManifest } from './law-volume.ts'

export function evidenceRecord(
  manifest: VolumeManifest,
  version: string,
  hits: EvidenceHit[],
  group = 'all',
) {
  const scope = selectScope(manifest, group)
  return {
    format: 'jp-law-evidence/v2',
    asOf: manifest.asOf,
    version,
    scope: {
      ...scope.manifest.totals,
      group,
      title: scope.title,
      keys: scope.manifest.entries.map((v) => v.key),
    },
    hits: hits.map((hit, i) => {
      const volume = scope.manifest.entries.find((v) => v.key === hit.key)
      if (!volume) throw Error('収録外の法令です。')
      return {
        rank: i + 1,
        law: volume.title,
        revision: volume.revision,
        sourceSha256: volume.sha256,
        ...hit,
      }
    }),
  }
}
export function sameEvidence(raw: string, expected: ReturnType<typeof evidenceRecord>) {
  try {
    if (raw.length > 128000) return false
    const value: unknown = JSON.parse(raw)
    return JSON.stringify(value) === JSON.stringify(expected)
  } catch {
    return false
  }
}
