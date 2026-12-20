import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { parseCatalog } from '../src/catalog.ts'
import { checkSelectedRevisions } from './selected-revisions.ts'
import changes from '../data/revisions-2026-12-18.json' with { type: 'json' }
import followup from '../data/catalog-followup-2026-12-18.json' with { type: 'json' }
import { restoreListing } from './catalog-followup.ts'
import { checkRevisionHistory } from './source-format.ts'

// Undo the follow-up first. The prior update only added rows and replaced revision IDs.
const { restored: text, summary } = restoreListing(readFileSync('data/catalog.jsonl', 'utf8'))
console.log('同じ基準日で後から反映された索引の変更', summary)
const sha256 = (data: string) => createHash('sha256').update(data).digest('hex')
assert.equal(sha256(text), changes.catalogSha256, '対象の索引と履歴の版が違います。')
const rows = parseCatalog(text)
const index = new Map(changes.entries.map((e) => [e.id, e]))
const checked = checkSelectedRevisions(followup.entries)
assert.equal(index.size, changes.entries.length)
let touched = 0
let added = 0
const restored: string[] = []
for (const row of rows) {
  const entry = index.get(row[0])
  if (entry) {
    touched++
    const { id, previous, listedRevision, currentAtCheck, from, priorStatus, history } = entry
    assert.match(id, /^[A-Za-z0-9]+$/)
    const pinned = checked.find((x) => x.revision.split('_')[0] === id)
    if (pinned) {
      assert.equal(pinned.previous, previous)
      assert.equal(pinned.revision, listedRevision)
    }
    assert.equal(history, 'https://laws.e-gov.go.jp/api/2/law_revisions/' + id + '?response_format=json')
    assert.equal(row[5], listedRevision)
    assert.equal(row[4], 'CurrentEnforced')
    assert.equal(currentAtCheck, listedRevision)
    assert.equal(from, changes.checkedOn)
    assert.ok(listedRevision.startsWith(id + '_' + from.replaceAll('-', '') + '_'))
    if (previous === null) {
      assert.equal(priorStatus, null)
      added++
      continue
    }
    assert.equal(priorStatus, 'PreviousEnforced')
    assert.ok(previous.startsWith(id + '_') && previous !== listedRevision)
    row[5] = previous
  }
  restored.push(JSON.stringify(row) + '\n')
}
assert.equal(touched, index.size)
assert.equal(sha256(restored.join('')), changes.previousCatalog, '差分から以前の索引を復元できません。')
console.log({
  before: restored.length,
  after: rows.length,
  added,
  updated: touched - added,
  priorSha256: changes.previousCatalog,
})

if (process.argv.includes('--online')) {
  const errors: string[] = []
  const all = [...changes.entries, ...followup.entries]
  assert.equal(new Set(all.map((e) => e.id)).size, all.length)
  for (const entry of all) {
    try {
      const response = await fetch(entry.history, { signal: AbortSignal.timeout(30_000), redirect: 'error' })
      assert.ok(response.ok, 'HTTP ' + response.status)
      checkRevisionHistory(await response.json(), entry)
    } catch (error) {
      errors.push(entry.id + ' ' + (error instanceof Error ? error.message : '取得失敗'))
    }
  }
  console.log('e-Gov 個別履歴　' + (all.length - errors.length) + ' / ' + all.length + '件一致')
  assert.deepEqual(errors, [], '履歴に相違または取得失敗があります。')
}
