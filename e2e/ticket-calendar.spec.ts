import { test, expect } from '@playwright/test'
import { ask, choose, reply, fit, check, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
const posted =
  '反則金の通告書が郵送で届きました。通告日は2026年9月30日、受取日は2026年10月1日。通常の納付期限は？'
test('通告書が遅れて届く。比較、日数、根拠、再計算できる日付を照合', async ({ page }) => {
  await ask(page, posted, 320)
  await choose(page, /通常の期間/)
  await check(page, '本納付の10日目は2026年10月11日です')
  const panel = page.getByRole('region', { name: '納付期間の数え方' })
  await expect(panel.locator('dl time')).toHaveText(['2026年9月30日', '2026年10月1日'])
  await expect(panel.locator('dd small')).toHaveText('基準日')
  const entries = panel.getByRole('listitem')
  await expect(entries).toHaveCount(10)
  await expect(entries.first().locator('time')).toHaveAttribute('datetime', '2026-10-02')
  await expect(entries.last().locator('time')).toHaveAttribute('aria-label', '2026年10月11日（日）')
  await expect(panel).toContainText('新しい納付書が必要')
  await expect(panel).toContainText('休日調整前')
  await checkA11y(page)
  await panel.getByRole('button', { name: /郵送の通告/ }).click()
  const law = page.getByRole('dialog')
  await expect(law).toContainText('道路交通法施行令')
  await expect(law).toContainText('効力を生ずる')
  await law.getByRole('button', { name: '閉じる' }).click()
  const record = await saved(page)
  expect(record.facts).toEqual({
    paper: 'mail',
    stated: '2026-09-30',
    received: '2026-10-01',
    hardship: 'regular',
  })
  expect(record.decision.values).toEqual({
    effective: '2026-10-01',
    base: '2026-10-01',
    start: '2026-10-02',
    span: 10,
    last: '2026-10-11',
  })
  expect(record.decision.refs).toContain('trafficOrder.48.1')
  expect(record.decision.refs).toContain('trafficOrder.52.2')
})
test('同じ記載日でも到着日が違う場合の10日目を比較。幅を変えても全日読める', async ({ page }) => {
  await ask(page, posted, 1300)
  await reply(page, '通常')
  await check(page, '本納付の10日目は2026年10月11日です')
  await page.locator('.ticket-panel summary').click()
  await expect(page.locator('.ticket-example strong')).toHaveText(['10月10日', '10月10日', '10月11日'])
  for (const width of [320, 359, 375, 425, 580, 691, 768, 905, 1080, 1240, 1440]) {
    await page.setViewportSize({ width, height: 887 })
    await fit(page)
    expect(
      await page
        .locator('.pay-days li,.pay-days dd,.pay-days ol,.ticket-example')
        .evaluateAll((items) => items.filter((x) => x.scrollWidth > x.clientWidth + 1).length),
    ).toBe(0)
  }
  await page.locator('.ticket-example').first().click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const record = JSON.parse(await page.locator('.tab-body pre').innerText()).record
  expect(record.facts.received).toBe('2026-09-29')
  expect(record.decision.values.base).toBe('2026-09-30')
  expect(record.decision.values.last).toBe('2026-10-10')
  expect(record.decision.refs).not.toContain('trafficOrder.52.2')
})
test('年末の告知から翌年へ。指定日と窓口の営業日を同一にしない', async ({ page }) => {
  await ask(page, '青キップの告知日は令和八年十二月二十八日。仮納付の期限はいつ？', 360)
  await reply(page, '通知なし')
  await check(page, '仮納付の7日目は2027年1月4日です')
  await expect(page.locator('.pay-days li time')).toHaveText([
    '12/29',
    '12/30',
    '12/31',
    '1/1',
    '1/2',
    '1/3',
    '1/4',
  ])
  await expect(page.locator('.pay-reminder')).toBeVisible()
  await expect(page.locator('.pay-delay')).toHaveCount(0)
})
test('期限の特例は認定待ちなら保留。手元の紙の種類から聞き返す', async ({ page }) => {
  await ask(page, '反則金はいつまでに支払う？', 375)
  await expect(page.locator('.ask-options button')).toHaveCount(4)
  await choose(page, /通告書が郵送/)
  await reply(page, '認定は未確認')
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await expect(page.locator('.pay-days')).toHaveCount(0)
  await fit(page)
  const row = await saved(page)
  expect(row.facts).toEqual({ paper: 'mail', hardship: 'ongoing' })
  expect(row.decision.refs).toContain('trafficOrder.51.1')
  expect(row.decision.values).toEqual({})
})
test('仮納付書と本納付書をなくしたときの違いを同じ画面で読める', async ({ page }) => {
  await ask(page, '反則金の本納付書をなくした。再交付できますか？')
  await choose(page, 'まだ期限内')
  await check(page, '本納付書の再交付を申請できます')
  await page.locator('.ticket-panel summary').click()
  await expect(page.locator('.ticket-example strong')).toHaveText(['要確認', '再交付申請', '新規交付'])
  await fit(page)
  await ask(page, '青切符の仮納付書をなくした。どうしたらいい？', 355)
  await reply(page, '期限内')
  await expect(page.locator('.ask-result h2')).toHaveText('個別の確認が必要です')
  await expect(page.locator('.ask-result')).toContainText('準用されません')
  await checkA11y(page)
})
test('分けて払う場合と通告前の受領拒否の例外。公訴の結果を予測しない', async ({ page }) => {
  await ask(page, '交通反則金の分割払いはできますか？', 339)
  await reply(page, '両方')
  await check(page, '仮納付、本納付とも分割できません')
  const split = await saved(page)
  expect(split.decision.refs).toContain('trafficOrder.52.6')
  expect(split.decision.values).toEqual({ split: 0 })
  await ask(page, '交通反則金と公訴の制限について', 1240)
  await reply(page, '疑問なし')
  await reply(page, '通告前')
  await choose(page, /受領を拒んだため/)
  await check(page, '法130条の原則に例外があります')
  await expect(page.locator('.ask-result')).toContainText('実際にあると決まるわけではありません')
  await checkA11y(page)
})

test('特例の認定と事情がやんだ日の両方が明示されたときだけ特例の期間を提案する', async ({ page }) => {
  const paper = '反則金の通告書が郵送で届いた。通告日は2026年9月30日、実際の受取日は2026年10月1日。'
  const relief = '認められた事情がやんだ日は2026年10月5日。期限は？'
  await ask(page, paper + '反則金の特例認定済み。' + relief, 360)
  await check(page, '納付の特例の10日目は2026年10月15日です')
  const log = await saved(page)
  expect(log.facts).toEqual({
    paper: 'mail',
    hardship: 'accepted',
    stated: '2026-09-30',
    received: '2026-10-01',
    ended: '2026-10-05',
  })
  expect(log.decision.values).toMatchObject({
    effective: '2026-10-01',
    base: '2026-10-05',
    start: '2026-10-06',
    last: '2026-10-15',
  })
  await ask(page, paper + '反則金の特例を申請中。' + relief, 390)
  await expect(page.locator('[aria-current="step"]')).toHaveAttribute('data-fact', 'hardship')
  await expect(page.getByRole('button', { name: 'この条件で判定する' })).toHaveCount(0)
})
