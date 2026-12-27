import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { searchScopes, selectScope, outsideCitations } from '../src/evidence-scope.ts'
import { parseVolume, volumePath } from '../src/law-volume.ts'
import { evidenceRecord, sameEvidence } from '../src/evidence-record.ts'
import { EvidenceIndex } from '../src/evidence-search.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }
import { evidenceId } from '../scripts/engine-id.ts'

const pick = (id: string) => selectScope(manifest, id)
test('集合の和が収録全体を覆い、分野別に取得した件数とサイズが一致する', () => {
  assert.equal(searchScopes[0], 'all')
  assert.deepEqual(pick('all').manifest, manifest)
  const keys = new Set<string>()
  for (const id of searchScopes.slice(1)) {
    const s = pick(id)
    const books = s.manifest.entries
    assert.ok(books.length > 0 && books.length < manifest.entries.length)
    assert.equal(books.length, s.manifest.totals.laws)
    assert.deepEqual(
      books,
      manifest.entries.filter((v) => books.some((x) => v.id === x.id)),
    )
    const total = books.reduce((n, v) => n + v.bytes, 0)
    assert.ok(total <= Number(s.mb) * 1e6 && total > Number(s.mb) * 1e6 - 1e5)
    for (const b of books) keys.add(b.key)
    for (const k of ['articles', 'paragraphs', 'ranges', 'withLayout'] as const) {
      assert.equal(
        books.reduce((n, v) => n + v[k], 0),
        s.manifest.totals[k],
      )
    }
  }
  assert.deepEqual(keys, new Set(manifest.entries.map((x) => x.key)))
  for (const bad of ['', 'unknown', 'constructor', '../road', '__proto__']) assert.throws(() => pick(bad))
  assert.throws(() =>
    selectScope({ ...manifest, entries: manifest.entries.filter((e) => e.key !== 'roadlaw') }, 'road'),
  )
})
test('分野の境界で明記された法令の条を確認し、正式名の一部から別法令を選ばない', () => {
  const outside = (id: string, text: string) => outsideCitations(manifest, pick(id), text)
  assert.deepEqual(outside('road', '道交法18条第3項、道路法の第32条'), [])
  assert.deepEqual(outside('housing', '宅建業法47条の2と宅建業法施行規則16条の11'), [])
  assert.deepEqual(outside('tax', '宅建業法施行規則16条の11'), ['宅地建物取引業法施行規則'])
  assert.deepEqual(outside('road', '道路法32条、地方税法 第２９４条、個情法27条'), [
    '地方税法',
    '個人情報の保護に関する法律',
  ])
  assert.deepEqual(outside('all', '刑訴法第1条'), [])
  assert.deepEqual(
    outside('family', manifest.entries.find((v) => v.key === 'childSupport')!.title + '第2条'),
    [],
  )
  assert.deepEqual(outside('work', '道路の整備にあたる従業員の休憩時間'), [])
  assert.deepEqual(outside('work', '道路法の１条件'), [])
  assert.deepEqual(outside('tax', '労基法34条と労基法35条'), ['労働基準法'])
  for (const id of searchScopes.slice(1)) {
    const documents = pick(id).manifest.entries
    for (const v of manifest.entries) {
      assert.deepEqual(
        outside(id, v.title + '第1条'),
        documents.includes(v) ? [] : [v.title],
        id + ' ' + v.title,
      )
    }
  }
})
test('同じ順位・候補なしでも違う検索範囲の記録は一致しない', () => {
  const index = new EvidenceIndex()
  for (const v of pick('road').manifest.entries)
    index.add(v, parseVolume(readFileSync(volumePath(v), 'utf8')))
  const hits = index.search('道路法第32条')
  assert.equal(hits[0].key, 'roadlaw')
  const doc = evidenceRecord(manifest, evidenceId, hits, 'road')
  assert.ok(sameEvidence(JSON.stringify(doc), doc))
  assert.equal(doc.scope.group, 'road')
  assert.ok(doc.scope.keys.includes('traffic'))
  assert.equal(sameEvidence(JSON.stringify(doc), evidenceRecord(manifest, evidenceId, hits)), false)
  assert.throws(() => evidenceRecord(manifest, evidenceId, hits, 'work'))
  assert.equal(
    sameEvidence(
      JSON.stringify(evidenceRecord(manifest, evidenceId, [], 'work')),
      evidenceRecord(manifest, evidenceId, [], 'tax'),
    ),
    false,
  )
})
test('国民健康保険法施行令は国保の本則や規則と同じ2分野で検索できる', () => {
  for (const id of ['insurance', 'medicine']) {
    const scoped = pick(id).manifest.entries.map((x) => x.key)
    for (const key of ['nationalHealth', 'nationalHealthOrder', 'nationalHealthRules'])
      assert.ok(scoped.includes(key))
  }
})

test('国民年金法の施行令と施行規則も年金分野に入り、過去の検索比較に使った先頭の法令順を変えない', () => {
  const books = pick('insurance').manifest.entries.map((x) => x.key)
  for (const id of ['pension', 'pensionRate', 'pensionRules', 'pensionOrder']) assert.ok(books.includes(id))
  assert.equal(manifest.entries[145].key, 'citizenship')
  assert.deepEqual(
    manifest.entries.slice(171, 173).map((x) => x.key),
    ['pensionOrder', 'pensionRules'],
  )
})
