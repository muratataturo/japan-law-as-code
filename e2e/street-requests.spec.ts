import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

async function ask(page: Page, q: string, width = 390) {
  await page.setViewportSize({ width, height: 844 })
  if (page.url().endsWith('#ask') && (await page.getByRole('button', { name: '新しい相談' }).count())) {
    await page.getByRole('button', { name: '新しい相談' }).click()
  } else await page.goto('./#ask')
  await page.locator('#consult-input').fill(q)
  await page.locator('#consult-input').press('Enter')
}
async function fits(page: Page) {
  const over = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        'html,.road-office,.office-reason,.road-office p,.guide[open],.guide summary,.guide-view,.street-snippet,.office-receipt,[aria-label="前提を選ぶ"]',
      ),
    )
      .filter((x) => x.scrollWidth > x.clientWidth + 2)
      .map((el) => el.className || el.tagName),
  )
  expect(over).toEqual([])
}
test('道路の相談先と目的の選び直しを記録に反映し、元の質問を含めずに検証する', async ({ page }) => {
  test.setTimeout(90000)
  const q = '県道の防護柵を増設してほしい'
  await ask(page, q, 320)
  const root = page.locator('[data-guide="road-office"]')
  const select = root.getByLabel('相談したいこと')
  const group = root.getByRole('group', { name: '道路の種類' })
  await expect(select).toHaveValue('2')
  await expect(group.locator('[aria-pressed=true]')).toHaveText('都道府県道')
  await expect(root.locator('[aria-live]')).toContainText('自治会長')
  await fits(page)
  await checkA11y(page)
  await select.selectOption({ label: '道路照明' })
  await group.getByRole('button', { name: '市町村道' }).click()
  await expect(root.locator('[aria-live]')).toContainText('市町村の道路担当課')
  await expect(root.locator('[aria-live]')).toContainText('防犯灯')
  await expect(root.locator('a[href*="city.kagoshima.lg.jp"]')).toBeVisible()
  await expect(root.locator('a[href="#laws/text/roadlaw/16/1"]')).toBeVisible()
  const pending = page.waitForEvent('download')
  await root.getByRole('button', { name: '案内と根拠を保存' }).click()
  const path = await (await pending).path()
  const source = await readFile(path, 'utf8')
  expect(source).not.toContain(q)
  const record = JSON.parse(source)
  expect(record.office).toMatchObject({ category: '市町村道', purpose: '道路照明', road: 3, issue: 4 })
  expect(record.references).toHaveLength(5)
  await root.getByRole('link', { name: '履歴でJSONを照合' }).click()
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(page.locator('.office-receipt h4')).toContainText('市町村道 · 道路照明')
  await expect(page.locator('.office-receipt')).toContainText('防犯灯')
  await expect(page.locator('.guide-view')).toContainText('案内文・資料情報と収録した根拠が一致')
  await fits(page)
  await checkA11y(page)
})
test('白線と側溝の用途を先に聞き、3つずつの選択肢から正しい案内に進む', async ({ page }) => {
  test.setTimeout(90000)
  for (const [q, replies] of [
    [
      '道路の白線を引き直してほしい',
      [
        ['道路の外側線', 'road-office', '区画線'],
        ['横断歩道', 'road-signal', '標識BOX'],
        ['一時停止線', 'road-signal', '標識BOX'],
      ],
    ],
    [
      '側溝の整備を頼みたい',
      [
        ['道路の整備を頼みたい', 'road-office', '市区町村'],
        ['出入りのため', 'road-construction', '鉄板'],
        ['掃除してほしい', 'road-maintenance', '清掃'],
      ],
    ],
  ] as const) {
    for (const [index, [option, id, text]] of replies.entries()) {
      await ask(page, q, index === 1 ? 320 : 390)
      const group = page.getByRole('group', { name: '前提を選ぶ' })
      await expect(group.getByRole('button')).toHaveCount(4)
      await expect(page.locator('.guide,#consult-reply')).toHaveCount(0)
      await fits(page)
      if (!index) await checkA11y(page)
      await group.getByRole('button', { name: new RegExp(option) }).click()
      await expect(page.locator('.guide')).toHaveCount(1)
      await expect(page.locator('[data-guide="' + id + '"]')).toContainText(text)
      await expect(page.locator('#consult-reply')).toHaveCount(0)
      await fits(page)
    }
  }
})
test('道路と警察の両方に相談するときは、折り畳んだ状態でも異なる窓口を読み取れる', async ({ page }) => {
  test.setTimeout(90000)
  await ask(page, '市道の拡幅と信号機の設置を要望したい', 1290)
  const first = page.locator('[data-guide="road-office"]')
  const second = page.locator('[data-guide="road-signal"]')
  await expect(page.locator('.guide')).toHaveCount(2)
  await expect(first.locator('.street-snippet')).toContainText('市町村の道路担当課')
  await expect(second.locator('.street-snippet')).toContainText('警察署')
  await checkA11y(page)
  await first.locator('summary').click()
  await expect(first.getByLabel('相談したいこと')).toHaveValue('1')
  await first.getByRole('button', { name: '国道', exact: true }).click()
  await expect(first.locator('[aria-live]')).toContainText('国道事務所')
  await first.locator('summary').click()
  await expect(first.locator('.street-snippet')).toContainText('国道事務所')
  await page.getByRole('button', { name: 'すべて開く' }).click()
  await expect(second.locator('a[href="#laws/text/traffic/4/1"]')).toBeVisible()
  for (const width of [320, 390, 480, 742, 912, 1100]) {
    await page.setViewportSize({ width, height: 846 })
    await fits(page)
  }
  await expect(page.locator('.street-snippet:visible')).toHaveCount(0)
  await checkA11y(page)
})
test('倒木の通報、道路使用許可、規制要望は別の窓口へ進む', async ({ page }) => {
  test.setTimeout(90000)
  for (const [q, id, term] of [
    ['台風で木の枝が歩道をふさいでいる', 'road-damage', '#9910'],
    ['公道で作業をするにはどんな手続きが必要ですか', 'road-use', '所轄警察署長'],
    ['住宅街を一方通行にしてください', 'road-signal', '標識BOX'],
  ]) {
    await ask(page, q, 320)
    await expect(page.locator('.guide')).toHaveCount(1)
    await expect(page.locator('[data-guide="' + id + '"]')).toContainText(term)
    await fits(page)
    await checkA11y(page)
  }
})
