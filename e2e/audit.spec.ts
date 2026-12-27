import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import matrix from '../checks/matrix.json' with { type: 'json' }
import { examples } from '../src/examples/index.ts'
import { checkA11y } from './support.ts'

// Allow for slow readers as the corpus grows. Every receipt and the aggregate
// must be accounted for before completion even if this budget is not used.
const batchTimeout = Math.max(150_000, examples.length * 60)
test('明示したときだけ配信ログを一括取得し、再計算と集計の両方を確認する', async ({ page }) => {
  test.setTimeout(batchTimeout + 50_000)
  const accessed: string[] = []
  page.on('request', (request) => {
    if (request.url().includes('/data/receipts/')) accessed.push(request.url().split('/').at(-1)!)
  })
  await page.goto('./#results')
  await page.getByRole('link', { name: '公開ログを一括照合' }).click()
  const phase = page.locator('.batch-state-label h2')
  await expect(phase).toHaveText('公開ログを再計算')
  expect(accessed).toHaveLength(0)
  await checkA11y(page)
  await page.getByRole('button', { name: '照合を開始' }).click()
  await expect(phase).toHaveText('全件一致', { timeout: batchTimeout })
  expect(accessed.sort()).toEqual(examples.map((e) => e.id + '.json').sort())
  await expect(page.locator('.check-squares .passed')).toHaveCount(examples.length)
  await expect(page.locator('.batch-key')).toContainText('一致 ' + examples.length)
  await page.getByText('全ログのハッシュと照合方法').click()
  await expect(page.locator('.audit-proof .mono').last()).toHaveText(matrix.exampleDigest)
  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name: '結果を保存' }).click()
  const report = JSON.parse(readFileSync(await (await downloaded).path(), 'utf-8'))
  expect(report.checks.map((row: { id: string }) => row.id)).toEqual(examples.map((e) => e.id))
  expect(report.ok).toBe(true)
  expect(report.digest).toBe(matrix.exampleDigest)
  expect(report.commit).toMatch(/^[a-f0-9]{40}$/)
  await page.setViewportSize({ width: 320, height: 780 })
  await checkA11y(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByRole('button', { name: '税金', exact: true }).click()
  await page.getByRole('searchbox', { name: '事例名・出典・ルールで検索' }).fill('income-nta')
  await expect(page.locator('.audit-line')).toHaveCount(1)
  await page.locator('.audit-line').click()
  await expect(page.locator('.record-headline')).toContainText('974,000円')
  await page.goBack()
  await expect(phase).toHaveText('全件一致')
  await expect(page.getByRole('button', { name: '結果を保存' })).toBeVisible()
})

test('版が異なる配信と中止、破損、取り違え、取得失敗を区別する', async ({ page }) => {
  test.setTimeout(batchTimeout + 50_000)
  await page.setViewportSize({ width: 320, height: 780 })
  // On retry, the actual server must deliver all but the four injected faults.
  // Count every request, including duplicates, and inspect the actual report.
  const delivered: string[] = []
  const files = new Set(examples.map((e) => e.id + '.json'))
  let fetched = 0
  let release: () => void
  const ready = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/data/version.json', (r) => r.fulfill({ json: { commit: 'unavailable' } }))
  await page.route('**/data/receipts/*.json', async (r) => {
    fetched++
    await ready
    return r.abort().catch(() => {})
  })
  await page.goto('./#results/audit')
  await page.getByRole('button', { name: '照合を開始' }).click()
  const phase = page.locator('.batch-state-label h2')
  await expect(phase).toHaveText('配信の版が異なります')
  await expect(page.locator('.check-squares .waiting')).toHaveCount(files.size)
  expect(await page.locator('.check-squares').evaluate((e) => e.clientHeight)).toBeLessThanOrEqual(160)
  expect(fetched).toBe(0)
  await page.unroute('**/data/version.json')
  const retry = page.getByRole('button', { name: 'もう一度照合' })
  await retry.click()
  await expect(phase).toHaveText('照合中')
  await expect.poll(() => fetched).toBe(4)
  await page.getByRole('button', { name: '照合を中止' }).click()
  await expect(phase).toHaveText('途中で中止')
  release!()
  await page.unroute('**/data/receipts/*.json')
  // Keep routing enabled until the last response. Removing the final
  // handler in the middle of a burst switches the browser's interception
  // mode while requests are in flight. Count exactly once before dispatch.
  const faults = new Set(['income-nta.json', 'break-overtime.json', 'gift-general.json', 'wage-tokyo.json'])
  await page.route('**/data/receipts/*.json', async (r) => {
    const file = r.request().url().split('/').at(-1)!
    delivered.push(file)
    if (!faults.delete(file)) return r.continue()
    if (file === 'income-nta.json') return r.fulfill({ status: 404 })
    if (file === 'break-overtime.json') return r.fulfill({ body: '{', contentType: 'application/json' })
    if (file === 'gift-general.json')
      return r.fulfill({ path: 'dist/data/receipts/gift-mixed.json', contentType: 'application/json' })
    const json = JSON.parse(readFileSync('dist/data/receipts/wage-tokyo.json', 'utf8'))
    json.record.decision.headline = '編集後'
    await r.fulfill({ json })
  })
  await expect(page.getByRole('button', { name: '結果を保存' })).toHaveCount(0)
  await retry.click()
  await expect(phase).toHaveText('要確認のログがあります', { timeout: batchTimeout })
  expect([...faults]).toEqual([])
  expect(delivered.sort()).toEqual([...files].sort())
  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name: '結果を保存' }).click()
  const report = JSON.parse(readFileSync(await (await downloaded).path(), 'utf8'))
  expect(report.ok).toBe(false)
  expect(report.matched).toBe(files.size - 4)
  expect(report.digest).toBeNull()
  expect(report.checks.map((row: { id: string }) => row.id + '.json').sort()).toEqual([...files].sort())
  expect(
    report.checks
      .filter((row: { result: string }) => row.result !== 'match')
      .map((row: { id: string }) => row.id)
      .sort(),
  ).toEqual(['break-overtime', 'gift-general', 'income-nta', 'wage-tokyo'])
  await expect(page.locator('.check-squares .failed')).toHaveCount(4)
  await expect(page.locator('.check-squares .passed')).toHaveCount(files.size - 4)
  await expect(page.locator('.audit-line')).toHaveCount(4)
  await expect(page.locator('.audit-line.failed')).toHaveCount(4)
  await expect(page.locator('.audit-table')).toContainText('取得できません')
  await expect(page.locator('.audit-table')).toContainText('ハッシュと内容が一致しません')
  await expect(page.locator('.audit-table')).toContainText('事例 ID が一致しません')
  await expect(page.locator('.audit-table')).toContainText('検証可能な判定ログではありません')
  await page.getByText('全ログのハッシュと照合方法').click()
  await expect(page.locator('.audit-proof .mono').last()).toContainText('未集計')
  await checkA11y(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
