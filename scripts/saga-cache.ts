import { createHash } from 'node:crypto'

export const sagaTable = 'https://www.police.pref.saga.jp/koutsu/jikoboshi/_6705.html'
// This single HTML document ends in a CMS comment after </html>.
// Keep every byte, including whitespace, the file path and the rest of the
// comment. Only a calendar timestamp at that exact location is variable.
export function sagaDelivery(url: string, bytes: Uint8Array) {
  if (url !== sagaTable) return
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
