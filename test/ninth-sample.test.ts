import test from 'node:test'
import assert from 'node:assert/strict'
import { checkPlan9, ninthListing, select9, type Entry9 } from '../checks/external/ninth.ts'
import { verifyNinth } from '../scripts/read-ninth.ts'
import sources from '../checks/external/ninth-sources.json' with { type: 'json' }
import sample from '../checks/external/ninth.json' with { type: 'json' }
import policy from '../checks/external/ninth-policy.json' with { type: 'json' }
import { digest } from '../checks/external/sampling.ts'

const source = (id: string, count = 1) => ({ ...sources.find((x) => x.id === id)!, count })

test('新規相談の抽出。質問直後の金額、枝番、同じ段落内の複数の相談、資料リンクを区別する', () => {
  const content = '<p>Q4 20万円の請求</p><p>A4 回答</p><!--<p>Q1 無効</p>-->'
  assert.equal(ninthListing(source('naka'), content)[0].question, '20万円の請求')
  assert.equal(ninthListing(source('gunma'), '<h3>Ｑ5-1　７月の手続き</h3>')[0].question, '７月の手続き')
  assert.deepEqual(
    ninthListing(
      source('mie', 3),
      '<p>【相談】○最初の例○２番目の例</p><p>○別の例。</p><p>【アドバイス】説明。</p>',
    ).map((x) => x.question),
    ['最初の例', '２番目の例', '別の例。'],
  )
  assert.equal(
    ninthListing(source('gpark'), '<h3>Ｑ11 意見の提出&rarr;<a>書面（PDFファイル：11KB）</a></h3>')[0]
      .question,
    '意見の提出',
  )
  assert.throws(() => ninthListing(source('naka'), '<p>Q4 相談 A：回答</p>'))
  assert.throws(() => ninthListing(source('naka', 2), content))
})

test('予備分との重複や数字だけの違いを除き、種と本文の指紋から1ページの上限を決める', () => {
  const examples = [
    '同じ設定のサンプルにします',
    '異なる例文を試します',
    '同じ設定のサンプルにします',
    'この検証は123円ですか',
    '短い',
    'あ'.repeat(271),
    'ほかのサンプルにします',
  ]
  const texts = [
    ...examples,
    ...Array.from({ length: 30 }, (_, i) =>
      digest('a' + i)
        .replace(/\d/g, (d) => String.fromCharCode(103 + Number(d)))
        .slice(0, 17),
    ),
  ]
  const entries: Entry9[] = texts.map((question, i) => ({
    id: 'blue-' + (i + 1),
    section: 'blue',
    group: 'road',
    side: 'first',
    question,
    position: i + 1,
  }))
  const past = {
    history: [{ question: 'この検証は90000円ですか', url: 'https://example.jp' }],
    examples: [examples[6]],
    literals: [],
    sources: [],
  }
  const manifest = select9(entries, past)
  assert.deepEqual(
    manifest.records.slice(2, 7).map((x) => x.status),
    ['duplicate', 'prior-text', 'length', 'length', 'internal-text'],
  )
  const selected = verifyNinth(entries, manifest)
  assert.equal(selected.length, 18)
  assert.equal(manifest.records.filter((x) => x.status === 'limit').length, 14)
  assert.throws(() =>
    verifyNinth([{ ...entries[0], question: '本文が違います' }, ...entries.slice(1)], manifest),
  )
  const other = { ...entries[2], section: 'sizu', side: 'reserve', id: 'sizu-1', position: 1 } as const
  assert.equal(select9([entries[0], other], past).records[1].status, 'duplicate')
  const swap = [...entries.slice(0, 7), ...entries.slice(7).reverse()]
  assert.deepEqual(
    verifyNinth(swap, select9(swap, past))
      .map((x) => x.id)
      .sort(),
    selected.map((x) => x.id).sort(),
  )
})
test('第9回。採点時の2版と抽出時の指紋、発行元の分離、分野ごとの件数と除外理由を固定', () => {
  checkPlan9()
  assert.equal(sample.sourceDigest, digest(JSON.stringify(sources)))
  assert.equal(sample.candidate, policy.candidate)
  assert.equal(sample.reference, policy.reference)
  assert.equal(sample.records.length, 856)
  assert.equal(new Set(sample.records.map((row) => row.id)).size, 856)
  assert.equal(sample.groups.length, 35)
  for (const [i, src] of sources.entries()) {
    const rows = sample.records.filter((x) => x.section === src.id)
    const selected = rows.filter((x) => x.status === 'selected').length
    assert(selected <= policy.limit && rows.length === src.count)
    assert.deepEqual(sample.groups[i], {
      section: src.id,
      side: src.side,
      group: src.group,
      total: rows.length,
      selected,
      sha256: digest(JSON.stringify(rows)),
    })
    for (const [n, row] of rows.entries()) {
      assert(
        row.id === src.id + '-' + (n + 1) &&
          row.position === n + 1 &&
          row.side === src.side &&
          row.group === src.group,
      )
      assert(!('question' in row))
      assert.match(row.sha256, /^[a-f0-9]{64}$/)
    }
  }
  const all = sample.records.filter((x) => x.status === 'selected')
  assert.equal(new Set(all.map((x) => x.sha256)).size, 422)
  assert.deepEqual(
    policy.sides.map((side) =>
      policy.groups.map((group) => all.filter((x) => x.side === side && x.group === group).length),
    ),
    [
      [58, 43, 41, 46, 22],
      [48, 50, 39, 50, 25],
    ],
  )
  assert.deepEqual(
    ['duplicate', 'prior-text', 'limit', 'internal-text', 'length'].map(
      (status) => sample.records.filter((x) => x.status === status).length,
    ),
    [5, 138, 287, 1, 3],
  )
})
