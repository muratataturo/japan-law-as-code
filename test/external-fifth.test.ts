import assert from 'node:assert/strict'
import test from 'node:test'
import { fifthListing, fifthSections, sampleFifth, type Entry5 } from '../checks/external/fifth.ts'
import plan from '../checks/external/fifth-plan.json' with { type: 'json' }
import sample from '../checks/external/fifth.json' with { type: 'json' }
import { digest } from '../checks/external/sampling.ts'
import { readFifth } from '../scripts/read-fifth.ts'

test('第5回の相談40件と交通28件を別集計。除外1件を含め掲載順と指紋を照合する', () => {
  assert.equal(sample.candidate, plan.candidate)
  assert.equal(sample.reference, plan.reference)
  assert.deepEqual(
    plan.sources.map((s) => s.id),
    fifthSections,
  )
  assert.deepEqual([...plan.primary, ...plan.road], fifthSections)
  assert.equal(sample.pages, 16)
  assert.deepEqual(sample.comparison, { prior: 3543, examples: 1208, sources: 417 })
  assert.equal(sample.records.length, 69)
  assert.equal(new Set(sample.records.map((r) => r.id)).size, 69)
  assert.deepEqual(
    sample.records.filter((r) => r.status !== 'selected').map((r) => [r.id, r.status]),
    [['saitama-6', 'within-fifth']],
  )
  for (const [i, s] of plan.sources.entries()) {
    const rows = sample.records.filter((x) => x.section === s.id)
    assert.equal(rows.length, s.count)
    assert.deepEqual(sample.groups[i], {
      section: s.id,
      total: s.count,
      selected: rows.filter((r) => r.status === 'selected').length,
      sha256: digest(JSON.stringify(rows)),
    })
    for (const [index, r] of rows.entries()) {
      assert.equal(r.id, s.id + '-' + (index + 1))
      assert.equal(r.position, index + 1)
      assert.equal(r.road, plan.road.includes(s.id))
      assert.match(r.sha256, /^[0-9a-f]{64}$/)
      assert(!('question' in r))
      assert.equal(new URL(r.url).origin, new URL(s.url).origin)
    }
  }
  const selected = sample.records.filter((r) => r.status === 'selected')
  assert.equal(selected.filter((r) => r.road).length, 28)
  assert.equal(selected.filter((r) => !r.road).length, 40)
})

test('図、答え、操作説明を混ぜず、標識の記述問題には正誤を尋ねる文を付けない', () => {
  const url = plan.sources.find((s) => s.id === 'adult')!.url
  const html = Array.from(
    { length: 6 },
    (_, i) =>
      `<h3><a id="kotsu_q_o${i + 1}">問題${i + 1}</a></h3><p class="imageright"><img alt="答え" src="private.png"></p><p><p>標識の設問${i + 1}。${i === 4 ? '' : '答えを「○」か「&times;」で選んでね！'}</p></p><div class="articleall2"><p>答えがここにあります</p></div>`,
  ).join('')
  const extract = (s: string) => fifthListing('adult', new Map([[url, s]]))
  assert.deepEqual(
    extract(html).map((r) => r.question),
    Array.from({ length: 6 }, (_, i) => '標識の設問' + (i + 1) + '。' + (i === 4 ? '' : plan.suffix)),
  )
  assert.throws(() => extract(html.replace('問題1', '問題2')))
  assert.throws(() => extract(html.replace('kotsu_q_o3', 'other')))
  assert.throws(() => extract(html.replace('標識の設問', '<script>値</script>')))
  assert.throws(() => extract(html.replaceAll('標識', '違う言葉')))
})

test('正誤の定型句を付ける前後、別目次、過去の例、根拠との重複を検出する', () => {
  const a = '道路の幅が７メートルのとき'
  const row = (id: string, question: string): Entry5 => ({
    id,
    question,
    owner: '試験',
    road: true,
    section: 'teen',
    url: 'https://example.org/q/' + id,
    listing: 'https://example.org/list/' + id,
    position: 1,
  })
  const results = sampleFifth(
    [
      row('a', a + plan.suffix),
      row('b', '道路の幅が5メートルのとき'),
      row('c', '信号のない交差点'),
      row('d', '届出の期限はいつ'),
      row('e', '通行人がいるとき'),
      row('f', '道。' + plan.suffix),
      row('g', '交差点の手前' + plan.suffix),
      row('h', '別の人の質問'),
    ],
    [
      { url: 'https://example.org/list/c/index.html?x', question: '届出の期限はいつ' + plan.suffix },
      { url: 'https://example.org/old', question: '交差点の手前' },
    ],
    ['通行人がいるとき' + plan.suffix],
    ['https://example.org/q/h#section'],
  )
  assert.deepEqual(
    results.records.map((r) => r.status),
    [
      'selected',
      'within-fifth',
      'prior-page',
      'prior-text',
      'internal-text',
      'length',
      'prior-text',
      'reference-page',
    ],
  )
  assert.equal(results.rows.length, 1)
  const duplicate = row('a', a)
  assert.throws(() => sampleFifth([duplicate, duplicate], [], [], []))
})

test('第5回の全出典を手元の原本と照合する', { skip: process.env.VERIFY_FIFTH !== '1' }, async () => {
  assert.equal((await readFifth()).rows.length, 68)
})
