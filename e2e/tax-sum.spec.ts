import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { verifyFile } from '../src/check-log.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { checkA11y } from './support.ts'

const press = (p: Page, name: string) => p.getByRole('button', { name, exact: true }).click()
const open = (p: Page, id: string) => p.locator('[data-topic=' + id + ']').click()
const back = (p: Page) => p.locator('.plan-switch').click()
const fits = async (p: Page) =>
  expect(
    await p.evaluate(() =>
      Math.max(
        document.documentElement.scrollWidth - innerWidth,
        ...Array.from(
          document.querySelectorAll('.sum-panel,.sum-amounts,.sum-choose,.tax-sum,.sum-tools'),
        ).map((el) => el.scrollWidth - el.clientWidth),
      ),
    ),
  ).toBeLessThanOrEqual(0)
const query = '課税所得850万円。一般贈与100万円と特例贈与400万円。所得税と贈与税の合計は？'
async function ask(page: Page, text: string) {
  await page.setViewportSize({ width: 320, height: 730 })
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill(text)
  await input.press('Enter')
}
async function complete(page: Page, id: 'income' | 'gift') {
  await open(page, id)
  await press(
    page,
    id === 'income' ? '居住者・総合課税のみ・特例なし' : '暦年課税・区分確認済み・他の控除なし',
  )
  await press(page, 'この条件で判定する')
  await back(page)
}
test('合計を求めた場合、2税の確認が済んでから参考合計を表示。ダウンロード・再読込・再計算で照合する', async ({
  page,
}) => {
  test.setTimeout(155000)
  await ask(page, query)
  await expect(page.locator('.sum-pending')).toContainText('確認')
  await complete(page, 'income')
  await expect(page.locator('.tax-sum')).toHaveCount(0)
  await complete(page, 'gift')
  const panel = page.locator('.plan-board .tax-sum')
  await expect(panel.locator('dd')).toHaveText(['1,319,000円', '494,000円'])
  await expect(panel.locator('.sum-total')).toHaveText('1,813,000円')
  await fits(page)
  await checkA11y(page)
  await press(page, '合計を外す')
  await expect(panel).toHaveCount(0)
  await press(page, '一つ戻る')
  await expect(panel).toBeVisible()
  await page.locator('.consult-record>summary').click()
  await page.locator('.sum-link>summary').click()
  await expect(page.locator('.sum-link .sum-total')).toHaveText('1,813,000円')
  const [file] = await Promise.all([page.waitForEvent('download'), press(page, '相談ログを保存')])
  const data = await readFile(await file.path(), 'utf8')
  expect(data).not.toContain(query)
  const raw = JSON.parse(data)
  expect((await verifyFile(raw, engineId, undefined, consultId)).result).toBe('match')
  const [memo] = await Promise.all([page.waitForEvent('download'), press(page, '回答メモを保存')])
  expect(await readFile(await memo.path(), 'utf8')).toBe(answerMemo(raw))
  expect(answerMemo(raw)).toContain('所得税の本税 1,319,000円 ＋ 贈与税 494,000円 ＝ 1,813,000円')
  await page.locator('nav a[href="#logs"]').click()
  await page.locator('.file-check input[type=file]').setInputFiles(await file.path())
  await page.locator('.import-result .sum-link>summary').click()
  await expect(page.locator('.import-result .sum-total')).toHaveText('1,813,000円')
  await fits(page)
  await checkA11y(page)
})
test('追質問で給与と贈与の合計を出し、税目を絞る。年収の比較は別々の列にする', async ({ page }) => {
  test.setTimeout(155000)
  await ask(page, '年収5000万の税金と贈与税。一般贈与100万円と特例贈与400万円。')
  await open(page, 'salary')
  await press(page, '給与のみ・扶養やほかの控除なし')
  await press(page, '150万円')
  await press(page, '東京都台東区を例に含める')
  await press(page, 'この条件で試算する')
  await press(page, '続けて質問する')
  await page.locator('#follow-question').fill('では6000万なら？')
  await press(page, '内容を確認')
  await press(page, 'この条件で比較する')
  await back(page)
  await complete(page, 'gift')
  await expect(page.locator('.tax-sum')).toHaveCount(0)
  await press(page, '続けて質問する')
  await press(page, '合わせるといくら？')
  await expect(page.locator('.follow .sum-total')).toHaveText(['21,644,681円', '27,239,181円'])
  await fits(page)
  await checkA11y(page)
  await press(page, 'この合計を表示する')
  const totals = page.locator('.plan-board .sum-total')
  await expect(totals).toHaveText(['21,644,681円', '27,239,181円'])
  await press(page, '税目を変更')
  for (const c of await page.locator('.sum-choose input[type=checkbox]').all()) await c.uncheck()
  await expect(page.getByRole('button', { name: '選んだ税額を合計する' })).toBeDisabled()
  await page.getByRole('checkbox', { name: '所得税の本税' }).check()
  await fits(page)
  await checkA11y(page)
  await press(page, '選んだ税額を合計する')
  await expect(totals).toHaveText(['16,645,500円', '21,145,500円'])
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 860 })
    await fits(page)
  }
  await page.locator('.consult-record>summary').click()
  await page.locator('.record-json>summary').click()
  const raw = JSON.parse(await page.locator('.record-json pre').innerText())
  expect(raw.sum.input).toEqual({ basis: 'salary', include: ['income'] })
  expect((await verifyFile(raw, engineId, undefined, consultId)).result).toBe('match')
})
test('給与年収と別の課税所得があるときに計算を1つ選ぶ。地域の保留を反映する', async ({ page }) => {
  test.setTimeout(155000)
  await ask(
    page,
    '年収5000万の税金、別に課税所得850万の所得税、贈与税の合計は？一般贈与100万円と特例贈与400万円。',
  )
  await complete(page, 'income')
  await complete(page, 'gift')
  await open(page, 'salary')
  await press(page, '給与のみ・扶養やほかの控除なし')
  await press(page, '150万円')
  await press(page, '地域の税額は保留する')
  await press(page, 'この条件で試算する')
  await back(page)
  const totals = page.locator('.plan-board .sum-total')
  await expect(totals).toHaveCount(0)
  await press(page, '税額を合計する')
  const form = page.locator('.sum-choose')
  await expect(form.getByRole('radio')).toHaveCount(2)
  await expect(form.getByRole('radio').first()).toBeFocused()
  await expect(form.getByRole('button', { name: '選んだ税額を合計する' })).toBeDisabled()
  await form.getByRole('radio', { name: '給与年収から試算した税額' }).check()
  await expect(form.getByRole('checkbox')).toHaveCount(2)
  await expect(form).toContainText('保留中の住民税')
  await fits(page)
  await checkA11y(page)
  await press(page, '選んだ税額を合計する')
  await expect(totals).toHaveText('16,984,681円')
  await press(page, '税目を変更')
  await form.getByRole('radio', { name: '課税所得から計算した所得税' }).check()
  await expect(form.getByRole('checkbox')).toHaveCount(2)
  await form.getByRole('checkbox', { name: '復興特別所得税' }).uncheck()
  await press(page, '選んだ税額を合計する')
  await expect(totals).toHaveText('1,813,000円')
  await expect(page.locator('.plan-board .tax-sum')).not.toContainText('16,151,500')
  await press(page, '税目を変更')
  await form.getByRole('button', { name: '閉じる' }).click()
  await expect(page.getByRole('button', { name: '税目を変更' })).toBeFocused()
  await fits(page)
})

test('課税所得から本税、復興分、贈与税を選べる。額面年収を求めない', async ({ page }) => {
  await ask(page, query.replace('所得税と贈与税', '所得税と復興特別所得税と贈与税'))
  await complete(page, 'income')
  await complete(page, 'gift')
  const panel = page.locator('.plan-board .tax-sum')
  await expect(panel.locator('dd')).toHaveText(['1,319,000円', '27,699円', '494,000円'])
  await expect(panel.locator('.sum-total')).toHaveText('1,840,699円')
  await press(page, '税目を変更')
  await page.getByRole('checkbox', { name: '復興特別所得税' }).uncheck()
  await press(page, '選んだ税額を合計する')
  await expect(panel.locator('.sum-total')).toHaveText('1,813,000円')
  await fits(page)
  await checkA11y(page)
})
