// Run from the repository root with Node 24 and a Playwright browser.
// Keep generated logs and captures in a fresh .local directory on each run.
import { expect } from '@playwright/test'
import sample from '../docs/screenshots/ask-sum.json' with { type: 'json' }
import { writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { browseConsult } from './consult-browser.ts'
import { verifyFile } from '../src/check-log.ts'
import { engineId, consultId } from './engine-id.ts'
import type { WithFamily } from '../src/consult/plan/family-record.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
await browseConsult(
  'ask-example',
  async ({ page, base, folder, commit, browserName, browser, checkSite }) => {
    const actions: string[] = []
    const annual = '年収5000万のそれぞれの税金について教えて'
    const compare = 'では6000万なら？'
    const gift = '親から500万円もらった分も'
    const plus = '合わせるといくら？'
    const press = async (name: string) => {
      await page.getByRole('button', { name, exact: true }).click()
      actions.push(name)
    }
    const follow = async (text: string) => {
      await press('続けて質問する')
      await page.locator('#follow-question').fill(text)
      await page.locator('#follow-question').press('Enter')
      actions.push(text)
    }
    const capture = async (selector: string, width: number, filename: string) => {
      await page.setViewportSize({ width, height: 2400 })
      const el = page.locator(selector)
      await el.scrollIntoViewIfNeeded()
      await page.evaluate(() => document.fonts.ready)
      await el.screenshot({ path: join(folder, filename + '.png'), animations: 'disabled' })
      await page.setViewportSize({ width, height: 950 })
    }
    const save = async (name: string, filename: string) => {
      const task = page.waitForEvent('download')
      await press(name)
      const f = await task
      await f.saveAs(join(folder, filename))
      return readFile(join(folder, filename), 'utf8')
    }
    const verify = async (label: string) => {
      const json = await save('相談ログを保存', label + '.json')
      const note = await save('回答メモを保存', label + '.txt')
      const log: WithFamily = JSON.parse(json)
      for (const t of [annual, compare, gift, plus]) expect(json).not.toContain(t)
      expect((await verifyFile(log, engineId, undefined, consultId)).result).toBe('match')
      expect(answerMemo(log)).toBe(note)
      return { sha256: log.sha256, log, note }
    }
    await page.setViewportSize({ width: 390, height: 925 })
    await page.goto(base + '#ask')
    await page.locator('#consult-input').fill(annual)
    await page.locator('#consult-input').press('Enter')
    actions.push(annual)
    await expect(page.locator('[data-fact=gross]')).toContainText('5,000万円')
    for (const name of [
      '給与のみ・扶養やほかの控除なし',
      '150万円',
      '東京都台東区を例に含める',
      'この条件で試算する',
    ])
      await press(name)
    await expect(page.locator('.tax-total')).toContainText('21,150,681')
    await expect(page.locator('.tax-balance')).toContainText('27,349,319円')
    await expect(page.locator('.tax-entry dd:first-of-type')).toHaveText([
      '16,151,500円',
      '339,181円',
      '4,659,000円',
      '1,000円',
    ])
    await capture('.salary-result', 390, '01-salary')
    const open = page.locator('summary', { hasText: '計算手順と根拠を確認' })
    await open.click()
    const show = '台東区の資料を再確認した記録'
    const panel = page.locator('.salary-result .consult-review')
    await panel.getByRole('button', { name: show }).click()
    await expect(panel).toContainText('「よくある質問」3件の掲載順')
    // Include intermediate widths where the verification stamps switch layout.
    const widths = [
      320, 340, 360, 375, 390, 412, 430, 470, 500, 540, 600, 660, 720, 768, 845, 900, 960, 1024, 1100, 1200,
      1280, 1440, 1600,
    ]
    for (const width of widths) {
      await page.setViewportSize({ width, height: 950 })
      const over = await panel.evaluate((el) =>
        Math.max(
          document.documentElement.scrollWidth - innerWidth,
          ...Array.from(el.querySelectorAll('.review-sheet,.review-versions,code,.review-links')).map(
            (i) => i.scrollWidth - i.clientWidth,
          ),
        ),
      )
      expect(over, 'reference overflow at ' + width).toBeLessThanOrEqual(0)
      if (width === 390 || width === 1440)
        await capture('.salary-result .consult-review', width, '02-references-' + width)
    }
    await panel.getByRole('button', { name: show }).click()
    await open.click()
    await page.setViewportSize({ width: 390, height: 925 })
    const record = page.locator('.consult-record>summary')
    await record.click()
    const one = await verify('01-salary')
    expect(one.note).toContain('21,150,681円')
    await record.click()
    await follow(compare)
    await press('この条件で比較する')
    await expect(page.locator('.pay-banner dd')).toHaveText(['+5,594,500円', '+4,405,500円'])
    await follow(gift)
    await press('1件を追加して続ける')
    await press('関係と年齢から入力')
    const form = page.getByRole('dialog')
    await expect(form.locator('.gift-amount input')).toHaveValue('500万円')
    await press('本人の父母・祖父母などの直系尊属')
    await press('18歳以上')
    await form.locator('.gift-agree input').check()
    actions.push('2026年の贈与1件と暦年課税の前提を確認')
    await press('この区分で入力する')
    await press('この条件で判定する')
    await page.locator('.plan-switch').click()
    await expect(page.locator('[data-topic=gift]')).toContainText('485,000円')
    await press('続けて質問する')
    await press(plus)
    await press('この合計を表示する')
    const totals = ['21,635,681円', '27,230,181円']
    await expect(page.locator('.plan-board .sum-total')).toHaveText(totals)
    await capture('.sum-panel', 390, '03-total-390')
    await capture('.plan-board', 1440, '03-total-1440')
    await record.click()
    const together = await verify('03-total')
    expect(together.log).toEqual(sample)
    expect(together.log.gift?.input).toEqual({ donor: 'ascendant', age: 'adult', amount: 5000000 })
    expect(together.log.comparison?.calculation.annual.after).toEqual(60000000)
    for (const sum of totals) expect(together.note).toContain(sum)
    await page.locator('nav a[href="#logs"]').click()
    await page.locator('.file-check input[type=file]').setInputFiles(join(folder, '03-total.json'))
    await expect(page.locator('.import-result')).toContainText('ハッシュが一致')
    await page.locator('.import-result .sum-link>summary').click()
    await expect(page.locator('.import-result .sum-total')).toHaveText(totals)
    await checkSite()
    const report = {
      format: 'jp-law-example-replay/v1',
      commit,
      source: base + '#ask',
      recorded: new Date().toISOString(),
      browserName,
      browser,
      steps: actions,
      referenceWidths: widths,
      initial: one.sha256,
      combined: together.sha256,
      totals,
    }
    await writeFile(join(folder, 'report.json'), JSON.stringify(report, null, 2) + '\n')
    console.log(JSON.stringify({ folder, commit, totals, initial: one.sha256, combined: together.sha256 }))
  },
)
