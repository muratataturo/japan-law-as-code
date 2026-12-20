import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { checkA11y } from './support.ts'
const fit = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
async function ask(page: Page, text: string) {
  await page.goto('./#ask')
  const box = page.locator('#consult-input')
  await box.fill(text)
  await box.press('Enter')
}
test('民法の2条を続けて読み、参照記録から本文を照合し、一字の変更を検出する', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await ask(page, '民法第709条と710条を確認する個人的な質問')
  const cards = page.locator('.law-excerpt')
  await expect(cards).toHaveCount(2)
  await expect(cards.first()).toContainText('不法行為による損害賠償')
  await expect(cards.last()).toContainText('財産以外の損害')
  await expect(cards.first().getByRole('link', { name: /e-Gov/ })).toHaveAttribute(
    'href',
    /^https:\/\/laws\.e-gov\.go\.jp\/law\//,
  )
  await fit(page)
  await checkA11y(page)
  const save = page.waitForEvent('download')
  await cards.first().getByRole('button', { name: '参照記録' }).click()
  const file = await (await save).path()
  const raw = readFileSync(file, 'utf8')
  expect(raw).not.toContain('個人的な質問')
  expect(requests.filter((u) => u.endsWith('/data/articles/civil.jsonl'))).toHaveLength(1)
  expect(requests.some((u) => decodeURIComponent(u).includes('個人的な質問'))).toBeFalsy()
  await cards.first().locator('.law-metadata summary').click()
  await cards.first().getByRole('link', { name: '記録の照合' }).click()
  const input = page.locator('input[type=file]')
  await input.setInputFiles(file)
  const result = page.locator('.import-result')
  await expect(result).toContainText('条文の版・参照位置・本文が一致')
  await expect(result).toContainText('第七百九条')
  await fit(page)
  const wrong = JSON.parse(raw)
  wrong.paragraphs[0].text = wrong.paragraphs[0].text.slice(1)
  await input.setInputFiles({
    name: 'wrong.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(wrong)),
  })
  await expect(result).toContainText('再現できません')
  await expect(result).not.toContainText('第七百九条')
})
test('法令なしの問いに選択肢で答え、条文にある判定だけを新しく開始する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await ask(page, '第34条の内容は？')
  await expect(page.locator('.law-excerpt-box')).toHaveCount(0)
  await page.getByRole('button', { name: '労働基準法', exact: true }).click()
  await expect(page.locator('.law-excerpt-body')).toContainText('四十五分')
  await expect(page.locator('.law-excerpt-body li')).toHaveCount(3)
  await fit(page)
  await page.locator('.article-related summary').click()
  await page.locator('.article-related').getByRole('button', { name: '休憩時間' }).click()
  await expect(page.locator('.ask-thread')).toContainText('何時間働きましたか')
  await expect(page.locator('.ask-quote')).toHaveCount(0)
})
test('道交法の枝番号と3項を読み、根拠と使用例を開く。本文改変時は非表示、再取得で復帰', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 738 })
  const bad = Buffer.from(readFileSync('data/articles/traffic.jsonl'))
  bad[29] ^= 1
  await page.route('**/data/articles/traffic.jsonl', (r) => r.fulfill({ body: bad }), { times: 1 })
  await ask(page, '道交法第７１条の３第３項')
  await expect(page.locator('.law-fallback')).toContainText('照合できませんでした')
  await expect(page.locator('.law-excerpt-body')).toHaveCount(0)
  await page.getByRole('button', { name: 'もう一度読み込む' }).click()
  await expect(page.locator('.law-excerpt-body li')).toHaveCount(1)
  await expect(page.locator('.law-excerpt-body')).toContainText('幼児用補助装置')
  await fit(page)
  await page.getByRole('button', { name: '第3項の根拠と使用例' }).click()
  await expect(page.getByRole('dialog')).toContainText('幼児用補助装置')
})
test('具体的な相談に同じ法令の条文を併記し、勤務時間の質問に戻れる', async ({ page }) => {
  await ask(page, '労基法34条で、8時間勤務の休憩は何分？')
  await page.locator('.linked-article summary').first().click()
  await expect(page.locator('.law-excerpt-body')).toContainText('四十五分')
  await page.locator('.linked-article summary').first().click()
  await expect(page.locator('.ask-thread')).toContainText('何時間働きましたか')
  await page.getByRole('button', { name: '8時間', exact: true }).click()
  await expect(page.locator('.ask-thread')).toContainText('休憩')
})
test('不明な法令、別の時点、未収録法、附則、欠番について無関係な本文や判定を出さない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const samples = [
    ['架空民法709条', '法令名を確認できませんでした'],
    ['旧民法709条', '過去や将来の版'],
    ['著作権法30条', '原文へのリンクを収録'],
    ['民法附則1条', '本則と附則'],
    ['労基法第34条第7項', '指定の条・項を確認できません'],
    ['民法第1条～第5条', '指定を確認できません'],
  ]
  for (const [text, reply] of samples) {
    await ask(page, text)
    await expect(page.locator('.article-answers')).toContainText(reply)
    await expect(page.locator('.law-excerpt-body, .ask-thread')).toHaveCount(0)
    await fit(page)
    await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  }
})
test('条番号から直接開く・前後に進む・検索結果に戻る・全法令の照合漏れを表示する', async ({ page }) => {
  test.setTimeout(60000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#laws')
  await page.getByRole('link', { name: /本則を検索/ }).click()
  await checkA11y(page)
  const input = page.locator('.text-seek input')
  await input.fill('民法709条')
  await page.locator('.text-seek select').selectOption('civil')
  await page.locator('.text-seek button').click()
  await expect(page.locator('.text-hit')).toHaveCount(1)
  await page.locator('.text-hit').click()
  await expect(page).toHaveURL(/#laws\/text\/civil\/709$/)
  await expect(page.locator('.law-excerpt')).toContainText('第七百九条')
  await page.getByRole('link', { name: '第710条' }).click()
  await expect(page.locator('.law-excerpt')).toContainText('第七百十条')
  await page.getByRole('link', { name: '検索結果に戻る' }).click()
  await expect(input).toHaveValue('民法709条')
  await page.getByRole('button', { name: '横断歩道', exact: true }).click()
  await expect(page.locator('.text-hit').first()).toContainText('道路交通法')
  await fit(page)
  await checkA11y(page)
  await page.route('**/data/articles/labor.jsonl', (r) => r.abort())
  await page.locator('.text-seek select').selectOption('')
  await input.fill('休憩')
  await input.press('Enter')
  await expect(page.locator('.text-results [role=alert]')).toContainText('1法令を取得・照合できなかった', {
    timeout: 20000,
  })
  await expect(page.locator('.text-results details')).toContainText('労働基準法')
  await expect(page.locator('.text-results h2')).toContainText('確認できた範囲')
  await fit(page)
})
