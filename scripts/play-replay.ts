import { join } from 'node:path'
import { writeFile } from 'node:fs/promises'
import { scenarioDigest, type Journey } from '../checks/compound-journeys.ts'
import type { Example } from '../src/examples/types.ts'
import { walkConsult } from './walk-consult.ts'
import { walkCompound } from './walk-compound.ts'
import { verifyFooter, type Run } from './consult-browser.ts'
import { engineId, consultId } from './engine-id.ts'
export async function playConsult(
  { page, base, commit, browserName, browser, checkSite }: Run,
  selected: Example[],
  progress = false,
) {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '#ask')
  await verifyFooter(page, commit)
  const rows: Array<Pick<Example, 'id' | 'rule' | 'status'> & Awaited<ReturnType<typeof walkConsult>>> = []
  for (const e of selected) {
    try {
      const result = await walkConsult(page, e)
      rows.push({ id: e.id, rule: e.rule, status: e.status, ...result })
      await page.getByRole('button', { name: '新しい相談', exact: true }).click()
      if (progress && rows.length % 25 === 0) console.log(rows.length, '/', selected.length)
    } catch (error) {
      console.error(e.id, 'failed after', rows.length, 'completed')
      throw error
    }
  }
  await checkSite()
  return {
    format: 'jp-law-consult-replay/v1' as const,
    base,
    commit,
    engine: engineId,
    browserName,
    browser,
    checkedAt: new Date().toISOString(),
    totals: consultTotals(rows),
    rows,
  }
}
export type SingleReport = Awaited<ReturnType<typeof playConsult>>
export function consultTotals(rows: ReadonlyArray<{ reason: string }>) {
  const totals: Record<string, number> = {}
  for (const row of rows) totals[row.reason] = (totals[row.reason] ?? 0) + 1
  return totals
}
export async function playCompound(
  { page, base, commit, browserName, browser, folder, checkSite }: Run,
  selected: Journey[],
) {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '#ask')
  await verifyFooter(page, commit)
  const rows = []
  for (const sample of selected) {
    const { id, order, turns, record } = await walkCompound(page, sample)
    if (folder) await writeFile(join(folder, id + '.json'), JSON.stringify(record, null, 2) + '\n')
    rows.push({ id, scenario: await scenarioDigest(sample), order, turns, sha256: record.sha256 })
    if (folder) console.log(rows.length + '/' + selected.length, id, record.sha256.slice(0, 10))
    await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  }
  await checkSite()
  return {
    format: 'jp-law-compound-replay/v1' as const,
    commit,
    base,
    checkedAt: new Date().toISOString(),
    browserName,
    browser,
    engineId,
    consultId,
    summary: compoundSummary(rows),
    rows,
  }
}
export type CompoundReport = Awaited<ReturnType<typeof playCompound>>
export function compoundSummary(
  rows: ReadonlyArray<{
    turns: ReadonlyArray<{ rule: string; questions: readonly unknown[]; from?: unknown; status: string }>
  }>,
) {
  const entries = rows.flatMap((row) => row.turns)
  return {
    questions: rows.length,
    topics: new Set(entries.map((t) => t.rule)).size,
    parts: entries.length,
    turns: entries.reduce((n, t) => n + t.questions.length, 0),
    links: entries.filter((t) => t.from).length,
    review: entries.filter((t) => t.status === 'review').length,
    blocked: entries.filter((t) => t.status === 'invalid').length,
  }
}
