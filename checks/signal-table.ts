import { sagaDelivery, sagaSize } from '../scripts/saga-cache.ts'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import sources from '../data/references.lock.json' with { type: 'json' }
import { distancePage } from '../src/examples/manoeuvres.ts'
import { decide } from '../src/registry.ts'
export const speedSource = sources.documents.find((s) => s.url === distancePage.url)!

// Centimetres, read at the precision printed in the prefecture's table.
// This checks the published distances only. It never assesses a safe interval.
const data = [
  { speed: 40, one: 1111, three: 3333, distanceTenths: 333 },
  { speed: 50, one: 1389, three: 4167, distanceTenths: 417 },
  { speed: 60, one: 1667, three: 5001, distanceTenths: 500 },
]
export function checkSignalTable(html: string) {
  const tables = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)]
    .map(([, table]) =>
      [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(([, tr]) =>
        [...tr.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(([, s]) =>
          s
            .replace(/<[^>]+>/g, '')
            .normalize('NFKC')
            .replace(/\s+/g, ''),
        ),
      ),
    )
    .filter((t) => t[0]?.[0] === '進行速度')
  assert.equal(tables.length, 1)
  const [labels, ...rows] = tables[0]
  assert.deepEqual(labels, ['進行速度', '1秒間に進む距離', '3秒間に進む距離(安全な車間距離)'])
  assert.equal(rows.length, data.length)
  function number(cm: number) {
    return Math.floor(cm / 100) + '.' + String(cm % 100).padStart(2, '0') + 'm'
  }
  return data.map(({ speed, one, three, distanceTenths }, i) => {
    assert.deepEqual(rows[i], [speed + 'km/h', number(one), number(three)])
    assert.equal(one * 3, three)
    const d = decide('sigscale', { signalSpeed: speed })
    assert.equal(d.status, 'calculated')
    assert.equal(d.values.distanceTenths, distanceTenths)
    assert.equal(Math.floor((three + 5) / 10), distanceTenths)
    const roundedFinalCm = Math.round((speed * 300000) / 3600)
    return { speed, one, three, distanceTenths, roundedFinalCm, differenceCm: three - roundedFinalCm }
  })
}
export function signalDelivery(bytes: Uint8Array) {
  const raw = createHash('sha256').update(bytes).digest('hex')
  assert.ok(sagaSize(bytes.byteLength, raw), '佐賀県警のページのサイズか原本が変わりました。')
  if (bytes.byteLength === speedSource.bytes && raw === speedSource.sha256) return 'identical'
  const digest = sagaDelivery(speedSource.url, bytes)
  assert.ok(
    digest && digest === speedSource.deliverySha256,
    '佐賀県警の表があるページに末尾の配信時刻コメント以外の変更があります。',
  )
  return bytes.byteLength === speedSource.bytes ? 'timestamp' : 'comment'
}
export function verifiedDistances(bytes: Uint8Array) {
  signalDelivery(bytes)
  return checkSignalTable(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
}
