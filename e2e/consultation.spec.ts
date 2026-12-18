import { test, expect, type Page } from '@playwright/test'
import { checkA11y } from './support.ts'
import { rules } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { issue } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import { formatValue } from '../src/consult/options.ts'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const option = (p: Page, name: string) => p.locator('.ask-options').getByRole('button', { name, exact: true })
const facts = (p: Page, key: string) => p.locator('[data-fact="' + key + '"]')
const headline = (p: Page) => p.locator('.ask-result h2')
async function ask(p: Page, text: string) {
  const input = p.locator('#consult-input')
  await input.fill(text)
  await input.press('Enter')
}
async function reply(p: Page, text: string) {
  const box = p.locator('#consult-reply')
  await box.fill(text)
  await box.press('Enter')
}
async function checkWidth(p: Page) {
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}

test('相談から不足分だけを聞き、回答を直して判定。質問と回答の原文をURL・外部通信・履歴へ送らない', async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#work', { waitUntil: 'networkidle' })
  await page.locator('a[href="#ask"]').first().click()
  await expect(page.locator('nav a[href="#ask"]')).toHaveAttribute('aria-current', 'page')
  await page.waitForLoadState('networkidle')
  const raw = '照合用メモ：実働8時間1分で休憩は足りる？'
  const text = '四十五分でした。'
  const requests: string[] = []
  page.on('request', (r) => {
    if (r.method() !== 'GET' || r.postData() || !r.url().endsWith('/mark.svg')) requests.push(r.url())
  })
  await ask(page, raw)
  await expect(facts(page, 'work')).toContainText('8時間1分')
  await expect(facts(page, 'work')).toContainText('質問から')
  await expect(facts(page, 'rest')).toHaveAttribute('aria-current', 'step')
  await expect(page.locator('.ask-body h2')).toBeFocused()
  await expect(page.locator('.ask-result')).toHaveCount(0)
  await reply(page, '30分か45分です')
  await expect(page.getByRole('alert')).toContainText('一つ')
  await reply(page, text)
  await expect(page.locator('.ask-read')).toContainText('45分')
  await expect(facts(page, 'applicability')).toHaveAttribute('aria-current', 'step')
  await option(page, '通常の労働者・休憩の特例なし').click()
  await expect(page.locator('.ask-result')).toHaveCount(0)
  await button(page, 'この条件で判定する').click()
  await expect(headline(page)).toContainText('15分不足')
  await page.locator('.ask-references .ref-link').first().click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('労働基準法第34条第1項')
  await page.keyboard.press('Escape')
  await facts(page, 'work').click()
  await expect(headline(page)).toHaveCount(0)
  await option(page, '8時間').click()
  await expect(facts(page, 'work')).not.toContainText('質問から')
  await button(page, 'この条件で判定する').click()
  await expect(headline(page)).toContainText('最低時間を満たして')
  await button(page, '判定の詳細・ログを見る').click()
  await expect(page).toHaveURL(/#work$/)
  await expect(page.locator('#fact-work')).toHaveValue('480')
  await page.locator('.explanation').getByRole('button', { name: 'JSON', exact: true }).click()
  const saved = JSON.parse(await page.locator('.tab-body pre').innerText())
  expect(saved).toEqual(await issue('break', { work: 480, rest: 45, applicability: 'standard' }, engineId))
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])
  await button(page, 'ログに保存').click()
  await expect(page.getByRole('status')).toContainText('この端末に保存')
  const store = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, history.state]))
  expect(store).not.toContain('照合用メモ')
  expect(store).not.toContain(text)
  expect(requests).toEqual([])
  await page.getByRole('link', { name: '相談に戻る' }).click()
  await expect(headline(page)).toContainText('最低時間を満たして')
  await page.reload()
  await expect(page.locator('#consult-input')).toHaveValue('')
  await expect(page.locator('main')).not.toContainText('照合用メモ')
})

test('曖昧な論点と未収録を確認し、選択・保留・再開・個別確認ができる', async ({ page }) => {
  await page.goto('./#ask')
  await ask(page, '今日の天気を教えて')
  await expect(page.locator('.ask-body h2')).toContainText('特定できません')
  await expect(headline(page)).toHaveCount(0)
  await page.locator('.ask-quote button').click()
  await ask(page, '相続分と相続税を知りたい')
  await expect(page.locator('.ask-options button')).toHaveCount(2)
  await page
    .locator('.ask-options')
    .getByRole('button', { name: /^法定相続分/ })
    .click()
  await expect(page.locator('.ask-topic')).toContainText('法定相続分')
  await reply(page, 'います')
  await expect(facts(page, 'spouse')).toContainText('いる')
  await button(page, '新しい相談').click()
  await ask(page, '実働8時間のときの休憩は？')
  await button(page, 'わからないので後で答える').click()
  await option(page, '通常の労働者・休憩の特例なし').click()
  await expect(page.locator('.ask-body h2')).toContainText('未回答')
  await expect(headline(page)).toHaveCount(0)
  await option(page, '途中で自由に使えた休憩').click()
  await option(page, '0分').click()
  await button(page, 'この条件で判定する').click()
  await expect(headline(page)).toContainText('45分不足')
  await button(page, '新しい相談').click()
  await page.locator('.sample-berry').click()
  await expect(facts(page, 'method')).toContainText('訪問販売')
  await expect(facts(page, 'applicability')).toHaveAttribute('aria-current', 'step')
  await facts(page, 'method').click()
  await option(page, '通信販売').click()
  await expect(headline(page)).toContainText('個別の確認')
  await expect(page.locator('#consult-reply')).toHaveCount(0)
  await button(page, '通信販売の返品を確認する').click()
  await expect(facts(page, 'terms')).toHaveAttribute('aria-current', 'step')
  await option(page, '返品特約の表示あり').click()
  await expect(headline(page)).toContainText('個別の確認')
})

test('検索で除いた値を再利用せず、判定タブの入力途中からも質問を続けられる', async ({ page }) => {
  await page.goto('./#rule/break')
  await page.locator('#question-input').fill('実働8時間1分、休憩45分で足りる？')
  await page.locator('#question-input').press('Enter')
  await page.locator('.topic-matches').getByRole('checkbox', { name: /45分/ }).uncheck()
  await page.locator('.ask-query-link').first().click()
  await expect(page).toHaveURL(/#ask$/)
  await expect(facts(page, 'rest')).toHaveAttribute('aria-current', 'step')
  await expect(facts(page, 'rest')).not.toContainText('45分')
  await option(page, '30分').click()
  await page.locator('nav a[href="#examples"]').click()
  await page.locator('nav a[href="#ask"]').click()
  await expect(facts(page, 'rest')).toContainText('30分')
  await page.goto('./#rule/income')
  await page.locator('#fact-taxable').fill('7000000')
  await button(page, '不足項目を一問ずつ入力').click()
  await expect(facts(page, 'taxable')).toContainText('700万円')
  await option(page, '居住者・総合課税のみ・特例なし').click()
  await button(page, 'この条件で判定する').click()
  await expect(headline(page)).toContainText('974,000円')
})

test('条件が矛盾すると両方の入力を修正できる。日付・地域や質問を修正しても回答が混ざらない', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./#ask')
  await ask(page, '実働24時間、休憩60分です')
  await option(page, '通常の労働者・休憩の特例なし').click()
  await expect(page.locator('.ask-problem')).toContainText('1日を超えて')
  await expect(page.locator('.ask-problem button')).toHaveCount(2)
  await checkWidth(page)
  await button(page, '実労働時間を変更').click()
  await reply(page, '8時間半')
  await button(page, 'この条件で判定する').click()
  await expect(headline(page)).toContainText('最低時間を満たして')
  await page.locator('.ask-quote button').click()
  await ask(page, '時給1,250円は最低賃金を満たす？')
  await expect(facts(page, 'work')).toHaveCount(0)
  await page.getByLabel('全国の都道府県から選ぶ').selectOption('北海道')
  await expect(facts(page, 'prefecture')).toContainText('北海道')
  await checkWidth(page)
  await reply(page, '2026年2月29日')
  await expect(page.getByRole('alert')).toContainText('実在する日付')
  await page.locator('.ask-calendar input').fill('2026-09-22')
  await button(page, '回答する').click()
  await expect(facts(page, 'day')).toContainText('2026-09-22')
  await page.locator('.ask-options button').first().click()
  await button(page, 'この条件で判定する').click()
  await expect(headline(page)).toBeVisible()
  await checkWidth(page)
})
test('相談の開始・質問・結果・候補選択をアクセシビリティ検査に通す', async ({ page }) => {
  test.setTimeout(140000)
  await page.goto('./#ask')
  await checkA11y(page)
  await page.locator('.sample-pine').click()
  await expect(page.locator('#consult-reply')).toBeVisible()
  await checkA11y(page)
  await option(page, '45分').click()
  await option(page, '通常の労働者・休憩の特例なし').click()
  await button(page, 'この条件で判定する').click()
  await expect(headline(page)).toContainText('15分不足')
  await checkA11y(page)
  await button(page, '新しい相談').click()
  await page.setViewportSize({ width: 320, height: 800 })
  await ask(page, '相続分と相続税を知りたい')
  await checkA11y(page)
})

test('全36テーマの正常例で一問ずつ回答し、幅320pxの表示と判定を直接計算と照合する', async ({ page }) => {
  test.setTimeout(270000)
  await page.setViewportSize({ width: 320, height: 840 })
  await page.goto('./#ask')
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  for (const rule of rules) {
    const e = examples.find((e) => e.rule === rule.id && ['met', 'unmet', 'calculated'].includes(e.status))!
    const expected = await issue(rule.id, e.facts, engineId)
    await ask(page, rule.name)
    await expect(page.locator('.ask-topic')).toHaveText(rule.name)
    const answered = new Set()
    for (let index = 0; index < Object.keys(rule.fields).length; index++) {
      const active = page.locator('.ask-list [aria-current="step"]')
      const key = (await active.getAttribute('data-fact'))!
      expect(answered.has(key), rule.id + ' ' + key).toBe(false)
      answered.add(key)
      const field = rule.fields[key]
      const value = e.facts[key]
      const text = formatValue(field, value)
      await checkWidth(page)
      if (key === 'prefecture') await page.locator('.ask-prefecture select').selectOption(String(value))
      else if (field.type === 'choice') await option(page, text).click()
      else await reply(page, text)
      await expect(facts(page, key), rule.id + ' ' + key).not.toHaveAttribute('aria-current', 'step')
    }
    await expect(headline(page)).toHaveCount(0)
    await button(page, 'この条件で判定する').click()
    await expect(headline(page), rule.id).toHaveText(expected.record.decision.headline)
    await checkWidth(page)
    await button(page, '新しい相談').click()
  }
  expect(errors).toEqual([])
})
test('日本語変換中のEnterや長すぎる質問を送らず、回答を見直してから確定する', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./#ask')
  const input = page.locator('#consult-input')
  await input.fill('休憩時間')
  await input.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true })
  await expect(input).toBeVisible()
  await input.fill('休憩'.repeat(151))
  await button(page, '質問する').click()
  await expect(page.getByRole('alert')).toContainText('300文字')
  await expect(input).toHaveValue('休憩'.repeat(151))
  await checkWidth(page)
  await input.fill('実働8時間1分。休憩は足りる？')
  await button(page, '質問する').click()
  await option(page, '45分').click()
  await option(page, '通常の労働者・休憩の特例なし').click()
  const submit = button(page, 'この条件で判定する')
  await expect(submit).toBeVisible()
  await expect
    .poll(async () => {
      const box = await submit.boundingBox()
      const rail = await page.locator('.rail').boundingBox()
      return !!box && !!rail && box.y >= 0 && box.y + box.height < rail.y
    })
    .toBe(true)
  await facts(page, 'work').click()
  await button(page, 'この項目を未入力に戻す').click()
  await expect(facts(page, 'work')).toContainText('あとで回答')
  await expect(submit).toHaveCount(0)
  await button(page, '一つ戻る').click()
  await expect(facts(page, 'work')).toContainText('8時間1分')
  await submit.click()
  await expect(headline(page)).toHaveText('15分不足しています')
})

test('口語に含まれる必要時間は実績と分け、聞き返した後も読み取り値を訂正できる', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.goto('./#ask')
  await ask(page, '8時間働いたら、1時間の休憩が必要？')
  await expect(facts(page, 'work')).toContainText('8時間')
  await expect(facts(page, 'rest')).toHaveAttribute('aria-current', 'step')
  await expect(facts(page, 'rest')).not.toContainText('1時間')
  await reply(page, '休憩は四十五分しか取れませんでした。')
  await expect(facts(page, 'rest')).toContainText('45分')
  await expect(facts(page, 'applicability')).toHaveAttribute('aria-current', 'step')
  await button(page, '新しい相談').click()
  await ask(page, '東京でバイトしていて、時給は1,200円です。大丈夫？')
  await expect(facts(page, 'day')).toHaveAttribute('aria-current', 'step')
  await expect(facts(page, 'hourly')).toContainText('1,200円')
  await expect(facts(page, 'prefecture')).toContainText('東京都')
  await reply(page, '2026年9月22日に勤務しました')
  await expect(facts(page, 'day')).toContainText('2026-09-22')
  await expect(facts(page, 'applicability')).toHaveAttribute('aria-current', 'step')
  await checkWidth(page)
  await button(page, '新しい相談').click()
  await ask(page, '勤続6か月、週3日・週20時間です。有給は何日もらえる？')
  await expect(facts(page, 'total')).toHaveAttribute('aria-current', 'step')
  await expect(facts(page, 'days')).toContainText('3日')
  await expect(facts(page, 'minutes')).toContainText('20時間')
  await checkWidth(page)
  await facts(page, 'period').click()
  await option(page, '週以外（年間日数で入力）').click()
  await expect(facts(page, 'days')).not.toContainText('3日')
  await expect(facts(page, 'minutes')).toContainText('20時間')
  await checkWidth(page)
})

test('相談中に参考条文を開いても、入力途中の返答と質問へのフォーカスが残る', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#ask')
  await ask(page, '実働8時間1分。休憩は足りる？')
  const input = page.locator('#consult-reply')
  await input.fill('四十五分でした。')
  const toggle = button(page, '参考条文')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  const panel = page.locator('#ask-input-refs')
  await expect(panel).toContainText('判定に使う条文が変わる')
  const source = panel.locator('.ref-link').first()
  const citation = (await source.innerText()).trim()
  await source.click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName(citation)
  await page.keyboard.press('Escape')
  await expect(input).toHaveValue('四十五分でした。')
  await expect(facts(page, 'rest')).toHaveAttribute('aria-current', 'step')
  await expect(headline(page)).toHaveCount(0)
  await checkA11y(page)
  await button(page, '回答する').click()
  await expect(facts(page, 'rest')).toContainText('45分')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(panel).toBeHidden()
  await button(page, '条件を見直す').click()
  await expect(page.locator('.ask-facts')).toBeFocused()
  await checkWidth(page)
})

test('幅320pxで質問から読み取った条件を見直し、質問や入力が下部メニューに隠れない', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 718 })
  await page.goto('./#ask')
  for (const [q, rows] of [
    ['勤続6か月、週3日・週20時間です。有給は何日もらえる？', 4],
    ['東京でバイトしていて、時給は1,200円です。大丈夫？', 2],
    ['8時間働いたら、1時間の休憩が必要？', 1],
  ] as const) {
    await ask(page, q)
    await expect(page.locator('.ask-read button')).toHaveCount(rows)
    await expect(page.locator('.ask-body h2')).toBeFocused()
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const bottom = document.querySelector('.rail')!.getBoundingClientRect().top
            return [
              ...document.querySelectorAll<HTMLElement>(
                '.ask-body h2,.ask-read button,.ask-reply-row,.ask-options button',
              ),
            ]
              .filter((el) => {
                const { top, bottom: end } = el.getBoundingClientRect()
                return top < -1 || end > bottom + 1 || el.scrollWidth > el.clientWidth + 1
              })
              .map((el) => el.innerText)
          }),
        { message: q },
      )
      .toEqual([])
    await checkWidth(page)
    if (rows === 4) {
      await page
        .locator('.ask-read')
        .getByRole('button', { name: /勤続期間/ })
        .click()
      await option(page, '18か月').click()
      await expect(facts(page, 'months')).toContainText('18か月')
      await expect(facts(page, 'months')).not.toContainText('質問から')
      await expect(facts(page, 'total')).toHaveAttribute('aria-current', 'step')
    }
    await button(page, '新しい相談').click()
    await expect(page.locator('#consult-input')).toHaveValue('')
    await expect.poll(() => page.evaluate(() => scrollY)).toEqual(0)
  }
})
