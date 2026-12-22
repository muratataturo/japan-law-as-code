import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { find, render } from './law-text.ts'
import type { ElementNode } from './source-format.ts'

export const scheduleFile = 'data/service-schedule.json'
export function extractSchedule(root: ElementNode, revision: string) {
  const matches = [...find(root, 'AppdxTable')].filter(
    (t) => [...find(t, 'AppdxTableTitle')].map(render).join('') === '別表第四',
  )
  assert.equal(matches.length, 1)
  const [t] = matches
  const articles = [...find(t, 'RelatedArticleNum')].map(render).join('')
  const [headings, ...rows] = [...find(t, 'TableRow')].map((r) => [...find(r, 'TableColumn')].map(render))
  assert.equal(rows.length, 7)
  assert.ok([headings, ...rows].every((r) => r.length === 4 && r.every(Boolean)))
  return { revision, title: '別表第四', articles, headings, rows }
}

// This is a schedule, not a paragraph of the main body. A statutory change
// requires a new review of the four columns before we accept the new text.
export function verifySchedule(revision: string, root?: ElementNode) {
  const text = readFileSync(scheduleFile, 'utf8')
  assert.equal(
    createHash('sha256').update(text).digest('hex'),
    'beb9754933e6fb9524b74e2f3b9ea7282f377be44bae787da406558bf43111e8',
  )
  const pinned = JSON.parse(text)
  assert.equal(pinned.revision, revision)
  if (root) assert.deepEqual(extractSchedule(root, revision), pinned)
}
