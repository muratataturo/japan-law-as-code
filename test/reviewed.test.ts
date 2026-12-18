import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { reviewStatus, sectionFingerprint, validateReview } from '../scripts/reviewed.ts'
import { compareFaqOrders, verifiedFaqOrder } from '../scripts/taito-faq.ts'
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

test('台東区のよくある質問。許すのは3行の並びだけで、ページのどこを1文字変えても3版の比較で検出する', () => {
  const item = (key: string) =>
    '<li class="pagelinkin"><a href="/benri/qa/zeikin/' + key + '.html">案内' + key + '</a></li>'
  const page = (order: string[]) =>
    '<html><main id="main">税率4%</main>\n<div id="lofaq" class="lobgbox">\n<h2><span>よくある質問</span></h2>\n<ul>\n' +
    order.map(item).join('\n') +
    '\n</ul>\n</div><footer>台東区</footer></html>'
  const [a, b, c] = ['index', 'qakokuhoshikaku', 'qakokuhohokenryo']
  const saved = {
    original: stamp(page([b, a, c])),
    full: stamp(page([a, b, c])),
    faqObservation: stamp(page([a, c, b])),
  }
  for (const order of [
    [a, b, c],
    [a, c, b],
    [b, a, c],
    [b, c, a],
    [c, a, b],
    [c, b, a],
  ]) {
    assert.deepEqual(compareFaqOrders(Buffer.from(page(order)), saved), order)
  }
  const now = page([a, c, b])
  const changed = [
    now.replace('税率4', '税率5'),
    now.replace('案内', '通知'),
    now.replace('台東区', '台東市'),
    now.replace('index.html', 'abcde.html'),
    now.replace('<ul>', '<ol>'),
    now.replace('よくある質問', 'よくある疑問'),
    now.replace('</li>\n', '</li> '),
    now.replace('案内index', '<b>案内index</b>'),
    page([a, a, c]),
    page([a, c]),
    page([a, b, c, a]),
    now + now,
    now.replace('</main>', ''),
    now.replace('</ul>', ''),
  ]
  for (const text of changed) assert.equal(compareFaqOrders(Buffer.from(text), saved), undefined)
  for (const key of ['original', 'full', 'faqObservation'] as const) {
    for (const bad of [
      { ...saved[key], bytes: 1 },
      { ...saved[key], sha256: '0'.repeat(64) },
    ])
      assert.equal(compareFaqOrders(Buffer.from(now), { ...saved, [key]: bad }), undefined)
  }
  const doc = review.documents[0]
  assert.equal(verifiedFaqOrder(doc.url, Buffer.from(now), doc.section), undefined)
  assert.equal(verifiedFaqOrder(doc.url, Buffer.from(now), undefined), undefined)
  assert.equal(verifiedFaqOrder(loanSource, Buffer.from(now), doc.section), undefined)
  assert.equal(verifiedFaqOrder('https://example.org/', Buffer.from(now), doc.section), undefined)
})
