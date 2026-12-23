import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
import report from '../checks/external/eighth-audit-report.json' with { type: 'json' }

const root = './#results/unknown/eighth'
async function fits(page: Page) {
  await expect(page.locator('.e8-ledger')).toBeVisible()
  const failures = await page.evaluate(() => {
    const els = document.querySelectorAll<HTMLElement>(
      '.e8-nav,.e8-score,.e8-overview,.e8-core,.e8-numbers button,.e8-notes table,.e8-list a,.e8-filter,.e8-pages,.e8-detail,.e8-toolbar,.e8-part,.e8-comp,.e8-facts,.e8-basis',
    )
    const failures = Array.from(els)
      .filter((el) => el.scrollWidth > el.clientWidth + 2)
      .map((el) => el.className)
    if (document.documentElement.scrollWidth > innerWidth) failures.push('window')
    for (const button of document.querySelectorAll('.e8-numbers button')) {
      const name = button.querySelector('span')!.getBoundingClientRect()
      const value = button.querySelector('b')!.getBoundingClientRect()
      if (name.right > value.left + 1 && name.bottom > value.top + 1) failures.push('number overlap')
    }
    return failures
  })
  expect(failures).toEqual([])
}
async function save(page: Page, button: string) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator(button).click()])
  return JSON.parse(await readFile(await download.path(), 'utf8'))
}

test('第8回で判定が一致しても入力の漏れを発見でき、法令・出所・比較版を同じ記録で照合できる', async ({
  page,
}) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 1330, height: 890 })
  await page.goto('./#ask')
  await page.getByRole('link', { name: '初見の質問での評価' }).click()
  await expect(page.getByLabel('検査を切り替える')).toHaveValue('/eighth')
  await expect(page.locator('.e8-value')).toContainText('36 / 108 問')
  await expect(page.locator('.e8-numbers b')).toHaveText(['30 / 108', '22 / 285', '1 / 18', '0 / 54'])
  await page.locator('.e8-notes summary').click()
  await expect(page.locator('.e8-notes')).toContainText('法的結論の正答率ではありません')
  await fits(page)
  await checkA11y(page)
  await page.getByLabel('さらに条件を選択').selectOption('mismatch')
  await expect(page.locator('.e8-tools h2')).toContainText('6 / 393')
  await page.getByLabel('質問の記録を検索').fill('秋田 端末')
  const entry = page.locator('.e8-list a[href$="/akita-100"]')
  await expect(entry).toContainText('一致・入力に差')
  await entry.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('判定・案内は一致しました')
  await expect(dialog.locator('.e8-part').first().locator('tr[data-diff="true"] td')).toHaveText([
    '写真・コピー・スマホの表示だけ',
    '空欄（未取得）',
  ])
  await dialog.locator('.e8-origin summary').click()
  await expect(dialog.locator('.e8-origin a').first()).toHaveAttribute('href', /^https:/)
  await expect(dialog.locator('.e8-origin')).toContainText(/SHA-256\s+[a-f0-9]{64}/)
  await dialog.locator('.e8-basis summary').first().click()
  await expect(dialog.locator('.e8-law').first()).toHaveAttribute('href', /^#laws\/text\/traffic\//)
  await dialog.locator('.e8-previous>summary').click()
  await expect(dialog.locator('.e8-previous')).toContainText('比較版の応答')
  await fits(page)
  await checkA11y(page)
  const record = await save(page, '.e8-toolbar button:has-text("記録を保存")')
  expect(record.pins).toEqual(report.pins)
  expect(record.observationsSha256).toBe(report.sha256)
  expect(record.origins[0].id).toBe('akita-100')
  expect(record.row.source.sha256).toBe(record.origins[0].sha256)
  expect(record.evidence.candidate.rules.liccarry.name).toContain('携帯')
  expect(record.candidate.fields.some((f: { state: string }) => f.state === 'missing')).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByLabel('さらに条件を選択')).toHaveValue('mismatch')
  await expect(page.getByLabel('質問の記録を検索')).toHaveValue('秋田 端末')
  await expect(entry).toBeInViewport()
  await page.getByRole('button', { name: '絞り込み解除' }).click()
  await page.locator('.e8-numbers button').nth(1).click()
  await expect(page.getByLabel('さらに条件を選択')).toHaveValue('start')
  const group = await save(page, '.e8-export')
  expect(group.records).toHaveLength(22)
  expect(group.records.every((r: { candidate: { requested: boolean } }) => !r.candidate.requested)).toBe(true)
})

test('第8回の分野と掲載元を分け、複合の両件と直接リンクを狭い画面でも検査できる', async ({ page }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 320, height: 735 })
  await page.goto(root + '/road')
  await expect(page.locator('.e8-value')).toContainText('14 / 40 問')
  await fits(page)
  await page.getByLabel('掲載元を絞る').selectOption('roadsWithoutAkita')
  await expect(page.locator('.e8-value')).toContainText('6 / 13 問')
  await page.getByLabel('掲載元を絞る').selectOption('parkG')
  await expect(page.locator('.e8-allout')).toContainText('すべて対象外')
  await fits(page)
  await page.getByLabel('掲載元を絞る').selectOption('akita')
  await expect(page.locator('.e8-value')).toContainText('8 / 27 問')
  await page.locator('.e8-pages button').last().click()
  await expect(page.locator('.e8-pages')).toContainText('2 / 10')
  await page.getByLabel('質問の記録を検索').fill('該当しない語１２３')
  await expect(page.locator('.e8-export')).toBeDisabled()
  await expect(page.locator('.e8-empty')).toBeVisible()
  await page.locator('.e8-nav a[href$="/pairs"]').click()
  await expect(page.locator('.e8-value')).toContainText('14 / 76 組')
  await page.getByLabel('組合せを絞る').selectOption('two')
  await expect(page.locator('.e8-value')).toContainText('2 / 25 組')
  await page.locator('.e8-legend button').first().click()
  await expect(page.locator('.e8-list li')).toHaveCount(2)
  await page.locator('.e8-list a').first().click()
  await expect(page.locator('.e8-detail>.e8-part')).toHaveCount(2)
  await fits(page)
  await page.getByRole('button', { name: '閉じる' }).click()
  await expect(page.locator('dialog')).toHaveCount(0)
  await page.goto(root + '/road/akita-100')
  await expect(page.locator('.e8-detail')).toBeVisible()
  for (const width of [320, 390, 640, 758, 840, 960, 1024]) {
    await page.setViewportSize({ width, height: 805 })
    await fits(page)
  }
  await page.getByRole('button', { name: '閉じる' }).click()
  await expect(page).toHaveURL(/eighth\/road$/)
  await page.goto(root + '/road/missing-id')
  await expect(page.locator('.e8 [role=alert]')).toBeVisible()
})
