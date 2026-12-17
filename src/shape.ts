import { examples } from './examples/index.ts'
import { getRule } from './registry.ts'
import type { InputShape } from '../checks/generate.ts'

export function shapeFor(rule: string): InputShape {
  const spec = getRule(rule)
  const sample = examples.find((e) => e.rule === rule && ['met', 'unmet', 'calculated'].includes(e.status))
  if (!spec || !sample) throw Error('検査するルールまたは基準入力がありません。')
  return { fields: spec.fields, initial: sample.facts }
}
