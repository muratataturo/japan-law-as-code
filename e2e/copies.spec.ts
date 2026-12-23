import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { ask, choose, check, saved, fit, reply } from './consult-actions.ts'
import { checkA11y } from './support.ts'

test.beforeEach(({ page }) => page.setDefaultTimeout(9500))
test('住民票だけでは手続を決めない。選択後も世帯や書類を決めつけずに確認', async ({ page }) => {
  await ask(page, '住民票について教えて', 320)
  const choices = page.getByRole('group', { name: '前提を選ぶ' })
  await expect(choices.getByRole('button')).toHaveCount(7)
  await expect(page.getByRole('button', { name: 'この条件で判定する' })).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
  await choices.getByRole('button', { name: /住所地以外で住民票を取る/ }).click()
  await choose(page, /現在の住民票の写し/)
  await choose(page, /委任状を持つ代理人/)
  await check(page, 'この立場では住民票の広域交付を請求できません')
  await expect(page.locator('.copies-path li strong')).toHaveText([
    '住民票の写し',
    '委任状を持つ代理人',
    '対象外のため省略',
  ])
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({ paper: 'current', who: 'agent' })
  expect(log.decision.values).toEqual({ widePossible: 0 })
})
test('広域交付の受付時間は文京区の案内として提示。引用・保存、個人の条件を確認する導線', async ({ page }) => {
  await ask(page, '広域交付住民票はいつでも請求できますか。', 375)
  const article = page.getByRole('article', { name: '広域住民票の受付時間と窓口' })
  await expect(article.locator('.trade-lead')).toContainText('文京区')
  await expect(article.locator('.trade-lead')).toContainText('9時から17時')
  await expect(article.locator('.trade-lead')).toContainText('発行しません')
  await fit(page)
  await checkA11y(page)
  await article.locator('.trade-evidence>summary').click()
  const pending = page.waitForEvent('download')
  await article.getByRole('button', { name: '案内と根拠を保存' }).click()
  const log = JSON.parse(await readFile(await (await pending).path(), 'utf8'))
  expect(log.id).toBe('copy-counter')
  expect(log.references).toMatchObject(
    [1, 6].map((requestedParagraph) => ({ id: '342AC0000000081', article: '12_4', requestedParagraph })),
  )
  expect(log.references[0].paragraphs).toHaveLength(1)
  expect(JSON.stringify(log)).toContain('city.bunkyo.lg.jp')
  await page.locator('.copies-next button').click()
  await choose(page, /現在の住民票の写し/)
  await reply(page, '同じ世帯')
  await choose(page, /条件を満たす有効な顔写真/)
  await check(page, '住民票の広域交付の基本条件を満たします')
})
test('同じ請求で4項目を比べる。個人番号の行から別の条件・根拠を再現できる', async ({ page }) => {
  await ask(page, '本籍と続柄とマイナンバーはまとめて載せられる？', 320)
  await choose(page, /住所地以外での住民票/)
  await choose(page, /本籍・筆頭者/)
  await check(page, '広域交付では本籍・筆頭者を載せられません')
  const rows = page.getByRole('region', { name: '同じ請求での記載項目の比較' })
  await expect(rows.locator('b')).toHaveText(['指定可', '対象外', '指定可', '指定可'])
  await expect(rows.locator('button[aria-current=true]')).toContainText('本籍')
  await checkA11y(page)
  await rows.getByRole('button', { name: /個人番号/ }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const record = JSON.parse(await page.locator('.tab-body pre').innerText()).record
  expect(record.facts).toEqual({ channel: 'wide', mark: 'number' })
  expect(record.decision.values).toEqual({ specify: 1, additionalReview: 0 })
  await fit(page)
})
test('死亡者の個人番号を除票で請求。番号自体は尋ねず入力した質問文を判定ログに残さない', async ({ page }) => {
  await ask(page, '亡くなった父の個人番号入りの除票を請求できますか。管理用の仮の文字列 ABC765です。', 390)
  await check(page, '第三者の申出では個人番号を載せられません')
  await expect(page.locator('.copy-fields b')).toHaveText(['要審査', '要審査', '対象外', '対象外'])
  const log = await saved(page)
  expect(log.facts).toEqual({ channel: 'past', mark: 'number' })
  expect(JSON.stringify(log)).not.toContain('ABC765')
  expect(JSON.stringify(log)).toContain('resident.15_4.5')
})
test('権利行使のための請求は市区町村の審査に留保。単なる人探しと分ける', async ({ page }) => {
  for (const fraud of [false, true]) {
    await ask(page, '別世帯の子の住民票の写しを取れますか', fraud ? 320 : 1040)
    await choose(page, '現在の住民票')
    await choose(page, /別世帯の親族や第三者/)
    await choose(page, fraud ? /人探しだけ/ : /権利行使/)
    await check(page, fraud ? '人探しだけでは交付を受けられません' : '第三者の申出として市区町村が審査します')
    await expect(page.locator('.copies-path b')).toHaveText(fraud ? '対象外' : '要審査')
    if (!fraud) await expect(page.locator('.ask-result .badge')).toContainText('市区町村の審査')
    await checkA11y(page)
  }
})
test('広域交付の戸籍請求、対応した除籍と不明な場合を分ける', async ({ page }) => {
  await ask(page, '他の市で祖父の除籍謄本を取れますか', 390)
  await choose(page, /対応している除籍謄本/)
  await choose(page, /直系親族/)
  await reply(page, '運転免許証を提示できる')
  await check(page, '戸籍の広域交付の基本条件を満たします')
  await expect(page.locator('.copies-path li[data-state="ok"]')).toHaveCount(3)
  await ask(page, '戸籍謄本を広域交付で取る条件を調べたい', 320)
  await choose(page, /種類や対応が不明/)
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await expect(page.locator('.copies-path')).toHaveCount(0)
  await fit(page)
})
