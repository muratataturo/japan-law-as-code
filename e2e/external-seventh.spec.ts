import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { readFile as read } from 'node:fs/promises'
import { checkA11y } from './support.ts'
import report from '../checks/external/seventh-report.json' with { type: 'json' }
import type { Attempt7 } from '../checks/external/seventh-report.ts'

const root = './#results/unknown/seventh'
const rows = readFileSync('checks/external/seventh-observed.jsonl', 'utf8')
  .trimEnd()
  .split('\n')
  .map((s) => JSON.parse(s) as Attempt7)
const sources = new Map(rows.flatMap((r) => (r.tag === 'paired' ? [] : [[r.id, r.source]])))
async function fits(page: Page) {
  await expect(page.locator('.s7-summary')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  expect(
    await page
      .locator('.s7-contrast,.s7-entry,.s7-tabs,.s7-summary,.s7-index,.s7-legend,.s7-more')
      .evaluateAll((list) =>
        list.filter((el) => el.scrollWidth > el.clientWidth + 2).map((el) => el.className),
      ),
  ).toEqual([])
}

test('第7回の質問から転居日の不足と根拠を読み、初回の応答を保存できる', async ({ page }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 1372, height: 900 })
  await page.goto('./#ask')
  await page.getByRole('link', { name: '初見の質問での評価' }).click()
  await expect(page.getByLabel('検査を切り替える')).toHaveValue('/eighth-confirm')
  await page.getByLabel('検査を切り替える').selectOption('/seventh')
  await expect(page.getByLabel('検査を切り替える')).toHaveValue('/seventh')
  await expect(page.locator('.s7-value')).toContainText('52 / 144 問')
  await expect(page.locator('.s7-side b')).toHaveText(['13 / 320', '3 / 11', '68 / 131', '13 / 231'])
  await page.locator('.s7-notes summary').click()
  await expect(page.locator('.s7-method')).toContainText('38.1%〜63.6%')
  await page
    .locator('.s7-side')
    .getByRole('button', { name: /明示された値/ })
    .click()
  const entry = page.locator('[data-case="cityY-2"]')
  await expect(page.getByLabel('検査項目')).toHaveValue('filled')
  await page.getByLabel('すべての出典').selectOption('山陽小野田市')
  await page.locator('.s7-index input').fill('転出 ２０２５')
  await entry.locator('h3 button').click()
  await expect(entry.locator('tr').filter({ hasText: '転居日' }).locator('td')).toHaveText([
    '2025-01-20',
    '空欄',
  ])
  await expect(entry.locator('.s7-rule a')).toContainText('地方税法 第318条')
  await expect(entry.locator('.s7-guide')).toContainText('不足した案内')
  await entry.locator('.s7-guide summary').click()
  await entry.locator('.s7-cite summary').click()
  await entry.locator('.s7-prev summary').click()
  await expect(entry.locator('.s7-prev')).toContainText('以前の判定')
  await fits(page)
  await checkA11y(page)
  const saving = page.waitForEvent('download')
  await entry.getByRole('button', { name: 'この記録を保存' }).click()
  const data = JSON.parse(await read(await (await saving).path(), 'utf8'))
  expect(data.fileSha256).toBe(report.sha256)
  expect(data.sources[0]).toEqual({ id: 'cityY-2', ...sources.get('cityY-2') })
  expect(data.sample).toEqual(rows.find((r) => r.id === 'cityY-2'))
  expect(data.grade.after.fields).toContainEqual(
    expect.objectContaining({ wanted: '2025-01-20', actual: null, state: 'missing' }),
  )
  expect(data.candidate.guides['resident-location'].answer).toBeTruthy()
  expect(data.candidate.laws[data.candidate.rules.resplace.primary].sha256).toHaveLength(64)
  await entry.locator('.s7-rule a').click()
  await expect(page.locator('main')).toContainText('第三百十八条')
})

test('道路・交通の誤った開始と聞き返しを調べ、複合質問から元の記録に移れる', async ({ page }) => {
  test.setTimeout(100000)
  await page.setViewportSize({ width: 320, height: 763 })
  await page.goto(root)
  await page.locator('.s7-tabs').getByRole('link', { name: /道路/ }).click()
  await expect(page.locator('.s7-value')).toContainText('18 / 46 問')
  await page.locator('.s7-jump').click()
  await expect(page.locator('.s7-index h2')).toBeFocused()
  await page
    .locator('.s7-side')
    .getByRole('button', { name: /判定を誤って/ })
    .click()
  await expect(page.locator('.s7-index h2')).toContainText('1 / 148')
  await page.locator('.s7-permalink').click()
  const opened = page.locator('[data-case="driveY-8"]')
  await expect(opened.locator('.s7-cite a')).toHaveAttribute('href', /#section9$/)
  await page.reload()
  await expect(opened.locator('h3 button')).toBeFocused()
  await expect(opened.locator('.s7-follow')).toContainText('年齢')
  await page.locator('.s7-tune').click()
  await page.getByLabel('検査項目').selectOption('prompted')
  await page.locator('.s7-index input').fill('driveY-1 取り締まる')
  await page.locator('[data-case="driveY-1"] h3 button').click()
  await expect(page.locator('[data-case="driveY-1"] .s7-follow')).toContainText('聞き返し')
  await fits(page)
  await checkA11y(page)
  await page.locator('.s7-index input').fill('この質問がない例')
  await expect(page.locator('.s7-empty')).toBeVisible()
  await page.getByRole('button', { name: '絞り込みを解除' }).click()
  await expect(page.locator('.s7-index h2')).toContainText('148 / 148')
  await page
    .locator('.s7-tabs')
    .getByRole('link', { name: /片方だけ/ })
    .click()
  await expect(page.locator('.s7-value')).toContainText('13 / 53 組')
  await page
    .locator('.s7-legend')
    .getByRole('button', { name: /必要な応答なし/ })
    .click()
  await page.locator('.s7-index input').fill('mixed-cityT-1-tokyoAcc-7')
  await page.locator('.s7-entry h3 button').click()
  await expect(page.locator('.s7-part')).toHaveCount(2)
  await fits(page)
  await page.locator('.s7-part h4 a').first().click()
  await expect(page.locator('[data-case="cityT-1"] h3 button')).toBeFocused()
  await page.setViewportSize({ width: 768, height: 900 })
  await page.locator('.s7-notes summary').click()
  await fits(page)
})

for (const group of ['work', 'life', 'road', 'two', 'mixed'] as const) {
  const selected = rows.filter((r) => r.group === group)
  test(`第7回の${group} 全${selected.length}件の記録と出典を表示する`, async ({ page }) => {
    test.setTimeout(110000)
    await page.setViewportSize({ width: group === 'work' || group === 'two' ? 1120 : 320, height: 840 })
    await page.goto(root + '/' + group)
    await expect(page.locator('.s7-tabs [aria-current] b')).toHaveText(String(selected.length))
    const list = page.locator('.s7-entry')
    for (let i = 0; i < selected.length; i += 10) {
      const batch = selected.slice(i, i + 10)
      await expect(list.first()).toHaveAttribute('data-case', batch[0].id)
      await list
        .locator('h3 button')
        .evaluateAll((nodes) => nodes.forEach((node) => (node as HTMLButtonElement).click()))
      await expect(list.locator('.s7-detail')).toHaveCount(batch.length)
      expect(
        await list.evaluateAll((nodes) =>
          nodes.map((el) => ({
            id: el.getAttribute('data-case'),
            title: el.querySelector('h3 strong')!.textContent,
            sources: [...el.querySelectorAll('.s7-cite')].map((s) =>
              s.querySelector('a')!.getAttribute('href'),
            ),
            fingerprints: [...el.querySelectorAll('.s7-cite code')].map((c) =>
              c.textContent?.split('　').at(-1),
            ),
            rows: [...el.querySelectorAll('.s7-part')].map((s) => s.querySelectorAll('tbody tr').length),
            broken: [...el.querySelectorAll('a')].filter(
              (a) => !a.getAttribute('href') || a.href.includes('undefined'),
            ).length,
          })),
        ),
      ).toEqual(
        batch.map((r) => {
          const parts = r.tag === 'paired' ? r.parts : [r]
          return {
            id: r.id,
            title: r.title,
            sources: parts.map((p) => sources.get(p.id)!.url),
            fingerprints: parts.map((p) => sources.get(p.id)!.sha256),
            rows: parts.map(
              (p) => 2 + Object.values(p.facts ?? {}).reduce((n, f) => n + Object.keys(f).length, 0),
            ),
            broken: 0,
          }
        }),
      )
      await fits(page)
      if (i + 10 < selected.length)
        await page.locator('.s7-pages').getByRole('button', { name: '次へ' }).click()
    }
  })
}
