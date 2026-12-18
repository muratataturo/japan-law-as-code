import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { reviewStatus, sectionFingerprint, validateReview } from '../scripts/reviewed.ts'
import review from '../data/consult-reference-review.json' with { type: 'json' }
import salary from '../data/salary-sources.lock.json' with { type: 'json' }
import { sources } from '../src/consult/salary/sources.ts'
import { studentSource } from '../src/consult/plan/salary-input.ts'
import { ceremonialSource, loanSource } from '../src/consult/plan/family-transfer.ts'

const stamp = (text: string) => ({
  bytes: Buffer.byteLength(text),
  sha256: createHash('sha256').update(text).digest('hex'),
})
test('再確認したHTMLのURL・初回・再確認時の全体と本文を個別に照合し、条件が欠けたら通さない', () => {
  validateReview()
  assert.deepEqual(
    review.documents.map((x) => x.url),
    [sources.local.url, sources.credits.url, ceremonialSource, loanSource, studentSource],
  )
  for (const doc of review.documents) {
    const { url, full, section, original } = doc
    assert.equal(reviewStatus(url, full, section, original), 'reviewed')
    if (original) {
      const expected = salary.documents.find((x) => x.url === url)!
      assert.equal(reviewStatus(url, full, section, expected), 'reviewed')
      assert.equal(reviewStatus(url, full, section, { ...expected, sha256: full.sha256 }), 'unreviewed')
      assert.notEqual(full.sha256, expected.sha256)
    } else assert.equal(reviewStatus(url, full, section, full), 'unreviewed')
    assert.equal(reviewStatus(url, full, undefined, original), 'missing-section')
    assert.equal(
      reviewStatus(url, { ...full, bytes: full.bytes - 1 }, section, original),
      'different-wrapper',
    )
    assert.equal(
      reviewStatus(url, { ...full, sha256: section.sha256 }, section, original),
      'different-wrapper',
    )
    assert.equal(reviewStatus(url, full, { ...section, sha256: full.sha256 }, original), 'different-section')
    assert.equal(reviewStatus(url + '?a', full, section, original), 'unreviewed')
  }
})

test('台東区のmain領域と国税庁の本文を元のバイト列で抽出する。部分取得、重複や欠落を拒否する', () => {
  const main = '<main id="main">資料\r\n<b>税率</b></main>'
  const run = (s: string, url = sources.local.url as string) => sectionFingerprint(url, Buffer.from(s))
  assert.deepEqual(run('<html>' + main + '</html>'), stamp(main))
  assert.deepEqual(run('前' + main + '後', sources.credits.url), stamp(main))
  assert.notDeepEqual(run(main.replace('\r', '')), stamp(main))
  assert.notDeepEqual(run(main.replace('率', '額')), stamp(main))
  for (const bad of [
    main + main,
    main + '</main>',
    main.slice(0, -1),
    main.slice(2),
    '<main id="main"></main>',
    '',
  ])
    assert.equal(run(bad), undefined)
  assert.equal(run(main, ceremonialSource), undefined)
  assert.equal(run(main, 'https://example.com/'), undefined)
  const paragraph = '<h1>説明</h1>\r\n<p>ご案内</p>'
  const end = '<div class="contents-feedback">'
  assert.deepEqual(run('前' + paragraph + end + '後', ceremonialSource), stamp(paragraph))
  assert.deepEqual(run('前' + paragraph + end + '後', loanSource), stamp(paragraph))
  assert.deepEqual(run('前' + paragraph + end + '後', studentSource), stamp(paragraph))
  assert.equal(run(paragraph, ceremonialSource), undefined)
  assert.equal(run(paragraph + paragraph + end, ceremonialSource), undefined)
})
