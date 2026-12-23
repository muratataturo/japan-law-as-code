import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ask, fit, choose, saved, check } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { guideLinks } from '../src/consult/guides.ts'

test('経由申請を先に説明。2枚持ちでどちらを残すかにより結果と公的根拠を示す', async ({ page }) => {
  await ask(page, '運転免許証の経由申請とは何ですか？', 320)
  const note = page.getByRole('region', { name: '経由申請の要点' })
  await expect(note).toBeInViewport()
  await expect(note).toContainText('住所地以外')
  await note.locator('summary').click()
  await expect(note.locator('li b')).toHaveText(['経由可', '住所地で', '住所地で', '住所地で'])
  await expect(note.locator('a')).toHaveAttribute('href', guideLinks.renewRoute.url)
  await fit(page)
  await checkA11y(page)
  for (const [type, operation, title] of [
    ['従来の免許証', 'retainPaper', 'その変更は住所地の窓口で行います'],
    ['マイナ免許証', 'retainMy', '経由申請でマイナ免許証だけにできます'],
  ]) {
    await ask(page, '運転免許の経由申請で2枚から' + type + 'だけにできますか？', 360)
    await expect(note).toBeInViewport()
    await choose(page, '一般運転者の通知')
    await choose(page, /特別な条件や前回/)
    await check(page, title)
    expect((await saved(page)).facts).toEqual({ notice: 'ordinary', limit: 'none', operation })
  }
})

test('改姓への届出だけを先に読み、案内と根拠を保存。相談文は記録に含めない', async ({ page }) => {
  const q = '免許の住所変更ワンストップで住所だけに同意。改姓しても手続は必要ですか？'
  await ask(page, q, 360)
  const brief = page.locator('[data-guide="lic-address"]')
  await expect(brief).toBeInViewport()
  await expect(brief).toContainText('改姓したら氏名')
  await brief.locator('summary').click()
  const file = page.waitForEvent('download')
  await brief.getByRole('button', { name: '案内と根拠を保存' }).click()
  const raw = await readFile(await (await file).path(), 'utf8')
  expect(raw).not.toContain('改姓しても手続')
  const record = JSON.parse(raw)
  expect(record.view).toBe('myna-revise')
  expect(record.sources).toContainEqual(guideLinks.mynaConsent)
  await choose(page, 'マイナ免許証のみ')
  await check(page, '免許の変更を速やかに届け出ます')
  expect((await saved(page)).facts).toEqual({ change: 'name', form: 'my', link: 'none' })
})

test('紛失と物損。小さな画面でも運転の注意と緊急時の連絡先を入力より先に表示', async ({ page }) => {
  await ask(page, 'マイナ免許証を紛失、今日車を運転できる？', 320)
  const lost = page.locator('[data-guide="lic-mylost"]')
  await expect(lost).toBeInViewport()
  await expect(lost).toContainText('運転を控えます')
  await expect(lost).toContainText('試験場')
  await fit(page)
  await ask(page, '車で道路のガードレールを壊してしまいました。どうしたらいい？', 320)
  const emergency = page.locator('[data-guide="road-accident"] > summary')
  await expect(emergency).toBeInViewport()
  await expect(emergency).toContainText('救急は119番、警察は110番')
  await expect(page.locator('[data-overview="crashreport"]')).toContainText('物損だけでも')
  await emergency.click()
  await expect(page.locator('[data-guide="road-accident"]')).toContainText('救護')
  await fit(page)
  await checkA11y(page)
})
