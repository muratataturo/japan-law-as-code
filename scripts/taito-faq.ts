import { createHash } from 'node:crypto'
import type { Fingerprint } from './download-diff.ts'
import review from '../data/consult-reference-review.json' with { type: 'json' }

type Stamps = {
  original: Fingerprint
  full: Fingerprint
  faqObservation: Fingerprint
}
const heading = '<div id="lofaq" class="lobgbox">\n<h2><span>よくある質問</span></h2>\n<ul>\n'
const row =
  /^<li class="pagelinkin"><a href="\/benri\/qa\/zeikin\/(index|qakokuhoshikaku|qakokuhohokenryo)\.html">[^<>\r\n]+<\/a><\/li>$/

// Reorder only the three complete FAQ rows of the tax sidebar. Latin-1
// provides a byte-to-codepoint bijection. Never re-encode Japanese as text,
// drop a row, sort HTML in general, or remove content during comparison.
export function compareFaqOrders(bytes: Buffer, stamps: Stamps) {
  const at = bytes.indexOf(heading)
  const main = bytes.indexOf('</main>')
  if (main < 0 || at < main + 7 || at !== bytes.lastIndexOf(heading)) return
  const first = at + Buffer.byteLength(heading)
  const end = bytes.indexOf('</ul>', first)
  if (end <= first || bytes[end - 1] !== 10) return
  const lines = bytes
    .subarray(first, end - 1)
    .toString('latin1')
    .split('\n')
  if (lines.length !== 3) return
  const byName = new Map<string, string>()
  for (const line of lines) {
    const hit = row.exec(line)
    if (!hit || byName.has(hit[1])) return
    byName.set(hit[1], line)
  }
  function matches(order: string[], expected: Fingerprint) {
    if (
      bytes.length !== expected.bytes ||
      order.length !== 3 ||
      new Set(order).size !== 3 ||
      order.some((k) => !byName.has(k))
    )
      return false
    const block = order.map((k) => byName.get(k)).join('\n') + '\n'
    const sha256 = createHash('sha256')
      .update(bytes.subarray(0, first))
      .update(block, 'latin1')
      .update(bytes.subarray(end))
      .digest('hex')
    return sha256 === expected.sha256
  }
  if (
    matches(review.faq.original, stamps.original) &&
    matches(review.faq.reviewed, stamps.full) &&
    matches(review.faq.observed, stamps.faqObservation)
  )
    return [...byName.keys()]
}

export function verifiedFaqOrder(url: string, bytes: Buffer, section: Fingerprint | undefined) {
  const doc = review.documents.find((r) => r.url === url)
  if (
    !doc?.original ||
    !doc.faqObservation ||
    !section ||
    section.bytes !== doc.section.bytes ||
    section.sha256 !== doc.section.sha256
  )
    return
  return compareFaqOrders(bytes, {
    original: doc.original,
    full: doc.full,
    faqObservation: doc.faqObservation,
  })
}
