import type { EvidenceHit } from './evidence-search.ts'
import type { VolumeManifest } from './law-volume.ts'

export function evidenceRecord(manifest: VolumeManifest, version: string, hits: EvidenceHit[]) {
  return {
    format: 'jp-law-evidence/v1',
    asOf: manifest.asOf,
    version,
    scope: manifest.totals,
    hits: hits.map((hit, i) => {
      const volume = manifest.entries.find((v) => v.key === hit.key)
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
