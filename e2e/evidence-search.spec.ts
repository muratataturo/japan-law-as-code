import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { checkA11y } from './support.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }
const fit = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
const wait = async (page: Page) => expect(page.locator('.ev-answer')).toBeVisible({ timeout: 60000 })
async function ask(page: Page, text: string) {
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill(text)
  await input.press('Enter')
}

test('Askの未知の質問は操作後に限って本則を読み、質問を送らず候補から出典に進める', async ({
  page,
  context,
}) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 390, height: 850 })
  const requests: string[] = []
  context.on('request', (r) => requests.push(decodeURIComponent(r.url()) + (r.postData() ?? '')))
  const marker = '固有メモ123xy'
  await ask(page, marker + ' 医薬品等の誇大広告を規制する条文を教えて')
  const go = page.getByRole('button', { name: 'この質問で条文を探す' })
  await expect(go).toBeVisible()
  expect(requests.filter((u) => u.includes('/data/articles/'))).toHaveLength(0)
  await go.click()
  await wait(page)
  const first = page.locator('.evidence-card').first()
  await expect(first).toContainText('第六十六条')
  await expect(first).toContainText('誇大広告')
  await expect(page.locator('.ev-note')).toContainText('個別の適用は判定していません')
  await expect(page.locator('.ev-cite').first()).toContainText('第1項')
  await fit(page)
  await first.click()
  const block = page.locator('.ev-article')
  await expect(block.locator('.law-excerpt')).toContainText('誇大')
  await expect(block.getByRole('link', { name: /e-Gov/ })).toHaveAttribute('href', /335AC0000000145/)
  await expect(block.getByRole('link', { name: /条の全体/ })).toHaveAttribute(
    'href',
    '#laws/text/medicines/66',
  )
  await block.getByRole('button', { name: '条の全体', exact: true }).click()
  await expect(block.locator('.law-excerpt')).toContainText('第2項')
  await block.getByRole('button', { name: '第1項', exact: true }).click()
  await expect(block.locator('.law-excerpt')).not.toContainText('第2項')
  await expect(block.locator('.law-excerpt')).toContainText('誇大')
  await fit(page)
  await checkA11y(page)
  await first.click()
  await page.locator('.ev-log summary').click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '検索記録を保存' }).click()
  const file = await (await download).path()
  const raw = readFileSync(file, 'utf8')
  expect(raw).not.toContain(marker)
  const record = JSON.parse(raw)
  expect(record.scope.laws).toBe(manifest.entries.length)
  expect(record.hits[0].revision).toBe(manifest.entries.find((v) => v.key === 'medicines')!.revision)
  expect(record.hits[0].sourceSha256).toMatch(/^[a-f0-9]{64}$/)
  const upload = page.locator('.ev-log input[type=file]')
  await upload.setInputFiles(file)
  await expect(page.locator('.ev-verdict')).toContainText('すべて一致')
  record.hits[0].snippet += '改変'
  await upload.setInputFiles({
    name: 'changed.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(record)),
  })
  await expect(page.locator('.ev-verdict')).toContainText('一致しません')
  expect(requests.join('')).not.toContain(marker)
  expect(
    await page.evaluate(() =>
      [location.href, JSON.stringify(localStorage), JSON.stringify(sessionStorage)].join(''),
    ),
  ).not.toContain(marker)
  await checkA11y(page)
})

test('入力の足りない問いは短い例文で補い、候補を取得せず条件確認へ戻れる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 })
  await ask(page, '次のうち、誤っているものを教えてください。')
  await expect(page.locator('.ask-body h2')).toHaveText('どの選択肢について確認しますか？')
  await expect(page.locator('.evidence')).toHaveCount(0)
  const send = page.getByRole('button', { name: '続ける', exact: true })
  await expect(send).toBeDisabled()
  const more = page.locator('.ev-details textarea')
  await more.fill('どれが正しいですか')
  await expect(send).toBeDisabled()
  await page.getByRole('button', { name: '例文を入れる' }).click()
  await expect(more).toHaveValue(/実働が8時間/)
  await checkA11y(page)
  await fit(page)
  await send.click()
  await expect(page.locator('.ev-details')).toHaveCount(0)
  await expect(page.locator('main')).toContainText('休憩')
  await page.reload()
  await ask(page, 'これって違法ですか？')
  await expect(page.locator('.ev-details')).toContainText('状況と知りたいこと')
  await fit(page)
})

test('法令索引で本則の検索方法を切り替え、検索語の変更で以前の結果を消す', async ({ page }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 320, height: 760 })
  await page.goto('./#laws/text')
  await page.getByRole('link', { name: '質問文から' }).click()
  const box = page.getByRole('textbox', { name: '条文を探す質問' })
  await expect(box).toBeVisible()
  await fit(page)
  await checkA11y(page)
  await box.fill('あ'.repeat(301))
  await expect(page.locator('.ev-box button')).toBeDisabled()
  await page.getByRole('button', { name: '道路', exact: true }).click()
  await expect(box).toHaveValue(/横断歩道/)
  await box.press('Enter')
  await wait(page)
  await expect(page.locator('.evidence-card').first()).toContainText('第三十八条')
  await fit(page)
  await box.fill('薬機法第66条第2項')
  await expect(page.locator('.evidence-card')).toHaveCount(0)
  await box.press('Enter')
  await wait(page)
  await expect(page.locator('.evidence-card')).toHaveCount(1)
  await expect(page.locator('.evidence-card')).toContainText('第2項')
  await box.fill('来週の天気は？')
  await box.press('Enter')
  await wait(page)
  await expect(page.locator('.ev-summary')).toContainText('候補を絞れません')
  await expect(page.locator('.evidence-card')).toHaveCount(0)
  await fit(page)
  await page.getByRole('link', { name: '語句・条番号' }).click()
  await expect(page.locator('.text-search')).toBeVisible()
})

test('1冊でも破損した場合は全候補を保留し、再取得・中止後も古い結果を残さない', async ({ page, context }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('./#laws/find')
  const start = page.locator('.ev-box button')
  await page.locator('.ev-box textarea').fill('損害賠償と消滅時効')
  await context.route('**/data/articles/civil.jsonl', (r) => r.fulfill({ body: 'error', status: 200 }), {
    times: 1,
  })
  await start.click()
  await expect(page.locator('.ev-failed')).toContainText('民法の本文', { timeout: 20000 })
  await expect(page.locator('.ev-list')).toHaveCount(0)
  await page.getByRole('button', { name: 'もう一度検索' }).click()
  await page.getByRole('button', { name: '中止', exact: true }).click()
  await expect(page.locator('.ev-feedback')).toBeEmpty()
  await start.click()
  await wait(page)
  await expect(page.locator('.evidence-card').first()).toContainText('消滅時効')
  await fit(page)
})
