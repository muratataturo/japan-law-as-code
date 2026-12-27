import { test, expect, type Page } from '@playwright/test'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { journeys } from '../checks/compound-journeys.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
const part = (page: Page) => page.getByRole('region', { name: '台東区の国保料の内訳' })
const model =
  '国民健康保険料は台東区の例で年額いくら？大人2人と子ども1人、未就学児なし。世帯主42歳、配偶者38歳、世帯主の2025年の給与収入423万円、配偶者の2025年の給与収入250万円'
const bill =
  '台東区の国保料の各期はいくら？医療分の年額424605円、後期高齢者支援金分の年額157867円、介護納付金分の年額78851円、子ども・子育て支援金分の年額13877円。'
test.beforeEach(({ page }) => page.setDefaultTimeout(10000))
test('3人世帯の公表例。質問からの7つの候補、所得割と均等割、10回の額と保存記録', async ({ page }) => {
  await ask(page, model, 390)
  await expect(page.getByText(/質問から7項目/)).toBeVisible()
  await reply(page, '台東区')
  await expect(page.getByText(/加入期間も確認/)).toBeVisible()
  await choose(page, /台東区の2026年度/)
  await choose(page, /給与収入のみ/)
  await check(page, '年額の目安は675,200円')
  const card = part(page)
  await expect(card.locator('.tf-parts summary b')).toHaveText([
    '424,605円',
    '157,867円',
    '78,851円',
    '13,877円',
  ])
  await expect(card.locator('.tf-split b')).toHaveText(['67,700円', '67,500円'])
  await expect(card.locator('.tf-total b')).toHaveText('675,200円')
  await page.setViewportSize({ width: 320, height: 844 })
  for (const summary of await card.locator('summary').all()) {
    await summary.focus()
    await page.keyboard.press('Enter')
    await fit(page)
  }
  await expect(card.locator('.tf-calc:visible')).toHaveCount(5)
  await expect(card).toContainText('3,752,400円 × 7.51%')
  await expect(card).toContainText('2,512,400円 × 2.43%')
  await expect(card).toContainText('前年所得 2,942,400円')
  await expect(card).toContainText('前年所得 1,670,000円')
  await expect(card).toContainText('子どもの均等割は全額軽減')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({
    feePeriod: 'whole',
    feeUnit: 'twoKids',
    feeBasis: 'salary',
    feeHeadBand: 'care',
    feeHeadPay: 4230000,
    feeMateBand: 'younger',
    feeMatePay: 2500000,
    feeKids: 1,
    feeSmall: 0,
  })
  expect(log.decision.values).toMatchObject({
    annual: 675200,
    base: 3752400,
    medicalShare: 281805,
    medicalFlat: 142800,
    first: 67700,
    later: 67500,
  })
  expect(log.decision.refs).toContain('nationalHealthOrder.29_7.5')
  expect(log.decision.refs).toContain('localTax.314_2.2')
})
test('単身45歳で前年の給与収入5000万円。全区分の上限と所得を確認できる', async ({ page }) => {
  await ask(page, '台東区で単身の国保料はいくら？', 320)
  await choose(page, /台東区の2026年度/)
  await choose(page, /給与収入のみ/)
  await reply(page, '40歳')
  await expect(page.getByText(/年齢だけでは年度/)).toBeVisible()
  await reply(page, '45歳')
  await reply(page, '2026年の給与収入5000万円')
  await expect(page.getByText(/2025年1月から12月/)).toBeVisible()
  await reply(page, '2025年の給与収入5000万円です。')
  await check(page, '年額の目安は1,130,000円')
  const card = part(page)
  await expect(card.locator('.tf-part small')).toHaveCount(4)
  await card.locator('summary').first().click()
  await expect(card.getByText('上限超過分', { exact: true }).first()).toBeVisible()
  await expect(card.locator('.tf-split b')).toHaveText(['113,000円', '113,000円'])
  await fit(page)
  await checkA11y(page)
})
test('台東区の料率の案内から自治体を確認し、別の自治体や年度には数字を出さない', async ({ page }) => {
  await ask(page, '台東区の国保料の料率と計算方法を知りたい', 320)
  await expect(page.locator('.guide').first()).toContainText('7.51%')
  const next = page.getByRole('region', { name: '台東区の国保料を試算' })
  await expect(next.getByRole('button')).toHaveCount(2)
  await fit(page)
  await checkA11y(page)
  await next.getByRole('button', { name: /世帯の年額を試算/ }).click()
  await choose(page, /別の市区町村/)
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await fit(page)
  await expect(part(page)).toHaveCount(0)
  expect((await saved(page)).facts).toEqual({ feePeriod: 'outside' })
})
test('通知書の4区分の年額だけから、各納期に分けた結果を確認する', async ({ page }) => {
  await ask(page, bill, 320)
  await choose(page, /普通徴収10期/)
  await check(page, '初回67,700円、以後は各67,500円')
  const card = part(page)
  await expect(card.locator('.tf-static')).toHaveCount(4)
  await expect(card.locator('summary')).toHaveCount(0)
  await expect(card.locator('.tf-total b')).toHaveText('675,200円')
  await checkA11y(page)
  expect((await saved(page)).decision.values).toEqual({ annual: 675200, first: 67700, later: 67500 })
})
test('国保の前年収入と今年の給与額を別々に表示。3テーマの相談の最後まで年を分けて保存', async ({ page }) => {
  await ask(
    page,
    '東京都台東区の令和8年度の国民健康保険料。2025年給与年収5000万円と2026年の年収5500万円の税金は？',
  )
  const values = page.locator('.plan-candidates')
  await expect(values).toHaveCount(2)
  await expect(values.first()).toContainText('2025年')
  await expect(values.first()).toContainText('5,000万円')
  await expect(values.last()).toContainText('2026年の給与年収')
  await expect(values.last()).toContainText('5,500万円')
  await expect(page.getByText(/年収に複数の候補/)).toHaveCount(0)
  await fit(page)
  await page.goto('about:blank')
  await page.goto('./#ask')
  const { record } = await walkCompound(page, journeys.find((x) => x.id === 'taito-three')!)
  expect(record.inputs).toHaveLength(3)
  expect(record.inputs.find((i) => i.id === 'salary')?.facts).toEqual({
    gross: 50000000,
    profile: 'standard',
    insurance: 1500000,
    locality: 'taito',
  })
  expect(record.inputs.find((i) => i.id === 'taitofee')?.facts).toEqual({
    feePeriod: 'whole',
    feeUnit: 'solo',
    feeBasis: 'salary',
    feeHeadBand: 'care',
    feeHeadPay: 50000000,
  })
})
test('判定画面でも内訳は折り返し、数字と根拠を読める', async ({ page }) => {
  for (const width of [1320, 981, 828, 761, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    for (const id of ['taitofee-model', 'taitofee-kid-seven', 'taitofee-max', 'taitopay-model']) {
      await page.goto('./#case/' + id)
      const card = part(page)
      await expect(card).toBeVisible()
      await card.evaluate((el) => el.querySelectorAll('details').forEach((panel) => (panel.open = true)))
      const [w, horiz, over] = await card.evaluate((el) => [
        el.clientWidth,
        el.scrollWidth - el.clientWidth,
        Math.max(
          ...Array.from(
            el.querySelectorAll('summary,.tf-calc,.tf-period,.tf-part,.tf-total,.tf-static,.tf-label'),
            (node) => node.scrollWidth - node.clientWidth,
          ),
        ),
      ])
      expect(w, id).toBeGreaterThan(205)
      expect(horiz, id).toBeLessThanOrEqual(1)
      expect(over, id).toBeLessThanOrEqual(1)
      await fit(page)
    }
  }
})
