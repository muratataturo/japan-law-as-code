import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ask, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { GuideRecord } from '../src/guide-record.ts'

const picker = (page: Page) => page.getByRole('group', { name: '前提を選ぶ' })
async function pick(page: Page, label: string) {
  await picker(page)
    .getByRole('button', { name: new RegExp('^' + label) })
    .click()
  await expect(picker(page)).toHaveCount(0)
  await fit(page)
}
test('車種が分からないときは先に聞く。狭い幅・キーボード・変更後の根拠と保存', async ({ page }) => {
  await ask(page, '青きっぷはどんな人が対象でいつからですか？', 320)
  const group = picker(page)
  await expect(group.getByRole('button')).toHaveCount(6)
  await expect(page.locator('.guide, #consult-reply')).toHaveCount(0)
  for (const width of [320, 360, 414, 660, 820, 1024, 1280, 1640]) {
    await page.setViewportSize({ width, height: 872 })
    await fit(page)
    const sizes = await group.getByRole('button').evaluateAll((buttons) =>
      buttons.map((b) => {
        const s = b.getBoundingClientRect()
        return [s.x, s.y, s.width, s.height, b.scrollWidth - b.clientWidth]
      }),
    )
    expect(sizes[0][0]).toBeLessThan(sizes[1][0])
    expect(sizes[0][1]).toBe(sizes[1][1])
    for (const [, , w, h, over] of sizes) {
      expect(w).toBeGreaterThanOrEqual(104)
      expect(h).toBeGreaterThanOrEqual(44)
      expect(over).toBeLessThanOrEqual(1)
    }
  }
  await checkA11y(page)
  const b = group.getByRole('button', { name: /^自転車/ })
  await b.focus()
  await page.keyboard.press('Enter')
  const open = page.locator('.guide[open]')
  await expect(open).toContainText('2026年4月1日')
  await expect(open).toContainText('16歳')
  await expect(open.locator('a[href="#laws/text/traffic/125/2"]')).toBeVisible()
  const file = page.waitForEvent('download')
  await open.getByRole('button', { name: '案内と根拠を保存' }).click()
  const data: GuideRecord = JSON.parse(await readFile(await (await file).path(), 'utf8'))
  expect(data.id).toBe('cycle-ticket')
  expect(data.references).toHaveLength(3)
  expect(JSON.stringify(data)).not.toContain('どんな人が対象')
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await pick(page, '普通乗用車')
  await expect(open).toContainText('無免許運転')
  await expect(open).not.toContainText('2026年4月1日')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
})
test('自転車・自動二輪・一般原付・特定小型原付のヘルメットを選び直す', async ({ page }) => {
  await ask(page, 'ヘルメットを着けていないと青キップですか？', 346)
  const group = picker(page)
  await expect(group.getByRole('button')).toHaveCount(5)
  await expect(group.getByText('普通乗用車')).toHaveCount(0)
  for (const [label, summary] of [
    ['自転車', '未着用だけで青切符'],
    ['自動二輪車', '着用義務があります'],
    ['一般原付', '着用義務があります'],
    ['特定小型原付', '努力義務があります'],
  ]) {
    await pick(page, label)
    await expect(page.locator('main')).toContainText(summary)
    await expect(page.locator('main')).not.toContainText('行為時の運転者の年齢')
    await page.getByRole('button', { name: '前提を選び直す' }).click()
  }
  await group.getByRole('button', { name: /別の状況/ }).click()
  await expect(page.locator('#consult-input')).toHaveValue('ヘルメットを着けていないと青キップですか？')
})
test('車種と年収を独立に保持し、元の質問へ戻っても片方の回答を失わない', async ({ page }) => {
  await ask(page, 'スマホの注視は何秒からですか？別件です。年収5000万円の税金の内訳を教えて', 390)
  const menu = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await expect(menu).toHaveCount(2)
  await pick(page, '普通乗用車')
  await expect(page.locator('.guide[open]')).toContainText('2秒')
  await expect(page.locator('.guide[open]')).toContainText('33m')
  await menu.nth(1).click()
  await expect(page.locator('main')).toContainText('5000万')
  await expect(page.locator('.guide[open]')).toHaveCount(0)
  await menu.first().click()
  await expect(page.locator('.guide[open]')).toContainText('2秒')
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await pick(page, '自転車')
  await expect(page.locator('.guide')).toHaveCount(2)
  await menu.nth(1).click()
  await expect(page.locator('main')).toContainText('5000万')
  await fit(page)
})
test('免許の扱いと年齢の判定は、両方を求められた時だけ並べる', async ({ page }) => {
  await ask(page, '自転車の青切符で免許の停止処分になることはある？', 356)
  await expect(page.locator('.guide[open]')).toContainText('免許の停止処分')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fit(page)
  await ask(page, '自転車の青切符は何歳からで、免許の停止処分はありますか？', 1100)
  await expect(page.locator('.guide')).toContainText('免許の停止処分')
  await expect(page.locator('#consult-reply')).toBeVisible()
  await fit(page)
})
