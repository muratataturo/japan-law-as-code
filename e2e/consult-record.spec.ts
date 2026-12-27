import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { rules } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { maxLogBytes } from '../src/log-file.ts'
import { checkA11y } from './support.ts'

test('相談のまとめに確定分だけを残し、保存したログを履歴とCLIで照合できる', async ({ page }) => {
  test.setTimeout(130_000)
  await page.setViewportSize({ width: 320, height: 710 })
  await page.goto('./#ask')
  const text = '未送信のメモ。年収5000万の税金と贈与税は？'
  await page.locator('#consult-input').fill(text)
  await page.locator('#consult-input').press('Enter')
  await page.locator('[data-topic=gift]').click()
  await page.locator('#consult-reply').fill('9876543円')
  await page.locator('#consult-reply').press('Enter')
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=salary]').click()
  await page.getByRole('button', { name: 'この例で試算する' }).click()
  await page.getByRole('button', { name: '相談のまとめを見る' }).click()
  await page.locator('.consult-record>summary').click()
  const record = page.locator('.record-view')
  await expect(record).toContainText('1件の結果')
  await expect(record).toContainText('未確定1件')
  await expect(record).not.toContainText('9876543')
  await expect(record).not.toContainText('未送信のメモ')
  await record.locator('.record-part>summary').click()
  await expect(record.locator('.record-part')).toContainText('21,989,856円')
  await expect(record.locator('a[href*="nta.go.jp"]').first()).toBeVisible()
  await record.locator('.record-json>summary').click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await checkA11y(page)
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '相談ログを保存' }).click(),
  ])
  const path = await file.path()
  const data = await readFile(path, 'utf8')
  const json = JSON.parse(data)
  expect(json).toEqual(JSON.parse(await record.locator('pre').innerText()))
  expect(json.inputs.find((x: { id: string }) => x.id === 'gift')).toEqual({ id: 'gift' })
  expect(json.format).toBe('jp-law-consult/v1')
  expect(data).not.toContain('未送信のメモ')
  expect(data).not.toContain('9876543')
  expect(
    JSON.parse(execFileSync(process.execPath, ['scripts/law.ts', 'verify', path], { encoding: 'utf8' })),
  ).toMatchObject({ result: 'match', kind: 'consult' })
  await page.locator('nav a[href="#logs"]').click()
  const input = page.locator('.file-check input[type=file]')
  await input.setInputFiles(path)
  const result = page.locator('.import-result')
  await expect(result).toContainText('ハッシュが一致')
  await result.locator('.record-part summary').click()
  await expect(result.locator('dl')).toContainText('5,000万円')
  const review = result.locator('.consult-review')
  await review.getByRole('button', { name: '台東区の資料を再確認した記録' }).click()
  await expect(review.locator('.review-sheet').first()).toContainText('所得割')
  await expect(review.locator('.review-versions code')).toHaveCount(6)
  await expect(review).toContainText('「よくある質問」3件の掲載順')
  await expect(review.getByRole('link', { name: 'ハッシュの全文' })).toHaveAttribute(
    'href',
    /\/data\/consult-reference-review\.json$/,
  )
  await expect(result.locator('.record-view')).toContainText('21,989,856円')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await checkA11y(page)
  await input.setInputFiles({
    name: 'different.json',
    mimeType: 'application/json',
    buffer: Buffer.from(data.replace('21989856', '21989857')),
  })
  await expect(result).toContainText('ハッシュと内容が一致しません')
  await expect(result.locator('.record-view')).toHaveCount(0)
})

test('単独の給与試算を訂正すると新しい入力・ハッシュだけを参照する', async ({ page }) => {
  await page.goto('./#ask')
  await page.locator('.sample-teal').click()
  await page.getByRole('button', { name: 'この例で試算する' }).click()
  const log = page.locator('.consult-record')
  await log.locator(':scope > summary').click()
  await expect(log.locator('.hash')).toBeVisible()
  const old = await log.locator('.hash').textContent()
  await page.getByRole('button', { name: '控除額を変更' }).click()
  await expect(log).toHaveCount(0)
  await page.getByRole('button', { name: '150万円', exact: true }).click()
  await page.getByRole('button', { name: 'この条件で試算する' }).click()
  await log.locator(':scope > summary').click()
  await expect(log.locator('.hash')).toBeVisible()
  expect(await log.locator('.hash').textContent()).not.toBe(old)
  await expect(log).toContainText('21,150,681円')
  await expect(log).not.toContainText('21,989,856円')
})

test('全テーマと年収5,000万円を一緒に出力したJSONを履歴とCLIで再計算できる', async ({ page }) => {
  test.setTimeout(120_000)
  const topics = rules.map(({ id }) => ({
    id,
    facts: examples.find((e) => e.rule === id && ['met', 'unmet', 'calculated'].includes(e.status))!.facts,
  }))
  topics.push({
    id: 'salary',
    facts: { gross: 50_000_000, insurance: 1_500_000, profile: 'example', locality: 'taito' },
  })
  const log = execFileSync(process.execPath, ['scripts/law.ts', 'consult', '-'], {
    input: JSON.stringify(topics),
    maxBuffer: maxLogBytes,
  })
  expect(log.length).toBeLessThanOrEqual(maxLogBytes)
  expect(JSON.parse(log.toString('utf8')).topics).toHaveLength(topics.length)
  const answer = execFileSync(process.execPath, ['scripts/law.ts', 'verify', '-'], {
    input: log,
    encoding: 'utf8',
  })
  expect(JSON.parse(answer)).toMatchObject({ kind: 'consult', result: 'match' })
  await page.goto('./#logs')
  await page
    .locator('.file-check input[type=file]')
    .setInputFiles({ name: 'all-topics.json', mimeType: 'application/json', buffer: log })
  await expect(page.locator('.import-result')).toContainText('ハッシュが一致', { timeout: 60_000 })
})
