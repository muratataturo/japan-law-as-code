import {
  parseVolume,
  volumeCounts,
  volumePath,
  type VolumeEntry,
  type ArticleText,
} from '../src/law-volume.ts'
const cache = new Map<string, Promise<ArticleText[]>>()
export async function checkVolume(raw: ArrayBuffer, entry: VolumeEntry) {
  if (raw.byteLength !== entry.bytes) throw Error('本文データの長さが一致しません。')
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', raw)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
  if (hash !== entry.sha256) throw Error('本文データの照合に失敗しました。')
  const rows = parseVolume(new TextDecoder('utf-8', { fatal: true }).decode(raw))
  const counts = volumeCounts(rows)
  if ((Object.keys(counts) as (keyof typeof counts)[]).some((k) => counts[k] !== entry[k]))
    throw Error('収録数が一致しません。')
  return rows
}
export function loadVolume(entry: VolumeEntry) {
  const old = cache.get(entry.sha256)
  if (old) return old
  const request = fetch('./' + volumePath(entry))
    .then(async (r) => {
      if (!r.ok) throw Error('本文を取得できませんでした。')
      return checkVolume(await r.arrayBuffer(), entry)
    })
    .catch((e) => {
      cache.delete(entry.sha256)
      throw e
    })
  cache.set(entry.sha256, request)
  if (cache.size > 6) cache.delete(cache.keys().next().value!)
  return request
}
