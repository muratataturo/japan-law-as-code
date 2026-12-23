import { expect, test } from '@playwright/test'
import { ask, choose, fit, check, saved, reply } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { Citation } from '../src/source.ts'

test.beforeEach(({ page }) => {
  page.setDefaultTimeout(12000)
})

test('同名の大里村を郡と都道府県で識別。見つからない現市名を地域外に決めない', async ({ page }) => {
  await ask(page, '車庫証明の適用区域を知りたい', 320)
  const finder = page.locator('.district-finder')
  const input = finder.getByRole('searchbox')
  await input.fill('滝沢市')
  await expect(finder.getByRole('status')).toContainText('地域外とは決まりません')
  await expect(page.getByRole('button', { name: 'この条件で判定する' })).toHaveCount(0)
  await input.fill('大里村')
  await expect(finder.locator('.district-picks button')).toHaveText([
    '埼玉県大里郡大里村',
    '沖縄県島尻郡大里村',
  ])
  await fit(page)
  await checkA11y(page)
  await finder.getByRole('button', { name: /沖縄県/ }).click()
  await check(page, '登録車の証明だけが対象の地域です')
  const result = page.getByRole('region', { name: '適用地域の比較' })
  await expect(result.locator('li b')).toHaveText(['地域内', '地域外', '地域内'])
  const log = await saved(page)
  expect(log.decision.values).toEqual({ registeredZone: 1, lightZone: 0, roadZone: 1 })
  const ref = log.citations.find((r: Citation) => r.key === 'storageOrder.root_body.2')
  expect(ref.garageTables.date).toBe('2000-06-01')
  expect(JSON.stringify(log)).toContain('沖縄県島尻郡大里村')
  expect(JSON.stringify(log)).not.toContain('滝沢市')
})
test('現在の市名では即決しない。検索、一覧、当時の町、未確認と旧市域の入力を使い分ける', async ({ page }) => {
  await ask(page, '神奈川県相模原市で軽自動車の車庫届出は必要ですか', 1100)
  const finder = page.locator('.district-finder')
  await expect(finder.getByRole('combobox').locator('option')).toHaveCount(284)
  await finder.getByRole('combobox').selectOption('神奈川県相模原市')
  await check(page, '登録車と軽の両方が対象の地域です')
  await checkA11y(page)
  await ask(page, '保管場所法11条の適用区域を調べたい', 375)
  await choose(page, '当時の区域が不明')
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await expect(page.locator('main')).toContainText('現在の地名')
  await ask(page, '保管場所法の適用地域は？', 390)
  await choose(page, '町の区域')
  await check(page, '登録車の証明だけが対象の地域です')
})
test('行為地を確認してから反映。9時間のうち夜間の1分差を区別', async ({ page }) => {
  test.setTimeout(90000)
  for (const t of ['7時間59分', '8時間']) {
    await ask(page, '道路上の同じ場所に連続9時間駐車するのはダメですか', t === '8時間' ? 320 : 960)
    await choose(page, /道路上の自動車/)
    await page.locator('.district-tools summary').click()
    const finder = page.locator('.district-finder')
    await finder.getByRole('searchbox').fill('東海村')
    await finder.getByRole('button', { name: /茨城県/ }).click()
    const found = finder.locator('.district-found')
    await expect(found.locator('b')).toHaveText(['地域内', '地域外', '地域内'])
    await fit(page)
    await found.getByRole('button').click()
    await choose(page, '例外なし')
    await choose(page, 'いいえ')
    await reply(page, t)
    await check(
      page,
      t === '8時間' ? '夜間に連続8時間以上の長時間駐車に該当します' : 'この条件では11条の禁止に該当しません',
    )
    const result = page.getByRole('region', { name: '長時間駐車の時間基準' })
    await expect(result.locator('.road-clock b')).toHaveText([
      '12時間未満',
      t === '8時間' ? '8時間以上' : '8時間未満',
    ])
    await expect(page.locator('.ask-result')).toContainText('道路交通法')
    await checkA11y(page)
    const log = await saved(page)
    expect(log.decision.values.prohibited).toBe(t === '8時間' ? 1 : 0)
    expect(log.decision.values.long).toBe(0)
    expect(log.citations.some((x: Citation) => x.key === 'storage.11.2')).toBeTruthy()
  }
})
test('道路を車庫として使う場合、全体で12時間の場合、8時間未満の場合に夜の時間を質問しない', async ({
  page,
}) => {
  for (const [text, title, hint] of [
    [
      '道路を車庫代わりに使うのは何時間から違反ですか',
      '道路を車庫代わりにする行為は禁止です',
      '長さを問いません',
    ],
    [
      '道路上の同一場所で連続12時間駐車すると違反ですか',
      '連続12時間以上の長時間駐車に該当します',
      '夜間の時間は判定していません',
    ],
    ['公道の同じ場所に7時間59分駐車', 'この条件では11条の禁止に該当しません', '内訳は不要'],
  ]) {
    await ask(page, text, 390)
    await choose(page, /道路上の自動車/)
    await choose(page, '適用地域内')
    await choose(page, '例外なし')
    if (!text.includes('車庫代わり')) await choose(page, 'いいえ')
    await check(page, title)
    await expect(page.locator('.district-board')).toContainText(hint)
    const log = await saved(page)
    expect(log.decision.values).not.toHaveProperty('afterDark')
  }
})
