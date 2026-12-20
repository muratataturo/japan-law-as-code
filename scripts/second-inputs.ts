import assert from 'node:assert/strict'
import { readSecond } from './read-second.ts'
import { readSecondLabels } from '../checks/external/second-labels.ts'
import { pairQuestions } from '../checks/external/pair.ts'
import type { Target, Trial } from '../checks/external/second-report.ts'

const target = ({ id, expected, guides }: Target): Target => ({ id, expected, guides })
export function secondInputs() {
  const labels = readSecondLabels()
  const items = readSecond().rows
  assert.equal(labels.length, items.length)
  const originals = items.map(({ id, question, owner, url, group, section }, i) => {
    const label = labels[i]
    assert.equal(label.id, id)
    assert.equal(label.section, section)
    return { ...label, source: { owner, url, group }, question }
  })
  const pool = originals.filter((row) => row.tag !== 'mixed')
  const byId = new Map(pool.map((x) => [x.id, x]))
  const pairs = (['two', 'mixed'] as const).flatMap((section) =>
    pairQuestions(pool, section).map((prompt) => {
      const match = /^(two|mixed)-(\w+-\d+)-(\w+-\d+)$/.exec(prompt.id)
      assert(match)
      assert.equal(match[1], section)
      const parts: [Target, Target] = [target(byId.get(match[2])!), target(byId.get(match[3])!)]
      assert.deepEqual(
        parts.flatMap((x) => x.expected),
        prompt.expected,
      )
      return {
        ...prompt,
        section,
        tag: 'paired' as const,
        parts,
        guides: [...new Set(parts.flatMap((p) => p.guides))],
      }
    }),
  )
  const rows: (Trial & { question: string })[] = [...originals, ...pairs]
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length)
  return rows
}
