import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { examples } from '../src/examples/index.ts'
import { rules } from '../src/registry.ts'
import { cite } from '../src/source.ts'
import { issue, replay, replayLabels } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import lock from '../data/sources.lock.json' with { type: 'json' }
import manifest from '../proofs/manifest.json' with { type: 'json' }

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const title = (p: Page) => p.locator('.headline h3')
const fact = (p: Page, k: string) => p.locator('#fact-' + k)
async function checkA11y(page: Page) {
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  expect(
    audit.violations.map((x) => [x.id, x.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary])]),
  ).toEqual([])
}

test('1分の差、条件の固定、例外の保留、入力訂正、原文の版と証明', async ({ page }) => {
  await page.goto('./#case/break-overtime')
  await expect(title(page)).toHaveText('15分不足しています')
  await expect(page.locator('.break-chart')).toHaveAccessibleName('取得45分、必要60分、不足15分')
  await button(page, '現在の条件を固定して比較').click()
  await button(page, '8時間').click()
  await expect(title(page)).toHaveText('最低時間を満たしています')
  await expect(page.locator('.compare')).toContainText('481分')
  await expect(page.locator('.compare')).toContainText('480分')
  await expect(page).toHaveURL(/#work$/)
  await button(page, '実労働時間を1増やす').click()
  await expect(title(page)).toHaveText('15分不足しています')
  await fact(page, 'applicability').selectOption('review')
  await expect(title(page)).toHaveText('個別の確認が必要です')
  await fact(page, 'work').fill('-1')
  await expect(title(page)).toHaveText('入力を確認してください')
  await fact(page, 'work').fill('')
  await expect(title(page)).toHaveText('個別の確認が必要です')
  await expect(page.locator('.steps')).toContainText('数値を補わず個別確認')
  await fact(page, 'applicability').selectOption('standard')
  await expect(title(page)).toHaveText('判定に必要な情報が足りません')
  await button(page, '元に戻す').click()
  await page.locator('.steps .ref-link').first().click()
  const c = cite('labor.34.1')
  await expect(page.getByRole('dialog')).toHaveAccessibleName(c.label)
  await expect(page.locator('blockquote')).toHaveText(c.text)
  await expect(page.getByRole('dialog')).toContainText(c.sha256)
  await expect(page.getByRole('link', { name: /原文を開く/ })).toHaveAttribute('href', c.url)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await button(page, 'Lean 証明').click()
  const links = page.locator('.proof-row a')
  await expect(links).toHaveCount(manifest.filter((r) => r[1].includes('break')).length)
  await expect(links.first()).toHaveAttribute('href', /JapanLaw\.lean#L[1-9]\d*$/)
})

test('質問の数値と適用条件を区別し、範囲外と曖昧な質問で自動判定しない', async ({ page }) => {
  const requests: string[] = []
  await page.goto('./')
  await page.locator('.question input').waitFor()
  page.on('request', (request) => requests.push(request.url()))
  const ask = async (q: string) => {
    await page.locator('.question input').fill(q)
    await button(page, '論点を探す').click()
  }
  await ask('天気を教えて')
  await expect(page.locator('.suggestion-box')).toContainText('特定できません')
  await ask('相続分と相続税を知りたい')
  await expect(page.locator('.topic-matches button')).toHaveCount(2)
  await expect(title(page)).toHaveText('15分不足しています')
  await ask('課税所得700万円の所得税は？')
  await page.locator('.topic-matches button').first().click()
  await expect(fact(page, 'taxable')).toHaveValue('7000000')
  await expect(fact(page, 'applicability')).toHaveValue('')
  await expect(title(page)).toHaveText('判定に必要な情報が足りません')
  await fact(page, 'applicability').selectOption('standard')
  await expect(title(page)).toHaveText('所得税の本税は974,000円')
  await ask('実働8時間1分、休憩45分で足りる？')
  await page.locator('.topic-matches button').first().click()
  await expect(fact(page, 'work')).toHaveValue('481')
  await expect(fact(page, 'rest')).toHaveValue('45')
  await expect(fact(page, 'applicability')).toHaveValue('')
  expect(requests).toEqual([])
  expect(await page.evaluate(() => localStorage.getItem('jp-law-lab/history/v1'))).toBeNull()
})

test('明示的に保存し、レビュー・ダウンロード・CLI照合・不一致・削除を確認', async ({ page }) => {
  await page.goto('./#case/income-nta')
  await button(page, 'ログに保存').click()
  await button(page, '保存済み・履歴を見る').click()
  await expect(page.locator('.log-detail .recheck')).toHaveText(replayLabels.match)
  await button(page, '妥当').click()
  await page.getByRole('textbox', { name: 'レビューの理由' }).fill('国税庁の設例と本税の額を比較')
  await button(page, 'レビューを保存').click()
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'レビューの理由' })).toHaveValue(
    '国税庁の設例と本税の額を比較',
  )
  await expect(button(page, '妥当')).toHaveAttribute('aria-pressed', 'true')
  const download = page.waitForEvent('download')
  await button(page, '判定 JSON').click()
  const file = await (await download).path()
  const receipt = JSON.parse(readFileSync(file, 'utf8'))
  expect(receipt.record.decision.values.tax).toBe(974000)
  expect(
    JSON.parse(execFileSync(process.execPath, ['scripts/law.ts', 'verify', file], { encoding: 'utf8' }))
      .result,
  ).toBe('match')
  const input = page.locator('input[type=file]')
  const importStatus = page.locator('.import-result .recheck')
  await input.setInputFiles(file)
  await expect(importStatus).toHaveText(replayLabels.match)
  receipt.record.decision.values.tax = 0
  await input.setInputFiles({
    name: 'edited.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(receipt)),
  })
  await expect(importStatus).toHaveText(replayLabels.modified)
  await expect(page.locator('.import-result button')).toHaveCount(0)
  await input.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{') })
  await expect(importStatus).toHaveText(replayLabels.invalid)
  await button(page, '削除').click()
  await button(page, '削除する').click()
  await expect(page.locator('.saved-list')).toHaveCount(0)
  const cli = execFileSync(process.execPath, ['scripts/law.ts', 'example', 'break-overtime'])
  await input.setInputFiles({ name: 'cli.json', mimeType: 'application/json', buffer: cli })
  await expect(importStatus).toHaveText(replayLabels.match)
  await expect(page.locator('.saved-list')).toHaveCount(0)
  await button(page, '条件を開く').click()
  await expect(title(page)).toHaveText('15分不足しています')
})

test('法令・事例・検証レポートの検索と相互参照', async ({ page }) => {
  await page.goto('./#laws')
  await expect(page.locator('.list-heading strong')).toHaveText(lock.laws + '件')
  await page.getByRole('combobox', { name: '法令の対象' }).selectOption('all')
  await expect(page.locator('.list-heading strong')).toHaveText(
    lock.catalogRows.toLocaleString('ja-JP') + '件',
  )
  await page.getByRole('searchbox', { name: /法令名・略称/ }).fill('著作権法')
  await expect(page.locator('.law-row').first()).toContainText('原文参照のみ')
  await page.getByRole('searchbox', { name: /法令名・略称/ }).fill('322AC0000000049')
  await page.locator('.law-row').getByRole('link', { name: '休憩時間' }).click()
  await expect(title(page)).toHaveText('15分不足しています')
  await page.getByRole('link', { name: '事例集', exact: true }).click()
  await page.getByRole('combobox', { name: '事例の種類' }).selectOption('case')
  await expect(page.locator('.sample-card')).toHaveCount(examples.filter((x) => x.kind === 'case').length)
  await button(page, '労働').click()
  await page.locator('.sample-card').first().click()
  await expect(page.locator('.source-note')).toContainText('大星ビル管理事件')
  await expect(title(page)).toHaveText('個別の確認が必要です')
  await page.getByRole('link', { name: '検証レポート', exact: true }).click()
  await expect(page.locator('.test-row')).toHaveCount(rules.length)
  await page.locator('.test-row summary').filter({ hasText: '休憩時間' }).click()
  await expect(page.locator('.test-row[open]')).toContainText('1分刻み')
  await button(page, 'Lean 証明').click()
  await expect(page.locator('.proof-row')).toHaveCount(manifest.length)
  const proofLinks = await page
    .locator('.proof-row a')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')))
  for (const h of proofLinks) expect(h).toMatch(/JapanLaw\.lean#L[1-9]\d*$/)
  const filter = page.getByRole('combobox', { name: '検証したルール' })
  await filter.selectOption('wage')
  await expect(page.locator('.proof-row')).toHaveCount(
    manifest.filter((row) => row[1].includes('wage')).length,
  )
  await expect(page.locator('.proof-coverage')).toContainText('85,164回')
  await filter.selectOption('minor')
  await expect(page.locator('.proof-row')).toContainText(['consent_partition'])
  await expect(page.locator('.proof-coverage')).toContainText('5回')
  await button(page, '質問の分類').click()
  await expect(page.locator('.mistake')).toContainText('雇止め')
  await button(page, '誤りの検出').click()
  await page.locator('.mutation-row summary').filter({ hasText: '8時間ちょうども60分にする' }).click()
  await page.locator('.mutation-row[open] a').first().click()
  await expect(title(page)).toHaveText('最低時間を満たしています')
})

test('公的設例の差し替えとルールの選び直し', async ({ page }) => {
  await page.goto('./#case/income-nta')
  await expect(page.locator('.source-note')).toContainText('国税庁')
  await fact(page, 'taxable').fill('９，０００，０００')
  await expect(fact(page, 'taxable')).toHaveValue('9000000')
  await expect(page.locator('.tab-body')).toContainText('元の事例と異なります')
  await page.locator('.topic-select').click()
  await page.getByRole('dialog').getByRole('searchbox').fill('祝日と休日')
  await page.locator('.picker-list button').first().click()
  await expect(title(page)).toHaveText('判定に必要な情報が足りません')
  await page.locator('.case-select').click()
  await page.getByRole('dialog').getByText('存在しない2月29日').click()
  await expect(fact(page, 'day')).toHaveValue('2025-02-29')
  await expect(title(page)).toHaveText('入力を確認してください')
  await fact(page, 'day').fill('2026-09-22')
  await expect(title(page)).toHaveText('国民の休日です')
})

test('全事例を320px幅で開き、表示・根拠・ログ・Node.js版を照合', async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 320, height: 720 })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  for (const e of examples) {
    await page.goto('./#case/' + e.id)
    await expect(page.locator('.case-select'), e.id).toContainText(e.title)
    const expected = await issue(e.rule, e.facts, engineId, e.id)
    const decision = expected.record.decision
    expect(decision.status, e.id).toBe(e.status)
    expect(decision.values, e.id).toMatchObject(e.expected)
    await expect(title(page), e.id).toHaveText(decision.headline)
    const figure = await page.locator('.judgement').evaluate((el) => ({
      text: el.textContent,
      clipped: el.scrollWidth > el.clientWidth + 1,
      invalid: !!el.querySelector('svg [stroke-dasharray*="NaN"],svg [stroke-dashoffset*="NaN"]'),
    }))
    expect(figure.text, e.id).not.toMatch(/undefined|NaN|Infinity/)
    expect(figure.clipped || figure.invalid, e.id).toBe(false)
    const refs = await page.locator('.outcome-citation button,.tab-body .ref-link').allTextContents()
    expect(
      refs.every((label) => decision.refs.map((k) => cite(k).label).includes(label)),
      e.id,
    ).toBe(true)
    for (const k of decision.refs) expect(refs, e.id).toContain(cite(k).label)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), e.id).toBe(true)
    await button(page, 'JSON').last().click()
    const raw = await page.locator('.tab-body pre').innerText()
    expect(JSON.parse(raw), e.id).toEqual(expected)
    const built = JSON.parse(readFileSync('dist/data/receipts/' + e.id + '.json', 'utf8'))
    expect(await replay(built, engineId), e.id).toBe('match')
    expect(built, e.id).toEqual(expected)
    await button(page, '判定の流れ').click()
  }
  expect(errors).toEqual([])
})

test('主要画面とモーダルをアクセシビリティ自動検査に通す', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('./#work')
  await page.locator('.steps').waitFor()
  await checkA11y(page)
  await page.locator('.topic-select').click()
  await checkA11y(page)
  await page.keyboard.press('Escape')
  await page.locator('.outcome-citation button').click()
  await checkA11y(page)
  await page.keyboard.press('Escape')
  await button(page, 'ログに保存').click()
  await button(page, '保存済み・履歴を見る').click()
  await page.locator('.log-detail h2').waitFor()
  await checkA11y(page)
  for (const hash of ['examples', 'results', 'laws']) {
    await page.goto('./#' + hash)
    await page
      .locator({ examples: '.sample-card', results: '.stat', laws: '.law-row' }[hash]!)
      .first()
      .waitFor()
    await checkA11y(page)
  }
  await page.setViewportSize({ width: 390, height: 765 })
  await page.goto('./#case/break-overtime')
  const jump = page.locator('.mobile-result')
  await expect(page.locator('.outcome')).toBeInViewport()
  await expect(jump).not.toBeVisible()
  await button(page, '判定の根拠を見る').click()
  await expect(page.locator('.explanation')).toBeInViewport()
  await expect(jump).toBeVisible()
  await checkA11y(page)
  await jump.click()
  await expect(page.locator('.outcome')).toBeInViewport()
})

test('同じ入力を使う別の公表事例はログとレビューが混ざらない', async ({ page }) => {
  for (const id of ['break-nap', 'break-customer-standby']) {
    await page.goto('./#case/' + id)
    await expect(page.locator('.case-select')).toContainText(examples.find((e) => e.id === id)!.title)
    await button(page, 'ログに保存').click()
    await expect(button(page, '保存済み・履歴を見る')).toBeEnabled()
  }
  await button(page, '保存済み・履歴を見る').click()
  await expect(page.locator('.saved-list button')).toHaveCount(2)
  await expect(page.locator('.log-detail .source-note')).toContainText('休憩と手待時間')
  await page.locator('.saved-list button').last().click()
  await expect(page.locator('.log-detail .source-note')).toContainText('大星ビル管理事件')
  await button(page, '条件を開く').click()
  await fact(page, 'work').fill('360')
  await button(page, 'JSON').last().click()
  const raw = JSON.parse(await page.locator('.tab-body pre').innerText())
  expect(raw.record.example).toBeUndefined()
  expect(raw.record.decision.status).toBe('review')
})

test('期待値の内訳、出典一覧、設例の再計算を相互に確認する', async ({ page }) => {
  await page.goto('./#case/income-nta')
  await button(page, '期待値と一致').click()
  const table = page.getByRole('table')
  await expect(table).toContainText('再計算')
  await expect(table.getByText('974,000円', { exact: true })).toHaveCount(2)
  await page.getByRole('dialog').locator('.source-record summary').click()
  await expect(page.getByRole('dialog').locator('.source-record .hash')).toContainText(/[a-f0-9]{64}/)
  await checkA11y(page)
  await page.keyboard.press('Escape')
  await fact(page, 'taxable').fill('8000000')
  await button(page, '変更前の期待値を確認').click()
  await expect(page.getByRole('dialog')).toContainText('編集後の条件はこの照合に含めません')
  const download = page.waitForEvent('download')
  await button(page, '元の事例の JSON').click()
  const r = JSON.parse(readFileSync(await (await download).path(), 'utf8'))
  expect(r.record.facts.taxable).toBe(7000000)
  expect(await replay(r, engineId)).toBe('match')
  await page.keyboard.press('Escape')
  await page.goto('./#results')
  await page.locator('.bibliography>summary').click()
  await page.locator('.bibliography input').fill('高知県')
  await expect(page.locator('.reference-row')).toHaveCount(1)
  await page.locator('.reference-row summary').click()
  await page.locator('.reference-inner .ref-link').first().click()
  await expect(title(page)).toHaveText('平均賃金の20日分以上')
})

test('最低賃金の改定日前後、地域の変更、保留、1円未満の換算差', async ({ page }) => {
  await page.goto('./#case/wage-tokyo-before')
  await expect(title(page)).toHaveText('地域別の基準額以上です')
  await button(page, '現在の条件を固定して比較').click()
  await fact(page, 'day').fill('2026-10-01')
  await expect(title(page)).toHaveText('1時間あたり54円不足します')
  await expect(page.locator('.compare')).toContainText('1,280円')
  await expect(page.locator('.compare')).toContainText('1,226円')
  await fact(page, 'prefecture').selectOption('沖縄県')
  await expect(title(page)).toHaveText('地域別の基準額以上です')
  await fact(page, 'applicability').selectOption('review')
  await expect(title(page)).toHaveText('個別の確認が必要です')
  await page.goto('./#case/wage-conversion-below')
  await expect(title(page)).toContainText('下回ります')
  await expect(page.getByText('999 + 159/160 円', { exact: true }).first()).toBeVisible()
  await fact(page, 'monthly').fill('160000')
  await expect(title(page)).toContainText('基準以上')
})

test('キーボードで法令索引から質問検索と結果に移動できる', async ({ page }) => {
  await page.goto('./#laws')
  await page.getByRole('combobox', { name: '法令の対象' }).waitFor()
  await page.keyboard.press('ControlOrMeta+k')
  const box = page.getByRole('searchbox', { name: '質問を入力してルールを検索' })
  await expect(box).toBeFocused()
  await box.fill('実働8時間1分、休憩45分で足りる？')
  await box.press('Enter')
  await expect(page.locator('.topic-matches button')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.locator('.suggestion-box')).not.toBeVisible()
  await page.keyboard.press('ControlOrMeta+k')
  await box.press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.locator('.topic-matches button').first()).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#work$/)
  await expect(fact(page, 'work')).toHaveValue('481')
})

test('図の数値を実際の入力・出力と照合し、空欄へ移動する', async ({ page }) => {
  await page.goto('./#case/inheritance-two')
  const chart = page.locator('.ring-figure')
  await expect(chart.locator('strong')).toHaveText('3人')
  await expect(chart.locator('dd')).toHaveText(['1/2', '各 1/4'])
  await expect(chart.locator('circle[stroke-dasharray]')).toHaveCount(2)
  await fact(page, 'children').fill('3')
  await expect(chart.locator('strong')).toHaveText('4人')
  await expect(chart.locator('dd')).toHaveText(['1/2', '各 1/6'])
  await page.goto('./#case/income-nta')
  await expect(chart.locator('strong')).toHaveText('13.91%')
  await expect(chart.locator('dd')).toHaveText(['974,000円', '7,000,000円'])
  await fact(page, 'taxable').fill('0')
  await expect(chart).toHaveCount(0)
  await expect(page.locator('.judgement dd')).toHaveText(['0円', '0円'])
  await page.goto('./#case/holiday-bridge')
  const calendar = page.locator('.calendar-figure')
  await expect(calendar.locator('.marked')).toHaveText('22')
  await expect(calendar.locator('dd')).toHaveText(['2026-09-22', '前後が祝日'])
  await fact(page, 'day').fill('2024-02-29')
  await expect(calendar.locator('.marked')).toHaveText('29')
  await page.goto('./#rule/wage')
  await page.locator('.complete-figure button').first().click()
  await expect(fact(page, 'prefecture')).toBeFocused()
  await checkA11y(page)
})

test('事例集から境界を比較し、判定の種類や出典で探す', async ({ page }) => {
  await page.goto('./#examples')
  const cases = page.locator('.sample-card')
  await expect(cases).toHaveCount(24)
  await button(page, '次の24件').click()
  const id = examples[24].id
  await expect(cases.first()).toHaveAttribute('href', '#case/' + id)
  await cases.first().click()
  await expect(page.locator('.case-select')).toContainText(examples[24].title)
  await page.goBack()
  await expect(cases.first()).toHaveAttribute('href', '#case/' + id)
  await expect(cases.first()).toBeFocused()
  await expect(cases.first()).toBeInViewport()
  await page.getByRole('combobox', { name: '事例の種類' }).selectOption('sources')
  await page.getByRole('combobox', { name: '判定結果で絞り込む' }).selectOption('review')
  const hits = examples.filter((e) => e.status === 'review' && e.source)
  await expect(cases).toHaveCount(Math.min(24, hits.length))
  await button(page, '絞り込みを解除').click()
  for (const [art, expected] of [
    ['clock', '481分'],
    ['wage', '1,280円'],
    ['house', '12か月'],
  ]) {
    await page.locator('.' + art + '-study').click()
    await expect(page.locator('.compare')).toContainText(expected)
    await expect(page.locator('.comparison-caption a')).toHaveAttribute('href', /^#case\//)
    await page.goBack()
  }
  await page.goto('./#pair/wage-tokyo/holiday-bridge')
  await expect(page.locator('h1')).toHaveText('ページが見つかりません')
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./#examples')
  await expect(cases).toHaveCount(24)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await checkA11y(page)
})

test('CLI の検査ログをブラウザで再生成し、判定を変えずに期待値だけを編集しても検出する', async ({ page }) => {
  await page.goto('./#logs')
  const input = page.locator('input[type=file]')
  const status = page.locator('.import-result .recheck')
  const raw = execFileSync(process.execPath, ['scripts/matrix.ts', '--case=income:7001'])
  await input.setInputFiles({ name: 'check.json', mimeType: 'application/json', buffer: raw })
  await expect(status).toContainText('検査行を再生成し、入力・期待値・判定・根拠・ハッシュが一致')
  await expect(page.locator('.verified-probe')).toContainText('7,001 行目')
  await page.locator('.import-result summary').click()
  const log = JSON.parse(raw.toString())
  expect(JSON.parse(await page.locator('.import-result pre').innerText())).toEqual(log)
  log.probe.expected.values.tax = 0
  await input.setInputFiles({
    name: 'changed.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(log)),
  })
  await expect(status).toContainText('検査ログの内容と保存されたハッシュが一致しません')
  await expect(page.locator('.import-result button')).toHaveCount(0)
  const { sha256: _, ...body } = log
  const { digest } = await import('../src/receipt.ts')
  log.sha256 = await digest(body)
  await input.setInputFiles({
    name: 'rehash.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(log)),
  })
  await expect(status).toContainText('再生成した内容と異なります')
  await expect(page.locator('.import-result .verified-probe')).toHaveCount(0)
})
