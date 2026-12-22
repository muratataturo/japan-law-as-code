import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'

async function compare(p: Page, title: string) {
  await p.goto('./#ask')
  await p.getByRole('button', { name: 'ほかの質問例を見る' }).click()
  await p.locator('.ask-samples button').filter({ hasText: title }).click()
  await expect(p.locator('.plan-answers')).toBeVisible()
}
async function fit(p: Page) {
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}

test('休暇と休業で異なる枠を区別し、条文と適用条件を確認できる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await compare(page, '介護休暇と介護休業')
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('[data-overview=carebreak]')).toContainText('5労働日')
  const period = page.locator('[data-overview=careleave]')
  await expect(period).toContainText('93日')
  await period.locator('.note-sources summary').click()
  await period.locator('.topic-links button').filter({ hasText: '第11条第2項' }).click()
  const dlg = page.getByRole('dialog')
  await expect(dlg).toContainText('九十三日')
  await fit(page)
  await dlg.getByRole('button', { name: '閉じる' }).click()
  await page.locator('.plan-open[data-topic=careleave]').click()
  await page.locator('.ask-options button').filter({ hasText: '不明' }).click()
  await expect(page.getByText('個別の確認が必要です', { exact: true }).first()).toBeVisible()
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fit(page)
})

test('原則限度・休日込みの上限・割増率を比較して、法定休日深夜の率を算出', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await compare(page, '残業時間と割増率')
  for (const [id, short] of [
    ['overtime', '月45時間'],
    ['workload', '100時間未満'],
    ['premium', '35％以上'],
  ]) {
    const note = page.locator('[data-overview=' + id + ']')
    await expect(note).toBeVisible()
    await expect(note).toContainText(short)
  }
  await fit(page)
  await checkA11y(page)
  await page.locator('.plan-open[data-topic=premium]').click()
  await page.locator('.ask-options').getByRole('button', { name: '法定休日労働', exact: true }).click()
  await page.locator('.ask-options button').filter({ hasText: '深夜に該当' }).click()
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toContainText('60％')
  await fit(page)
})

test('シフト中の深夜帯を読み取り、法定休日に該当する場合を確認する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.goto('./#ask')
  const box = page.locator('#consult-input')
  await box.fill('アルバイトで18時から23時まで働きます。深夜は割増になるそうですが、どんな制度？')
  await box.press('Enter')
  await expect(page.locator('.night-hours strong')).toHaveText('22:00 〜 23:00')
  await expect(page.locator('.night-hours')).toContainText('休憩を除いた実働分')
  await expect(page.locator('.topic-note')).toContainText('25％以上')
  await fit(page)
  await checkA11y(page)
  await page.locator('.ask-options').getByRole('button', { name: '法定休日労働', exact: true }).click()
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toContainText('60％')
})
