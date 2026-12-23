import { expect, test, type Page } from '@playwright/test'
import { openingAnswers, enterAnswers } from './conditional-fixture.ts'
import { optionsFor } from '../src/consult/options.ts'
import { readReply } from '../src/consult/reply.ts'
import type { Facts, Rule } from '../src/engine.ts'
import { issue } from '../src/receipt.ts'
import { rules } from '../src/registry.ts'
import { asOf } from '../src/source.ts'
import { engineId } from '../scripts/engine-id.ts'

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

async function checkForm(page: Page, rule: Rule) {
  await page.goto('./#rule/' + rule.id)
  await expect(page.locator('.topic-select')).toHaveText(rule.name)
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).tap()
  const log = page.locator('.tab-body pre')
  const verify = async (facts: Facts) => {
    const expected = await issue(rule.id, facts, engineId)
    await expect(log).toContainText(expected.sha256)
    expect(JSON.parse(await log.innerText())).toEqual(expected)
  }
  await verify({})
  for (const [key, field] of Object.entries(rule.fields)) {
    await test.step(field.label, async () => {
      const prior = openingAnswers(rule, key)
      if (Object.keys(prior).length) {
        await expect(page.locator('#fact-' + key)).toHaveCount(0)
        await enterAnswers(page, rule, prior)
        await verify(prior)
      }
      const input = page.locator('#fact-' + key)
      const group = page.locator('[data-picks="' + key + '"]')
      const buttons = group.locator('button')
      await expect(input).toHaveValue('')
      const choices =
        field.type === 'choice' && key !== 'prefecture' ? [] : optionsFor(rule, key, prior, asOf)
      await expect(buttons).toHaveCount(choices.length)
      for (const [index, { value, label }] of choices.entries()) {
        const button = buttons.nth(index)
        await expect(button).toHaveAttribute('aria-controls', 'fact-' + key)
        const shown = await button.locator('span').innerText()
        expect(shown).toBe(label)
        // Read exactly what the user sees using the short-reply path, including
        // 万円, ％, hours and relative dates. An internal option value alone
        // would not catch a correct value paired with a misleading label.
        expect(readReply(rule, key, prior, shown, asOf), shown).toEqual({ kind: 'answer', value })
        if (field.type === 'date')
          await expect(button.locator('small')).toHaveText(String(value).replaceAll('-', '/'))
        await button.tap()
        await expect(button).toHaveAttribute('aria-pressed', 'true')
        await expect(group.locator('[aria-pressed=true]')).toHaveCount(1)
        const display = field.type === 'integer' && field.unit === 'bp' ? Number(value) / 100 : value
        await expect(input).toHaveValue(String(display))
        await verify({ ...prior, [key]: value })
      }
      if (field.type === 'choice') {
        await expect(input.locator('option')).toHaveCount(Object.keys(field.choices).length + 1)
        for (const [value, label] of Object.entries(field.choices)) {
          await input.selectOption({ label })
          await expect(input).toHaveValue(value)
          await verify({ ...prior, [key]: value })
        }
        await input.selectOption('')
      } else {
        // A date of birth is never suggested. Exercise the empty state and manual input.
        if (key === 'born' || key === 'workerBirth') {
          await expect(group).toHaveCount(0)
          await input.fill('2000-02-29')
          await verify({ ...prior, [key]: '2000-02-29' })
        } else expect(choices.length).toBeGreaterThan(0)
        await input.fill('')
      }
      await expect(input).toHaveValue('')
      await expect(group.locator('[aria-pressed=true]')).toHaveCount(0)
      await verify(prior)
      if (Object.keys(prior).length) {
        await enterAnswers(page, rule, prior, true)
        await expect(input).toHaveCount(0)
        await verify({})
      }
    })
  }
}

for (const area of new Set(rules.map((rule) => rule.area))) {
  const matching = rules.filter((rule) => rule.area === area)
  // A single area now exceeds 80 forms. Keep each batch independent of the
  // catalog size, while exercising every control and verifying every receipt.
  const size = 18
  for (let i = 0; i < matching.length; i += size) {
    const batch = matching.slice(i, i + size)
    const range = matching.length <= size ? '' : ` (${i + 1}〜${i + batch.length})`
    test(
      area + range + 'の全入力候補で、タップ・短文回答・判定ログの値が一致し、消すと空欄に戻る',
      async ({ page }) => {
        test.setTimeout(240_000)
        // Keep 今日 / 昨日 consistent even if the run crosses midnight in Japan.
        await page.clock.setFixedTime(new Date(asOf + 'T12:00:00+09:00'))
        for (const rule of batch) await test.step(rule.name, () => checkForm(page, rule))
      },
    )
  }
}
