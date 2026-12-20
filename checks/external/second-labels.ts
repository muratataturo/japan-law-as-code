import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { digest } from './sampling.ts'
import { secondSections, type SecondSection } from './second.ts'
import first from './labels/plan.json' with { type: 'json' }
import host from './second-labels/plan.json' with { type: 'json' }

export type SecondLabel = {
  id: string
  expected: string[]
  guides: string[]
  tag: keyof typeof first.definitions
  note?: string
}

export function readSecondLabels() {
  const seen = new Set<string>()
  return secondSections.flatMap((section: SecondSection) => {
    const source = readFileSync(`checks/external/second-labels/${section}.jsonl`, 'utf8')
    const plan = host.datasets[section]
    assert.equal(digest(source), plan.sha256)
    const rows = source
      .trimEnd()
      .split('\n')
      .map((line) => {
        const row: SecondLabel = JSON.parse(line)
        assert.deepEqual(Object.keys(row).sort(), [
          'expected',
          'guides',
          'id',
          ...('note' in row ? ['note'] : []),
          'tag',
        ])
        assert.match(row.id, /^(?:gov|work[1-9]|labour|bike|chiba)-\d+$/)
        assert(!seen.has(row.id))
        seen.add(row.id)
        assert(Object.hasOwn(first.definitions, row.tag))
        assert.equal(row.expected.length > 0, ['mixed', 'in'].includes(row.tag))
        if (row.tag === 'mixed') assert(row.note?.trim())
        for (const ids of [row.expected, row.guides]) {
          assert(Array.isArray(ids))
          assert.equal(new Set(ids).size, ids.length)
          for (const id of ids) assert.match(id, /^[a-z]+(?:-[a-z]+)*$/)
        }
        return { ...row, section }
      })
    assert.equal(rows.length, plan.questions)
    assert.equal(rows.filter((x) => x.expected.length).length, plan.some)
    assert.equal(rows.filter((x) => x.tag === 'mixed').length, plan.mixed)
    assert.equal(rows.filter((x) => x.guides.length).length, plan.guided)
    return rows
  })
}
