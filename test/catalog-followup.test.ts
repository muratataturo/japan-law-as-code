import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { restoreListing } from '../scripts/catalog-followup.ts'
import { checkRevisionHistory } from '../scripts/source-format.ts'
import changes from '../data/catalog-followup-2026-12-18.json' with { type: 'json' }
import { parseCatalog } from '../src/catalog.ts'
import { checkSelectedRevisions } from '../scripts/selected-revisions.ts'
import { selection } from '../scripts/selection.ts'

const text = readFileSync('data/catalog.jsonl', 'utf8')
test('第2回取得分から9,592件の索引を全バイト復元し、判定用で履歴にある行は旧版と採用版の照合を求める', () => {
  const { summary, restored } = restoreListing(text)
  assert.deepEqual(summary, {
    before: 9592,
    after: 9593,
    touched: 49,
    added: 1,
    revisions: 47,
    aliases: 2,
    missingPrior: 1,
  })
  const before = new Map(parseCatalog(restored).map((row) => [row[0], row]))
  const after = new Map(parseCatalog(text).map((row) => [row[0], row]))
  const verified = checkSelectedRevisions(changes.entries).filter((row) =>
    changes.entries.some((e) => e.currentAtCheck === row.revision),
  )
  const changed = Object.values(selection)
    .map(([id]) => id)
    .filter((id) => before.get(id)?.[5] !== after.get(id)?.[5])
  assert.deepEqual(changed.sort(), verified.map((r) => r.revision.split('_')[0]).sort())
  for (const [id] of Object.values(selection)) {
    const review = verified.find((r) => r.revision === after.get(id)?.[5])
    if (review) assert.equal(before.get(id)?.[5], review.previous)
    else assert.deepEqual(before.get(id), after.get(id))
  }
  assert.equal(before.has('508AC0000000097'), false)
  assert.equal(after.get('508AC0000000097')?.[5], '508AC0000000097_20261218_000000000000000')
  assert.equal(after.get('340AC0000000144')?.[5], '340AC0000000144_19651218_000000000000000')
  assert.equal(before.get('340AC0000000144')?.[5], '340AC0000000144_19651217_000000000000000')
})
test('索引・比較対象・変更履歴の取り違えを検出する。別名の新設や並び以外の変更を許さない', () => {
  for (const change of [
    (rows: typeof changes.entries) => rows.pop(),
    (rows: typeof changes.entries) => rows.push(rows[0]),
    (rows: typeof changes.entries) => {
      rows[0].currentAtCheck = rows[1].currentAtCheck
    },
    (rows: typeof changes.entries) => {
      rows[0].title += '変更'
    },
    (rows: typeof changes.entries) => {
      rows[0].history += '-x'
    },
    (rows: typeof changes.entries) => {
      rows.find((r) => r.previousAlias)!.previousAlias = '仮称'
    },
    (rows: typeof changes.entries) => {
      rows.find((r) => r.previousAbsent)!.previousAbsent = false
    },
  ]) {
    const copy = structuredClone(changes)
    change(copy.entries)
    assert.throws(() => restoreListing(text, copy))
  }
  assert.throws(() =>
    restoreListing(text, { ...changes, checks: changes.checks.filter((r) => r.statusMissing > 0) }),
  )
  assert.throws(() =>
    restoreListing(text, { ...changes, checks: [{ ...changes.checks[0], statusMissing: 0 }] }),
  )
  const modified = text.replace('日本国憲法', '別の憲法')
  assert.notEqual(modified, text)
  assert.throws(() => restoreListing(modified))
  assert.throws(() =>
    restoreListing(modified, {
      ...changes,
      catalogSha256: createHash('sha256').update(modified).digest('hex'),
    }),
  )
})
test('個別履歴が1件だけの法令は旧IDの不掲載を別に検査し、存在する旧版の扱いと区別する', () => {
  const target = changes.entries.find((r) => r.previousAbsent)!
  const now = {
    current_revision_status: 'CurrentEnforced',
    law_revision_id: target.currentAtCheck,
    amendment_enforcement_date: target.from,
  }
  const prior = { current_revision_status: 'PreviousEnforced', law_revision_id: target.previous }
  const one = { law_info: { law_id: target.id }, revisions: [now] }
  checkRevisionHistory(one, target)
  assert.throws(() => checkRevisionHistory(one, { ...target, previousAbsent: false }))
  assert.throws(() => checkRevisionHistory({ ...one, revisions: [now, prior] }, target))
  assert.throws(() =>
    checkRevisionHistory(
      { ...one, revisions: [{ ...now, amendment_enforcement_date: '1965-12-17' }] },
      target,
    ),
  )
})

test('判定用の照合記録で旧版、採用版、条、項数、本文の指紋のすり替えを拒む', () => {
  const rows = checkSelectedRevisions(changes.entries)
  const traffic = rows.find((x) => x.name === 'traffic')!
  assert.ok(traffic)
  const vendor = rows.find((r) => r.name === 'realtor')!
  assert.equal(vendor.previous, '327AC1000000176_20260401_507AC0000000068')
  assert.equal(vendor.revision, '327AC1000000176_20261218_508AC0000000098')
  assert.ok(vendor.articles.includes('38') && vendor.articles.includes('47_2'))
  assert.throws(() =>
    checkSelectedRevisions(
      changes.entries,
      undefined,
      rows.filter((x) => x !== vendor),
    ),
  )
  const care = rows.find((r) => r.name === 'nursingInsurance')!
  assert.equal(care.previous, '409AC0000000123_20261001_507AC0000000087')
  assert.equal(care.revision, '409AC0000000123_20261218_508AC0000000098')
  assert.ok(care.articles.includes('9'))
  assert.throws(() =>
    checkSelectedRevisions(
      changes.entries,
      undefined,
      rows.filter((x) => x !== care),
    ),
  )
  for (const edit of [
    { previous: traffic.revision },
    { revision: traffic.previous },
    { articles: traffic.articles.slice(1) },
    { paragraphs: 0 },
    { articlesSha256: '0'.repeat(64) },
  ]) {
    assert.throws(() =>
      checkSelectedRevisions(
        changes.entries,
        undefined,
        rows.map((r) => (r === traffic ? { ...r, ...edit } : r)),
      ),
    )
  }
  assert.throws(() => checkSelectedRevisions(changes.entries, undefined, []))
})
