import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { eighthListing, sampleEighth, type Entry8 } from '../checks/external/eighth.ts'
import plan from '../checks/external/eighth-plan.json' with { type: 'json' }
import sample from '../checks/external/eighth.json' with { type: 'json' }
import { eighthFile, protocol8, readEighth, verifyEighth } from '../scripts/read-eighth.ts'

test('第8回は初回の14資料と確認用の10資料を発行元ごと分け、採用と除外の全記録を固定する', () => {
  for (const [file, hash] of [
    [eighthFile, 'f30bc2074f1641d3071ed26ff6d9b2a980eea8568d0a99ce10a8a22ccc506c8c'],
    ['checks/external/eighth-plan.json', '3585fa754a7376004fd75bc8b22b2fa2f8ced3448ac04e76851c35494d941859'],
    ['docs/external-eighth.md', '71e1be9bb6495678b1f710c210580bbad178256d32b2aaa03ff4582bd1d2332f'],
  ])
    assert.equal(digest(readFileSync(file)), hash)
  assert.equal(sample.protocol, protocol8)
  assert.equal(sample.candidate, plan.candidate)
  assert.equal(sample.reference, plan.reference)
  assert.equal(new Set(plan.sources.map((x) => new URL(x.url).hostname)).size, 24)
  assert.equal(sample.records.length, 557)
  assert.equal(new Set(sample.records.map((x) => x.id)).size, 557)
  for (const [i, s] of plan.sources.entries()) {
    const rows = sample.records.filter((r) => r.section === s.id)
    assert.equal(rows.length, s.count)
    assert(
      rows.every(
        (r, j) =>
          r.split === s.split &&
          r.owner === s.owner &&
          r.group === s.group &&
          r.listing === s.url &&
          r.position === j + 1 &&
          r.id === s.id + '-' + (j + 1) &&
          !('question' in r) &&
          /^[a-f0-9]{64}$/.test(r.sha256),
      ),
    )
    assert.deepEqual(sample.groups[i], {
      section: s.id,
      split: s.split,
      total: s.count,
      selected: rows.filter((x) => x.status === 'selected').length,
      sha256: digest(JSON.stringify(rows)),
    })
  }
  for (const [split, n, picked, docs] of [
    ['audit', 396, 393, 14],
    ['confirm', 161, 159, 10],
  ] as const) {
    assert.equal(plan.sources.filter((s) => s.split === split).length, docs)
    const subset = sample.records.filter((x) => x.split === split)
    assert.equal(subset.length, n)
    assert.equal(subset.filter((x) => x.status === 'selected').length, picked)
  }
  assert.deepEqual(
    sample.records.filter((x) => x.status !== 'selected').map((x) => [x.id, x.status]),
    [
      ['kana-62', 'within-eighth'],
      ['shimo-5', 'prior-text'],
      ['shimo-14', 'within-eighth'],
      ['shunan-2', 'prior-text'],
      ['akita-64', 'within-eighth'],
    ],
  )
})
test('回答の境目が消えたり増えたりした段落、記事外の見出し、件数が合わないページをそのまま渡さない', () => {
  for (const [source, lead, sep, n] of [
    ['suwa', 'Ｑ ', 'Ａ ', 18],
    ['shunan', 'Q）', 'A）', 5],
  ] as const) {
    const fixture = `<p>${lead}相談の例<br>${sep}秘密の回答</p>`.repeat(n)
    assert(eighthListing(source, fixture).every((x) => x.question === '相談の例'))
    assert.throws(() => eighthListing(source, fixture.replace(sep, '')))
    assert.throws(() => eighthListing(source, fixture.replace('秘密', '別の ' + sep)))
  }
  const article =
    '<h2>広告</h2><article><h1>道路のQ＆A</h1>' +
    '<h2>路面に関する質問</h2>'.repeat(3) +
    '</article><h2>関連項目</h2>'
  assert(eighthListing('nagoya', article).every((x) => x.question === '路面に関する質問'))
  assert.throws(() => eighthListing('nagoya', article.replace('<h2>路面', '<h2>新設</h2><h2>路面')))
  const cost = '<h4>11 65歳のときは？</h4>'.repeat(39)
  assert.equal(eighthListing('shimo', cost)[0].question, '65歳のときは？')
  assert.throws(() => eighthListing('adjusted', cost))
})
test('掲載先や本文が違う場合は失敗し、区分をまたぐ近似・資料・過去の掲載先を除外する', () => {
  const values = [
    'あ',
    '道路沿いの相談をしたい',
    '国保に入る方法はありますか',
    '被害を相談したい場合',
    '相続の相談はどこへ',
    '2日間の有給を申請したい',
    '10日間の有給を申請したい',
  ]
  const entries: Entry8[] = values.map((question, i) => ({
    id: 'kana-' + (i + 1),
    section: 'kana',
    group: 'work',
    position: i + 1,
    listing: 'https://example.org/index',
    owner: '検査',
    url: 'https://example.org/' + i,
    question,
    split: i === 6 ? 'confirm' : 'audit',
  }))
  const { records } = sampleEighth(
    entries,
    [{ url: entries[1].url, question: values[3] }],
    [values[4]],
    [entries[2].url],
  )
  assert.deepEqual(
    records.map((x) => x.status),
    ['length', 'prior-page', 'reference-page', 'prior-text', 'internal-text', 'selected', 'within-eighth'],
  )
  assert.deepEqual(verifyEighth(entries, records), [entries[5]])
  const changed = structuredClone(entries)
  changed[0].question = 'い'
  assert.throws(() => verifyEighth(changed, records))
  assert.throws(() => verifyEighth(entries, records.toReversed()))
})
test(
  '原本と過去7回の質問、収録資料、内部の文字列から採否を再現する',
  { skip: process.env.VERIFY_EIGHTH !== '1' },
  async () => {
    assert.equal((await readEighth('history')).rows.length, 552)
  },
)
