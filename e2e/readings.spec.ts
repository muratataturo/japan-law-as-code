import { test, expect } from '@playwright/test'
import { studies, studyCount, studyLink } from '../checks/readings.ts'
import { checkA11y } from './support.ts'
import audit from '../checks/readings-2026-12-18.json' with { type: 'json' }

test('検討した全事例の判断と資料、仮定、参照先を320px幅で確認する', async ({ page }) => {
  test.setTimeout(95000)
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('./#results')
  await page.locator('.reading-start').click()
  await expect(page.getByRole('heading', { name: '事例を読み解く' })).toBeVisible()
  const select = page.getByRole('combobox', { name: '論点を選ぶ' })
  let count = 0
  for (const [i, s] of studies.entries()) {
    if (i > 0) await select.selectOption(String(i))
    await expect(page.locator('.study-paper h2')).toHaveText(s.title)
    await expect(page.locator('.study-given')).toContainText(s.assume)
    await expect(page.locator('.study-reason p')).toHaveText(s.reason)
    await expect(page.locator('.study-limit p')).toHaveText(s.limit)
    await expect(page.locator('.study-reason a')).toHaveAttribute('href', '#laws/article/' + s.ref)
    const records = page.locator('.study-records a')
    await expect(records).toHaveCount(s.cases.length)
    for (const [j, [id, , headline]] of s.cases.entries()) {
      const observed = audit.entries.find((o) => o.id === id)!
      expect(headline).toBe(observed.headline)
      await expect(records.nth(j).locator('b')).toHaveText(observed.headline)
      await expect(records.nth(j)).toHaveAttribute('href', '#logs/public/' + id)
      if (observed.source)
        await expect(page.locator('.study-given a')).toHaveAttribute('href', observed.source)
      count++
    }
    const href =
      s.cases.length === 1 ? '#case/' + s.cases[0][0] : '#pair/' + s.cases.map(([id]) => id).join('/')
    await expect(page.locator('.study-actions a').first()).toHaveAttribute('href', href)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), s.topic).toBe(320)
    if ([0, 13].includes(i)) await checkA11y(page)
  }
  expect(count).toBe(studyCount)
  await page.getByRole('link', { name: '最初の論点' }).click()
  await page.locator('.study-outcome').last().click()
  await expect(page.locator('.record-headline')).toHaveText('15分不足しています')
  await page.locator('.study-note').click()
  await expect(page.locator('.study-paper h2')).toHaveText(studies[0].title)
  await page.locator('.study-actions .primary').click()
  await expect(page.locator('.compare')).toContainText('481分')
  expect(await page.evaluate(() => localStorage.getItem('jp-law-lab/history/v1'))).toBeNull()
})
test('PCでは一覧から検討記録、該当条文、公開ログにたどれる', async ({ page }) => {
  await page.goto('./#examples')
  await page.locator('.library-studies').click()
  const menu = page.getByRole('navigation', { name: '事例の検討一覧' })
  await expect(menu.locator('a')).toHaveCount(studies.length)
  await menu.getByRole('link', { name: /株主総会の概数/ }).click()
  await expect(menu.locator('[aria-current]')).toContainText('株主総会の概数')
  await expect(page.locator('.study-reason a')).toContainText('第309条第2項')
  await checkA11y(page)
  await page.locator('.study-reason a').click()
  await expect(page).toHaveURL(/#laws\/article\/company\.309\.2$/)
  await page.goBack()
  await expect(page.locator('.study-limit')).toContainText('可決')
  await page.locator('.study-outcome').click()
  await expect(page.locator('.public-log .study-note')).toHaveAttribute(
    'href',
    studyLink(studies.find((s) => s.ref === 'company.309.2')!),
  )
  await page.goto('./#results/readings/unknown')
  await expect(page.getByRole('heading', { name: '指定された検討記録はありません' })).toBeVisible()
})
