import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function ask(page: Page, question: string) {
  await page.locator('#consult-input').fill(question)
  await page.locator('#consult-input').press('Enter')
}
test('道路の質問から場所だけを提案し、距離のmとcmを変換して上限を含める', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('./#ask')
  await ask(page, '交差点から何m離れたら駐停車できますか？')
  await expect(page.locator('[data-overview=nostop]')).toContainText('5m以内')
  const evidence = page.locator('[data-overview=nostop] .note-sources')
  await evidence.locator('summary').click()
  await evidence.getByRole('button', { name: '道路交通法第44条第1項', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('交差点の側端')
  await page.getByRole('dialog').getByRole('button', { name: '閉じる' }).click()
  await expect(page.locator('[data-fact=place] b')).toHaveText('交差点の側端')
  const distance = page.locator('#consult-reply')
  await distance.fill('5.001m')
  await distance.press('Enter')
  await expect(page.locator('#ask-error')).toContainText('1cm単位')
  await distance.fill('５００ｃｍ')
  await expect(page.locator('#ask-unit')).toContainText('5m（500cm）')
  await distance.press('Enter')
  await page
    .locator('.ask-options')
    .getByRole('button', { name: /一般車で/ })
    .click()
  await button(page, 'この条件で判定する').click()
  await expect(page.locator('.ask-result h2')).toHaveText('駐車も停車も禁止される距離です')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await checkA11y(page)
})
test('自転車の複合質問は入力なしで要点と出典を読める。補助金は着用の相談に誘導しない', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  await button(page, 'ほかの質問例を見る').click()
  await page.getByRole('button', { name: /自転車のルール/ }).click()
  await expect(page.locator('.plan-open')).toHaveCount(3)
  for (const [id, answer] of [
    ['sidewalk', '70歳以上'],
    ['helmet', '努力義務'],
    ['blueticket', '16歳以上'],
  ]) {
    const note = page.locator('[data-overview=' + id + ']')
    await expect(note).toBeVisible()
    await expect(note).toContainText(answer)
    await note.locator('summary').click()
    await expect(note.locator('.topic-links button').first()).toContainText('道路交通法')
  }
  await checkA11y(page)
  await button(page, '新しい相談').click()
  await ask(page, '自転車のヘルメット購入補助を申請する方法は？')
  await expect(page.locator('.plan-notices')).toContainText('補助金')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
})
