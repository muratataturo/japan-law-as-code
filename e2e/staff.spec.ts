import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ask, choose, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { GuideRecord } from '../src/guide-record.ts'
import { staffAdvice } from '../src/consult/staff-guides.ts'
import { getRule } from '../src/registry.ts'
import { promptFor } from '../src/consult/prompts.ts'
import { start, progress } from '../src/consult/dialog.ts'
import { clarify } from '../src/consult/clarify.ts'

const card = (page: Page, id: string) => page.locator('[data-guide="' + id + '"]')
const focus = (page: Page) => page.locator('h2[data-ask-focus]').first()
const next = (page: Page) => page.getByRole('group', { name: '関連する確認' })

for (const [i, heading] of [
  '控除・天引き',
  '損害賠償',
  '残業',
  '退職',
  '仕事中のけが',
  '雇用保険',
  '労働相談',
  '労働時間',
  'パートの社会保険',
].entries()) {
  test(heading + 'の選択肢から回答に進み、元の相談に戻れる', async ({ page }) => {
    test.setTimeout(60000)
    await ask(page, heading, [320, 375, 768, 1150][i % 4])
    const picker = clarify(heading)!
    await expect(focus(page)).toHaveText(picker.prompt)
    await expect(page.locator('.ask-facts,[data-guide]')).toHaveCount(0)
    const menu = page.getByRole('group', { name: '前提を選ぶ' })
    await expect(menu.getByRole('button')).toHaveCount(picker.options.length + 1)
    await fit(page)
    for (const item of picker.options) {
      const button = menu.getByRole('button').filter({ hasText: item.label })
      await expect(button).toContainText(item.hint)
      await button.click()
      await expect(menu).toHaveCount(0)
      await expect(page.locator('main')).not.toContainText('対応するテーマを特定できませんでした')
      await fit(page)
      await page.getByRole('button', { name: '前提を選び直す' }).click()
      await expect(focus(page)).toHaveText(picker.prompt)
    }
    if (i === 3) await checkA11y(page)
    await choose(page, /別の状況/)
    await expect(page.locator('#consult-input')).toHaveValue(heading)
  })
}
test('派遣先のけが。給付と会社の報告を区別し、条文と資料を別画面で再照合する', async ({ page }) => {
  const q = '派遣先でけがをしたら労災はどちらに連絡する？'
  await ask(page, q, 320)
  const root = card(page, 'temp-injury')
  await expect(root.locator('.trade-lead strong')).toHaveText('派遣元')
  await expect(root.locator('dt')).toHaveText(['派遣先', '会社がする報告'])
  await expect(root).toContainText('派遣元と派遣先の双方')
  await fit(page)
  await checkA11y(page)
  await root.locator('.trade-evidence>summary').click()
  const file = page.waitForEvent('download')
  await root.getByRole('button', { name: '案内と根拠を保存' }).click()
  const path = await (await file).path()
  const raw = await readFile(path, 'utf8')
  const log: GuideRecord = JSON.parse(raw)
  expect(log.id).toBe('temp-injury')
  expect(log.references).toHaveLength(4)
  expect(log.sources).toHaveLength(3)
  expect(log.guidance.answer).toEqual(staffAdvice['temp-injury'].answer)
  expect(raw).not.toContain(q)
  await root.getByRole('link', { name: '履歴でJSONを照合' }).click()
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(page.locator('.import-result')).toContainText('案内文・資料情報と収録した根拠が一致')
})
test('加入漏れの案内から記録とは別の手続きに進み、数字を引き継がずに戻る', async ({ page }) => {
  await ask(page, '前職では週30時間でした。雇用保険の加入漏れ', 375)
  await expect(card(page, 'job-record')).toContainText('確認照会票')
  await expect(page.locator('.ask-facts')).toHaveCount(0)
  await expect(next(page).getByRole('button')).toHaveCount(3)
  for (const [id, label] of [
    ['jobcover', '加入条件'],
    ['jobenter', '会社の届出期限'],
    ['jobqual', '失業時の基本手当'],
  ]) {
    await next(page).getByRole('button').filter({ hasText: label }).click()
    const rule = getRule(id)!
    const first = progress(start(rule))
    if (first.stage !== 'question') throw Error(id)
    await expect(focus(page)).toHaveText(promptFor(rule, first.key, {}))
    await expect(page.locator('.ask-facts')).not.toContainText('30時間')
    await fit(page)
    await page.getByRole('button', { name: '案内に戻る' }).click()
    await expect(card(page, 'job-record')).toBeVisible()
  }
})
test('年収と支給されなかった退職金を分け、給与だけを候補にして前提を尋ねる', async ({ page }) => {
  await ask(page, '年収5000万のそれぞれの税金と退職金が支給されなかったときの対応を教えて', 1170)
  await expect(card(page, 'retire-terms')).toContainText('退職金規程')
  await expect(page.locator('.salary-start')).toBeVisible()
  await expect(page.locator('main')).toContainText('5,000万円')
  await expect(page.locator('main')).toContainText('退職所得に関する税額は対象外')
  await expect(next(page)).toHaveCount(0)
  await expect(card(page, 'retire-terms')).not.toContainText('5,000万円')
  await fit(page)
})
