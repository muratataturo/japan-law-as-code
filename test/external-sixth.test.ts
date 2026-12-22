import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import plan from '../checks/external/sixth-plan.json' with { type: 'json' }
import sample from '../checks/external/sixth.json' with { type: 'json' }
import { sampleSixth, sixthListing } from '../checks/external/sixth.ts'
import { digest, grams, skeleton, nearDuplicate } from '../checks/external/sampling.ts'
import { literals } from '../scripts/sixth-examples.ts'
import { pdfHashes, verifyPDF, protocol6 } from '../scripts/sixth-pages.ts'
import { readSixth, sixthFile } from '../scripts/read-sixth.ts'

test('事前計画と除外前288問の掲載順・分母・照合指紋を予測から切り離す', () => {
  assert.equal(
    digest(readFileSync('checks/external/sixth-plan.json')),
    '958f260780193a0cf483233e565e207dfa693d56b31311d297839bc4c618ae3c',
  )
  assert.equal(
    digest(readFileSync('docs/external-sixth.md')),
    '544c4313cd724ecdfe66d04e22d08081d28ab25ef5fc7f172693f2ed87a32d05',
  )
  assert.equal(
    digest(readFileSync(sixthFile)),
    '07ee097d3d744ae8924f8d7e93f355782c207b4ee4f6935f7999db8797ef4181',
  )
  assert.equal(sample.protocol, protocol6)
  assert.equal(sample.candidate, plan.candidate)
  assert.equal(sample.reference, plan.reference)
  assert.equal(sample.records.length, 288)
  assert.equal(new Set(sample.records.map((r) => r.id)).size, 288)
  assert.deepEqual(sample.pdfHashes, pdfHashes)
  const chosen = sample.records.filter((r) => r.status === 'selected')
  assert.equal(chosen.filter((r) => r.road).length, 98)
  assert.equal(chosen.filter((r) => !r.road).length, 183)
  assert.deepEqual(
    sample.records
      .filter((r) => r.status === 'image')
      .map((r) => r.id)
      .sort(),
    [...plan.needsImage].sort(),
  )
  assert.deepEqual(
    sample.records.filter((r) => r.status === 'within-sixth').map((r) => r.id),
    ['ish2-1', 'ish2-2', 'ish2-10'],
  )
  for (const [i, s] of plan.sources.entries()) {
    const records = sample.records.filter((r) => r.section === s.id)
    assert.deepEqual(sample.groups[i], {
      section: s.id,
      total: s.count,
      selected: records.filter((r) => r.status === 'selected').length,
      sha256: digest(JSON.stringify(records)),
    })
    for (const [j, r] of records.entries()) {
      assert.equal(r.position, j + 1)
      assert.equal(r.id, s.id + '-' + r.position)
      assert.equal(r.listing, s.listing ?? s.url)
      assert.equal(r.road, !!s.pages)
      assert.equal('question' in r, false)
      assert.equal('answer' in r, false)
      assert.match(r.sha256, /^[a-f0-9]{64}$/)
      if (r.road) assert.equal(r.url, s.url + '#page=' + r.page)
    }
  }
})
test('HTMLの見出しから番号や解答を除き、本文が別の太字になっている設問も同じ順に採る', () => {
  const lines = Array.from(
    { length: 111 },
    (_, i) => `<strong>Q：${i === 3 ? '</strong><strong>' : ''}例　${i + 1}　を確認</strong><p>答</p>`,
  )
  const tax = sixthListing('tax', lines.join(''))
  assert.equal(tax[3].question, '例4を確認')
  assert.throws(() => sixthListing('tax', lines.slice(1).join('')))
  const links =
    Array.from({ length: 47 }, (_, i) => `<a href="#qa${i + 1}">質問${i + 1}</a>`).join('') +
    '<a href="#qa43">Q43</a>'
  assert.equal(sixthListing('labor', links)[42].question, '質問43')
  assert.throws(() => sixthListing('labor', links.replace('Q43', '質問を追加')))
  assert.throws(() => sixthListing('labor', links.replace('#qa3', 'https://example.org/#qa3')))
  assert.throws(() => sixthListing('labor', links.replace('#qa1', '#qa2')))
})
test('設問の行順は座標で補正。小さなルビ・フッターと番号以外の欄を混ぜない', () => {
  const word = (x: number, y: number, text: string, h = 11) =>
    `<word xMin="${x}" yMin="${y}" xMax="400" yMax="${y + h}">${text}</word>`
  const block = Array.from({ length: 10 }, (_, i) => {
    const y = 187 + 58 * i
    return (
      word(89, y, String(i + 1)) +
      word(122, y + 14, '後文。') +
      word(122, y - 8, '設問' + (i + 1)) +
      word(124, y - 11, 'るび', 4)
    )
  })
    .reverse()
    .join('')
  const xml = '<page width="540">' + word(85, 760, '解答') + block + '</page>'
  assert.deepEqual(
    sixthListing('saitama', xml).map((r) => r.question),
    Array.from({ length: 10 }, (_, i) => '設問' + (i + 1) + '後文。' + plan.suffix),
  )
  assert.throws(() => sixthListing('saitama', xml.replace('>3<', '>2<')))
  assert.throws(() => sixthListing('saitama', xml + xml))
  assert.throws(() => verifyPDF('saitama', Buffer.from('%PDF-modified')))
  assert.throws(() => verifyPDF('unlisted', Buffer.from('%PDF-unlisted')))
})
test('内部文の抽出はTSXやテンプレートを評価せず、コメントと正規表現を区別する', () => {
  assert.deepEqual(
    [
      ...literals(
        'x.tsx',
        '// 注釈\nconst a=<span title="確認">仮入力</span>;const b=/正規表現/;const c=`${value}支払日`',
      ),
    ].sort(),
    ['確認', '仮入力', '支払日'].sort(),
  )
  assert.deepEqual([...literals('x.jsonl', '{"id":"表題"}\n{"id":"登録"}')], ['表題', '登録'])
})
function entry(question: string, id = 'mock-1', url = 'https://example.org/test') {
  return { question, id, section: 'mock', owner: '例', listing: url, url, position: 1, road: false }
}
test('図、長さ、過去・参照ページ、本文の優先順を保ち、共通文付加前後の双方で除外する', () => {
  const prior = [{ url: 'https://example.org/old', question: '普通の質問の一つです' }]
  const ref = 'https://example.org/ref?x=5'
  const check = (q: string, id?: string, url?: string) =>
    sampleSixth([entry(q, id, url)], prior, ['この内部例は年収200万円です'], [ref]).records[0].status
  assert.equal(check('短い', 'ish1-7'), 'image')
  assert.equal(check('短い'), 'length')
  assert.equal(check('あ'.repeat(301)), 'length')
  assert.equal(check(prior[0].question, 'x', 'https://example.org/old#q'), 'prior-page')
  assert.equal(check(prior[0].question, 'x', 'https://example.org/ref#q'), 'reference-page')
  assert.equal(check(prior[0].question + plan.suffix), 'prior-text')
  assert.equal(check('この内部例は年収５，０００万円です。'), 'internal-text')
  assert.equal(check('退職の届出先を教えてください'), 'selected')
  const x = entry('この選択肢を選ぶ')
  assert.throws(() => sampleSixth([x, x], [], [], []))
})
test('高速な重複検索を文字3連組の総当たりと比較。類似度0.8ちょうどを含む', () => {
  const questions = [
    '甲乙丙丁戊己庚',
    '甲乙丙丁戊己',
    '同じ文章の語尾が少し違うとどうなるでしょうか',
    '入力の確認',
  ]
  const tests = questions.flatMap((q) =>
    Array.from({ length: q.length }, (_, i) => q.slice(0, i) + '追記' + q.slice(i)),
  )
  tests.push(questions[1], questions[0])
  assert.equal(nearDuplicate(grams(questions[0]), grams(questions[1])), true)
  for (const q of tests) {
    const g = grams(skeleton(q))
    const expected = questions.some((t) => t === q || nearDuplicate(g, grams(skeleton(t))))
    const actual = sampleSixth([entry(q)], [], questions, []).records[0].status
    assert.equal(actual, expected ? 'internal-text' : 'selected')
  }
  assert.equal(sampleSixth([entry(questions[1])], [], [questions[0]], []).records[0].status, 'internal-text')
})
test(
  '第6回を保存した原本から再抽出し、除外を含む全指紋と件数を照合する',
  { skip: process.env.VERIFY_SIXTH !== '1' },
  async () => {
    const { rows } = await readSixth()
    assert.equal(rows.length, 281)
  },
)
