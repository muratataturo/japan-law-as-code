import assert from 'node:assert/strict'
import { taitoImages, checkTaitoModel, checkTaitoFigure } from '../checks/taito-city.ts'

// Five public figures only. Never send household information to the city.
for (const [index, figure] of taitoImages.entries()) {
  const result = await fetch(figure.url, { redirect: 'error', signal: AbortSignal.timeout(25000) })
  assert.ok(result.ok, figure.url + ' ' + result.status)
  assert.match(result.headers.get('content-type') ?? '', /^image\/png/i)
  checkTaitoFigure(index, new Uint8Array(await result.arrayBuffer()))
  console.log('公表図と保存したSHA-256が一致', figure.url)
}
const result = checkTaitoModel()
console.table(result.rows)
console.log('台東区の公表例と一致。世帯年額', result.annual, '円')
