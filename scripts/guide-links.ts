import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import links from '../data/guide-links.json' with { type: 'json' }

const target = 'data/guide-links.lock.json'
const online = process.argv.includes('--online')
const update = process.argv.includes('--update')
const stamp = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date())
type Link = { title: string; url: string; sha256: string; bytes: number; checked: string }
const saved: Record<string, Link> = update ? {} : JSON.parse(readFileSync(target, 'utf8'))
function isPublisher(u: URL) {
  return (
    u.protocol === 'https:' &&
    !u.port &&
    (u.hostname.endsWith('.go.jp') ||
      u.hostname === 'www.kyoukaikenpo.or.jp' ||
      u.hostname === 'www.city.taito.lg.jp')
  )
}
const urls = new Set<string>()
for (const [k, l] of Object.entries(links)) {
  const u = new URL(l.url)
  assert.ok(isPublisher(u) && !u.username && !u.password && !u.search)
  assert.ok(l.title.trim() && !urls.has(u.href), k)
  urls.add(u.href)
  if (!update) {
    const row = saved[k]
    assert.equal(l.url, row.url)
    assert.equal(l.title, row.title)
    assert.match(row.sha256, /^[0-9a-f]{64}$/)
    assert.ok(row.bytes > 1000)
    assert.match(row.checked, /^\d{4}-\d\d-\d\d$/)
  }
}
if (online || update) {
  const result: Record<string, Link> = {}
  const rows = Object.entries(links)
  for (let start = 0; start < rows.length; start += 3) {
    await Promise.all(
      rows.slice(start, start + 3).map(async ([k, l]) => {
        const req = await fetch(new URL(l.url), {
          signal: AbortSignal.timeout(30000),
          headers: { 'accept-language': 'ja' },
        })
        assert.ok(req.ok, k + ' HTTP ' + req.status)
        const u = new URL(req.url)
        assert.ok(isPublisher(u))
        const data = Buffer.from(await req.arrayBuffer())
        assert.ok(data.length > 1000 && /html|pdf/i.test(req.headers.get('content-type') || ''))
        result[k] = {
          ...l,
          sha256: createHash('sha256').update(data).digest('hex'),
          bytes: data.length,
          checked: stamp,
        }
        if (!update && result[k].sha256 !== saved[k].sha256) {
          console.error(l.title + '　配信内容の差分を確認してください。')
          process.exitCode = 1
        }
      }),
    )
  }
  if (update)
    writeFileSync(
      target,
      JSON.stringify(Object.fromEntries(rows.map(([k]) => [k, result[k]])), null, 2) + '\n',
    )
} else assert.deepEqual(Object.keys(saved), Object.keys(links))
console.log(
  Object.keys(links).length +
    '件の手続案内の資料' +
    (update
      ? 'のファイル指紋を記録しました。'
      : online
        ? 'を配信元と照合しました。'
        : 'とファイル指紋の対応を確認しました。'),
)
