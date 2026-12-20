import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import {
  workPages,
  workQuestion,
  listings,
  thirdSample,
  thirdProtocol,
  thirdSections,
  thirdSource,
  type ThirdItem,
} from '../checks/external/third.ts'
import { readThird, thirdFile } from '../scripts/read-third.ts'
import plan from '../checks/external/third-plan.json' with { type: 'json' }
import manifest from '../checks/external/third.json' with { type: 'json' }

test('第3回の原問を採点前に公開した規約と指紋に固定し、本文や回答を収録しない', () => {
  assert.equal(
    digest(readFileSync(thirdFile)),
    'e0096f71b7af73d7a96b9a0631a52e661f75d8c052f4dd911d206ead329067d5',
  )
  assert.equal(manifest.protocol, thirdProtocol)
  assert.equal(manifest.candidate, plan.candidate)
  assert.deepEqual(
    plan.sources.map((s) => s.id),
    thirdSections,
  )
  assert.deepEqual(
    manifest.groups.map((g) => g.section),
    thirdSections,
  )
  assert.deepEqual(
    manifest.groups.map((g) => [g.total, g.selected]),
    [
      [65, 61],
      [49, 48],
      [252, 240],
      [8, 8],
      [113, 87],
    ],
  )
  const seen = new Set<string>()
  for (const g of manifest.groups) {
    const section = thirdSections.find((s) => s === g.section)!
    assert.equal(g.sha256, digest(JSON.stringify(g.records)))
    assert.equal(g.records.length, g.total)
    assert.equal(g.records.filter((r) => r.status === 'selected').length, g.selected)
    for (const r of g.records) {
      assert(!seen.has(r.id))
      seen.add(r.id)
      assert.equal(r.section, section)
      assert.equal(r.id, section + '-' + r.position)
      assert.equal(new URL(r.url).hostname, new URL(thirdSource(section).url).hostname)
      assert.deepEqual(
        Object.keys(r).sort(),
        ['id', 'section', 'position', 'owner', 'url', 'sha256', 'length', 'status'].sort(),
      )
      assert.match(r.sha256, /^[0-9a-f]{64}$/)
      if (r.status === 'selected') assert(r.length > 0 && r.length <= 300)
    }
  }
  assert.equal(seen.size, 487)
})
test('回答と見出しを入力せず、外部サイトへの差し替えや相談文の境界の変化は拒否', () => {
  const text =
    '<p><strong>質問です</strong></p><p>今月の実働は<br />何時間ですか。</p><p><strong>ここがポイント</strong></p>'
  assert.equal(workQuestion('<h1>見出し</h1>' + text + '<p>回答</p>'), '今月の実働は何時間ですか。')
  assert.throws(() => workQuestion(text + text), /境界/)
  assert.throws(() => workQuestion(text.replace('ここがポイント', '続き')), /境界/)
  const table =
    '<table>' +
    Array.from({ length: 65 }, (_, i) => '<a href="/a0816/rodo/' + i + '.html">見出し</a>').join('') +
    '</table>'
  assert.equal(workPages(table).length, 65)
  assert.throws(() => workPages(table.replace('/a0816', 'https://example.org/a0816')), /URL/)
  assert.throws(() => workPages(table.replace('1.html', '0.html')), /件数/)
  const block = '<div class="question-text">１２　金額の端数はどうなる？</div><p>回答</p>'
  assert.equal(listings('tax', block.repeat(49))[0].question, '金額の端数はどうなる？')
  assert.throws(() => listings('tax', block), /件数/)
})
test('原問の出典、過去・内部・同一回の数字違いと長すぎる質問を区別', () => {
  const entries: ThirdItem[] = [
    '短い',
    '記録にある掲載ページ',
    '参照先になった記事',
    '3年の契約',
    '時速40キロで走る',
    '月給20万のとき',
    '月給30万のとき',
    '長'.repeat(301),
  ].map((question, i) => ({
    id: 'work-' + (i + 1),
    owner: '試験',
    url: 'https://example.org/' + i,
    position: i + 1,
    section: 'work',
    question,
  }))
  const { manifest, rows } = thirdSample(
    entries,
    [{ url: 'https://example.org/1?a=1', question: '8年の契約' }],
    ['時速30キロで走る'],
    ['https://example.org/2#sec'],
  )
  assert.deepEqual(
    manifest.groups[0].records.map((r) => r.status),
    [
      'length',
      'prior-page',
      'reference-page',
      'prior-text',
      'internal-text',
      'selected',
      'within-third',
      'length',
    ],
  )
  assert.deepEqual(rows, [entries[5]])
  assert.throws(() => thirdSample([entries[1], entries[1]], [], [], []), /重複/)
})
test(
  '保存した原本とGit上の候補版から全行を再現する',
  { skip: process.env.VERIFY_THIRD !== '1' },
  async () => {
    const result = await readThird()
    assert.equal(result.rows.length, 444)
    assert.equal(result.rows.filter((x) => x.section !== 'road').length, 357)
  },
)
