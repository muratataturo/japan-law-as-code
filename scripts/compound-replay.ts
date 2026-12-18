import assert from 'node:assert/strict'
import { join } from 'node:path'
import { writeFile } from 'node:fs/promises'
import { journeys, scenarioDigest } from '../checks/compound-journeys.ts'
import { browseConsult, verifyFooter } from './consult-browser.ts'
import { walkCompound } from './walk-compound.ts'
import { engineId, consultId } from './engine-id.ts'

const compare = process.argv.includes('--compare')
const chosen = process.argv.slice(2).filter((a) => a !== '--online' && a !== '--compare')
if (new Set(chosen).size !== chosen.length) throw Error('検査IDが重複しています。')
const selected = chosen.length
  ? chosen.map((id) => {
      const sample = journeys.find((j) => j.id === id)
      if (!sample) throw Error('検査IDが見つかりません。' + id)
      return sample
    })
  : journeys

await browseConsult('compound', async ({ page, base, commit, folder, browser, browserName, checkSite }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '#ask')
  await verifyFooter(page, commit)
  const rows = []
  for (const sample of selected) {
    const { id, order, turns, record } = await walkCompound(page, sample)
    await writeFile(join(folder, id + '.json'), JSON.stringify(record, null, 2) + '\n')
    rows.push({ id, scenario: await scenarioDigest(sample), order, turns, sha256: record.sha256 })
    console.log(rows.length + '/' + selected.length, id, record.sha256.slice(0, 10))
    await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  }
  await checkSite()
  const entries = rows.flatMap((row) => row.turns)
  const summary = {
    questions: rows.length,
    topics: new Set(entries.map((t) => t.rule)).size,
    parts: entries.length,
    turns: entries.reduce((n, t) => n + t.questions.length, 0),
    links: entries.filter((t) => t.from).length,
    review: entries.filter((t) => t.status === 'review').length,
    blocked: entries.filter((t) => t.status === 'invalid').length,
  }
  const result = {
    format: 'jp-law-compound-replay/v1',
    commit,
    base,
    checkedAt: new Date().toISOString(),
    browserName,
    browser,
    engineId,
    consultId,
    summary,
    rows,
  }
  await writeFile(join(folder, 'report.json'), JSON.stringify(result, null, 2) + '\n')
  if (compare) {
    const { capture } = await import('../checks/inspect-journey.ts')
    assert.equal(engineId, capture.engineId)
    assert.equal(consultId, capture.consultId)
    for (const observed of rows) {
      const reference = capture.rows.find((r) => r.id === observed.id)
      assert.deepEqual(JSON.parse(JSON.stringify(observed)), reference, observed.id)
    }
    if (!chosen.length) assert.deepEqual(summary, capture.summary)
    console.log('公開した検査記録と一致しました。')
  }
  console.log(JSON.stringify({ folder, commit, browserName, ...summary }))
})
