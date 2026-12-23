import { test, expect, type Page } from '@playwright/test'
import { openingAnswers, enterAnswers } from './conditional-fixture.ts'
import { rules } from '../src/registry.ts'
import { checkA11y } from './support.ts'

const fact = (p: Page, key: string) => p.locator('#fact-' + key)
const group = (p: Page, key: string) => p.locator('[data-picks="' + key + '"]')
const option = (p: Page, key: string, name: string) =>
  group(p, key).getByRole('button', { name, exact: true })

test('金額・年率の候補と手入力を切り替えても、記録には円とbpの整数が入る', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./#rule/income')
  const income = fact(page, 'taxable')
  const sample = option(page, 'taxable', '500万円')
  await expect(income).toHaveValue('')
  await sample.click()
  await expect(income).toHaveValue('5000000')
  await expect(sample).toHaveAttribute('aria-pressed', 'true')
  await income.fill('５，１００，０００')
  await expect(income).toHaveValue('5100000')
  await expect(sample).toHaveAttribute('aria-pressed', 'false')
  await page.locator('.tabs').getByRole('button', { name: 'JSON' }).click()
  await expect(page.locator('.tab-body pre')).toContainText('5100000')
  expect(JSON.parse(await page.locator('.tab-body pre').innerText()).record.facts).toEqual({
    taxable: 5100000,
  })
  await page.goto('./#rule/consumer-delay')
  const rate = fact(page, 'rate')
  await option(page, 'rate', '14.6%').click()
  await expect(rate).toHaveValue('14.6')
  await page.getByRole('group', { name: '年率の入力単位' }).getByRole('button', { name: 'bp' }).click()
  await expect(rate).toHaveValue('1460')
  await option(page, 'rate', '15%').click()
  await expect(rate).toHaveValue('1500')
  await fact(page, 'applicability').selectOption('standard')
  const caption = page.locator('.select-caption')
  await expect(caption).toHaveText('通常の消費者契約・合算年率を確認済み')
  expect(
    await caption.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight),
  ).toBe(true)
  await page.locator('.tabs').getByRole('button', { name: 'JSON' }).click()
  await expect(page.locator('.tab-body pre')).toContainText('1500')
  expect(JSON.parse(await page.locator('.tab-body pre').innerText()).record.facts).toEqual({
    rate: 1500,
    applicability: 'standard',
  })
})

test('都道府県と日付の近道から選択し、全国の一覧や任意の日付に戻れる', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#rule/wage')
  const place = fact(page, 'prefecture')
  await expect(place.locator('option')).toHaveCount(48)
  await option(page, 'prefecture', '東京都').click()
  await expect(place).toHaveValue('東京都')
  await place.selectOption('京都府')
  await expect(group(page, 'prefecture').locator('[aria-pressed=true]')).toHaveCount(0)
  const day = group(page, 'day').getByRole('button', { name: /今日/ })
  const value = (await day.locator('small').innerText()).replaceAll('/', '-')
  await day.click()
  await expect(fact(page, 'day')).toHaveValue(value)
  await fact(page, 'day').fill('2020-04-01')
  await expect(day).toHaveAttribute('aria-pressed', 'false')
  await option(page, 'hourly', '1,200円').click()
  await expect(fact(page, 'hourly')).toHaveValue('1200')
  await expect(fact(page, 'applicability')).toHaveValue('')
  await checkA11y(page)
})

test('週と年、期間の単位、届出の種類を変えたら意味が変わる値だけを聞き直す', async ({ page }) => {
  await page.goto('./#rule/leave')
  await fact(page, 'period').selectOption('weekly')
  await option(page, 'days', '3日').click()
  await option(page, 'months', '6か月').click()
  await fact(page, 'period').selectOption('annual')
  await expect(fact(page, 'days')).toHaveValue('')
  await expect(page.locator('.fields [role=status]')).toContainText('年間の所定労働日数')
  await expect(fact(page, 'months')).toHaveValue('6')
  await expect(group(page, 'days').locator('button')).toHaveText(['100日', '150日', '200日', '240日'])
  await option(page, 'days', '200日').click()
  await expect(fact(page, 'days')).toHaveValue('200')
  await page.goto('./#rule/period')
  await fact(page, 'unit').selectOption('days')
  await option(page, 'amount', '14日').click()
  await fact(page, 'unit').selectOption('weeks')
  await expect(fact(page, 'amount')).toHaveValue('')
  await option(page, 'amount', '2週間').click()
  await expect(fact(page, 'amount')).toHaveValue('2')
  await page.goto('./#rule/registry')
  await fact(page, 'event').selectOption('birth')
  await group(page, 'on').getByRole('button', { name: /^昨日/ }).click()
  await expect(fact(page, 'on')).not.toHaveValue('')
  await fact(page, 'event').selectOption('death')
  await expect(fact(page, 'on')).toHaveValue('')
  await expect(page.locator('.fields [role=status]')).toContainText('死亡を知った日')
})

test('総数が変わると、出席数・賛成数の候補が範囲内で更新される', async ({ page }) => {
  await page.goto('./#rule/stock')
  await option(page, 'total', '1,000個').click()
  await expect(group(page, 'attending').locator('button')).toHaveText(['500個', '600個', '800個', '1,000個'])
  await option(page, 'attending', '600個').click()
  await option(page, 'votes', '480個').click()
  await expect(fact(page, 'votes')).toHaveValue('480')
  await fact(page, 'attending').fill('3')
  await expect(group(page, 'votes').locator('button')).toHaveText(['1個', '3個'])
  await expect(fact(page, 'votes')).toHaveValue('480')
  await expect(group(page, 'votes').locator('[aria-pressed=true]')).toHaveCount(0)
})

test('幅320pxで登録済みテーマの全入力例を表示。未回答の初期値、欠け、押しにくい高さを検査', async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 320, height: 720 })
  let groups = 0
  for (const rule of rules) {
    await page.goto('./#rule/' + rule.id)
    await expect(page.locator('.topic-select')).toHaveText(rule.name)
    const expected = Object.entries(rule.fields)
      .filter(([k, f]) => k === 'prefecture' || (f.type !== 'choice' && k !== 'born' && k !== 'workerBirth'))
      .map(([k]) => k)
    const seen: string[] = []
    async function inspect(visible: string[]) {
      const observed = await page.locator('.input-card').evaluate((card, previous) => {
        const ids = Array.from(card.querySelectorAll<HTMLElement>('[data-picks]'), (el) => el.dataset.picks)
        const problems = Array.from(card.querySelectorAll<HTMLButtonElement>('[data-picks] button'))
          .filter((el) => {
            const key = el.closest<HTMLElement>('[data-picks]')?.dataset.picks
            if (key && previous.includes(key)) return false
            const control = document.getElementById(
              el.getAttribute('aria-controls') || '',
            ) as HTMLInputElement | null
            return (
              !control ||
              control.value !== '' ||
              el.getAttribute('aria-pressed') !== 'false' ||
              el.scrollWidth > el.clientWidth + 1 ||
              el.getBoundingClientRect().height < 40 ||
              el.getBoundingClientRect().width < 44
            )
          })
          .map((el) => el.textContent)
        return {
          ids,
          problems,
          gap: card.parentElement!.parentElement!.clientWidth - card.clientWidth - 2,
          overflow: document.documentElement.scrollWidth - innerWidth,
        }
      }, seen)
      expect(observed.ids, rule.id).toEqual(visible)
      for (const key of visible) if (!seen.includes(key)) seen.push(key)
      expect(observed.problems, rule.id).toEqual([])
      expect(observed.gap, rule.id).toBeLessThanOrEqual(1)
      expect(observed.overflow, rule.id).toBeLessThanOrEqual(0)
    }
    if (rule.id === 'payfile') {
      // One employer never needs the additional two amounts. Open each
      // question by supplying the previous answers, checking it while empty.
      const opening = ['filingPay', 'filingOther']
      await inspect(opening)
      await fact(page, 'filingPay').fill('1800000')
      await fact(page, 'filingCase').selectOption('many')
      await fact(page, 'filingOther').fill('200000')
      await inspect([...opening, 'secondPay'])
      await fact(page, 'secondPay').fill('250000')
      await inspect(expected)
      await fact(page, 'filingCase').selectOption('one')
      await expect(fact(page, 'secondPay')).toHaveCount(0)
      await expect(fact(page, 'filingCredits')).toHaveCount(0)
    } else if (rule.inactive) {
      const inactive = rule.inactive
      await inspect(expected.filter((k) => !inactive({}).includes(k)))
      for (const k of expected) {
        if (seen.includes(k)) continue
        const prior = openingAnswers(rule, k)
        await enterAnswers(page, rule, prior)
        await inspect(expected.filter((name) => !inactive(prior).includes(name)))
        await enterAnswers(page, rule, prior, true)
      }
    } else await inspect(expected)
    // inspect already checks the exact screen order on every path. A hidden field
    // can precede initially visible fields, so discovery order differs from declaration order.
    expect([...seen].sort(), rule.id).toEqual([...expected].sort())
    groups += seen.length
  }
  expect(groups).toBe(369)
})
