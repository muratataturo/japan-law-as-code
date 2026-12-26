import { expect, test, type Page } from '@playwright/test'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'

const openWeek = '今週の勤務表で法定時間外を集計したいです'
const filled = '月〜金9時間ずつ、土曜3時間、法定休日の日曜4時間。今週の残業は何時間？'
const result = 'この週の法定時間外は8時間です'
async function table(page: Page) {
  await choose(page, /通常の1日8時間/)
  await choose(page, /法定休日には働いていない/)
  await page.getByRole('button', { name: '曜日別にまとめて入力' }).click()
  return page.getByRole('form', { name: '曜日別の実働をまとめて入力' })
}
test('1週間52時間。内訳を端末内ログまでたどり、法定休日と日・週の超過を区別する', async ({ page }) => {
  await ask(page, filled, 390)
  await expect(page.getByText('質問から8項目を仮入力')).toBeVisible()
  await choose(page, /通常の1日8時間/)
  await check(page, result)
  const card = page.getByRole('region', { name: '実働の内訳' })
  await expect(card.locator('h3')).toContainText('52時間')
  await expect(card.locator('dd')).toHaveText(['40時間', '5時間', '3時間', '4時間'])
  await expect(card.locator('.week-equation')).toContainText('5時間 ＋ 3時間')
  await expect(card.locator('.week-bar i')).toHaveCount(4)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({
    all: 3120,
    counted: 2880,
    holidayWork: 240,
    dayExtra: 300,
    weekExtra: 180,
    legalExtra: 480,
    normal: 2400,
  })
  expect(log.decision.refs).toEqual(
    expect.arrayContaining(['labor.32.1', 'labor.32.2', 'labor.35.1', 'labor.37.1']),
  )
  expect(log.facts).toMatchObject({ mon: 540, sat: 180, sun: 240, holiday: 'sun' })
  expect(JSON.stringify(log)).not.toContain(filled)
})
test('320pxで曜日をまとめて編集。土曜の3時間を保ったまま未回答の土日だけを埋める', async ({ page }) => {
  await ask(page, '今週の残業を計算。土曜日は3時間', 320)
  const grid = await table(page)
  const commit = grid.getByRole('button', { name: '反映する' })
  await expect(commit).toBeDisabled()
  await expect(grid.getByRole('textbox', { name: '土曜の実働・時間' })).toHaveValue('3')
  await grid.getByRole('button', { name: '月〜金 9時間' }).click()
  await grid.getByRole('button', { name: '土日 休み' }).click()
  await expect(grid.getByRole('textbox', { name: '土曜の実働・時間' })).toHaveValue('3')
  await expect(grid.getByRole('textbox', { name: '日曜の実働・時間' })).toHaveValue('0')
  await expect(grid).toContainText('7 / 7日')
  await fit(page)
  await checkA11y(page)
  await commit.click()
  await check(page, result)
  await expect(page.locator('.week-result dd')).toHaveText(['40時間', '5時間', '3時間', '0分'])
})
test('24時間1分・60分・休日との矛盾で反映しない。全角と1分の境界を確認', async ({ page }) => {
  await ask(page, openWeek, 375)
  const grid = await table(page)
  const h = grid.getByLabel('土曜の実働・時間')
  const m = grid.getByLabel('土曜の実働・分')
  const commit = grid.getByRole('button', { name: '反映する' })
  await grid.getByRole('button', { name: '月〜金 8時間' }).click()
  await h.fill('２４')
  await m.fill('１')
  await expect(grid.getByRole('alert')).toContainText('24時間00分')
  await expect(commit).toBeDisabled()
  await h.fill('０')
  await m.fill('60')
  await expect(commit).toBeDisabled()
  await m.fill('０１')
  await grid.getByLabel('日曜の実働・時間').fill('4')
  await expect(grid.getByRole('alert')).toContainText('7日とも')
  await expect(commit).toBeDisabled()
  await grid.getByRole('button', { name: '日曜を休みにする' }).click()
  await commit.click()
  await check(page, 'この週の法定時間外は1分です')
  await expect(page.locator('.week-result dd')).toHaveText(['40時間', '0分', '1分', '0分'])
})
test('一括入力で残した空欄だけ聞き、0分とはみなさない。取消後も元のまま', async ({ page }) => {
  await ask(page, openWeek, 390)
  const grid = await table(page)
  await grid.getByRole('button', { name: '月〜金 9時間' }).click()
  await grid.getByRole('button', { name: '戻る' }).click()
  await expect(page.locator('.ask-body')).toContainText('月曜日の実働')
  await page.getByRole('button', { name: '曜日別にまとめて入力' }).click()
  await expect(grid.getByLabel('月曜の実働・時間')).toHaveValue('')
  await grid.getByRole('button', { name: '月〜金 8時間' }).click()
  await grid.getByRole('button', { name: '反映する' }).click()
  await expect(page.locator('.ask-body')).toContainText('土曜日の実働')
  await reply(page, '７時間半')
  await expect(page.locator('.ask-body')).toContainText('日曜日の実働')
  await reply(page, '休み')
  await check(page, 'この週の法定時間外は7時間30分です')
})
test('年収5,000万と週の記録を独立に扱い、週から月の数字を作らない', async ({ page }) => {
  await ask(
    page,
    '年収5000万のそれぞれの税金と今週の残業時間を計算して。月〜金9時間、土曜3時間、日曜は法定休日で4時間',
    390,
  )
  await expect(page.locator('.plan-open')).toHaveCount(2)
  await expect(page.locator('.plan-open[data-topic=salary]')).toBeVisible()
  await expect(page.locator('.plan-candidates').filter({ hasText: '給与年収' })).toContainText('5,000万円')
  await page.locator('.plan-open[data-topic=weekextra]').click()
  await choose(page, /通常の1日8時間/)
  await check(page, result)
  await page.locator('.plan-switch').click()
  await page.locator('.plan-open[data-topic=salary]').click()
  await expect(page.locator('.ask-body')).toContainText(/5,?000万円/)
  await fit(page)
  await ask(page, '今週の残業は何時間？月給30万円だと残業代はいくら？')
  await page.locator('.plan-open[data-topic=weekextra]').click()
  const grid = await table(page)
  await grid.getByRole('button', { name: '月〜金 9時間' }).click()
  await grid.getByRole('button', { name: '土日 休み' }).click()
  await grid.getByRole('button', { name: '反映する' }).click()
  await check(page, 'この週の法定時間外は5時間です')
  await page.locator('.plan-switch').click()
  await page.locator('.plan-open[data-topic=paymonth]').click()
  await choose(page, /毎月の所定時間/)
  await choose(page, '法定時間外だけ')
  await reply(page, '160時間')
  await expect(page.locator('.ask-body')).toContainText('その月の法定時間外労働は合計何時間')
})
test('変形制は集計を保留。残業代だけの短い質問では時間と金額を分けて聞く', async ({ page }) => {
  await ask(page, '今週の残業代を計算して', 320)
  await page.getByRole('button', { name: /この週の残業時間/ }).click()
  await choose(page, /変形制/)
  await expect(page.locator('.ask-body')).toContainText('個別の確認')
  await expect(page.locator('.week-result')).toHaveCount(0)
  await expect(page.locator('.week-toggle')).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
})
test('判定タブでも同じ内訳。入力漏れには訂正ボタンを表示', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 715 })
  await page.goto('./#case/weekextra-both')
  await expect(page.locator('.week-result dd')).toHaveText(['40時間', '5時間', '3時間', '4時間'])
  await fit(page)
  await page.goto('./#case/weekextra-incomplete')
  await expect(page.locator('.complete-figure button')).toHaveText(['日曜日の実労働時間'])
  await fit(page)
})

test('3テーマでも給与例は明示して試算し、週と月の数字は空欄から始める', async ({ page }) => {
  await ask(page, '年収5,000万円の税金、今週の法定時間外は何時間？月給制の割増賃金の金額も試算', 375)
  await expect(page.locator('.plan-open')).toHaveCount(3)
  await page.locator('.plan-open[data-topic=salary]').click()
  await page.getByRole('button', { name: 'この例で試算する', exact: true }).click()
  await expect(page.locator('.tax-total h2')).toContainText('21,989,856')
  await page.locator('.plan-switch').click()
  await page.locator('.plan-open[data-topic=weekextra]').click()
  const grid = await table(page)
  await expect(grid).toContainText('0 / 7日')
  await fit(page)
})
