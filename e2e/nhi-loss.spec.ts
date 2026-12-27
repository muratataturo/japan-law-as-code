import { test, expect, type Page } from '@playwright/test'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { lossJourneys } from '../checks/loss-consult.ts'
import { walkCompound } from '../scripts/walk-compound.ts'

const card = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
test.beforeEach(({ page }) => page.setDefaultTimeout(10000))

test('離職理由の2桁を確認する。番号の種類と年齢を聞き返し、根拠と入力を保存', async ({ page }) => {
  await ask(page, '会社都合で退職。国保料が安くなりますか？', 320)
  await reply(page, '雇用保険受給資格者証')
  await expect(page.getByText(/右上の「高」「特」の表示や/)).toBeVisible()
  await choose(page, /通常の受給資格者証/)
  await reply(page, '現在65歳です')
  await expect(page.getByText('離職した日の満年齢を入力してください。')).toBeVisible()
  await reply(page, '退職時64歳')
  await reply(page, '12. 離職理由')
  await expect(page.getByText(/欄に書かれた2桁だけ/)).toBeVisible()
  await reply(page, '離職理由は１１')
  await reply(page, '今は国保')
  await check(page, '特定受給資格者の軽減対象コード（11）です')
  const box = card(page, '国保の軽減条件の照合')
  await expect(box.locator('.nl-code')).toHaveText('11')
  await box.getByText('対象となる離職理由の一覧').click()
  await expect(box.locator('.nl-reasons b')).toHaveText(['11・12・21・22・31・32', '23・33・34'])
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({ lossPaper: 'regular', lossAge: 64, lossCode: 11, lossCover: 'member' })
  expect(log.decision.refs).toContain('nationalHealthOrder.29_7_2.2')
  expect(JSON.stringify(log)).not.toContain('現在65歳です')
})
test('書類の案内から1項目または3項目を選ぶ。離職票だけなら判定を保留する', async ({ page }) => {
  const q = '江東区で離職し、国保料の軽減に必要な書類は？'
  await ask(page, q, 390)
  const menu = card(page, '離職軽減を条件から確認')
  await expect(menu.getByRole('button')).toHaveCount(4)
  await fit(page)
  await checkA11y(page)
  await menu.getByRole('button', { name: '軽減対象' }).click()
  await choose(page, /離職票のみ/)
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await expect(page.getByRole('button', { name: 'この条件で判定する' })).toHaveCount(0)
  await fit(page)
  await expect(page.locator('.ask-result')).toContainText('離職票だけでは確認できません')
  await ask(page, q, 320)
  await menu.getByRole('button', { name: /まとめて確認/ }).click()
  await expect(page.locator('.plan-open')).toHaveCount(3)
  await fit(page)
})
test('離職日と翌日が年度をまたぐ2例で対象月を読み上げ用の名前と照合', async ({ page }) => {
  for (const [day, n, title, first] of [
    ['2026年1月14日', 15, '2026年1月分から2027年3月分まで、最長15か月', '2025年度の対象月'],
    ['令和8年3月31日', 24, '2026年4月分から2028年3月分まで、最長24か月', '2026年度の対象月'],
  ] as const) {
    await ask(page, day + 'に退職。国保料の離職軽減は何か月？', 320)
    await check(page, title)
    const box = card(page, '離職日の翌日と2年度の対象月')
    await expect(box.locator('.nl-year')).toHaveCount(2)
    await expect(box.locator('.nl-on')).toHaveCount(n)
    await expect(box.getByRole('list', { name: first }).locator('[aria-label$=期間内]')).toHaveCount(n - 12)
    await checkA11y(page)
    await fit(page)
  }
})
test('給与収入、給与所得、30%への読み替えを別々の段と単位で示す', async ({ page }) => {
  await ask(page, '離職後の国保料の軽減が適用されると、2025年の給与収入320万円は何円になる？', 320)
  await check(page, '軽減が適用されると給与所得は648,000円扱いです')
  const box = card(page, '対象者本人の給与所得の読み替え')
  await expect(box.locator('dd')).toHaveText(['3,200,000円', '2,160,000円'])
  await expect(box.locator('.nl-rule')).toContainText('648,000円')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({ salary: 2160000, adjustedSen: 64800000 })
  expect(log.decision.refs).toContain('nationalHealthOrder.29_7_2.1')
  expect(log.decision.refs).toContain('income.28.3')
})
test('対象外、確認待ち、対象コードの複合相談で期間を確定とみなさず、ログを再検算', async ({ page }) => {
  test.setTimeout(95000)
  for (const [index, caption] of [
    [3, 'この条件では離職軽減の対象外です'],
    [5, '離職軽減の適用には個別確認が必要です'],
    [19, '離職理由と加入先の条件に該当します'],
  ] as const) {
    await page.setViewportSize({ width: index === 19 ? 1200 : 320, height: 844 })
    await page.goto('about:blank')
    await page.goto('./#ask')
    const journey = lossJourneys[index]
    const { record } = await walkCompound(page, journey)
    expect(record.inputs).toHaveLength(journey.cases.length)
    const warning = page.getByRole('complementary', { name: '離職による軽減の見方' })
    await expect(warning.locator('strong')).toHaveText(caption)
    if (index !== 19) await expect(warning).toContainText('実際の減額を示すものではありません')
    await fit(page)
  }
})
