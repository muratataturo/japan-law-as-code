import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect } from '@playwright/test'
import { browseConsult, verifyFooter } from './consult-browser.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { verifyFile } from '../src/check-log.ts'
import { engineId, consultId } from './engine-id.ts'

const widths = [
  320, 359, 360, 375, 390, 412, 430, 600, 760, 761, 768, 820, 900, 980, 981, 1024, 1179, 1180, 1280, 1440,
  1920,
]
const phone = { width: 390, height: 920 }
const desktop = { width: 1440, height: 960 }
const sweep = process.argv.includes('--layout')
await browseConsult(
  'ask-gallery',
  async ({ page, base, commit, folder, browser, browserName, checkSite }) => {
    const images: { file: string; route: string; width: number; height: number; sha256: string }[] = []
    const views: string[] = []
    const press = (name: string) => page.getByRole('button', { name, exact: true }).click()
    const ready = () =>
      page.evaluate(async () => {
        await document.fonts.ready
        await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))
      })
    const layout = () =>
      page.evaluate(() => {
        const d = document.querySelector('dialog[open]')
        return {
          document: document.documentElement.scrollWidth - innerWidth,
          dialog: d ? d.scrollWidth - d.clientWidth : 0,
        }
      })
    async function capture(name: string, top?: string, large = false) {
      await verifyFooter(page, commit)
      await page.mouse.move(1, 1)
      if (sweep) {
        for (const width of widths) {
          await page.setViewportSize({ width, height: width < 760 ? 755 : 960 })
          await ready()
          const values = await layout()
          expect(Math.max(values.document, values.dialog), name + ' at ' + width).toBeLessThanOrEqual(0)
        }
        views.push(name)
      }
      await page.setViewportSize(large ? desktop : phone)
      await ready()
      if (top)
        await page
          .locator(top)
          .first()
          .evaluate((el) => {
            window.scrollTo({
              top: window.scrollY + el.getBoundingClientRect().top - 9,
              behavior: 'instant',
            })
          })
      else if (!(await page.locator('dialog[open]').count()))
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await ready()
      const fit = await layout()
      expect(Math.max(fit.document, fit.dialog), name).toBeLessThanOrEqual(0)
      const file = 'ask-' + name + '.png'
      const bytes = await page.screenshot({ path: join(folder, file), animations: 'disabled', caret: 'hide' })
      images.push({
        file,
        route: new URL(page.url()).hash,
        width: bytes.readUInt32BE(16),
        height: bytes.readUInt32BE(20),
        sha256: createHash('sha256').update(bytes).digest('hex'),
      })
      console.log('captured', name)
    }
    await page.goto(base + '#ask')
    const q = page.locator('#consult-input')
    await q.waitFor()
    await capture('welcome', undefined, true)
    await q.fill('年収5000万のそれぞれの税金について教えて')
    await q.press('Enter')
    await expect(page.locator('[data-fact=gross]')).toContainText('5,000万円')
    await capture('profile')
    await press('給与のみ・扶養やほかの控除なし')
    await capture('premium')
    await press('150万円')
    await press('東京都台東区を例に含める')
    await press('この条件で試算する')
    await expect(page.locator('.tax-total')).toContainText('21,150,681')
    await capture('taxes', '.salary-result')
    await capture('calculation', undefined, true)
    await press('続けて質問する')
    await capture('continue')
    const entry = page.locator('#follow-question')
    await entry.fill('では6000万なら？')
    await entry.press('Enter')
    await press('この条件で比較する')
    await expect(page.locator('.pay-banner dd')).toHaveText(['+5,594,500円', '+4,405,500円'])
    await capture('difference', '.pay-panel')
    await press('続けて質問する')
    await entry.fill('親から500万円もらった分も')
    await entry.press('Enter')
    await press('1件を追加して続ける')
    await capture('gift')
    await press('関係と年齢から入力')
    await press('本人の父母・祖父母などの直系尊属')
    await press('18歳以上')
    await page.locator('.gift-agree input').check()
    await press('この区分で入力する')
    await press('この条件で判定する')
    await page.locator('.plan-switch').click()
    await expect(page.locator('[data-topic=gift]')).toContainText('485,000円')
    await capture('summary')
    await page.locator('.consult-record>summary').click()
    await page.locator('.record-view').waitFor()
    await capture('receipts', '.consult-record')
    await page.locator('.record-json>summary').click()
    const record = JSON.parse(await page.locator('.record-json pre').innerText())
    expect((await verifyFile(record, engineId, undefined, consultId)).result).toBe('match')
    for (const [label, ext, expected] of [
      ['相談ログを保存', 'json', JSON.stringify(record, null, 2) + '\n'],
      ['回答メモを保存', 'txt', answerMemo(record)],
    ] as const) {
      const save = page.waitForEvent('download')
      await press(label)
      const download = await save
      expect(download.suggestedFilename()).toBe('law-consult-' + record.sha256.slice(0, 10) + '.' + ext)
      const path = join(folder, 'ask-example.' + ext)
      await download.saveAs(path)
      expect(await readFile(path, 'utf8')).toBe(expected)
    }
    await page.goto(base + '#results/compound/paid-days')
    await page.locator('.journey-record .hash').waitFor()
    await capture('leave')
    await page.locator('.journey-topic > summary').last().click()
    await capture('transfer', '.journey-topic[open]')
    await checkSite()
    const report = {
      base,
      commit,
      browser,
      browserName,
      capturedAt: new Date().toISOString(),
      images,
      example: record.sha256,
      layout: sweep ? { views, widths, checked: widths.length * views.length } : undefined,
    }
    await writeFile(join(folder, 'ask-gallery.json'), JSON.stringify(report, null, 2) + '\n')
    console.log(
      JSON.stringify({
        folder,
        images: images.length,
        checked: report.layout?.checked,
        sha256: record.sha256,
      }),
    )
  },
)
