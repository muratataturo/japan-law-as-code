import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { examples } from '../src/examples/index.ts'
import { walkConsult } from './walk-consult.ts'
import { browseConsult, verifyFooter } from './consult-browser.ts'
import { engineId } from './engine-id.ts'

const compare = process.argv.includes('--compare')
const ids = process.argv.slice(2).filter((arg) => arg !== '--online' && arg !== '--compare')
if (new Set(ids).size !== ids.length) throw Error('事例IDが重複しています。')
const selected = ids.length
  ? ids.map((id) => {
      const e = examples.find((e) => e.id === id)
      if (!e) throw Error('事例IDが見つかりません。' + id)
      return e
    })
  : examples

await browseConsult('replay', async ({ page, base, commit, folder, browserName, browser, checkSite }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '#ask')
  await verifyFooter(page, commit)
  const rows = []
  for (const e of selected) {
    try {
      const result = await walkConsult(page, e)
      rows.push({ id: e.id, rule: e.rule, status: e.status, ...result })
      await page.getByRole('button', { name: '新しい相談', exact: true }).click()
      if (rows.length % 25 === 0) console.log(rows.length, '/', selected.length)
    } catch (error) {
      console.error(e.id, 'failed after', rows.length, 'completed')
      throw error
    }
  }
  await checkSite()
  const path = join(folder, 'results.json')
  const totals: Record<string, number> = {}
  for (const row of rows) totals[row.reason] = (totals[row.reason] ?? 0) + 1
  await writeFile(
    path,
    JSON.stringify(
      {
        format: 'jp-law-consult-replay/v1',
        base,
        commit,
        engine: engineId,
        browserName,
        browser,
        checkedAt: new Date().toISOString(),
        totals,
        rows,
      },
      null,
      2,
    ) + '\n',
  )
  console.log(rows.length, totals, path)
  if (compare) {
    // Ignore the date, browser and site commit. Compare every field of each requested trace.
    const prior = JSON.parse(await readFile('docs/consult-replay.json', 'utf8'))
    assert.equal(prior.format, 'jp-law-consult-replay/v1')
    assert.equal(prior.engine, engineId, '収録時から判定コードが変わりました。')
    const byId = new Map<string, unknown>(prior.rows.map((row: { id: string }) => [row.id, row]))
    assert.equal(byId.size, prior.rows.length)
    if (!ids.length) {
      assert.equal(byId.size, rows.length)
      assert.deepEqual(totals, prior.totals)
    }
    for (const row of rows) assert.deepEqual(row, byId.get(row.id), row.id)
    console.log('公開記録と一致', rows.length, '/', selected.length)
  }
})
