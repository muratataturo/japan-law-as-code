import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ask, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { GuideRecord } from '../src/guide-record.ts'
import { licenceSteps } from '../src/consult/licence-steps.ts'

const picker = (page: Page) => page.getByRole('group', { name: '前提を選ぶ' })
const pick = async (page: Page, label: string) => {
  const button = picker(page).getByRole('button', { name: new RegExp('^' + label) })
  await button.focus()
  await button.press('Enter')
  await expect(picker(page)).toHaveCount(0)
  await fit(page)
}
const logFor = async (page: Page, id: string) => {
  const article = page.locator('[data-guide="' + id + '"]').first()
  if (await article.evaluate((e) => e.tagName === 'DETAILS' && !e.hasAttribute('open')))
    await article.locator('> summary').click()
  const evidence = article.locator('.trade-evidence:not([open])>summary')
  if (await evidence.count()) await evidence.click()
  const save = article.getByRole('button', { name: '案内と根拠を保存' })
  await expect(save).toBeVisible()
  const file = page.waitForEvent('download')
  await save.click()
  const data: GuideRecord = JSON.parse(await readFile(await (await file).path(), 'utf8'))
  expect(data.id).toBe(id)
  expect(data.references.length).toBeGreaterThan(0)
  await fit(page)
  return data
}
test('住所変更の質問を免許・同じ市・別の市に分け、原文を保持。小さな画面では選択肢を縦に並べる', async ({
  page,
}) => {
  const q = '住所変更を今すぐすべき？'
  await ask(page, q, 320)
  const group = picker(page)
  await expect(group.getByRole('button')).toHaveCount(4)
  await expect(page.locator('.guide,#consult-reply')).toHaveCount(0)
  for (const w of [320, 375, 412, 644, 890, 1024, 1366]) {
    await page.setViewportSize({ width: w, height: 870 })
    await fit(page)
    const sizes = await group.getByRole('button').evaluateAll((bs) =>
      bs.map((el) => {
        const r = el.getBoundingClientRect()
        return { x: r.x, y: r.y, h: r.height, clipped: el.scrollWidth - el.clientWidth }
      }),
    )
    for (const s of sizes) {
      expect(s.h).toBeGreaterThanOrEqual(44)
      expect(s.clipped).toBeLessThanOrEqual(1)
    }
    if (w <= 412) {
      expect(new Set(sizes.map((b) => b.x)).size).toEqual(1)
      expect(new Set(sizes.map((b) => b.y)).size).toEqual(4)
    }
  }
  await checkA11y(page)
  await pick(page, '運転免許証')
  await expect(page.locator('.ask-topic')).toContainText('免許')
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await expect(group).toBeVisible()
  await pick(page, 'ほかの手続')
  await expect(page.locator('#consult-input')).toHaveValue(q)
})
test('一時帰国して免許を更新。住所や旅券番号は聞かず、案内と法令・資料を保存', async ({ page }) => {
  await ask(page, '海外在住で住民票を抜いている。更新の手続はできますか？', 346)
  await pick(page, '日本の運転免許を更新')
  await expect(page.locator('.guide')).toContainText('一時帰国')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  const data = await logFor(page, 'renew-papers')
  expect(data.view).toBe('renew-abroad')
  expect(data.guidance.answer).toBe(licenceSteps['renew-abroad'].answer)
  expect(data.sources.some((s) => s.url.endsWith('living_abroad.html'))).toBeTruthy()
  expect(JSON.stringify(data)).not.toContain('住民票を抜いている')
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await pick(page, '出国前に免許を早めに更新')
  await expect(page.locator('.ask-topic')).toContainText('更新')
})
test('合併による表示変更、本人以外の申請、免許停止中と子連れを地域の根拠へ案内', async ({ page }) => {
  for (const [q, id, view, word, width] of [
    ['免許証の住所が自治体の合併で変わりました。届出は？', 'lic-address', 'lic-merge', '地番', 320],
    ['免許証の再交付、代理人に頼めますか？', 'lic-lost', 'lic-replace', '本人', 920],
    ['免停中に運転免許証の更新は可能？', 'renew-papers', 'renew-suspension', '停止処分通知書', 390],
    ['親が免許を自主返納したい。代理でも大丈夫？', 'lic-quit', 'lic-proxy-return', '本人の意思', 680],
    ['子どもを連れて免許更新に行ってもいい？', 'renew-place', 'renew-child', 'ベビールーム', 355],
  ] as const) {
    await ask(page, q, width)
    const data = await logFor(page, id)
    expect(data.view).toBe(view)
    expect(data.guidance.answer).toContain(word)
    expect(data.guidance.answer).toContain('群馬')
    expect(data.sources.some((s) => s.url.endsWith('28667.html'))).toBeTruthy()
  }
})
test('申請用紙の県と交付後の訂正、登録車と軽の比較。案内と判定を混ぜない', async ({ page }) => {
  await ask(page, '他県で受け取った申請用紙を使っていいですか？', 360)
  await pick(page, '車庫証明の申請用紙')
  await expect(page.locator('.trade-lead')).toContainText('他県の様式')
  const data = await logFor(page, 'garage-certificate')
  expect(data.guidance.answer).toContain('法令の様式')
  expect(data.guidance.answer).toContain('訂正')
  await ask(page, '普通車と軽自動車で、手続はどう違います？', 375)
  await pick(page, '車庫の申請と届出')
  await expect(page.locator('[data-guide="garage-certificate"] summary')).toContainText('登録車の車庫証明')
  await expect(page.locator('[data-guide="garage-light"] summary')).toContainText('四輪の軽自動車')
  await page.getByRole('button', { name: 'すべて開く' }).click()
  await expect(page.locator('[data-guide="garage-light"][open]')).toBeVisible()
  await expect(page.locator('[data-guide="garage-certificate"][open]')).toBeVisible()
  await expect(page.locator('.ask-result,#consult-reply')).toHaveCount(0)
  await fit(page)
})
test('どの手続の照会かを明記。督促・受付窓口・納付済みの証明書を確認して保存', async ({ page }) => {
  await ask(page, '車検証の返付拒否。放置違反金の滞納情報の照会は電話でできますか？', 320)
  const article = page.locator('.street-answer[data-guide="park-inspect"]')
  await expect(article.locator('.trade-lead')).toContainText('電話やFAX')
  await expect(article).toContainText('督促')
  await expect(article).toContainText('納付・徴収済確認書')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await checkA11y(page)
  const log = await logFor(page, 'park-inspect')
  expect(log.sources.map((s) => s.title).join('')).toMatch(/群馬.+福岡.+大阪/)
  expect(log.guidance.answer).toContain('委任状')
  await ask(page, '私道を車庫にできる？', 320)
  await expect(page.locator('.trade-lead')).toContainText('私有地や路地')
  const conditions = await logFor(page, 'garage-conditions')
  expect(conditions.guidance.answer).toContain('承諾')
  expect(conditions.guidance.answer).toContain('自由に通行')
  expect(conditions.sources.some((s) => s.title.includes('山口'))).toBeTruthy()
})
test('運転者と使用者の両方に請求が来た場合と二重払いの後を区別', async ({ page }) => {
  await ask(page, '青切符の反則金が未納。放置違反金も請求。どっちを払う？', 365)
  await expect(page.locator('[data-guide="park-user"]')).toContainText('同じ違反')
  await expect(page.locator('[data-guide="park-refund"]')).toHaveCount(0)
  await ask(page, '放置違反金と反則金を両方払いました', 777)
  await expect(page.locator('[data-guide="park-refund"]')).toContainText('返還')
  await expect(page.locator('[data-guide="park-user"]')).toHaveCount(0)
  await fit(page)
})
