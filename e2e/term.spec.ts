import { test, expect, type Page } from '@playwright/test'
import { ask, choose, reply, fit, check, saved } from './consult-actions.ts'
import { checkA11y } from './support.ts'
import { walkCompound } from '../scripts/walk-compound.ts'
import { fixedJourneys } from '../checks/fixed-consult.ts'
const q = [
  '有期契約を3回更新。契約満了日は2026年3月31日、雇止めの予告日は2026年3月2日。間に合った？',
  '契約更新で雇止めの心配がなくなるのはいつ？',
  '雇止め法理とは？',
  '雇止めの予告後に理由証明書を請求したい',
  '年収5000万円の会社員の税金と雇止めの予告と理由証明書を教えて',
  '雇止めの予告期限は？',
  '雇止め予告後に理由証明書を請求した',
  '雇止めの効力について',
  '3回更新した。雇止めの予告は何日前？雇止め法理とは？',
]
const trial = (page: Page) => page.locator('.expiry-lab')
test.beforeEach(({ page }) => page.setDefaultTimeout(20000))
test('不安を相談したら目的を選べる。期間に関する聞き返しをしてから予告を計算する', async ({ page }) => {
  await ask(page, q[1], 320)
  await expect(page.getByText('雇止めについて、まずどこを確認しますか？', { exact: true })).toBeVisible()
  const choices = page.locator('.picker-answers')
  await expect(choices.locator('strong')).toHaveText([
    '無期転換はいつから？',
    '更新を断られたら？',
    'いつまでに予告が必要？',
    '理由を書面でもらえる？',
    '更新の上限が変わったら？',
    '別の状況',
  ])
  await fit(page)
  await checkA11y(page)
  await choose(page, /いつまでに予告/)
  await choose(page, /明示されていなかった/)
  await reply(page, '2回')
  await choose(page, /1年を超える/)
  await reply(page, '2028年3月30日')
  await check(page, '2028-02-29までが予告の目安です')
  await expect(page.locator('.expiry-grid time')).toHaveText(['2028年2月29日', '2028年3月30日'])
  await checkA11y(page)
})
test('29日前と期限の差。比較用の仮の更新回数を変えても記録の入力は書き換わらない', async ({ page }) => {
  await ask(page, q[0], 390)
  await choose(page, /明示されていなかった/)
  await check(page, '予告は30日前の基準に届きません')
  await expect(page.locator('.expiry-days')).toContainText('1日不足')
  await expect(page.locator('.expiry-grid time')).toHaveText([
    '2026年3月1日',
    '2026年3月2日',
    '2026年3月31日',
  ])
  await expect(page.locator('.expiry-source')).toHaveAttribute('href', /dataId=73aa5469/)
  const t = trial(page)
  await t.locator('summary').click()
  await expect(t.locator('output')).toContainText('告示の予告対象外')
  await t.getByRole('button', { name: '3回', exact: true }).click()
  await expect(t.locator('output')).toContainText('予告が必要')
  await t.getByRole('button', { name: '2回', exact: true }).click()
  await t.getByRole('button', { name: '1年を超える', exact: true }).click()
  await expect(t.locator('output')).toContainText('予告が必要')
  await t.getByRole('button', { name: 'あり', exact: true }).click()
  await expect(t.locator('output')).toContainText('告示の予告対象外')
  await checkA11y(page)
  for (const width of [1300, 900, 740, 440, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await fit(page)
    expect(
      await page
        .locator('.expiry-grid>div,.expiry-try button,.expiry-lab,.expiry-days')
        .evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length),
    ).toBe(0)
  }
  const a = await saved(page)
  expect(a.decision.values).toEqual({
    noticeRequired: 1,
    noticeDays: 30,
    termDeadline: '2026-03-01',
    actualLead: 29,
    daysShort: 1,
  })
  expect(a.facts.termCount).toBe('many')
  expect(a.facts.termPrior).toBe('no')
  expect(a.facts.termService).toBeUndefined()
  expect(a.reading[0].url).toContain('73aa5469')
})
test('更新期待の評価が異なる2つの事例と外部の要旨を原則から確認できる', async ({ page }) => {
  await ask(page, q[2], 320)
  await check(page, '更新回数だけで雇止めの可否は決まりません')
  await expect(page.locator('.expiry-route li')).toHaveCount(3)
  await trial(page).locator('summary').click()
  await expect(trial(page).locator('article strong')).toHaveText(['博報堂事件', '日本通運事件'])
  await expect(trial(page).locator('article a').first()).toHaveAttribute('href', /yatoidome/)
  await expect(trial(page).locator('article a').last()).toHaveAttribute('href', /000885746\.pdf#page=24/)
  await fit(page)
  await checkA11y(page)
  const rec = await saved(page)
  expect(rec.facts).toEqual({ renewFocus: 'guide' })
  expect(rec.decision.values).toEqual({ renewOutline: 1 })
})
test('これから請求する人に証明書の文例を示し、更新の申込みと分ける', async ({ page }) => {
  await ask(page, q[3])
  await reply(page, '明示なし')
  await reply(page, '3回')
  await check(page, '雇止めの理由証明書を請求できます')
  await trial(page).locator('summary').click()
  await expect(trial(page)).toContainText('更新を希望する意思は別に')
  await expect(page.locator('.expiry-source')).toContainText('第3条第1項')
  await fit(page)
  await checkA11y(page)
  const record = await saved(page)
  expect(record.decision.values).toEqual({ articlePart: 1, letterScope: 1, requested: 0 })
})
test('更新への期待を未評価と回答した段階で止め、会社の拒否を不当と決めない', async ({ page }) => {
  await ask(page, q[7])
  await choose(page, /満了時の雇止め/)
  await choose(page, /満了日までに更新/)
  await reply(page, 'わからない')
  await expect(page.locator('.expiry-flag')).toHaveText('確認したい事情')
  await expect(page.locator('.expiry-route small')).toHaveText(['条件あり', '個別確認', '個別確認'])
  await checkA11y(page)
  const record = await saved(page)
  expect(record.decision.status).toBe('review')
  expect(record.facts.renewGround).toBe('unknown')
  expect(record.facts.renewRefusal).toBeUndefined()
})
for (const [name, keys] of [
  ['雇止めの期限・理由と給与の税', ['term-trio', 'term-late']],
  ['書類を分けて聞く、無期転換とは別に確認する', ['term-double', 'term-employment']],
  ['更新上限と期間への配慮、事前明示がある場合', ['term-effort', 'term-none', 'term-both']],
] as const)
  test(name, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    for (const id of keys) {
      await page.goto('./#ask')
      const j = fixedJourneys.find((x) => x.id === id)!
      const result = await walkCompound(page, j)
      expect(result.turns).toHaveLength(j.cases.length)
      await fit(page)
      await page.goto('about:blank')
    }
  })
