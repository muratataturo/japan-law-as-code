import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { guideLinks } from '../src/consult/guides.ts'
import { ask, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'

const panel = (page: Page, id: string) => page.locator('[data-guide="' + id + '"]')
test.beforeEach(({ page }) => page.setDefaultTimeout(11000))
test('自治体の候補、選択後の受付情報、保存して読み返せる日付と根拠', async ({ page }) => {
  await ask(page, '児童手当の電子申請ができない', 320)
  await expect(page.getByText('児童手当の電子申請は、どこに提出しますか？', { exact: true })).toBeVisible()
  for (const label of [/文京区/, /静岡市/, /世田谷区/, /それ以外・まだ分からない/])
    await expect(page.getByRole('button', { name: label })).toBeVisible()
  await fit(page)
  await checkA11y(page)
  await page.getByRole('button', { name: /静岡市/ }).click()
  const local = panel(page, 'shizuoka-application')
  const alert = local.locator('.service-update')
  await expect(alert).toContainText('12月18日17時15分以降')
  await expect(alert).toContainText('受付確認メール')
  await expect(alert.getByRole('link')).toHaveAttribute('href', guideLinks.shizuokaChild.url)
  await expect(local.locator('.service-follow')).toContainText('子育て支援課')
  await fit(page)
  await checkA11y(page)
  const down = page.waitForEvent('download')
  await local.getByRole('button', { name: '案内と根拠を保存' }).click()
  const saved = JSON.parse(await readFile(await (await down).path(), 'utf8'))
  expect(saved.guidance.answer).toContain('2026年12月25日')
  expect(saved.guidance.limit).toContain('期限')
  expect(saved.sources[0].url).toBe(guideLinks.shizuokaChild.url)
  expect(saved.references.length).toBeGreaterThan(0)
  expect(JSON.stringify(saved)).not.toContain('児童手当の電子申請ができない')
})
test('比較では各手続の結論を先に表示し、停止対象と保険証の利用を見分けられる', async ({ page }) => {
  await ask(page, 'マイナポータルでパスポート申請ができなくてもマイナ保険証は使える？', 390)
  await expect(page.locator('.guide-overview')).toContainText('2件の要点')
  const passport = panel(page, 'portal-passport')
  const card = panel(page, 'portal-insurance')
  await expect(passport.locator('summary')).toContainText('停止対象')
  await expect(card.locator('summary')).toContainText('引き続き利用できます')
  await fit(page)
  await page.getByRole('button', { name: 'すべて開く' }).click()
  await expect(passport.locator('.service-update:not(.is-available) a')).toHaveAttribute(
    'href',
    guideLinks.digitalStatus.url,
  )
  await expect(card.locator('.service-update.is-available a')).toHaveAttribute(
    'href',
    guideLinks.digitalStatusFaq.url,
  )
  await fit(page)
  await checkA11y(page)
  await page.getByRole('button', { name: 'すべて閉じる' }).click()
  await expect(passport.locator('.service-update')).not.toBeVisible()
})
test('電子申請と医療費情報の閲覧、控除の添付、税の送信確認を混同しない', async ({ page }) => {
  await ask(page, 'マイナポータルで医療費を確認できますか？', 320)
  await expect(panel(page, 'portal-info').locator('.service-update.is-available')).toContainText(
    '利用できる機能',
  )
  await expect(page.locator('.service-proof')).toHaveCount(0)
  await fit(page)
  await ask(page, 'マイナポータルの医療費通知情報で医療費控除。e-taxで受信通知にエラーが出た', 320)
  await expect(page.locator('.guide-overview')).toContainText('2件の要点')
  await page.getByRole('button', { name: 'すべて開く' }).click()
  const proof = panel(page, 'portal-expense').locator('.service-proof')
  await expect(proof.locator('dt')).toHaveText(['XMLを添付して送信', '画面・PDFを印刷'])
  await expect(proof.locator('dd').last()).toContainText('原則5年間')
  await expect(panel(page, 'etax-receipt').locator('.service-proof')).toContainText('即時通知の時点でエラー')
  await expect(page.locator('.service-update')).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
})
test('引越しと免許では通常の手順より先に発表時点の注意を出す', async ({ page }) => {
  for (const [q, id, detail] of [
    ['転居届と転出届はマイナポータルで出せる？', 'move-online', '完了しません'],
    ['マイナ免許証の本籍のオンライン変更', 'myna-origin', '本籍のオンライン変更の申請'],
  ]) {
    await ask(page, q, 360)
    const g = panel(page, id)
    await expect(g.locator('.service-update')).toContainText('2026年12月25日')
    await expect(g.locator('.service-update a')).toHaveAttribute('href', guideLinks.digitalStatus.url)
    await expect(g.locator('.service-follow')).toContainText(detail)
    await fit(page)
  }
})
