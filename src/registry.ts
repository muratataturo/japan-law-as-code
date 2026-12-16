import { calendarRules } from './rules/calendar.ts'
import { assess } from './engine.ts'
import { laborRules } from './rules/labor.ts'

export const rules = [...laborRules, ...calendarRules]
const index = new Map(rules.map((rule) => [rule.id, rule]))
if (index.size !== rules.length) throw new Error('Duplicate rule ID')
export const getRule = (id: string) => index.get(id)
export function decide(id: string, facts: unknown) {
  return assess(getRule(id), facts)
}
