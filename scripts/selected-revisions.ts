import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import initial from '../data/revisions-2026-12-18.json' with { type: 'json' }
import verified from '../data/selected-revisions.json' with { type: 'json' }
import saved from '../data/provisions.json' with { type: 'json' }
import { selection } from './selection.ts'
import type { Snapshot } from './source-format.ts'

// A law that changed between the two same-day listings cannot be selected
// without an explicit, version-specific check of every selected paragraph.
export function checkSelectedRevisions(
  entries: { id: string; previous: string | null; currentAtCheck: string }[],
  data: Snapshot = saved,
  checks = verified,
) {
  const history = [...initial.entries, ...entries]
  assert.equal(
    new Set(history.map((x) => x.id)).size,
    history.length,
    '同じ法令IDに複数の版更新があるため順番を確認してください。',
  )
  const touched = history.filter((e) => Object.values(selection).some(([id]) => e.id === id))
  assert.equal(touched.length, checks.length, '判定用に追加する法令の旧版と採用版を比較してください。')
  assert.equal(new Set(checks.map((c) => c.name)).size, checks.length)
  for (const row of checks) {
    const name = row.name as keyof typeof selection
    const [id, numbers] = selection[name]
    const law = data.laws[name]
    const change = touched.find((e) => e.id === id)
    assert.ok(change && change.previous !== change.currentAtCheck, id)
    assert.equal(row.previous, change.previous)
    assert.equal(row.revision, change.currentAtCheck)
    assert.equal(law.id, id)
    assert.equal(law.revision, row.revision)
    assert.deepEqual([...row.articles].sort(), numbers.split(' ').sort())
    assert.deepEqual(Object.keys(law.articles), row.articles)
    assert.equal(
      Object.values(law.articles).reduce((n, a) => n + Object.keys(a.paragraphs).length, 0),
      row.paragraphs,
    )
    assert.equal(
      createHash('sha256').update(JSON.stringify(law.articles)).digest('hex'),
      row.articlesSha256,
      id,
    )
  }
  return checks
}
