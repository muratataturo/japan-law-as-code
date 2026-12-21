import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'

async function submit(page: Page, text: string) {
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(text)
  await page.locator('#consult-input').press('Enter')
}
test('勤務日が決まったかを聞き返す。一部の短縮や確定前に終日分を計算しない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await submit(page, 'シフトを削られた。バイト代の補償は？')
  const options = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(options.getByRole('button')).toHaveCount(4)
  await checkA11y(page)
  for (const text of ['確定後に一部だけ短縮', '確定する前・わからない']) {
    await options.getByText(text, { exact: true }).click()
    await expect(page.locator('.guide[open]')).toContainText('差額')
    await expect(page.locator('#consult-reply, .stage-question')).toHaveCount(0)
    await expect(page.locator('a[href="#laws/text/contract/8/1"]')).toBeVisible()
    await page.getByRole('button', { name: '前提を選び直す' }).click()
  }
  await options.getByText('確定後に丸1日休み', { exact: true }).click()
  await expect(page.locator('h1')).toContainText('休業手当')
  await expect(page.locator('.ask-options')).toContainText('部分休業')
  await expect(page.locator('.guide[open]')).toContainText('確定')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await expect(options).toBeVisible()
})
test('20日前の解雇予告。計算と原則、解雇の有効性を区別し、10日分を確認する', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 814 })
  await submit(page, '解雇は20日前に予告されました。予告が短くても有効？手当はどれだけ？')
  await expect(page.locator('.guide-overview')).toBeInViewport()
  await expect(page.locator('.guide')).toHaveCount(2)
  await expect(page.locator('.guide summary').first()).toContainText('有効性は決まりません')
  await expect(page.locator('.guide[open]')).toHaveCount(0)
  await page.getByRole('button', { name: /解雇制限・適用除外・例外なし/ }).click()
  const run = page.getByRole('button', { name: 'この条件で判定する', exact: true })
  await expect(run).toBeVisible()
  await run.click()
  await expect(page.locator('.ask-result')).toContainText('平均賃金の10日分以上')
  await expect(page.locator('.ask-result')).toContainText('有効性')
})
test('一般の勤務時間・休日の頻度・協定の上限・割増率を独立に確認する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await submit(page, '労働時間と休日の決まり、残業は無制限にさせられる？割増率も教えて。')
  await expect(page.locator('.plan-open')).toHaveCount(4)
  for (const [name, value] of [
    ['hours', '週40時間'],
    ['dayoff', '毎週1日'],
    ['overtime', '月45時間'],
    ['premium', '35％以上'],
  ]) {
    await expect(page.locator('[data-overview=' + name + ']')).toContainText(value)
  }
  await page.locator('.guide summary').click()
  await expect(page.locator('.guide[open]')).toContainText('100時間未満')
  await checkA11y(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('現職で明示した16年間だけを月数にし、出勤率の分母を聞き返せる', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await submit(page, 'この会社で16年間勤務しています。年休は何日付与されますか？')
  const main = page.locator('main')
  await expect(main).toContainText('192か月')
  await expect(main).toContainText('働くことになっていた日は全部で何日')
  await expect(page.getByRole('button', { name: '240日', exact: true })).toBeVisible()
  await checkA11y(page)
})

test('社内に介護休業規定がないと言われた人を日数の入力に誘導しない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await submit(page, '母の介護休業を申し出たら、会社から制度がないと言われた。')
  await expect(page.locator('.guide[open]')).toContainText('継続雇用1年未満')
  await expect(page.locator('.guide[open]')).toContainText('労使協定')
  await expect(page.locator('.guide a[href*="ryouritsu/kaigo/leave/"]')).toBeVisible()
  await expect(page.locator('#consult-reply, .stage-question')).toHaveCount(0)
  await checkA11y(page)
})
