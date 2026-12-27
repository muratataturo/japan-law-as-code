import { test, expect, type Page } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { ask, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { digest } from '../src/receipt.ts'
const sheet = (page: Page) => page.locator('.tl-panel').first()
const summary = (page: Page) => sheet(page).locator('summary').first()
const rows = (page: Page) => sheet(page).locator('.tl-row')
const group = '年収5000万円の会社員の税金と、普通車の無灯火と泥はね運転の反則金と点数をそれぞれ知りたい'
async function width(page: Page) {
  for (const w of [1220, 771, 490, 390, 320]) {
    await page.setViewportSize({ width: w, height: 844 })
    await fit(page)
    expect(
      await sheet(page).evaluate((e) =>
        [e, ...e.querySelectorAll('button,h2,h3,p,dd,summary')]
          .filter((x) => x.clientWidth > 0 && x.scrollWidth > x.clientWidth + 1)
          .map((x) => x.textContent),
      ),
      String(w),
    ).toEqual([])
  }
}
test.beforeEach(({ page }) => page.setDefaultTimeout(23000))
test('普通車の無灯火と泥はね。2件の反則金、原表へのリンク、点数の空欄', async ({ page }) => {
  await ask(page, '普通車の無灯火と泥はね運転の反則金と点数を教えて')
  const items = rows(page)
  await expect(items).toHaveCount(2)
  await expect(items.first().getByRole('heading')).toHaveText('無灯火')
  await expect(items.first().locator('dd')).toHaveText(['6,000円', '1点'])
  await expect(items.nth(1).locator('dd')).toHaveText(['6,000円', '対応行なし'])
  await expect(sheet(page)).not.toContainText('12,000')
  await items.first().locator('summary').click()
  await expect(items.first()).toContainText('第五十二条第一項')
  await expect(items.first()).toContainText('56行 3列')
  await expect(items.first().locator('a[href="#laws/traffic/f18-16/car"]')).toBeVisible()
  await expect(items.first().locator('a[href^="#laws/traffic/p"]')).toBeVisible()
  const basis = sheet(page).locator('.tl-provisions')
  await basis.locator('summary').first().click()
  await basis.locator('summary').filter({ hasText: '反則者と除外事由' }).click()
  await expect(basis).toContainText('十六歳')
  await expect(basis.locator('a:visible')).toHaveCount(1)
  await width(page)
  await checkA11y(page)
})
test('年収と交通の項目を並べる。車種の訂正とリセットで給与年収を変えない', async ({ page }) => {
  await ask(page, group)
  await expect(summary(page)).toContainText('無灯火・泥はね運転')
  await expect(page.locator('.ask-body')).toContainText('5,000万円')
  await summary(page).click()
  await rows(page).nth(1).getByRole('button', { name: '普通車の選択を変更' }).click()
  await rows(page).nth(1).getByRole('button', { name: '大型車', exact: true }).click()
  await expect(rows(page).first().locator('dd').first()).toHaveText('6,000円')
  await expect(rows(page).nth(1).locator('dd').first()).toHaveText('7,000円')
  await sheet(page).getByRole('button', { name: '選択を戻す' }).click()
  await expect(rows(page).nth(1).locator('dd').first()).toHaveText('6,000円')
  await summary(page).click()
  await page.getByRole('button', { name: 'この例で試算する' }).click()
  await expect(page.locator('.salary-result')).toContainText('5,000万円')
  await expect(summary(page)).toContainText('無灯火・泥はね運転')
  await summary(page).click()
  await expect(rows(page).first().locator('dd')).toHaveText(['6,000円', '1点'])
  await fit(page)
})
test('参照ログは単独で照合できる。ハッシュを付け直した改変でも根拠や金額を信頼しない', async ({ page }) => {
  await ask(page, group)
  await summary(page).click()
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    sheet(page).getByRole('button', { name: '参照ログを保存' }).click(),
  ])
  const path = await file.path()
  const text = await readFile(path, 'utf8')
  expect(text).not.toMatch(/5000万|年収|会社員/)
  const saved = JSON.parse(text)
  expect(saved.format).toBe('jp-law-traffic/v1')
  expect(saved.record.rows).toHaveLength(2)
  expect(
    JSON.parse(execFileSync(process.execPath, ['scripts/law.ts', 'verify', path], { encoding: 'utf8' })),
  ).toMatchObject({ result: 'match', kind: 'traffic' })
  await page.locator('nav a[href="#logs"]').click()
  const f = page.locator('.file-check input[type=file]')
  await f.setInputFiles(path)
  const view = page.locator('.import-result')
  await expect(view).toContainText('金額・点数・保留理由と出典が一致しました')
  await expect(view.locator('dd')).toHaveText(['6,000円', '1点', '6,000円', '対応行なし'])
  await view.locator('.tl-proof summary').first().click()
  await expect(view.locator('a[href="#laws/traffic/f18-16/car"]')).toBeVisible()
  await width(page)
  await checkA11y(page)
  saved.record.rows[0].yen = 50000
  saved.record.rows[0].entry.link = 'https://example.com/changed'
  const upload = () =>
    f.setInputFiles({
      name: 'edited.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(saved)),
    })
  await upload()
  await expect(view).toContainText('ハッシュが一致しません')
  saved.sha256 = await digest(saved.record)
  await upload()
  await expect(view).toContainText('参照結果のいずれかが記録と一致しません')
  await expect(view.locator('.tl-row,a[href*="example.com"]')).toHaveCount(0)
})
test('警音器の2種類は先に選ぶ。車種6択、キーボードで表を切り替える', async ({ page }) => {
  await ask(page, 'クラクションの反則金と点数は？')
  await expect(sheet(page)).toContainText('鳴らす決まり')
  await expect(sheet(page).locator('dd')).toHaveCount(0)
  const allowed = sheet(page).getByRole('button', { name: /警音器使用制限違反/ })
  await allowed.focus()
  await allowed.press('Space')
  await expect(allowed).toHaveAttribute('aria-pressed', 'true')
  await expect(sheet(page).locator('.tl-vehicles button')).toHaveCount(6)
  const car = sheet(page).getByRole('button', { name: '普通車', exact: true })
  await car.press('Enter')
  await expect(car).toBeFocused()
  await expect(sheet(page).locator('dd')).toHaveText(['3,000円', '対応行なし'])
  await sheet(page)
    .getByRole('button', { name: /警音器吹鳴義務違反/ })
    .click()
  await expect(sheet(page).locator('dd')).toHaveText(['6,000円', '1点'])
  await width(page)
  await checkA11y(page)
})
test('後部座席は道路を選んでから。一般道と高速道路を切り替える', async ({ page }) => {
  await ask(page, '後部座席のシートベルトって何点になりますか')
  await sheet(page).getByRole('button', { name: '座席ベルト装着義務違反' }).click()
  await expect(sheet(page).locator('dd')).toHaveCount(0)
  await sheet(page).getByRole('button', { name: '後部座席・高速道路' }).click()
  await expect(sheet(page).locator('dd')).toHaveText(['点数表のみ', '1点'])
  await sheet(page).getByRole('button', { name: '後部座席・一般道' }).click()
  await expect(sheet(page).locator('dd')).toHaveCount(0)
  await expect(sheet(page)).toContainText('一般道でもシートベルトは着用')
  await width(page)
})
test('15歳の自転車と、酒気帯び、同時の合計、罰金の質問で通常額を出さない', async ({ page }) => {
  for (const [q, note] of [
    ['15歳の自転車、無灯火での反則金はいくら？', '16歳未満'],
    ['酒気帯び無灯火の点数と罰金は？', '飲酒'],
    ['普通車の無灯火と通行禁止違反を同時に。点数と反則金の合計は？', '同時'],
    ['普通車の無灯火の罰金は？', '別の制度'],
  ]) {
    await ask(page, q)
    await expect(sheet(page).locator('.tl-alert')).toContainText(note)
    await expect(sheet(page).locator('dd')).toHaveCount(0)
    await fit(page)
  }
  await sheet(page).getByRole('button', { name: '反則金・基礎点数の表を見る' }).click()
  await expect(sheet(page)).toContainText('刑事罰の罰金額を示すものではありません')
  await expect(sheet(page).locator('dd')).toHaveText(['6,000円', '1点'])
})
test('自転車の欄、対象外、対応表なしを0円や0点に置き換えない', async ({ page }) => {
  await ask(page, '普通車の無灯火と自転車の並進禁止違反の反則金と点数')
  await expect(rows(page).nth(1).locator('dd')).toHaveText(['3,000円', '免許点数なし'])
  await rows(page).nth(1).getByRole('button', { name: '自転車の選択を変更' }).click()
  await rows(page).nth(1).getByRole('button', { name: '普通車', exact: true }).click()
  await expect(rows(page).nth(1).locator('dd')).toHaveCount(0)
  await expect(rows(page).nth(1)).toContainText('この表の対象外')
  await width(page)
})
test('駐車違反の候補とブレーキの候補を混同しない。幅320pxでの確認', async ({ page }) => {
  await ask(page, '駐車違反の点数と金額は？', 320)
  await expect(sheet(page).locator('.tl-options button')).toHaveCount(8)
  await width(page)
  await ask(page, 'ブレーキの壊れた自転車の反則金はいくら？')
  await expect(sheet(page).locator('.tl-options button')).toHaveCount(3)
  await sheet(page)
    .getByRole('button', { name: /自転車制動装置不良/ })
    .click()
  await expect(sheet(page).locator('dd').last()).toHaveText('免許点数なし')
  await width(page)
})

test('レポートから初期状態の期待値と現在の表示を照合し、同じ質問を相談する', async ({ page }) => {
  await page.goto('./#results/traffic')
  await expect(page.locator('.tp-intro strong')).toContainText('32 / 32 問')
  await expect(page.locator('.tp-list>a')).toHaveCount(32)
  await expect(page.locator('.tp-fail')).toHaveCount(0)
  await page.getByRole('button', { name: /聞き返し/ }).click()
  await expect(page.locator('.tp-list>a')).toHaveCount(6)
  await page.getByRole('button', { name: /複合/ }).click()
  await expect(page.locator('.tp-list>a')).toHaveCount(7)
  await page.setViewportSize({ width: 320, height: 800 })
  await fit(page)
  await checkA11y(page)
  await page.locator('a[href="#results/traffic/salary"]').click()
  await expect(page.locator('.tp-expect li')).toHaveCount(2)
  await expect(rows(page)).toHaveCount(2)
  await expect(page.locator('.tp-case')).toContainText('同時に開く個別判定')
  await expect(page.locator('.tp-case')).toContainText('年収と税金の内訳')
  await fit(page)
  await checkA11y(page)
  await page.getByRole('button', { name: 'この質問を相談する' }).click()
  await expect(page).toHaveURL(/#ask$/)
  await expect(page.locator('.ask-quote')).toContainText(group)
  await expect(summary(page)).toContainText('無灯火・泥はね運転')
})
test('基準日、支払い方法、所持者と運転者。表示しない例の理由が読める', async ({ page }) => {
  await page.goto('./#results/traffic/payment')
  await expect(page.locator('.tp-result')).toHaveText('一致')
  await expect(page.locator('.tp-case')).toContainText('納付方法')
  await expect(page.locator('.tl-panel')).toHaveCount(0)
  await page.getByRole('button', { name: 'この質問を相談する' }).click()
  await expect(page.locator('.ask-quote')).toContainText('納付')
  await expect(page.locator('.tl-panel')).toHaveCount(0)
  await page.goto('./#results/traffic/unknown-id')
  await expect(page.getByRole('heading', { name: 'この検査は見つかりません' })).toBeVisible()
  await page.locator('a[href="#results/traffic"]').first().click()
  await expect(page.locator('.tp-list>a')).toHaveCount(32)
  await page.goto('./#laws/traffic')
  await page.locator('a[href="#results/traffic"]').click()
  await expect(page.locator('.tp-intro strong')).toContainText('32 / 32 問')
})
test('既存判定で扱う通行帯違反と放置違反金は別の金額で重複しない', async ({ page }) => {
  for (const q of [
    '大型車のバス優先通行帯違反とけん引自動車本線車道通行帯違反、反則金と点数の違いは？',
    '放置駐車違反で車の使用者が納める放置違反金はいくら？',
  ]) {
    await ask(page, q)
    await expect(page.locator('.ask-quote')).toContainText(q)
    await expect(page.locator('.tl-panel')).toHaveCount(0)
    await fit(page)
  }
})

test('同文の別件でも各自の車種を保持する。履歴を開いて戻っても回答が混ざらない', async ({ page }) => {
  await ask(page, '無灯火の反則金は？別件です。無灯火の反則金は？')
  const cases = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await expect(cases).toHaveCount(2)
  await expect(cases.first()).toContainText('交通違反の原表')
  await sheet(page).getByRole('button', { name: '普通車', exact: true }).click()
  await expect(sheet(page).locator('dd')).toHaveText(['6,000円', '1点'])
  await cases.nth(1).click()
  await expect(sheet(page).locator('dd')).toHaveCount(0)
  await sheet(page).getByRole('button', { name: '自転車', exact: true }).click()
  await expect(sheet(page).locator('dd')).toHaveText(['5,000円', '免許点数なし'])
  await cases.first().click()
  await expect(sheet(page).locator('dd')).toHaveText(['6,000円', '1点'])
  await page.locator('nav a[href="#logs"]').click()
  await expect(page.locator('.file-check')).toBeVisible()
  await page.locator('nav a[href="#ask"]').click()
  await expect(sheet(page).locator('dd')).toHaveText(['6,000円', '1点'])
  await cases.nth(1).click()
  await expect(sheet(page).locator('dd')).toHaveText(['5,000円', '免許点数なし'])
  await fit(page)
})
