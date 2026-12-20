import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkA11y } from './support.ts'
import { execFileSync } from 'node:child_process'

const fits = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
const ask = async (page: Page, q: string) => {
  await page.goto('./#ask')
  await page.locator('#consult-input').fill(q)
  await page.locator('#consult-input').press('Enter')
}
test('出生届の窓口、届出人、書類を区別して案内し、本文なしの記録をCLIと画面で照合する', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 320, height: 745 })
  await ask(page, '出生届は誰がどこに提出しますか。必要な書類は？')
  const cards = page.locator('.guide')
  await expect(cards).toHaveCount(3)
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await expect(cards.first()).toContainText('届出人の所在地')
  await expect(cards.last()).toContainText('出生証明書')
  const person = cards.nth(1)
  await expect(person.getByRole('link', { name: /戸籍法/ })).toHaveAttribute('href', '#laws/text/registry/52')
  await expect(person.getByRole('link', { name: /法務省/ })).toHaveAttribute('rel', 'noreferrer')
  await checkA11y(page)
  await fits(page)
  const saved = page.waitForEvent('download')
  await person.getByRole('button', { name: '案内と根拠を保存' }).click()
  const path = await (await saved).path()
  const source = await readFile(path, 'utf8')
  expect(source).not.toContain('誰がどこに')
  expect(execFileSync(process.execPath, ['scripts/read-article.ts', path], { encoding: 'utf8' })).toContain(
    '一致しました',
  )
  await person.getByRole('link', { name: '履歴でJSONを照合' }).click()
  const input = page.locator('input[type=file]')
  await input.setInputFiles(path)
  const result = page.locator('.import-result')
  await expect(result).toContainText('案内文・資料情報と収録した根拠が一致')
  await expect(result).toContainText('出生届の届出人')
  await result.locator('.guide-view summary').click()
  await expect(result).toContainText('第五十二条')
  await fits(page)
  await checkA11y(page)
  const changed = JSON.parse(source)
  changed.sources[0].url = 'https://example.com/changed'
  changed.guidance.limit = '差し替え'
  await input.setInputFiles({
    name: 'changed.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(changed)),
  })
  await expect(result).toContainText('再現できません')
  await expect(result).not.toContainText('差し替え')
  await expect(result.locator('a')).toHaveCount(0)
})
test('期限と場所を両方聞くと手順と不足条件が表示され、切替後も年休の取得単位に付与日数を求めない', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await ask(page, '出生届はいつまでにどこに出す？別件で、年次有給休暇は時間単位でもとれる？')
  await expect(page.locator('.guide[open]')).toContainText('本籍地')
  await expect(page.locator('.ask')).toContainText('14日以内')
  await expect(page.locator('.ask')).toContainText('日本国内')
  await fits(page)
  await page.getByRole('group', { name: '別件の切り替え' }).getByRole('button').last().click()
  await expect(page.locator('.guide[open]')).toContainText('年5日分')
  await expect(page.locator('.ask')).not.toContainText('労働日数')
  await expect(page.locator('[data-fact]')).toHaveCount(0)
  await checkA11y(page)
  await page.getByRole('link', { name: /労働基準法 第39条/ }).click()
  await expect(page).toHaveURL(/#laws\/text\/labor\/39\/4$/)
  await expect(page.locator('main')).toContainText('五日以内')
})
test('案内の保存に必要な条文が読み込めないときに保存済みと表示せず再試行できる', async ({ page }) => {
  await page.route('**/data/articles/registry.jsonl', (r) => r.abort(), { times: 1 })
  await ask(page, '死亡届の添付書類は？')
  const save = page.getByRole('button', { name: '案内と根拠を保存' })
  await save.click()
  await expect(page.locator('.guide-save')).toContainText('取得に失敗')
  const retry = page.waitForEvent('download')
  await save.click()
  expect((await retry).suggestedFilename()).toBe('guide-death-papers.json')
})

test('厚生年金の加入中と退職後を区別する。申出の案内には2つの条文と手続を添える', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await ask(page, '今は厚生年金に入っていますが、国民年金も払う必要がありますか')
  const card = page.locator('.guide[open]')
  await expect(card).toContainText('第2号')
  await expect(card).toContainText('別に納める必要はありません')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await fits(page)
  await page.reload()
  await ask(page, '老齢基礎年金だけの支給停止を自分で申し出たい')
  await expect(card).toContainText('翌月分から')
  await expect(card.locator('a[href^="#laws/text"]')).toHaveCount(2)
  await expect(card.getByRole('link', { name: /日本年金機構/ })).toHaveAttribute('href', /nenkin\.go\.jp/)
  await fits(page)
})
test('国民年金の加入と障害年金受給中の免除を分けて確認できる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 766 })
  await ask(page, '障害年金を受けていますが、退職したら国民年金に加入する必要がありますか')
  const card = page.locator('.guide')
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('法定免除')
  await expect(page.locator('main')).toContainText('厚生年金の加入と扶養')
  await expect(card.getByText('注意点と根拠')).toBeVisible()
  await card.locator('summary').click()
  await expect(card.getByRole('link', { name: /第89条/ })).toHaveAttribute('href', '#laws/text/pension/89')
  await fits(page)
  await checkA11y(page)
})

test('条文の原文と相談を切り分け、違反例から単月・複数月の確認に進む', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 784 })
  await ask(page, '労基法第36条第6項の違反例を示して')
  const card = page.locator('.guide[open]')
  await expect(card).toContainText('100時間未満')
  await expect(card).toContainText('平均80.5時間')
  await expect(card.getByRole('link', { name: '労働基準法 第36条第6項' })).toHaveAttribute(
    'href',
    '#laws/text/labor/36/6',
  )
  await expect(page.getByRole('heading', { name: '休日労働込みの上限' })).toBeVisible()
  await expect(page.getByText(/質問で指定した条文を読む/)).toContainText('1件')
  await fits(page)
  await checkA11y(page)
  await page.reload()
  await ask(page, '労基法第36条第6項を読ませて')
  await expect(page.getByRole('heading', { name: '条文の確認' })).toBeVisible()
  await expect(page.locator('.guide')).toHaveCount(0)
})
test('相続税の条文2つと民法上の割合、代襲の有無を判定に先立って確認する', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 810 })
  await ask(page, '相続税法第15条第2項に規定する相続人の数及び同法第16条の相続分はどうなりますか？')
  await expect(page.getByText(/質問で指定した条文を読む/)).toContainText('2件')
  const card = page.locator('.guide')
  await card.locator('summary').click()
  await expect(card).toContainText('子が各4分の1')
  await expect(card.locator('a[href^="#laws/text"]')).toHaveCount(4)
  await expect(page.locator('main')).toContainText('相続税の基礎控除')
  await expect(page.locator('main')).toContainText('法定相続分')
  await fits(page)
  await page.reload()
  await ask(page, '孫を養子にしたら、相続税額の加算の対象になりますか')
  await expect(card).toContainText('代襲相続人になった場合')
  await expect(page.locator('main')).toContainText('代襲や養子縁組の有無')
  await fits(page)
})

test('課税の基準年は年収を聞かずに示し、同じ質問に含まれる個人の給与だけを試算する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await ask(page, '住民税の非課税世帯はいつの所得で判定しますか')
  const guide = page.locator('.guide')
  await expect(guide).toContainText('2025年1月から12月')
  await expect(guide.getByRole('link', { name: /台東区/ })).toHaveAttribute('href', /city\.taito\.lg\.jp/)
  await expect(page.locator('[data-fact]')).toHaveCount(0)
  await fits(page)
  await checkA11y(page)
  await page.reload()
  await ask(page, '給与年収5000万円の税金は？住民税の非課税世帯はいつの所得で判定しますか')
  await expect(guide).toHaveCount(1)
  await expect(page.locator('main')).toContainText(/5,000万|50,000,000/)
  await expect(page.locator('main')).not.toContainText('手取り年収を入力')
  await fits(page)
})
test('贈与の基礎控除の特例と本則を両方保存し、質問に入れた金額は案内の記録に残さない', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await ask(page, '現金587万の贈与は贈与税の課税対象ですか')
  const card = page.locator('.guide[open]')
  await expect(card).toContainText('110万円')
  await expect(card).toContainText('60万円')
  await expect(card.locator('a[href^="#laws/text"]')).toHaveCount(2)
  const received = page.waitForEvent('download')
  await card.getByRole('button', { name: '案内と根拠を保存' }).click()
  const saved = await received
  const file = await saved.path()
  const content = await readFile(file, 'utf8')
  expect(content).not.toContain('現金587万')
  expect(JSON.parse(content).references.map((a: { requestedArticle: string }) => a.requestedArticle)).toEqual(
    ['70_2_4', '21_5'],
  )
  expect(execFileSync(process.execPath, ['scripts/read-article.ts', file], { encoding: 'utf8' })).toContain(
    '一致しました',
  )
  await fits(page)
  await page.reload()
  await ask(page, '贈与税申告書にマイナンバーを書くのはいつからですか')
  await expect(card).toContainText('2016年分')
  await expect(card).toContainText('入力しない')
  await expect(page.locator('[data-fact]')).toHaveCount(0)
  await fits(page)
})
