import { test, expect } from '@playwright/test'
import { checkA11y, tabThrough } from './support.ts'
test('質問の数値を個別に外せる。質問と外した値を送信・保存しない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 845 })
  await page.goto('./#results', { waitUntil: 'networkidle' })
  // Firefox can defer loading until the first sample is rendered, after
  // networkidle. Load both faces before typing and keep the request check strict.
  await expect(page.locator('#question-input')).toBeVisible()
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('600 16px LabSerif', '課税所得'),
      document.fonts.load('600 16px Manrope', '7005000'),
    ])
    await document.fonts.ready
  })
  // Chrome may re-request the site's icon on a change of view. Allow only
  // that exact same-origin resource, with no query, request body or method change.
  const icon = new URL('./mark.svg', page.url()).href
  const unexpected: string[] = []
  page.on('request', (r) => {
    if (r.url() !== icon || r.method() !== 'GET' || r.postData() !== null) unexpected.push(r.url())
  })
  const question = page.locator('#question-input')
  const ask = async (q: string) => {
    await question.fill(q)
    await question.press('Enter')
  }
  const candidate = page.locator('.topic-matches')
  await ask('実働8時間1分、休憩45分で足りる？')
  await expect(candidate.getByRole('checkbox')).toHaveCount(2)
  await expect(candidate).toContainText('481分（8時間1分）')
  await candidate.getByRole('checkbox', { name: /45分/ }).uncheck()
  await expect(candidate.getByRole('button')).toContainText('1項目を入れて開く')
  await candidate.getByRole('button').click()
  await expect(page.locator('#fact-work')).toHaveValue('481')
  await expect(page.locator('#fact-rest')).toHaveValue('')
  await expect(page.locator('#fact-applicability')).toHaveValue('')
  await expect(question).toHaveValue('')
  await page.locator('.explanation').getByRole('button', { name: 'JSON', exact: true }).click()
  const raw = JSON.parse(await page.locator('.tab-body pre').innerText())
  expect(raw.record.facts).toEqual({ work: 481 })
  expect(JSON.stringify(raw)).not.toContain('休憩45分で足りる')
  expect(page.url()).toMatch(/#work$/)
  await ask('課税所得700万5000円の所得税は？')
  await expect(candidate).toContainText('7,005,000円')
  await candidate.getByRole('checkbox').uncheck()
  await expect(candidate.getByRole('button')).toContainText('空欄で開く')
  await candidate.getByRole('button').click()
  await expect(page.locator('#fact-taxable')).toHaveValue('')
  await ask('課税所得1,23円の所得税は？')
  await expect(candidate).toContainText('特定できません')
  await expect(candidate.getByRole('checkbox')).toHaveCount(0)
  await ask('課税所得700万5000円の所得税は？')
  await expect(candidate.getByRole('checkbox')).toBeChecked()
  await candidate.getByRole('button').click()
  await expect(page.locator('#fact-taxable')).toHaveValue('7005000')
  expect(await page.evaluate(() => localStorage.getItem('jp-law-lab/history/v1'))).toBeNull()
  expect(unexpected).toEqual([])
})
test('質問の金利は百分率とbpを示し、チェックを切り替えてもキーボードで開ける', async ({ page }) => {
  await page.goto('./#case/break-overtime')
  await page.setViewportSize({ width: 375, height: 900 })
  const input = page.locator('#question-input')
  await input.fill('元本100万円で年利は15.01%です')
  await input.press('Enter')
  const list = page.locator('.topic-matches')
  await expect(list).toContainText('15.01%（1,501bp）')
  await expect(list).toContainText('1,000,000円')
  await checkA11y(page)
  const focus = list.getByRole('checkbox', { name: /年率/ })
  await focus.focus()
  await page.keyboard.press('Space')
  await expect(focus).not.toBeChecked()
  await page.keyboard.press('Space')
  await expect(focus).toBeChecked()
  await tabThrough(page, -2)
  await expect(list.getByRole('button')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#fact-rate')).toHaveValue('15.01')
  await expect(page.locator('#fact-principal')).toHaveValue('1000000')
  await expect(page.locator('.headline h3')).toHaveText('判定に必要な情報が足りません')
})
