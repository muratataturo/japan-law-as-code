import { fieldError, type Scalar } from '../src/engine.ts'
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
  const notices = plan ? planNotices(plan) : []
  const fieldChecks = Object.entries(example.fields ?? {}).flatMap(([id, fields]) => {
    const target = plan?.items.find((p) => p.session.rule.id === id)?.session
    const rule = topicRule(id)
    return Object.entries(fields).map(([key, expectedValue]) => {
      const field =
        rule && Object.hasOwn(rule.fields, key) ? entryField(rule, key, target?.facts ?? {}) : undefined
      const observed = target?.facts[key] ?? null
      const render = (value: Scalar | null) =>
        value === null ? '未入力' : field ? formatValue(field, value) : String(value)
      const known = !!target && !!field && (expectedValue === null || !fieldError(field, expectedValue))
      return {
        id,
        key,
        topic: rule?.name ?? id,
        label: field?.label ?? key,
        expected: expectedValue,
        actual: observed,
        expectedText: render(expectedValue),
        actualText: target && field ? render(observed) : '欄を確認できません',
        match: known && observed === expectedValue,
      }
    })
  })
  const warningChecks = (example.warnings ?? []).map((fragment) => ({
    fragment,
    match: !!fragment.trim() && notices.some((n) => n.includes(fragment)),
  }))
  const detected = plan?.items.find((p) => p.session.rule.id === 'salary')?.session.facts.gross
  const labelMatch =
    !!plan && actual.length === expected.length && expected.every((id) => actual.includes(id))
  const amountMatch = gross === undefined || (gross === null ? detected === undefined : detected === gross)
  return {
    question,
    expected,
    actual,
    kind: result.kind,
    match:
      labelMatch && amountMatch && fieldChecks.every((x) => x.match) && warningChecks.every((x) => x.match),
    labelMatch,
    amountMatch,
    expectedGross: gross,
    detectedGross: detected,
    parts: items,
    notices,
    fieldChecks,
    warningChecks,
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
    checkedQuestions: rows.filter((r) => r.fieldChecks.length || r.warningChecks.length).length,
    fields: rows.reduce((n, row) => n + row.fieldChecks.length, 0),
    warnings: rows.reduce((n, row) => n + row.warningChecks.length, 0),
  }
}
