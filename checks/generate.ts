import type { Facts, Rule, Status } from '../src/engine.ts'
import type { Probe, Suite } from './scenarios.ts'
import { suites } from './scenarios.ts'

export type InputShape = { fields: Rule['fields']; initial: Facts; activeExamples?: Record<string, Facts> }
export type Generated = { facts: Facts; status: Status; expected: Facts }
export function walk(suite: Suite, shape: InputShape, probe: Probe) {
  suite.generate(probe)
  const { fields, initial, activeExamples } = shape
  // Apply the same input contract to every rule, even to rules with small domains.
  for (const [key, field] of Object.entries(fields)) {
    // Mutually exclusive branches may have no single fully active example.
    const base = activeExamples?.[key] ?? initial
    const copy = { ...base }
    delete copy[key]
    probe(copy, 'missing')
    const bad =
      field.type === 'integer'
        ? [field.min - 1, field.max + 1, 0.5, '2']
        : field.type === 'date'
          ? ['2025-02-29', '2026-11-31', '2026-2-3']
          : ['not-a-choice', 'constructor']
    for (const value of bad) probe({ ...base, [key]: value }, 'invalid')
  }
  probe({ ...initial, extra: 1 }, 'invalid')
}

// Stop at the requested input. Avoid materializing millions of objects or running unrelated decisions.
export function generatedRow(rule: string, index: number, shape: InputShape): Generated {
  const suite = suites.find((s) => s.rule === rule)
  if (!suite || !Number.isSafeInteger(index) || index < 1) throw Error('検査行の指定が不正です。')
  let current = 0
  let answer: Generated | undefined
  const done = Symbol('input ready')
  try {
    walk(suite, shape, (facts, status, expected = {}) => {
      if (++current === index) {
        answer = { facts, status, expected }
        throw done
      }
    })
  } catch (reason) {
    if (reason !== done) throw reason
  }
  if (!answer) throw Error('検査行が見つかりません。')
  return answer
}
