import { readFile } from 'node:fs/promises'
import { test, expect, type Page } from '@playwright/test'
import { recording } from '../src/consult/inspection.ts'
import { examples } from '../src/examples/index.ts'
import { issue } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import { checkA11y } from './support.ts'

const path = '#results/consult'
const sample = (id: string) => recording.rows.find((row) => row.id === id)!
const checkRow = async (page: Page, id: string) => {
  await expect(page.locator('.trace-evidence code').last()).toHaveText(
    'npm run replay:consult -- --online --compare ' + id,
  )
  await expect(page.locator('.trace-turns li')).toHaveCount(sample(id).questions.length)
}
async function download(page: Page, label: string, filename: string) {
  const saving = page.waitForEvent('download')
  await page.getByRole('button', { name: label, exact: true }).click()
  const data = await saving
  expect(data.suggestedFilename()).toBe(filename + '.json')
  return JSON.parse(await readFile(await data.path(), 'utf8'))
}

test('相談から検査記録を開き、質問順・条文・ダウンロードしたログを照合できる', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('./#ask')
  await page.locator('.ask-local a[href="#results/consult"]').click()
  const e = examples.find((x) => x.id === 'break-overtime')!
  await checkRow(page, e.id)
  await expect(page.locator('.trace-outcome')).toContainText('判定ログが一致')
  await expect(page.locator('.trace-turns b')).toHaveText([
    '8時間1分',
    '45分',
    '通常の労働者・休憩の特例なし',
  ])
  await expect(page.locator('.trace-cases a')).toHaveCount(recording.rows.length)
  await page.locator('.trace-skip').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.trace-sheet')).toBeFocused()
  await page.locator('.trace-refs .ref-link').first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('労働基準法')
  await dialog.getByRole('button', { name: '閉じる' }).click()
  await page.locator('.trace-evidence summary').click()
  const receipt = await issue(e.rule, e.facts, engineId)
  await expect(page.locator('.trace-evidence code').first()).toHaveText(receipt.sha256)
  expect(await download(page, '判定 JSON', 'consult-' + e.id)).toEqual(receipt)
  expect(await download(page, '検査記録 JSON', 'trace-' + e.id)).toEqual({
    commit: recording.commit,
    checkedAt: recording.checkedAt,
    row: sample(e.id),
  })
  await checkA11y(page)
  await page.getByRole('link', { name: '事例の公開ログ' }).click()
  const back = page.locator('.input-log a[href^="#results/consult/"]')
  await expect(back).toHaveAttribute('href', path + '/' + e.id)
  await back.click()
  await checkRow(page, e.id)
})

test('検証レポートから事例を絞り込み、個別確認に進んだ項目と未回答を分けて読める', async ({ page }) => {
  await page.goto('./#results')
  await page.locator('.trace-gate').click()
  await checkRow(page, 'break-overtime')
  const search = page.locator('.trace-browser').getByRole('searchbox')
  await search.fill('cancellation-unknown')
  await expect(page.locator('.trace-cases a')).toHaveCount(1)
  await search.press('Enter')
  await checkRow(page, 'cancellation-unknown')
  await expect(page.locator('.trace-omitted')).toContainText('平均的な損害')
  await expect(page.locator('.trace-turns .turn-skipped')).toHaveCount(0)
  await page
    .getByRole('button', { name: `未回答 ${examples.filter((e) => e.status === 'missing').length}件` })
    .click()
  await checkRow(page, 'break-unknown')
  await expect(page.locator('.turn-skipped')).toContainText('わからないので後で答える')
  await expect(page.locator('.trace-refs')).toContainText('参考条文')
  await expect(page.locator('.trace-omitted')).toHaveCount(0)
  await page.goBack()
  await checkRow(page, 'cancellation-unknown')
  await expect(page.getByRole('button', { name: `全件 ${recording.rows.length}件` })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await search.fill('break-')
  const first = await page.locator('.trace-cases a').first().getAttribute('href')
  await page.getByRole('link', { name: '次の事例' }).click()
  await expect(page.locator('.trace-cases [aria-current]')).toHaveAttribute('href', first!)
  await search.fill('該当する事例なし')
  await expect(page.locator('.trace-empty')).toContainText('一致する事例はありません')
  await page.getByRole('button', { name: '絞り込みを解除' }).click()
  await expect(page.locator('.trace-cases a')).toHaveCount(recording.rows.length)
})

test('幅320pxで矛盾・選択不能・入力拒否を読み分け、確定前のログは発行しない', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./' + path)
  await page
    .getByRole('button', { name: `入力エラー ${examples.filter((e) => e.status === 'invalid').length}件` })
    .click()
  await checkRow(page, 'break-impossible')
  const picker = page.getByRole('combobox', { name: '表示する事例' })
  await expect(picker.locator('option')).toHaveCount(examples.filter((e) => e.status === 'invalid').length)
  await expect(page.locator('.trace-outcome')).toContainText('実労働と休憩の合計')
  await page.locator('.trace-evidence summary').click()
  await expect(page.getByRole('button', { name: '判定 JSON', exact: true })).toHaveCount(0)
  await expect(page.locator('.trace-evidence')).toContainText('相談の判定ログはありません')
  await checkA11y(page)
  for (const [id, label] of [
    ['minor-malformed', '選択できない値'],
    ['wage-area', '入力を拒否'],
    ['consumer-delay-malformed', '14.6bp'],
  ]) {
    await picker.selectOption(id)
    await checkRow(page, id)
    await expect(page.locator('.turn-rejected')).toContainText(label)
    await expect(page.locator('.trace-outcome')).toContainText(sample(id).message!)
    await expect(page.locator('.trace-refs')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  }
  await page.getByRole('link', { name: '前の事例' }).click()
  await expect(picker).not.toHaveValue('consumer-delay-malformed')
  await page.goto('./' + path + '/not-found')
  await expect(page.getByRole('heading', { name: '該当する検査記録はありません' })).toBeVisible()
  await page.getByRole('link', { name: '一覧に戻る' }).click()
  await checkRow(page, 'break-overtime')
})

test('空白だけの入力も検査記録に残し、わからないと答えた場合と区別する', async ({ page }) => {
  await page.goto('./' + path + '/standseat-bad')
  await checkRow(page, 'standseat-bad')
  const last = page.locator('.trace-turns li').last()
  await expect(last.locator('b')).toHaveText('半角スペース1文字')
  await expect(last).toContainText('入力を拒否')
  await expect(page.locator('.trace-outcome')).toContainText('回答を入力するか、候補を選んでください。')
})
