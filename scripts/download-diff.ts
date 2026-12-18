import { createHash } from 'node:crypto'
export type Fingerprint = { bytes: number; sha256: string }

// Diagnostic only. Work on bytes so that the rest of the response, including
// whitespace, original character encoding and the closing tags, must match.
export function withoutTrailingScript(bytes: Buffer): Fingerprint | undefined {
  const encoded = bytes.toString('latin1')
  const extra =
    /<script type="text\/javascript" src="\/[^"<>\s]+" async><\/script>(?=<\/body>\s*<\/html>\s*$)/i.exec(
      encoded,
    )
  if (!extra) return
  const hash = createHash('sha256')
  hash.update(bytes.subarray(0, extra.index))
  hash.update(bytes.subarray(extra.index + extra[0].length))
  return { bytes: bytes.length - extra[0].length, sha256: hash.digest('hex') }
}

// Two observed renderings of the ministry's A–D examples. Recreate only the
// known directives and nonbreaking-space spelling. Preserve all other bytes.
export const conversionPage =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html'
export function restoreWageTemplate(url: string, bytes: Buffer): Fingerprint | undefined {
  if (url !== conversionPage) return
  const html = bytes.toString('latin1')
  const gap = '<!--\r\n\r\n-->'
  const br = '<!---->'
  const space = '&#160;'
  if (
    !html.startsWith(gap) ||
    html.split(gap).length !== 7 ||
    html.split(br).length !== 6 ||
    html.split(space).length !== 2
  )
    return
  const restored = html
    .replace(
      gap,
      '<!--\r\n<?xml version="1.0" encoding="UTF-8"?>\r\n<?ra-page viewport="auto" image-convert="no" g="SP" ?>\r\n-->',
    )
    .replaceAll(gap, '<!--\r\n<?ra g="!MB" line="*"?>\r\n-->')
    .replaceAll(br, '<!--\r\n<?ra break?>\r\n-->')
    .replace(space, '&nbsp;')
  const raw = Buffer.from(restored, 'latin1')
  return { bytes: raw.length, sha256: createHash('sha256').update(raw).digest('hex') }
}

export function compareDownload(
  stored: Fingerprint,
  live: Fingerprint,
  stripped?: Fingerprint,
  restored?: Fingerprint,
) {
  const same = (candidate: Fingerprint) =>
    candidate.sha256 === stored.sha256 && candidate.bytes === stored.bytes
  if (same(live)) return 'identical'
  if (stripped && same(stripped)) return 'trailing-script'
  if (restored && same(restored)) return 'wage-template'
  return 'changed'
}
