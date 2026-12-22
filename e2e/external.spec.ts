import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
const path = '#results/unknown'
const fits = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
const download = async (page: Page, name: string) => {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name, exact: true }).click(),
  ])
  return readFile(await file.path(), 'utf8')
}

test('初回の5集合を切り替え、誤開始・不足から期待理由と原典に戻る', async ({ page }) => {
  test.setTimeout(100000)
  await page.goto('./#results')
  await page.locator('.unknown-gate').click()
  await expect(page.locator('.faq h1')).toHaveText('質問への応答を検証')
  await page.getByLabel('検査を切り替える').selectOption('')
  await expect(page.locator('.faq h1')).toHaveText('初めて見る質問での評価')
  const tab = page.locator('.faq-tabs a'),
    cards = page.locator('.faq-percent b')
  await expect(tab).toHaveCount(5)
  await expect(cards).toHaveText(['50.0%', '7.7%', '11.6%'])
  await page.locator('.faq-other summary').click()
  await expect(page.locator('.faq-stats')).toContainText('23.7% 〜 76.3%')
  await page.locator('.faq-caution summary').click()
  await expect(page.locator('.faq-caution')).toContainText('初期版が2/2')
  await page.getByRole('button', { name: /次へ.*記録/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('9〜16')
  await page.getByRole('button', { name: /取りこぼし/ }).click()
  await expect(page.locator('.faq-row')).toHaveCount(5)
  const record = page.locator('.faq-row').filter({ hasText: '15137' })
  await record.locator('summary').click()
  await expect(record).toContainText('孫養子')
  await expect(record.getByRole('link', { name: /国税庁/ })).toHaveAttribute(
    'href',
    /^https:\/\/www.nta.go.jp/,
  )
  await checkA11y(page)
  await page.setViewportSize({ width: 320, height: 740 })
  await fits(page)
  await record.getByRole('link', { name: /15137/ }).click()
  await expect(page).toHaveURL(/#results\/unknown\/audit\/15137$/)
  await expect(page.locator('.faq-row[open]')).toHaveCount(1)
  await tab.nth(1).click()
  await expect(cards).toHaveText(['50.0%', '28.8%', '11.3%'])
  await page.getByRole('button', { name: /条文照会/ }).click()
  await expect(page.locator('.faq-amount')).toContainText('32件')
  await tab.nth(2).click()
  await expect(page.locator('.faq-intro h2')).toContainText('子育てFAQ')
  const box = page.getByPlaceholder('行ID・テーマ・出典')
  await box.fill('k430')
  await page.getByRole('button', { name: /誤開始/ }).click()
  await expect(page.locator('.faq-row')).toHaveCount(1)
  await fits(page)
  await tab.nth(3).click()
  await expect(cards).toHaveText(['40.0%', '未計測', '40.0%'])
  await page.locator('.faq-row').first().locator('summary').click()
  await expect(page.locator('.faq-row[open] .faq-reason')).toContainText('組み合わせた原問')
  const json = JSON.parse(await download(page, '記録を保存'))
  expect(json.rows).toHaveLength(10)
  expect(json.rows[0]).not.toHaveProperty('question')
  await tab.nth(4).click()
  await expect(cards).toHaveText(['45.0%', '未計測', '75.0%'])
  await fits(page)
  await checkA11y(page)
})

test('手元の複合質問を複数選択で評価し、履歴も本文入りの出力も残さない', async ({ page }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 375, height: 790 })
  await page.goto('./' + path)
  await page.getByRole('link', { name: '手元の質問で試す' }).click()
  const run = page.getByRole('button', { name: 'この1問を検査' })
  const search = page.getByPlaceholder('テーマ名・IDで探す')
  await expect(run).toBeDisabled()
  const question = '18歳です。お酒もタバコも大丈夫ですか？'
  const requests: string[] = []
  page.on('request', (r) => requests.push(decodeURI(r.url()) + (r.postData() || '')))
  await page.locator('#faq-question').fill(question)
  await expect(run).toBeDisabled()
  for (const id of ['alcohol', 'tobacco']) {
    await search.fill(id)
    const opt = page.locator('.faq-options button').filter({ has: page.getByText(id, { exact: true }) })
    await opt.click()
    await expect(opt).toHaveAttribute('aria-pressed', 'true')
  }
  await run.click()
  await expect(page.locator('.faq-result')).toHaveText('完全一致')
  await expect(page.locator('.faq-query')).toHaveText(question)
  await fits(page)
  await checkA11y(page)
  const result = await download(page, '本文を除いて保存')
  expect(result).not.toContain(question)
  expect(JSON.parse(result).rows[0]).toMatchObject({ exact: true, expected: ['alcohol', 'tobacco'] })
  expect(requests.join('')).not.toContain('タバコ')
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href])),
  ).not.toContain('タバコ')
  await page.getByRole('button', { name: 'すべて消去' }).click()
  await expect(page.locator('.faq-latest')).toHaveCount(0)
  await expect(page.locator('#faq-question')).toHaveValue('')
  await expect(run).toBeDisabled()
})

test('JSONLの形式・重複と中身を検査し、ファイルからの照合でも取りこぼしを出す', async ({ page }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('./' + path + '/try')
  await page.getByRole('button', { name: 'ファイル・一括入力' }).click()
  const run = page.getByRole('button', { name: 'まとめて検査' })
  const input = page.getByLabel('検査するJSONL')
  await page.getByRole('button', { name: '3問の見本を入れる' }).click()
  await run.click()
  await expect(page.locator('.faq-row')).toHaveCount(3)
  await fits(page)
  const file = page.getByLabel('質問ファイルを選ぶ')
  await file.setInputFiles({ name: 'bad.jsonl', mimeType: 'text/plain', buffer: Buffer.from([0xff]) })
  await expect(page.getByRole('alert')).toContainText('UTF-8')
  const valid = JSON.stringify({ id: 'one', question: '駅までの道を教えてください。', expected: ['alcohol'] })
  for (const [text, message] of [
    ['{', 'JSONを確認'],
    [valid + '\n' + valid, '2行目'],
    [valid.replace('alcohol', 'fake'), 'テーマID'],
  ]) {
    await input.fill(text)
    await run.click()
    await expect(page.getByRole('alert')).toContainText(message)
    await expect(page.locator('.faq-latest')).toHaveCount(0)
  }
  await file.setInputFiles({ name: 'test.jsonl', mimeType: 'text/plain', buffer: Buffer.from(valid) })
  await expect(input).toHaveValue(valid)
  await run.click()
  await expect(page.locator('.faq-result')).toHaveText('保留')
  await page.locator('.faq-row summary').click()
  await expect(page.locator('.faq-reason')).toContainText('不足')
  await fits(page)
  await checkA11y(page)
  await page.getByRole('link', { name: '初回の結果' }).click()
  await expect(page.locator('.faq-heading h1')).toHaveText('初めて見る質問での評価')
  await page.getByRole('link', { name: '手元の質問で試す' }).click()
  await page.getByRole('button', { name: 'ファイル・一括入力' }).click()
  await expect(input).toHaveValue('')
})
