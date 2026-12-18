import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import type { Fingerprint } from './download-diff.ts'
import salaryLock from '../data/salary-sources.lock.json' with { type: 'json' }
import review from '../data/consult-reference-review.json' with { type: 'json' }
import { sources } from '../src/consult/salary/sources.ts'
import { studentSource } from '../src/consult/plan/salary-input.ts'
import { ceremonialSource, loanSource } from '../src/consult/plan/family-transfer.ts'

const known = new Map(review.documents.map((r) => [r.url, r]))
const same = (x: Fingerprint, y: Fingerprint | undefined) =>
  !!y && x.bytes === y.bytes && x.sha256 === y.sha256
const regions = new Map<string, [string, string, boolean]>([
  [sources.local.url, ['<main id="main">', '</main>', true]],
  [sources.credits.url, ['<main id="main">', '</main>', true]],
  [ceremonialSource, ['<h1>', '<div class="contents-feedback">', false]],
  [loanSource, ['<h1>', '<div class="contents-feedback">', false]],
  [studentSource, ['<h1>', '<div class="contents-feedback">', false]],
])

export function validateReview() {
  assert.match(review.reviewedOn, /^\d{4}-\d\d-\d\d$/)
  assert.match(review.faq.observedOn, /^\d{4}-\d\d-\d\d$/)
  assert.ok(review.faq.observedOn > review.reviewedOn)
  const orders = [review.faq.original, review.faq.reviewed, review.faq.observed]
  for (const list of orders)
    assert.deepEqual(list.toSorted(), ['index', 'qakokuhohokenryo', 'qakokuhoshikaku'])
  assert.equal(new Set(orders.map((o) => o.join(','))).size, 3)
  assert.equal(known.size, review.documents.length)
  assert.deepEqual([...known.keys()].sort(), [...regions.keys()].sort())
  for (const page of review.documents) {
    const original = salaryLock.documents.find((r) => r.url === page.url)
    if (page.url === ceremonialSource || page.url === loanSource || page.url === studentSource)
      assert.equal(page.original, undefined)
    else {
      assert.ok(original && page.original && same(original, page.original), page.url)
      assert.equal(page.htmlTitle, original.htmlTitle)
      assert.notEqual(page.full.sha256, original.sha256)
    }
    if (page.original) {
      assert.ok(page.faqObservation)
      assert.equal(page.faqObservation.bytes, page.original.bytes)
      assert.equal(page.full.bytes, page.original.bytes)
      assert.match(page.faqObservation.sha256, /^[0-9a-f]{64}$/)
      assert.equal(new Set([page.original.sha256, page.full.sha256, page.faqObservation.sha256]).size, 3)
    } else assert.equal(page.faqObservation, undefined)
    assert.ok(page.subject && page.title && page.htmlTitle)
    for (const stamp of [page.section, page.full]) {
      assert.match(stamp.sha256, /^[0-9a-f]{64}$/)
      assert.ok(Number.isSafeInteger(stamp.bytes) && stamp.bytes > 0)
    }
    assert.ok(page.section.bytes < page.full.bytes)
  }
}

// The reviewed section is a second fingerprint, never a reason to waive
// the full-response check. Preserve encoding, whitespace and all markup.
export function sectionFingerprint(url: string, data: Buffer): Fingerprint | undefined {
  const spec = regions.get(url)
  if (!spec) return
  const [open, close, includeEnd] = spec
  const start = data.indexOf(open)
  const end = data.indexOf(close)
  if (
    start < 0 ||
    end <= start + Buffer.byteLength(open) ||
    start !== data.lastIndexOf(open) ||
    end !== data.lastIndexOf(close)
  )
    return
  const bytes = data.subarray(start, end + (includeEnd ? Buffer.byteLength(close) : 0))
  return { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') }
}

export function reviewStatus(url: string, full: Fingerprint, section?: Fingerprint, original?: Fingerprint) {
  const page = known.get(url)
  if (!page || (original && (!page.original || !same(page.original, original)))) return 'unreviewed'
  if (!section) return 'missing-section'
  if (!same(page.section, section)) return 'different-section'
  return same(page.full, full) ? 'reviewed' : 'different-wrapper'
}
