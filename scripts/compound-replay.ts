import assert from 'node:assert/strict'
import { join } from 'node:path'
import { writeFile } from 'node:fs/promises'
import { journeys } from '../checks/compound-journeys.ts'
import { browseConsult } from './consult-browser.ts'
import { playCompound } from './play-replay.ts'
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

await browseConsult('compound', async (run) => {
  const result = await playCompound(run, selected)
  const { folder, commit, browserName } = run
  const { rows, summary } = result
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
