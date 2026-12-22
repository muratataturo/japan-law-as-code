import { examples } from './examples/index.ts'
import { getRule } from './registry.ts'
import type { InputShape } from '../checks/generate.ts'

export function shapeFor(rule: string): InputShape {
  const spec = getRule(rule)
  const sample = examples.find((e) => e.rule === rule && ['met', 'unmet', 'calculated'].includes(e.status))
  if (!spec || !sample) throw Error('検査するルールまたは基準入力がありません。')
  const activeExamples: InputShape['activeExamples'] = {}
  const inactive = spec.inactive?.(sample.facts) ?? []
  for (const key of inactive) {
    // Example selection happens here, before the shape is sent to a worker.
    // Keep the generator serialisable and delete each field on an active path.
    const other = examples.find(
      (e) =>
        e.rule === rule &&
        ['met', 'unmet', 'calculated'].includes(e.status) &&
        Object.hasOwn(e.facts, key) &&
        !spec.inactive?.(e.facts).includes(key),
    )
    if (!other) throw Error('必須になる条件の入力例がありません。' + rule + '.' + key)
    activeExamples[key] = other.facts
  }
  return { fields: spec.fields, initial: sample.facts, ...(inactive.length ? { activeExamples } : {}) }
}
