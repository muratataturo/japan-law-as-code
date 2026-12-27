import { test, expect, type Page } from '@playwright/test'
import { ask, check, choose, fit, reply, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { reliefJourneys } from '../checks/pension-relief-consult.ts'
import { walkCompound } from '../scripts/walk-compound.ts'

const panel = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
test.beforeEach(({ page }) => page.setDefaultTimeout(10000))

test('免除と納付猶予で誰の所得を見るか。年齢の時点、配偶者と世帯主の兼任、離職票を分けて確認', async ({
  page,
}) => {
  await ask(page, '国民年金の免除と納付猶予で誰の所得を見る？', 320)
  await reply(page, '未納')
  await expect(page.getByText(/その月の加入区分、在学と納付状況/)).toBeVisible()
  await choose(page, /第1号・学生以外/)
  await reply(page, '現在50歳です')
  await expect(page.getByText(/調べたい月の末日に達している年齢/)).toBeVisible()
  await reply(page, '月末49歳')
  await reply(page, '親が世帯主')
  await expect(page.getByText('配偶者の有無と、世帯主が誰かを合わせて確認します。')).toBeVisible()
  await reply(page, '既婚で親が世帯主')
  await reply(page, '離職票')
  await check(page, '免除で確認するのは本人・配偶者・世帯主の所得です')
  const table = page.getByRole('table', { name: '制度ごとの所得の審査' })
  await expect(table.getByRole('row')).toHaveCount(4)
  await expect(table.getByRole('row').last().getByRole('cell')).toHaveText(['審査あり', '対象外'])
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts).toEqual({
    reliefClass: 'first',
    reliefAge: 'middle',
    reliefFamily: 'three',
    reliefJob: 'job',
  })
  expect(log.decision.values).toEqual({ path: 'both', familyKey: 'three', waitKey: 'pair', evidence: 'job' })
  expect(log.decision.refs).toContain('pension.h26n64_14.1')
  expect(JSON.stringify(log)).not.toContain('現在50歳')
})
test('申請に必要な書類の案内から比較または4項目を選ぶ。学生は年齢と世帯の入力を省略', async ({ page }) => {
  const q = '学生納付特例の申請に必要な書類は？'
  await ask(page, q)
  const menu = panel(page, '年金の申請を条件から確認')
  await expect(menu.getByRole('button')).toHaveCount(5)
  await menu.getByRole('button', { name: /誰の所得/ }).click()
  await choose(page, /対象校の学生/)
  await reply(page, '特例を使わない')
  await check(page, '学生納付特例は本人の所得を確認します')
  await expect(page.locator('.pr-people th[scope=row]')).toHaveText(['本人'])
  await expect(page.locator('.pr-people thead th')).toHaveText(['対象者', '学生納付特例'])
  await ask(page, q, 320)
  await menu.getByRole('button', { name: /まとめて/ }).click()
  await expect(page.locator('.plan-board')).toContainText('所得の年')
  await fit(page)
})
test('3月31日の離職は翌4月1日に失業。3年の申請年度の区切りと28か月を照合', async ({ page }) => {
  await ask(page, '令和8年3月31日に退職した。国民年金の失業特例免除はいつまで？', 320)
  await check(page, '最長で2026年3月分～2028年6月分です')
  const cal = panel(page, '失業特例の年度別カレンダー')
  await expect(cal.locator('.pr-band')).toHaveCount(3)
  await expect(cal.locator('[data-active=true]')).toHaveCount(28)
  await expect(cal.locator('[data-active=true]').first()).toHaveAccessibleName('2026年3月分・期間内')
  await expect(cal.locator('[data-active=true]').last()).toHaveAccessibleName('2028年6月分・期間内')
  await expect(cal).toContainText('2026年4月1日')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.values).toEqual({
    lost: '2026-04-01',
    from: '2026-03-01',
    until: '2028-06-30',
    months: 28,
    years: 3,
  })
})
test('最終出勤日で決めず離職日を質問。学生の年度末と一般の年度末を区別', async ({ page }) => {
  await ask(page, '学生納付特例で失業による特例はいつまで？')
  await reply(page, '最終出勤日は2026年3月30日')
  await expect(page.getByText(/離職票で「離職年月日」を確認/)).toBeVisible()
  await reply(page, '令和8年3月31日に離職')
  await check(page, '最長で2026年3月分～2028年3月分です')
  await expect(page.locator('.pr-band li[data-active=true]')).toHaveCount(25)
})
test('5月分の審査対象の年と申請年度。狭い画面でもすべての値を読める', async ({ page }) => {
  for (const [purpose, year, start] of [
    ['国民年金の免除', 2024, '2025年7月～2026年6月'],
    ['学生納付特例', 2025, '2026年4月～2027年3月'],
  ] as const) {
    await ask(page, purpose + 'は何年度の所得？2026年5月分です。', 320)
    await check(page, year + '年中の所得を確認します')
    await expect(page.locator('.pr-year dd')).toHaveText(['2026年5月分', start, year + '年1月～12月'])
  }
})
test('月の回答を和暦で入力。納付期限は繰り下げ、受理期限は繰り上げ、郵送の限界も表示', async ({ page }) => {
  await ask(page, '国民年金の免除申請期限はいつ？', 320)
  await reply(page, '令和6年4月分')
  await check(page, '窓口・郵送は2026年5月29日までの受理です')
  const box = panel(page, '免除申請の期限の求め方')
  await expect(box.locator('time')).toHaveText([
    '2024年5月31日（金）',
    '2026年5月31日（日）',
    '2026年5月29日（金）',
  ])
  await expect(page.locator('.ask-result')).toContainText('消印')
  await checkA11y(page)
  const log = await saved(page)
  expect(log.decision.refs).toContain('pension.102.4')
  expect(log.decision.refs).toContain('pension.91.1')
  await ask(page, '令和6年11月分の学生納付特例の申請期限を教えて')
  await check(page, '窓口・郵送は2027年1月6日までの受理です')
  await expect(box.locator('time').first()).toHaveText('2025年1月6日（月）')
  await expect(box).not.toContainText('休日分を繰り上げ')
})
test('国保と年金、年収5,000万円と年金を別手続として保存し、全項目を再検算', async ({ page }) => {
  test.setTimeout(90000)
  for (const id of ['pens-four', 'pens-triple', 'pens-full']) {
    const journey = reliefJourneys.find((j) => j.id === id)!
    await page.setViewportSize({ width: id === 'pens-four' ? 320 : 1200, height: 844 })
    await page.goto('about:blank')
    await page.goto('./#ask')
    const { record } = await walkCompound(page, journey)
    expect(record.inputs).toHaveLength(journey.cases.length)
    const alert = page.getByRole('complementary', { name: '年金の試算の見方' })
    await expect(alert).toContainText(
      id === 'pens-full' ? 'すべてが免除されるとは限りません' : '国保と年金は別々に申請',
    )
    await fit(page)
  }
})
