import type { Page } from '@playwright/test'
import { examples } from '../src/examples/index.ts'
import type { Facts, Rule } from '../src/engine.ts'

// Only reach the target through the same earlier fields a user sees.
// No presets, hidden controls or persisted facts are injected into the browser.
export function openingAnswers(rule: Rule, key: string): Facts {
  if (!rule.inactive?.({}).includes(key)) return {}
  const order = Object.keys(rule.fields)
  for (const e of examples) {
    if (e.rule !== rule.id || !['calculated', 'met', 'unmet'].includes(e.status)) continue
    const answers: Facts = {}
    for (const prior of order.slice(0, order.indexOf(key))) {
      if (!rule.inactive(answers).includes(key)) break
      if (!rule.inactive(answers).includes(prior) && Object.hasOwn(e.facts, prior))
        answers[prior] = e.facts[prior]
    }
    if (!rule.inactive(answers).includes(key)) return answers
  }
  throw Error('入力欄を表示できる設例がありません ' + rule.id + '.' + key)
}
export async function enterAnswers(page: Page, rule: Rule, answers: Facts, clear = false) {
  const pairs = Object.entries(answers)
  if (clear) pairs.reverse()
  for (const [key, v] of pairs) {
    const input = page.locator('#fact-' + key),
      field = rule.fields[key]
    if (field.type === 'choice') await input.selectOption(clear ? '' : String(v))
    else
      await input.fill(
        clear ? '' : String(field.type === 'integer' && field.unit === 'bp' ? Number(v) / 100 : v),
      )
  }
}
