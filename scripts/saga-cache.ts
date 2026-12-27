import { createHash } from 'node:crypto'

export const sagaTable = 'https://www.police.pref.saga.jp/koutsu/jikoboshi/_6705.html'
// Only this reviewed HTML can be served without the terminal cache comment.
// No HTML, including whitespace at the end of the page, is stripped.
const plain = 'd85677947ff068baced1eddc5f8f03434c9844bf06f3f11480281801fddb3fd8'
const tag = '<!-- cache datetime:YYYY/MM/DD hh:mm:ss, cache file name:koutsu/jikoboshi/_6705.html --> '
export function sagaSize(bytes: number, sha256: string) {
  return bytes === 21665 || (bytes === 21576 && sha256 === plain)
}
export function sagaDelivery(url: string, bytes: Uint8Array) {
  if (url !== sagaTable) return
  if (bytes.byteLength === 21576 && createHash('sha256').update(bytes).digest('hex') === plain)
    return createHash('sha256').update(bytes).update(tag).digest('hex')
  const s = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  const matches = s.match(/<!-- cache datetime:/g)
  if (matches?.length !== 1) return
  const stamp =
    /\n<\/html>\n<!-- cache datetime:(20\d\d\/\d\d\/\d\d \d\d:\d\d:\d\d), cache file name:koutsu\/jikoboshi\/_6705\.html --> $(?![\s\S])/.exec(
      s,
    )?.[1]
  if (!stamp) return
  const iso = stamp.replaceAll('/', '-').replace(' ', 'T')
  const date = Date.parse(iso + 'Z')
  if (!Number.isFinite(date) || new Date(date).toISOString().slice(0, 19) !== iso) return
  const offset = s.lastIndexOf(stamp)
  return createHash('sha256')
    .update(s.slice(0, offset))
    .update('YYYY/MM/DD hh:mm:ss')
    .update(s.slice(offset + stamp.length))
    .digest('hex')
}
