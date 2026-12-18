import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { parseCatalog } from '../src/catalog.ts'
import { asOf, selection } from './selection.ts'
import followup from '../data/catalog-followup-2026-12-18.json' with { type: 'json' }
import previous from '../data/revisions-2026-12-18.json' with { type: 'json' }

const hash = (s: string) => createHash('sha256').update(s).digest('hex')

// A second complete listing was returned for the same as-of date. Reverse
// the recorded ID changes and alias permutations, then verify ALL bytes of
// the previous snapshot before applying the earlier change set.
export function restoreListing(text: string, report = followup) {
  assert.equal(report.asOf, asOf)
  assert.equal(
    report.source,
    'https://laws.e-gov.go.jp/api/2/laws?asof=' +
      asOf +
      '&limit=15000&omit_current_revision_info=true&response_format=json',
  )
  assert.equal(report.previousCatalog, previous.catalogSha256)
  assert.equal(hash(text), report.catalogSha256)
  assert.ok(Date.parse(report.verifiedAt) >= Date.parse(report.downloadedAt))
  const selected = new Set<string>(Object.values(selection).map(([id]) => id))
  const rows = parseCatalog(text)
  const updates = new Map(report.entries.map((e) => [e.id, e]))
  assert.equal(updates.size, report.entries.length)
  assert.ok(report.checks.length > 0)
  for (const response of report.checks) {
    assert.ok(Date.parse(response.checkedAt) >= Date.parse(report.downloadedAt))
    assert.equal(response.rows, rows.length)
    assert.equal(response.changed, 0)
    assert.ok(
      Number.isSafeInteger(response.statusMissing) &&
        response.statusMissing >= 0 &&
        response.statusMissing <= rows.length,
    )
    assert.match(response.sha256, /^[0-9a-f]{64}$/)
    assert.equal(response.sha256 === report.catalogSha256, response.statusMissing === 0)
  }
  assert.ok(report.checks.some((r) => r.sha256 === report.catalogSha256))
  const prior: string[] = []
  let touched = 0,
    added = 0,
    revisions = 0,
    missingPrior = 0,
    aliases = 0
  for (const row of rows) {
    const [id, title, , , status, revision, alias] = row
    assert.ok(status, id + ' の状態欄が空です。')
    const entry = updates.get(id)
    if (entry) {
      touched++
      assert.match(id, /^[A-Za-z0-9]+$/)
      assert.ok(!selected.has(id), id + ' は判定用です。別途原典との照合が必要です。')
      assert.equal(
        entry.history,
        'https://laws.e-gov.go.jp/api/2/law_revisions/' + id + '?response_format=json',
      )
      assert.equal(entry.title, title)
      assert.equal(status, 'CurrentEnforced')
      assert.equal(entry.currentAtCheck, revision)
      assert.match(entry.from, /^\d{4}-\d\d-\d\d$/)
      assert.ok(entry.from <= asOf && revision.startsWith(id + '_' + entry.from.replaceAll('-', '') + '_'))
      if (entry.previous === null) {
        assert.equal(entry.priorStatus, null)
        assert.equal(entry.previousAbsent, undefined)
        assert.equal(entry.previousAlias, undefined)
        added++
        continue
      }
      assert.ok(entry.previous.startsWith(id + '_'))
      if (entry.previous === revision) {
        assert.equal(entry.priorStatus, status)
        assert.ok(entry.previousAlias)
        assert.equal(entry.previousAbsent, undefined)
      } else {
        if (entry.previousAbsent) {
          // e-Gov returned just the revised identifier for this old date.
          // Absence is not evidence of a repeal or date of legal effect.
          assert.equal(entry.priorStatus, null)
          missingPrior++
        } else assert.equal(entry.priorStatus, 'PreviousEnforced')
        revisions++
        row[5] = entry.previous
      }
      if (entry.previousAlias !== undefined) {
        assert.ok(alias && entry.previousAlias)
        assert.notEqual(entry.previousAlias, alias)
        assert.deepEqual(alias.split(',').sort(), entry.previousAlias.split(',').sort())
        row[6] = entry.previousAlias
        aliases++
      }
    }
    prior.push(JSON.stringify(row) + '\n')
  }
  assert.equal(touched, updates.size)
  const restored = prior.join('')
  assert.equal(hash(restored), report.previousCatalog, '直前の索引を復元できません。')
  return {
    restored,
    summary: { before: prior.length, after: rows.length, touched, added, revisions, aliases, missingPrior },
  }
}
