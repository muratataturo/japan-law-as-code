import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { examples } from '../src/examples/index.ts'
import { playConsult } from './play-replay.ts'
import { browseConsult } from './consult-browser.ts'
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

await browseConsult('replay', async (run) => {
  const result = await playConsult(run, selected, true)

  const { rows, totals } = result
  const path = join(run.folder, 'results.json')
  await writeFile(path, JSON.stringify(result, null, 2) + '\n')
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
