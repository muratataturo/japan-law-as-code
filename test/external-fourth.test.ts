import assert from 'node:assert/strict'
import test from 'node:test'
import {
  cityLinks,
  cityPage,
  fourListing,
  fourthSample,
  fourthSections,
  fourthProtocol,
  type FourthEntry,
} from '../checks/external/fourth.ts'
import manifest from '../checks/external/fourth.json' with { type: 'json' }
import plan from '../checks/external/fourth-plan.json' with { type: 'json' }
import { digest } from '../checks/external/sampling.ts'
import { readFourth, pagePath } from '../scripts/read-fourth.ts'

test('主集計の135件、内訳の交通14件、別枠の正誤8件を重複計上しない', () => {
  assert.equal(manifest.protocol, fourthProtocol)
  assert.equal(manifest.candidate, plan.candidate)
  assert.deepEqual(
    manifest.groups.map((g) => g.section),
    fourthSections,
  )
  const seen = new Set<string>()
  for (const [i, g] of manifest.groups.entries()) {
    assert.equal(g.sha256, digest(JSON.stringify(g.records)))
    assert.equal(g.records.length, plan.sources[i].count)
    assert.equal(g.total, g.records.length)
    assert.equal(g.selected, g.records.filter((r) => r.status === 'selected').length)
    for (const r of g.records) {
      assert.ok(!seen.has(r.id))
      seen.add(r.id)
      assert.equal(r.section, g.section)
      assert.equal(r.owner, plan.sources[i].owner)
      assert.match(r.sha256, /^[a-f0-9]{64}$/)
      assert.deepEqual(
        Object.keys(r).sort(),
        [
          'section',
          'id',
          'owner',
          'url',
          'listing',
          'position',
          'traffic',
          'status',
          'length',
          'sha256',
        ].sort(),
      )
      assert.ok(r.status === 'selected' || plan.exclusions.includes(r.status))
      assert.ok(pagePath(r.listing).startsWith('.local/external/fourth/'))
    }
  }
  const all = manifest.groups.flatMap((g) => g.records)
  const primary = all.filter((r) => r.status === 'selected' && plan.primary.includes(r.section))
  assert.equal(primary.length, 135)
  assert.equal(primary.filter((r) => r.traffic).length, 14)
  assert.equal(all.filter((r) => r.section === 'quiz' && r.status === 'selected').length, 8)
  assert.equal(all.filter((r) => r.status === 'prior-page').length, 16)
  assert.equal(all.filter((r) => r.status === 'reference-page').length, 2)
  assert.equal(all.filter((r) => r.status === 'within-fourth').length, 1)
})

test('目次の外、解答、項目番号、末尾の管理番号を本文に混ぜない', () => {
  const base = plan.sources[1].url
  const link = (href: string, text = '金額は500万円ですか？（FAQID-100・200）d') =>
    '<main>見出し<!-- ▲▲▲ END box ▲▲▲ --><a href="' +
    href +
    '">' +
    text +
    '</a></main><a href="other">別件</a>'
  const article = '1023456/1098765.html'
  assert.deepEqual(cityLinks(base, link(article)), [
    { url: new URL(article, base).href, question: '金額は500万円ですか？' },
  ])
  assert.equal(cityLinks(base, link('1023456/index.html'))[0].question, null)
  for (const href of [
    '//other.invalid/faq/zei/1002291/1000000.html',
    '../index.html',
    article + '?page=2',
    'other',
  ]) {
    assert.throws(() => cityLinks(base, link(href)))
  }
  assert.throws(() => cityPage(new URL(article, base).href))
  assert.throws(() => cityLinks(base, link(article, '本文(FAQID-unknown)')))
  const quiz = Array.from(
    { length: 8 },
    (_, i) => '<h2>Q' + (i + 1) + '　設定の例' + (i + 1) + '。</h2><h3>解答はここ</h3>',
  ).join('')
  assert.equal(fourListing('quiz', quiz)[0].question, '設定の例1。' + plan.quizSuffix)
  assert.throws(() => fourListing('quiz', quiz.replace('Q2', 'Q1')))
  assert.throws(() => fourListing('cycle', '<span class="faq_title_text">空欄</span>'))
})
test('過去、根拠、候補版、今回の間で数字だけ異なる例も除く', () => {
  const base = 'https://example.invalid/'
  const samples = [
    '新しい質問で金額は10万円ですか',
    '年度は2021年ですか',
    '新しい質問で金額は20万円ですか',
    '内部で調べた事柄',
    '短い',
    '収入の上限が30万円の場合',
    '新規の相談を試します',
  ]
  const entries: FourthEntry[] = samples.map((question, i) => ({
    section: 'labour',
    position: i + 1,
    listing: base,
    owner: 'test',
    id: 'labour-' + (i + 1),
    traffic: false,
    url: base + i,
    question,
  }))
  const sort = fourthSample(
    entries,
    [{ url: base + '5#prev', question: '年度は2020年ですか' }],
    ['内部で調べた事柄！'],
    [base + '6?page=1'],
  )
  assert.deepEqual(
    sort.manifest.groups[0].records.map((x) => x.status),
    ['selected', 'prior-text', 'within-fourth', 'internal-text', 'length', 'prior-page', 'reference-page'],
  )
  assert.deepEqual(sort.rows, [entries[0]])
})
test(
  '第4回の原本、Gitで固定した対象版、過去の設問から採用・除外一覧を再現する',
  { skip: process.env.VERIFY_FOURTH !== '1' },
  async () => {
    const { rows } = await readFourth()
    assert.equal(rows.length, 143)
    assert.equal(rows.filter((r) => r.traffic).length, 14)
    assert.ok(rows.every((r) => !r.question.includes('FAQID')))
  },
)
