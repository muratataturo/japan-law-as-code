import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

async function start(page: Page, text: string, width = 320) {
  await page.setViewportSize({ width, height: 816 })
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(text)
  await page.locator('#consult-input').press('Enter')
  await expect(page.locator('.guide').first()).toBeVisible()
}
async function fit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(
    await page
      .locator('.guide[open],.traffic-periods,.guide summary')
      .evaluateAll((rows) => rows.filter((x) => x.scrollWidth > x.clientWidth + 2).length),
  ).toBe(0)
  await checkA11y(page)
}

test('交通反則切符の供述書欄と二つの期限を分け、案内を保存して別画面で再照合する', async ({ page }) => {
  test.setTimeout(90000)
  const q = '青切符を受け取りました。サインと指印は必要？いつまでにお金を払いますか'
  await start(page, q)
  await expect(page.locator('.guide summary')).toContainText('署名・押印は任意')
  const periods = page.locator('.traffic-periods')
  await expect(periods.locator('dt')).toHaveText(['仮納付告知の翌日から', '本納付通告の翌日から'])
  await expect(periods.locator('dd')).toHaveText(['原則7日以内', '原則10日以内'])
  await expect(page.locator('a[href$="hansokutuukokuseidogaiyou.pdf"]')).toBeVisible()
  await expect(page.locator('a[href="#laws/text/traffic/129/3"]')).toBeVisible()
  await fit(page)
  const started = page.waitForEvent('download')
  const guide = page.locator('.guide[open]')
  await guide.getByRole('button', { name: '案内と根拠を保存' }).click()
  const path = await (await started).path()
  const raw = await readFile(path, 'utf8')
  const receipt = JSON.parse(raw)
  expect(raw).not.toContain('青切符を受け取りました')
  expect(receipt.view).toBe('ticket-overview')
  expect(receipt.guidance.answer).toContain('仮納付は原則、告知の翌日から7日以内')
  expect(receipt.guidance.answer).toContain('本納付は原則、通告の翌日から10日以内')
  expect(receipt.references).toHaveLength(5)
  expect(receipt.sources[0].sha256).toHaveLength(64)
  await guide.getByRole('link', { name: '履歴でJSONを照合' }).click()
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(page.locator('.import-result')).toContainText('案内文・資料情報と収録した根拠が一致')
  await expect(page.locator('.import-result')).toContainText('署名・押印は任意')
})
test('排水の清掃と横断歩道の線の相談先を同じ画面に出し、根拠を混ぜない', async ({ page }) => {
  await start(
    page,
    '市道の側溝に落ち葉が詰まっているので掃除をお願いします。近くの横断歩道も線が薄れました。塗り直してもらえますか',
    390,
  )
  const items = page.locator('.guide')
  await expect(items).toHaveCount(2)
  await page.getByRole('button', { name: 'すべて開く', exact: true }).click()
  const a = page.locator('[data-guide="road-maintenance"]'),
    b = page.locator('[data-guide="road-signal"]')
  await expect(a).toContainText('市町村道は市町村')
  await expect(a.locator('a[href="#laws/text/roadlaw/42/1"]')).toBeVisible()
  await expect(b).toContainText('標識BOX')
  await expect(b).toContainText('警察')
  await expect(b.locator('a[href="#laws/text/traffic/4/1"]')).toBeVisible()
  await expect(b.locator('a[href*="roadlaw/"]')).toHaveCount(0)
  await fit(page)
})
test('複数の車種を比較する質問では自転車の定義を先に開いて各車の区分につなぐ', async ({ page }) => {
  await start(page, '自転車の定義は？車いすや一輪車と電動キックボード、電動アシスト自転車も同じ？')
  const items = page.locator('.guide')
  await expect(items).toHaveCount(3)
  await expect(items.first()).toHaveAttribute('data-guide', 'bike-vehicle')
  await expect(page.locator('.guide[open]')).toContainText('一輪車')
  await expect(page.locator('.guide[open]')).toContainText('車いす')
  await page.getByRole('button', { name: 'すべて開く', exact: true }).click()
  await expect(page.locator('[data-guide="electric-check"]')).toContainText('補助')
  await expect(page.locator('[data-guide="kick-check"]')).toContainText('車両区分')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fit(page)
})
test('広告看板の設置は道路管理者の占用許可と警察の道路使用許可を別々に開く', async ({ page }) => {
  await start(page, '国道に看板を立てたい。申請の窓口は？', 1216)
  await expect(page.locator('.guide')).toHaveCount(2)
  await page.getByRole('button', { name: 'すべて開く', exact: true }).click()
  await expect(page.locator('[data-guide="road-occupation"]')).toContainText('継続して')
  await expect(page.locator('[data-guide="road-use"]')).toContainText('所轄警察署')
  await fit(page)
})
