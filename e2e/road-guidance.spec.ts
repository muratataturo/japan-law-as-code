import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'

async function submit(page: Page, text: string) {
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(text)
  await page.locator('#consult-input').press('Enter')
}

test('前提が抜けた質問で徒歩と自転車を選び直し、別の計算は始めない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await submit(page, '子供も歩道を通れますか？')
  const options = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(options.getByRole('button')).toHaveCount(3)
  await expect(page.locator('.guide, #consult-reply')).toHaveCount(0)
  await options.getByRole('button', { name: /徒歩/ }).click()
  await expect(page.locator('.guide summary')).toContainText('歩く場合')
  await expect(page.locator('.guide[open]')).toHaveCount(1)
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await options.getByRole('button', { name: /自転車/ }).click()
  await expect(page.locator('h1')).toContainText('歩道')
  await expect(page.locator('body')).not.toContainText('歩く場合')
  await expect(page.locator('body')).toContainText('普通自転車')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('三つの質問に短い要点を並べ、個別と一括の開閉、根拠の再照合ができる', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 320, height: 740 })
  await submit(page, '自転車の走行中にイヤホンとスマホのナビは使っていい？傘も固定できる？')
  const cards = page.locator('.guide')
  const visible = page.locator('.guide[open]')
  await expect(cards).toHaveCount(3)
  await expect(visible).toHaveCount(0)
  await expect(page.locator('.guide-overview')).toContainText('3件の要点')
  await checkA11y(page)
  await cards.nth(1).locator('summary').click()
  await expect(visible).toHaveCount(1)
  await expect(visible).toContainText('地域の公安委員会規則')
  await page.getByRole('button', { name: 'すべて開く', exact: true }).click()
  await expect(visible).toHaveCount(3)
  await page.getByRole('button', { name: 'すべて閉じる', exact: true }).click()
  await expect(visible).toHaveCount(0)
  await cards.first().locator('summary').click()
  await expect(visible).toContainText('安全な場所に停止')
  await expect(visible.locator('a[href="#laws/text/traffic/71/1"]')).toBeVisible()
  await checkA11y(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const saved = page.waitForEvent('download')
  await visible.getByRole('button', { name: '案内と根拠を保存' }).click()
  const path = await (await saved).path()
  const source = await readFile(path, 'utf8')
  expect(source).not.toContain('ナビは使って')
  expect(JSON.parse(source).sources).toHaveLength(2)
  await visible.getByRole('link', { name: '履歴でJSONを照合' }).click()
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(page.locator('.import-result')).toContainText('案内文・資料情報と収録した根拠が一致')
  await expect(page.locator('.import-result')).toContainText('スマホ画面')
})

test('計算を含む横断的な質問でも青切符と歩道、納付の案内が残る', async ({ page }) => {
  await submit(page, '自転車は車道を走らないといけない？青切符は何歳からで、反則金はその場で払うの？')
  await expect(page.locator('.guide summary')).toHaveCount(2)
  await expect(page.locator('.guide-list')).toContainText('反則金は取締りの現場で')
  await expect(page.locator('body')).toContainText('13歳未満')
  await expect(page.locator('body')).toContainText('16歳以上')
})

test('事故と道路の損傷が一緒なら初めから救護と連絡先を表示する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await submit(page, '道路が陥没して事故を起こしました。警察への報告は？')
  await expect(page.getByRole('heading', { name: '道路・交通の相談' })).toBeVisible()
  const panels = page.locator('.guide[open]')
  await expect(panels).toHaveCount(2)
  await expect(panels.first()).toContainText('119番')
  await expect(panels.first()).toContainText('110番')
  await expect(panels.last()).toContainText('#9910')
  await expect(page.getByRole('button', { name: 'すべて閉じる', exact: true })).toBeVisible()
  await checkA11y(page)
})

test('信号と案内標識は別の窓口を示し、両方の出典をスマホで開ける', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await submit(page, '案内標識と信号機を設置してもらうにはどこに相談？')
  const list = page.locator('.guide-list')
  await expect(list.locator('.guide')).toHaveCount(2)
  await list.getByRole('button', { name: 'すべて開く', exact: true }).click()
  await expect(list.locator('.guide[open]')).toHaveCount(2)
  await expect(list.locator('a[href*="soudan_04a_06"]').first()).toBeVisible()
  await expect(list.locator('a[href*="shinngoukibox"]').first()).toBeVisible()
  await expect(list).toContainText('道路管理者')
  await expect(list).toContainText('標識BOX')
  await checkA11y(page)
})

test('通報先を先に示し、選択した道路ごとの相談先と保存した根拠を対応させる', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 320, height: 795 })
  await submit(page, '防護柵の破損と路面の陥没を見つけた。どこに相談？')
  const panels = page.locator('.guide')
  await expect(panels).toHaveCount(2)
  await expect(panels.first().locator('.guide-basis')).toBeVisible()
  await expect(panels.first()).toContainText('#9910')
  const office = panels.last()
  await office.locator('summary').click()
  const group = office.getByRole('group', { name: '道路の種類' })
  const detail = office.locator('[aria-live=polite]')
  await expect(detail).toContainText('市区町村')
  for (const [label, phrase] of [
    ['国道', '国道事務所'],
    ['都道府県道', '政令指定都市'],
    ['市町村道', '市町村の道路担当課'],
    ['分からない', '市区町村'],
  ]) {
    const button = group.getByRole('button', { name: label, exact: true })
    if (label === '国道') {
      await button.focus()
      await button.press('Enter')
    } else await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(group.locator('[aria-pressed=true]')).toHaveCount(1)
    await expect(detail).toContainText(phrase)
  }
  await expect(office.locator('a[href="#laws/text/roadlaw/17/1"]')).toBeVisible()
  await checkA11y(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const saved = page.waitForEvent('download')
  await office.getByRole('button', { name: '案内と根拠を保存' }).click()
  const path = await (await saved).path()
  const source = await readFile(path, 'utf8')
  expect(source).not.toContain('防護柵の破損と')
  const record = JSON.parse(source)
  expect(record.references).toHaveLength(5)
  expect(record.guidance.answer).toContain('政令指定都市')
  expect(record.guidance.answer).toContain('国道事務所')
  await office.getByRole('link', { name: '履歴でJSONを照合' }).click()
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(page.locator('.guide-view')).toContainText('収録した根拠が一致')
})

test('自転車の信号・灯火・駐輪をまとめて案内し、歩道通行の年齢を聞かない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await submit(
    page,
    '自転車で歩道を通行中、どの信号に従う？夜のライトは必要？買い物で少し歩道に駐輪していい？',
  )
  await expect(page.locator('.guide')).toHaveCount(3)
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await page.getByRole('button', { name: 'すべて開く', exact: true }).click()
  const cards = page.locator('.guide-list')
  await expect(cards).toContainText('歩道から横断歩道')
  await expect(cards).toContainText('日没から日出')
  await expect(cards).toContainText('駐輪場を利用')
  await expect(cards.locator('a[href="#laws/text/trafficOrder/2/4"]')).toBeVisible()
  await checkA11y(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})
