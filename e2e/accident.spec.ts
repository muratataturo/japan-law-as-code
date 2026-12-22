import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'

async function ask(page: Page, q: string, width = 390) {
  await page.setViewportSize({ width, height: 844 })
  if (page.url() !== 'about:blank') await page.goto('about:blank')
  await page.goto('./#ask')
  const f = page.locator('#consult-input')
  await f.fill(q)
  await f.press('Enter')
}
async function reply(page: Page, word: string) {
  const f = page.locator('#consult-reply')
  await f.fill(word)
  await f.press('Enter')
}
async function check(page: Page, title: string) {
  await page.getByRole('button', { name: 'この条件で判定する', exact: true }).click()
  await expect(page.locator('.ask-result h2')).toHaveText(title)
  await fit(page)
}
async function fit(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}

async function choose(page: Page, label: string | RegExp) {
  await page
    .locator('.ask-options')
    .getByRole('button', { name: label, exact: typeof label === 'string' })
    .click()
}

async function saved(page: Page) {
  await page.getByRole('button', { name: '判定の詳細・ログを見る' }).click()
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  return JSON.parse(await page.locator('.tab-body pre').innerText()).record
}

test('通勤経路、休業、治療費を分け、経路からは給付を決めない', async ({ page }) => {
  await ask(page, '自転車通勤で転倒して休業5日。通勤災害になる？ 休業給付は何日分でいくら？ 治療費は？', 390)
  await expect(page.locator('.plan-open')).toHaveCount(3)
  await expect(page.locator('.plan-candidates')).toHaveCount(1)
  await expect(page.locator('.plan-candidates')).toContainText('5日')
  await page.locator('[data-topic=commuteway]').first().click()
  await choose(page, /自宅と職場/)
  await choose(page, /経路に復帰後/)
  await check(page, '通勤に当たる経路の条件を満たします')
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=accdays]').first().click()
  await choose(page, '通勤災害')
  await reply(page, '全休で無給')
  await choose(page, /金額も試算/)
  await choose(page, '6,522円')
  await check(page, '休業給付は2日分、計10,434円の見込み')
  await expect(page.locator('.injury-days b')).toHaveText(['待期', '待期', '待期', '給付', '給付'])
  await expect(page.locator('.injury-form')).toContainText('第16号の6')
  await expect(page.locator('.injury-total')).toContainText('10,434円')
  await expect(page.locator('.injury-summary')).toContainText('一部負担金を差し引く前')
  await page.locator('.plan-switch').click()
  await page.locator('[data-topic=accmed]').first().click()
  await choose(page, '通勤災害')
  await choose(page, /労災病院/)
  await check(page, '様式第16号の3を受診した病院に提出')
  await expect(page.locator('.injury-path li')).toHaveCount(3)
})
test('3日以内なら金額を聞かない。待期だけの確認を記録する', async ({ page }) => {
  await ask(page, '労災で3日休んだら会社から休業補償は出る？', 320)
  await reply(page, '業務災害')
  await choose(page, /全日、療養/)
  await check(page, '労災保険からの休業給付はまだ0日分')
  await expect(page.locator('.injury-days li')).toHaveCount(3)
  await expect(page.locator('.injury-money')).toHaveCount(0)
  const log = await saved(page)
  expect(log.facts).toEqual({ incident: 'work', absence: 'full', lostDays: 3 })
  expect(log.decision.values).toEqual({ waiting: 3, company: 3, paid: 0 })
  expect(log.decision.refs).toContain('labor.76.1')
})
test('内訳、条文、厚労省の設例、JSONで同じ基礎日額を確認', async ({ page }) => {
  await ask(page, '労災の休業給付は1日いくら？', 320)
  await choose(page, /4日目以降の全休/)
  await reply(page, '6,523円')
  await check(page, '特別支給金を含めて1日5,217円')
  await expect(page.locator('.injury-money dd')).toHaveText(['3,913円', '1,304円', '5,217円'])
  const details = page.locator('.injury-evidence')
  await details.locator('summary').first().click()
  await details.locator('summary').last().click()
  await expect(details.locator('.steps')).toContainText('6,523円')
  await expect(details.locator('.ref-link').first()).toBeVisible()
  await expect(details.getByRole('link', { name: /日額の計算例/ })).toHaveAttribute(
    'href',
    /mhlw\.go\.jp.*0000154476/,
  )
  await fit(page)
  await checkA11y(page)
  const log = await saved(page)
  expect(log.facts.dailyBasis).toBe(6523)
  expect(log.decision.values).toEqual({ benefit: 3913, addition: 1304, perDay: 5217 })
  expect(log.decision.refs).toContain('accidentBenefit.3.1')
})
test('月末締めの計算で賃金総額を一度だけ提示し、最低保障を示す', async ({ page }) => {
  await ask(page, '給付基礎日額を計算したい。直前3か月の賃金総額30万円', 360)
  await choose(page, /月末締めの月給制/)
  await choose(page, '8月')
  await check(page, '給付基礎日額の目安は4,350円')
  await expect(page.locator('.injury-total')).toContainText('最低保障適用後')
  await expect(page.locator('.injury-money')).toContainText('92日')
  expect((await saved(page)).decision.values.rounded).toBe(3261)
})
test('通勤災害の第三者行為は実費や特例の質問を省く', async ({ page }) => {
  await ask(page, '通勤災害での一部負担金は？', 360)
  await reply(page, '第三者行為')
  await check(page, '今回の一部負担金は0円')
  const log = await saved(page)
  expect(log.facts).toEqual({ firstPayment: 'third' })
  expect(log.decision.refs).toContain('accidentRules.44_2.1')
})
test('死傷病報告は10月の休業3日なら翌年。4日なら月の入力不要', async ({ page }) => {
  for (const days of [3, 4]) {
    await ask(page, '従業員が仕事中に負傷して' + days + '日休んだときの労基署への報告期限は？', 320)
    await choose(page, /就業中のけが/)
    if (days === 3) await choose(page, '10月')
    await check(page, days === 3 ? '翌年1月末日までに報告' : '会社は遅滞なく報告します')
    const log = await saved(page)
    expect(log.facts.occurredMonth).toBe(days === 3 ? 10 : undefined)
    expect(log.facts.awayDays).toBe(days)
  }
})
test('2種類の時効を同時に求めたら、両方を並べて記録する', async ({ page }) => {
  await ask(page, '労災の葬祭料と遺族給付の時効は？', 320)
  await check(page, '葬祭料は2年、遺族給付は5年')
  await expect(page.locator('.injury-claims dt').first()).toContainText('亡くなった日の翌日')
  await expect(page.locator('.injury-claims dd')).toHaveText(['2年', '5年'])
  const log = await saved(page)
  expect(log.facts).toEqual({ claimType: 'death' })
  expect(log.decision.values).toEqual({ funeral: 2, survivors: 5 })
})

test('救急の相談を労災や交通手続の問診で遮らず、案内の根拠も保存できる', async ({ page }) => {
  for (const [q, id, source] of [
    ['通勤中の事故で救急車を呼びたい。今はどうすればいい？', 'emergency-119', 'www.fdma.go.jp'],
    ['自転車通勤中に車と衝突。今けが人がいます。労災を申請できますか？', 'road-accident', 'www.npa.go.jp'],
  ]) {
    await ask(page, q, 320)
    const heading = page.getByRole('heading', { name: /119番/ })
    await expect(heading).toBeInViewport()
    if (id === 'road-accident') await expect(heading).toContainText('110番')
    const alert = page.locator('.guide[open]')
    await expect(alert).toHaveCount(1)
    await expect(alert).toHaveAttribute('data-guide', id)
    await expect(alert).toContainText(id === 'emergency-119' ? '救急です' : '救護')
    await expect(page.locator('.ask-options,#consult-reply,.plan-open')).toHaveCount(0)
    await fit(page)
    await checkA11y(page)
    const download = page.waitForEvent('download')
    await alert.getByRole('button', { name: '案内と根拠を保存' }).click()
    const body = await readFile(await (await download).path(), 'utf8')
    expect(body).not.toContain(q)
    const data = JSON.parse(body)
    expect(data.id).toBe(id)
    expect(new URL(data.sources[0].url).hostname).toBe(source)
    expect(data.sources[0].sha256).toMatch(/^[a-f0-9]{64}$/)
    expect(data.references).toHaveLength(id === 'emergency-119' ? 0 : 1)
  }
})
test('通院費の2km境界で両資料と窓口を明示し、どちらかに決めつけない', async ({ page }) => {
  await ask(page, '労災で病院までの交通費は片道ちょうど2kmだとどうなる？', 320)
  const guide = page.locator('[data-guide="injury-fare"]')
  await expect(guide.locator('.guide-limit')).toContainText(/以上.*超える.*2km未満.*監督署/)
  await expect(guide.locator('a[href^="https:"]')).toHaveCount(3)
  await expect(page.locator('.ask-options,#consult-reply,.plan-open')).toHaveCount(0)
  await fit(page)
  await checkA11y(page)
})
