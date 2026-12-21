import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
import changes from '../data/family-transition.json' with { type: 'json' }

async function send(page: Page, text: string) {
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill(text)
  await input.press('Enter')
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}
test('養育費の種類を確認し、法定額を選んだときだけ取決めや監護の事情を聞き返す', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await send(page, '子ども2人の養育費はいくら？')
  const choices = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(choices.getByRole('button')).toHaveCount(4)
  await expect(page.locator('.ask-result')).toHaveCount(0)
  await fits(page)
  await checkA11y(page)
  await choices.getByText('まだ取決めがない', { exact: true }).click()
  const step = page.locator('.ask-list [aria-current="step"]')
  await expect(step).toHaveAttribute('data-fact', 'divorce')
  await page.getByRole('button', { name: /施行日.*2026/ }).click()
  await expect(step).toHaveAttribute('data-fact', 'arrangement')
  const input = page.locator('#consult-reply')
  await input.fill('今も取り決めなし')
  await input.press('Enter')
  await expect(step).toHaveAttribute('data-fact', 'care')
  await page.getByRole('button', { name: /離婚時から主に監護し、支払の拒絶/ }).click()
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toContainText('40,000円')
  await expect(page.locator('.ask-result')).toContainText('日割り')
  await fits(page)
  await page.getByRole('button', { name: '判定の詳細・ログを見る' }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const log = page.locator('.tab-body pre')
  await expect(log).toContainText('childSupport.2.1')
  const { record } = JSON.parse(await log.innerText())
  expect(record.facts).toEqual({ divorce: '2026-04-01', arrangement: 'none', care: 'standard', minors: 2 })
  expect(record.decision.values.monthly).toBe(40000)
})
test('施行前の離婚だけで結論を示し、無関係な項目や0円をログに残さない', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await send(page, '令和8年3月31日に離婚済みです。法定養育費は月いくら？')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toContainText('施行日前の離婚')
  await expect(page.locator('.ask-result')).toContainText('通常の養育費')
  await fits(page)
  await page.getByRole('button', { name: '判定の詳細・ログを見る' }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const log = page.locator('.tab-body pre')
  await expect(log).toContainText('civil.r6n33_3.2')
  const { record } = JSON.parse(await log.innerText())
  expect(record.facts).toEqual({ divorce: '2026-03-31' })
  expect(record.decision.values).toEqual({ covers: 0 })
})
test('改正前後の民法・厚年法・施行規則の履歴と変更箇所を狭い画面から照合する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  for (const [key, { before, after }] of Object.entries(changes)) {
    await page.goto('./#laws/article/' + key)
    const details = page.locator('.period-change')
    await expect(details).toContainText(after.sha256)
    if (!(await details.evaluate((el) => el.hasAttribute('open')))) await details.locator('summary').click()
    const rows = details.locator(':scope > div')
    await expect(rows).toHaveCount(2)
    for (const [i, item] of [before, after].entries()) {
      const row = rows.nth(i)
      await expect(row).toContainText(item.sha256)
      await expect(row).toContainText(item.asOf)
      await expect(row.locator('mark').first()).toHaveText(i ? '五年' : '二年')
      await expect(row.locator('a')).toHaveAttribute(
        'href',
        'https://laws.e-gov.go.jp/law/' + item.revision.replace('_', '/'),
      )
    }
    await fits(page)
    if (key === 'civil.768.2') await checkA11y(page)
  }
})
test('同じ質問から二つの離婚後の期限と法定額を拾い、単独行使の説明と個別判定を区別する', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await send(page, '2026年4月1日に離婚。子ども2人の法定養育費と、財産分与と年金分割はいつまで？')
  await expect(page.locator('.plan-open')).toHaveCount(3)
  expect(
    await page.locator('.plan-open').evaluateAll((a) => a.map((e) => e.getAttribute('data-topic'))),
  ).toEqual(['legalcare', 'assetlimit', 'splitlimit'])
  await fits(page)
  await checkA11y(page)
  await page.getByRole('button', { name: '新しい相談', exact: true }).click()
  await send(page, '子の名義で口座を開設するのは日常の行為？')
  await expect(page.locator('.guide[open]')).toContainText('財産管理')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fits(page)
})
