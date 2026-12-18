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
export function compareDownload(stored: Fingerprint, live: Fingerprint, stripped?: Fingerprint) {
  const same = (candidate: Fingerprint) =>
    candidate.sha256 === stored.sha256 && candidate.bytes === stored.bytes
  if (same(live)) return 'identical'
  if (stripped && same(stripped)) return 'trailing-script'
  return 'changed'
}
