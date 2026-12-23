import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { ask, fit } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import type { GuideRecord } from '../src/guide-record.ts'
import { enrollmentAdvice } from '../src/consult/enrollment-guides.ts'
import type { EnrollmentGuide } from '../src/router/enrollment.ts'

const card = (p: Page, id: EnrollmentGuide) => p.locator('[data-guide="' + id + '"]')
async function pick(page: Page, label: string) {
  const choice = page.locator('.record-choices .detail-choices button').filter({ hasText: label })
  await choice.click()
  await expect(choice).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.record-choices [aria-pressed=true]')).toHaveCount(1)
  await fit(page)
  await page.getByRole('button', { name: '補足して続ける' }).click()
}
async function verify(page: Page, id: EnrollmentGuide) {
  const root = card(page, id)
  const { title, answer, limit, sources, refs } = enrollmentAdvice[id]
  await root.locator('.trade-evidence>summary').click()
  const started = page.waitForEvent('download')
  await root.getByRole('button', { name: '案内と根拠を保存' }).click()
  const path = await (await started).path()
  const raw = await readFile(path, 'utf8')
  const log: GuideRecord = JSON.parse(raw)
  expect(log.id).toEqual(id)
  expect(log.guidance).toEqual({ title, answer, limit })
  expect(log.references).toHaveLength(refs.length)
  expect(log.sources).toHaveLength(sources.length)
  expect(log.sources.every((x) => 'sha256' in x && x.sha256.length === 64)).toBeTruthy()
  expect(raw).not.toContain('青葉商事')
  await fit(page)
  return { root, path, raw }
}
test('保険の種類を聞き返す。本人の厚生年金から雇用保険に選び直して照会方法と請求先を保存、再照合', async ({
  page,
}) => {
  await ask(page, '勤務先の青葉商事が保険に入れてくれません', 390)
  await expect(page.locator('.record-choices .detail-choices button')).toHaveCount(3)
  await expect(page.locator('.ask-facts,[data-guide]')).toHaveCount(0)
  await checkA11y(page)
  await pick(page, '健康保険・厚生年金')
  await expect(card(page, 'employee-record')).toContainText('原則2年')
  await expect(card(page, 'employee-record')).toContainText('請求期限ではありません')
  const first = await verify(page, 'employee-record')
  expect(first.raw).toContain('健康保険法')
  expect(first.raw).toContain('厚生年金保険法')
  await page.getByRole('button', { name: '前提を選び直す' }).click()
  await pick(page, '雇用保険')
  await expect(card(page, 'employee-record')).toHaveCount(0)
  await expect(card(page, 'job-record')).toContainText('電話での回答はありません')
  await expect(card(page, 'job-record')).toContainText('文書または口頭')
  await checkA11y(page)
  const { root, path, raw } = await verify(page, 'job-record')
  expect(raw).toContain('雇用保険法施行規則')
  expect(raw).not.toContain('健康保険法')
  await root.getByRole('link', { name: '履歴でJSONを照合' }).click()
  await page.locator('input[type=file]').setInputFiles(path)
  await expect(page.locator('.import-result')).toContainText('案内文・資料情報と収録した根拠が一致')
})
test('勤務先自体の適用情報を調べる。会社の検索で本人の未加入を確定しない', async ({ page }) => {
  await ask(page, '職場の保険の加入記録を調べたい', 320)
  await pick(page, '会社の加入状況')
  const firm = card(page, 'office-record')
  await expect(firm).toContainText('事業所単位')
  await expect(firm).toContainText('直近2年以内')
  await expect(page.locator('.ask-facts')).toHaveCount(0)
  const { raw } = await verify(page, 'office-record')
  expect(raw).toContain('厚生年金保険法施行規則')
  expect(raw).toContain('健康保険法施行規則')
  await fit(page)
})
test('事業所、本人の記録、雇用保険の3件を入力順に並べる。案内を開いても別の窓口を表示しない', async ({
  page,
}) => {
  await ask(page, '厚生年金の適用事業所の一覧を見たい。私の厚生年金と雇用保険の加入記録も調べたい', 390)
  await expect(page.locator('.guide-overview')).toContainText('3件の要点')
  const rows = page.locator('.guide-list .guide')
  await expect(rows).toHaveCount(3)
  expect(await rows.evaluateAll((nodes) => nodes.map((x) => x.getAttribute('data-guide')))).toEqual([
    'office-record',
    'employee-record',
    'job-record',
  ])
  await page.getByRole('button', { name: 'すべて開く' }).click()
  await expect(card(page, 'job-record')).not.toContainText('年金事務所')
  await expect(card(page, 'employee-record')).toContainText('氏名を会社に示し')
  await expect(page.locator('main')).not.toContainText('加入記録の照合や受給の請求')
  await fit(page)
  await checkA11y(page)
})
test('独立した年収と不明な保険の加入を質問別に保持し、税額候補を保険の自由入力に移さない', async ({
  page,
}) => {
  await ask(page, '会社が保険に入れてくれない。年収5000万のそれぞれの税金も教えて', 390)
  const tabs = page.getByRole('group', { name: '別件の切り替え' }).getByRole('button')
  await expect(tabs).toHaveCount(2)
  await pick(page, '雇用保険')
  await expect(card(page, 'job-record')).toBeVisible()
  await tabs.last().click()
  await expect(page.locator('.salary-start')).toBeVisible()
  await expect(page.locator('main')).toContainText('5,000万円')
  await expect(card(page, 'job-record')).toHaveCount(0)
  await tabs.first().click()
  await expect(card(page, 'job-record')).toBeVisible()
  await expect(page.locator('.salary-start')).toHaveCount(0)
  await fit(page)
})
test('税への影響は1問のまま。控除額を仮定せず、入れなかった保険と税の根拠を両方示す', async ({ page }) => {
  await ask(page, '会社が保険に入れてくれない。年収5000万の税金への影響を教えて', 1240)
  await pick(page, '健康保険・厚生年金')
  await expect(page.getByRole('group', { name: '別件の切り替え' })).toHaveCount(0)
  await expect(card(page, 'employee-record')).toHaveCount(1)
  await expect(page.locator('[data-guide="premium-credit"]')).toHaveCount(1)
  await expect(page.locator('.salary-premium-note')).toContainText('実際に支払った額')
  await expect(page.locator('.salary-fast')).toHaveCount(0)
  await expect(page.locator('main')).toContainText('5,000万円')
  await fit(page)
})
test('雇用保険に入れてくれない相談で、加入条件と届出照会を一緒に確かめる', async ({ page }) => {
  await ask(page, '会社が雇用保険に加入してくれないが、どうすればよいか。', 320)
  await expect(card(page, 'job-record')).toBeVisible()
  await expect(page.locator('.trade-more summary')).toContainText('照会の方法')
  await page.locator('.trade-more summary').click()
  await expect(card(page, 'job-record')).toContainText('住所確認書類')
  await expect(page.locator('main')).toContainText('週の所定労働時間')
  await expect(page.locator('main')).toContainText('継続雇用の見込み')
  await fit(page)
})
