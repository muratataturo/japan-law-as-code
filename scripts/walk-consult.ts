import { expect, type Page } from '@playwright/test'
import { entryField } from '../src/consult/fields.ts'
import { formatValue } from '../src/consult/options.ts'
import { fieldError, type Facts } from '../src/engine.ts'
import { type Example } from '../src/examples/types.ts'
import { decide, getRule } from '../src/registry.ts'
import { issue } from '../src/receipt.ts'
import { engineId } from './engine-id.ts'

// Follow the question actually displayed, independently of the dialogue scheduler.
// No case link or prefilled facts are passed to the page.
export async function walkConsult(page: Page, e: Example) {
  const rule = getRule(e.rule)!
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const box = page.locator('#consult-input')
  await box.fill(rule.name)
  await box.press('Enter')
  await expect(page.locator('.ask-topic')).toHaveText(rule.name)
  const step = page.locator('.ask-list [aria-current="step"]')
  const input = page.locator('#consult-reply')
  const result = page.locator('.ask-result h2')
  const confirm = button('この条件で判定する')
  const questions: string[] = []
  const facts: Facts = {}
  async function blocked(reason: 'choice' | 'input' | 'combination', key: string) {
    expect(e.status).toBe('invalid')
    await expect(step).toHaveAttribute('data-fact', key)
    await expect(result).toHaveCount(0)
    await expect(confirm).toHaveCount(0)
    await expect(button('判定の詳細・ログを見る')).toHaveCount(0)
    return {
      questions,
      reason,
      key,
      message:
        reason === 'choice'
          ? '選択肢にない値'
          : await page.locator(reason === 'input' ? '#ask-error' : '.ask-problem p').innerText(),
    }
  }
  while (await step.count()) {
    const key = (await step.getAttribute('data-fact'))!
    if (await page.locator('.ask-problem').count()) {
      await expect(page.locator('.ask-problem')).toContainText('入力の組み合わせ')
      return blocked('combination', key)
    }
    expect(questions).not.toContain(key)
    expect(Object.hasOwn(rule.fields, key)).toBe(true)
    questions.push(key)
    const value = e.facts[key]
    if (value === undefined) {
      await button('わからないので後で答える').click()
      continue
    }
    const field = entryField(rule, key, facts)
    if (fieldError(field, value)) {
      if (field.type === 'choice' && !(await input.count())) {
        await expect(page.locator('.ask-options button span')).toHaveText(Object.values(field.choices))
        expect(Object.hasOwn(field.choices, value)).toBe(false)
        return blocked('choice', key)
      }
      // 14.6 stored bp is invalid. Plain "14.6" in the UI means 14.6 percent.
      const suffix = field.type === 'integer' && field.unit === 'bp' ? 'bp' : ''
      await input.fill(String(value) + suffix)
      await input.press('Enter')
      await expect(page.locator('#ask-error')).toBeVisible()
      return blocked('input', key)
    }
    const label = formatValue(field, value)
    if (rule.id === 'garagearea' && key === 'district')
      await page.getByLabel('当時の区域を一覧から選ぶ', { exact: true }).selectOption(String(value))
    else if (key === 'swapIssuer')
      await page.getByLabel('発給国・地域・州の一覧から選ぶ', { exact: true }).selectOption(String(value))
    else if (key === 'prefecture') await page.locator('.ask-prefecture select').selectOption(String(value))
    else if (field.type === 'choice')
      await page.locator('.ask-options').getByRole('button', { name: label, exact: true }).click()
    else {
      await input.fill(label)
      await input.press('Enter')
    }
    facts[key] = value
  }
  if (e.status === 'invalid') {
    // A stale JSON field can never be entered by following the visible questions.
    // Inspect the actual list, then submit the untouched fixture to the engine
    // separately. Do not confirm a different (trimmed) case on the user's behalf.
    const hidden = Object.keys(e.facts).filter((k) => !Object.hasOwn(facts, k))
    expect(hidden.length).toBeGreaterThan(0)
    const inactive = rule.inactive?.(facts) ?? []
    for (const k of hidden) {
      expect(inactive).toContain(k)
      expect(rule.fields).toHaveProperty(k)
      expect(fieldError(rule.fields[k], e.facts[k])).toBeUndefined()
    }
    expect(inactive.filter((k) => Object.hasOwn(facts, k))).toEqual([])
    const visible = await page
      .locator('.ask-list [data-fact]')
      .evaluateAll((els) => els.map((x) => x.getAttribute('data-fact')))
    expect(visible).toEqual(Object.keys(rule.fields).filter((k) => !inactive.includes(k)))
    expect([...questions].sort()).toEqual([...visible].sort())
    const shown = decide(e.rule, facts)
    if (shown.status === 'review') {
      // A review may be immediate. Only the visible answers can be in its
      // record. Never use that receipt as the invalid fixture's result.
      await expect(confirm).toHaveCount(0)
      await expect(result).toHaveText(shown.headline)
      const separate = await issue(e.rule, facts, engineId)
      await button('判定の詳細・ログを見る').click()
      await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
      const log = page.locator('.tab-body pre')
      await expect(log).toContainText(separate.sha256)
      expect(JSON.parse(await log.innerText())).toEqual(separate)
      await page.locator('nav a[href="#ask"]').click()
    } else {
      await expect(confirm).toBeVisible()
      await expect(result).toHaveCount(0)
      await expect(button('判定の詳細・ログを見る')).toHaveCount(0)
    }
    const raw = decide(e.rule, e.facts)
    expect(raw.status).toBe('invalid')
    expect(raw.values).toEqual({})
    expect(decide(e.rule, facts).status).not.toBe('invalid')
    return { questions, reason: 'inactive' as const, key: hidden[0], inactive: hidden, message: raw.detail }
  }
  if (e.status === 'unmet' && rule.excludeCoverage?.(facts)) {
    expect(e.facts).toMatchObject(facts)
    const complete = await issue(rule.id, e.facts, engineId)
    const early = await issue(rule.id, facts, engineId)
    expect(early.record.decision).toEqual(complete.record.decision)
    expect(early.record.decision.values).toEqual({ covers: 0 })
  } else if (e.status !== 'review') expect(facts).toEqual(e.facts)
  const expected = await issue(rule.id, facts, engineId)
  expect(expected.record.decision.status).toBe(e.status)
  for (const key of e.absent ?? []) expect(expected.record.decision.values).not.toHaveProperty(key)
  expect(expected.record.decision.values).toMatchObject(e.expected)
  if (e.status === 'missing') {
    await expect(result).toHaveCount(0)
    await expect(confirm).toHaveCount(0)
    await button('未入力のまま判定画面で確認').click()
  } else {
    if (e.status === 'review') await expect(confirm).toHaveCount(0)
    else {
      await expect(result).toHaveCount(0)
      await confirm.click()
    }
    await expect(result).toHaveText(expected.record.decision.headline)
    await button('判定の詳細・ログを見る').click()
  }
  await page.locator('.tabs').getByRole('button', { name: 'JSON', exact: true }).click()
  const json = page.locator('.tab-body pre')
  await expect(json).toContainText(expected.sha256)
  expect(JSON.parse(await json.innerText())).toEqual(expected)
  await page.locator('nav a[href="#ask"]').click()
  return {
    questions,
    reason: 'receipt' as const,
    headline: expected.record.decision.headline,
    omitted: Object.keys(e.facts).filter((k) => !Object.hasOwn(facts, k)),
    sha256: expected.sha256,
    refs: expected.record.decision.refs,
  }
}
