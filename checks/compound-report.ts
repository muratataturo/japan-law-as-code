import { incompleteStart } from '../src/consult/plan/calendar.ts'
import { compoundExamples, type ConsultExample } from './compound.ts'
import { begin, proposedComparison, planNotices } from '../src/consult/plan/index.ts'
import { topicsFor, topicRule } from '../src/consult/plan/topics.ts'
import { progress } from '../src/consult/dialog.ts'
import { promptFor } from '../src/consult/prompts.ts'
import { formatValue } from '../src/consult/options.ts'
import { entryField } from '../src/consult/fields.ts'

export function inspectQuestion(example: ConsultExample) {
  const { question, gross, expected } = example
  const result = begin(question)
  const plan = result.kind === 'plan' ? result.plan : undefined
  const topics = topicsFor(question).topics
  const comparison = plan ? proposedComparison(plan) : undefined
  const actual = plan?.items.map((p) => p.session.rule.id) ?? []
  const items =
    plan?.items.map(({ session }) => {
      const { rule, facts } = session
      const { key } = progress(session)
      const trigger = topics.find((t) => t.id === rule.id)?.trigger
      return {
        id: rule.id,
        name: rule.name,
        area: rule.area,
        trigger:
          trigger && question.normalize('NFKC').replace(/\s/g, '').includes(trigger) ? trigger : undefined,
        first:
          comparison && rule.id === 'salary'
            ? '2つの年収を比べますか？'
            : key
              ? ((rule.id === 'period' && key === 'event' ? incompleteStart(question)?.prompt : undefined) ??
                promptFor(rule, key, facts))
              : undefined,
        proposed: Object.keys(facts).map((k) => {
          const field = entryField(rule, k, facts)
          return { name: field.label, value: formatValue(field, facts[k]) }
        }),
      }
    }) ?? []
  const detected = plan?.items.find((p) => p.session.rule.id === 'salary')?.session.facts.gross
  const labelMatch =
    !!plan && actual.length === expected.length && expected.every((id) => actual.includes(id))
  const amountMatch = gross === undefined || (gross === null ? detected === undefined : detected === gross)
  return {
    question,
    expected,
    actual,
    kind: result.kind,
    match: labelMatch && amountMatch,
    labelMatch,
    amountMatch,
    expectedGross: gross,
    detectedGross: detected,
    parts: items,
    notices: plan ? planNotices(plan) : [],
    comparison,
    areas: [...new Set(expected.map((id) => topicRule(id)!.area))],
  }
}
export type IntakeRow = ReturnType<typeof inspectQuestion>
export function inspectAllQuestions() {
  const rows = compoundExamples.map(inspectQuestion)
  return {
    rows,
    matched: rows.filter((r) => r.match).length,
    themes: new Set(rows.flatMap((r) => r.expected)).size,
    amounts: rows.filter((r) => r.expectedGross !== undefined).length,
  }
}
