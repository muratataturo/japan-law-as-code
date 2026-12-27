import { expect, type Page } from '@playwright/test'
import { replayJourney } from '../checks/replay-journey.ts'
import { parts, type Journey } from '../checks/compound-journeys.ts'
import { entryField } from '../src/consult/fields.ts'
import { formatValue, optionsFor } from '../src/consult/options.ts'
import { proposals } from '../src/consult/extract.ts'
import { topicRule } from '../src/consult/plan/topics.ts'
import { sharing } from '../src/consult/plan/share.ts'
import type { WithFamily } from '../src/consult/plan/family-record.ts'
import { verifyFile } from '../src/check-log.ts'
import { issue } from '../src/receipt.ts'
import { engineId, consultId } from './engine-id.ts'

// Drive the public controls from the question actually displayed, including accepted links.
// Do not use the plan reducer to predict which question should come next.
export async function walkCompound(page: Page, j: Journey) {
  const cases = parts(j)
  const input = page.locator('#consult-input')
  await input.fill(j.question)
  await input.press('Enter')
  const buttons = page.locator('.plan-open')
  await expect(buttons).toHaveCount(cases.length)
  const order = await buttons.evaluateAll((els) => els.map((el) => el.getAttribute('data-topic')))
  expect([...order].sort()).toEqual(cases.map((c) => c.rule).sort())
  const turns = []
  for (const e of cases) {
    const rule = topicRule(e.rule)!
    const button = page.locator('.plan-open[data-topic="' + e.rule + '"]')
    await button.click()
    await expect(page.locator('.ask-topic')).toHaveText(rule.name)
    const from = j.reuse?.[e.rule]
    let offer = from ? page.locator('.plan-offer').filter({ hasText: topicRule(from)!.name }) : undefined
    const step = page.locator('.ask-list [aria-current="step"]')
    const questions: string[] = []
    while (await step.count()) {
      if (offer && (await offer.count())) {
        await expect(offer).toHaveCount(1)
        await offer.locator('button').click()
        offer = undefined
        continue
      }
      if (await page.locator('.ask-problem').count()) break
      const key = (await step.getAttribute('data-fact'))!
      expect(questions, j.id + ' ' + e.id).not.toContain(key)
      questions.push(key)
      const answer = e.facts[key]
      expect(answer, e.id + ' ' + key).toBeDefined()
      const field = entryField(rule, key, e.facts)
      // Some choices have contextual labels when the question supplied
      // a wage. Use the initial proposal, not facts filled after this turn.
      const label =
        rule.id === 'jobdaily' && key === 'basis'
          ? optionsFor(rule, key, proposals(rule, j.question)).find((x) => x.value === answer)!.label
          : formatValue(field, answer)
      const signals = page.getByRole('group', { name: '横断歩道の信号と手信号', exact: true })
      if (rule.id === 'crossyield' && key === 'state' && (await signals.count())) {
        // The prompt states pedestrian intent. The remaining question is about signals.
        const signal = answer === 'review' ? '信号または手信号がある' : 'どちらもない'
        await signals.getByRole('button', { name: signal, exact: true }).click()
      } else if (rule.id === 'garagearea' && key === 'district')
        await page.getByLabel('当時の区域を一覧から選ぶ', { exact: true }).selectOption(String(answer))
      else if (key === 'swapIssuer')
        await page.getByLabel('発給国・地域・州の一覧から選ぶ', { exact: true }).selectOption(String(answer))
      else if (key === 'prefecture') await page.locator('.ask-prefecture select').selectOption(String(answer))
      else if (field.type === 'choice')
        await page.locator('.ask-options').getByRole('button', { name: label, exact: true }).click()
      else {
        const reply = page.locator('#consult-reply')
        await reply.fill(label)
        await reply.press('Enter')
      }
    }
    const confirm = page.getByRole('button', {
      name: e.rule === 'salary' ? 'この条件で試算する' : 'この条件で判定する',
      exact: true,
    })
    if (e.status === 'invalid') {
      await expect(page.locator('.ask-problem')).toBeVisible()
      await expect(confirm).toHaveCount(0)
      await expect(page.locator('.ask-result')).toHaveCount(0)
    } else {
      if (e.status === 'review') {
        await expect(confirm).toHaveCount(0)
        const ack = page.getByRole('button', { name: '読み取った条件を確認しました', exact: true })
        if (await ack.count()) await ack.click()
      } else await confirm.click()
      if (e.rule === 'salary') await expect(page.locator('.tax-total h2')).toContainText('21,150,681')
      else {
        const single = await issue(e.rule, e.facts, engineId)
        await expect(page.locator('.ask-result h2')).toHaveText(single.record.decision.headline)
      }
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      e.id,
    ).toBeLessThanOrEqual(0)
    expect(offer === undefined, j.id + ' ' + e.id + ' 引き継ぎ未実行').toBe(true)
    turns.push({ example: e.id, rule: e.rule, questions, status: e.status, from })
    await page.locator('.plan-switch').click()
    await expect(button).toBeVisible()
  }
  const record = page.locator('.consult-record')
  await record.locator(':scope > summary').click()
  await record.locator('.record-json>summary').click()
  const raw = await record.locator('.record-json pre').innerText()
  expect(raw).not.toContain(j.question)
  const checked = JSON.parse(raw) as WithFamily
  expect(checked.inputs.map((i) => i.id)).toEqual(order)
  expect(await verifyFile(checked, engineId, undefined, consultId)).toMatchObject({
    kind: 'consult',
    result: 'match',
  })
  for (const e of cases) {
    const actual = checked.inputs.find((i) => i.id === e.rule)!
    const topic = checked.topics.find((i) => i.id === e.rule)!
    if (e.status === 'invalid') {
      expect(actual).toEqual({ id: e.rule })
      expect(topic.decision).toBeUndefined()
      continue
    }
    expect(actual.facts, e.id).toEqual(e.facts)
    const from = j.reuse?.[e.rule]
    const link = from && sharing(from, e.rule, e.facts)
    if (from) expect(link, j.id + ' ' + e.rule + ' ' + from).toBeTruthy()
    if (link) {
      const keys = j.reuseKeys?.[e.rule] ?? link.keys
      expect(keys.length, j.id).toBeGreaterThan(0)
      for (const key of keys) expect(link.keys, j.id).toContain(key)
      expect(actual.origins, j.id + ' ' + e.rule).toEqual(
        Object.fromEntries(keys.map((k) => [k, { from, kind: link.kind }])),
      )
    } else expect(actual.origins).toBeUndefined()
    expect(topic.decision?.status, e.id).toBe(e.status)
    expect(topic.decision?.values, e.id).toMatchObject(e.expected)
    if (e.rule !== 'salary') expect(topic.receipt).toEqual(await issue(e.rule, e.facts, engineId))
  }
  const observed = { id: j.id, order, turns, record: checked }
  expect(observed, j.id).toEqual(await replayJourney(j, engineId, consultId))
  return observed
}
