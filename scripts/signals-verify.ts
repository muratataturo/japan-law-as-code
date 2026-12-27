import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { speedSource, verifiedDistances, signalDelivery } from '../checks/signal-table.ts'
const res = await fetch(speedSource.url, { redirect: 'error', signal: AbortSignal.timeout(25000) })
assert.ok(res.ok, speedSource.url + ' ' + res.status)
assert.match(res.headers.get('content-type') ?? '', /^text\/html/i)
const bytes = new Uint8Array(await res.arrayBuffer())
const rows = verifiedDistances(bytes)
const kind = signalDelivery(bytes)
console.log(
  {
    identical: 'HTML全体が一致',
    timestamp: '末尾の配信時刻のみ相違。表とそれ以外の全バイトが一致',
    comment: '末尾の配信時刻コメントの有無のみ相違。表とそれ以外の全バイトが一致',
  }[kind],
  bytes.length,
  createHash('sha256').update(bytes).digest('hex'),
)
if (process.argv.includes('--strict')) assert.equal(kind, 'identical', 'HTML全体のハッシュが異なります。')
console.log(speedSource.url)
console.table(
  rows.map(({ speed, one, three, distanceTenths, roundedFinalCm, differenceCm }) => ({
    時速km: speed,
    掲載1秒cm: one,
    掲載3秒cm: three,
    最終丸め3秒cm: roundedFinalCm,
    差cm: differenceCm,
    表示m: (distanceTenths / 10).toFixed(1),
  })),
)
console.log('3秒間に進む距離は小数第1位で全行一致。車間距離の評価は行いません。')
