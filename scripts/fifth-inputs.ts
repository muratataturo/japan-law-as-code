import assert from 'node:assert/strict'
import { readFifth } from './read-fifth.ts'
import { pairQuestions } from '../checks/external/pair.ts'
import type { Target3, Pair3 } from '../checks/external/third-labels.ts'
import { readFifthLabels, type Trial5 } from '../checks/external/fifth-labels.ts'
import plan from '../checks/external/fifth-plan.json' with { type: 'json' }

const target = ({ id, title, expected, guides, facts }: Target3): Target3 => ({
  id,
  title,
  expected,
  guides,
  ...(facts ? { facts } : {}),
})
function pairsFrom(pool: (Target3 & { question: string })[]): (Pair3 & { question: string })[] {
  const byId = new Map(pool.map((x) => [x.id, x]))
  return (['two', 'mixed'] as const).flatMap((section) =>
    pairQuestions(pool, section).map((x) => {
      const m = /^(two|mixed)-(\w+-\d+)-(\w+-\d+)$/.exec(x.id)
      assert(m && m[1] === section)
      const parts: Pair3['parts'] = [target(byId.get(m[2])!), target(byId.get(m[3])!)]
      assert.deepEqual(
        x.expected,
        parts.flatMap((p) => p.expected),
      )
      return {
        ...x,
        section,
        tag: 'paired' as const,
        title: parts.map((p) => p.title).join(' ／ '),
        guides: [...new Set(parts.flatMap((p) => p.guides))],
        parts,
      }
    }),
  )
}

export async function fifthInputs() {
  const { rows } = await readFifth()
  const labels = readFifthLabels()
  assert.equal(rows.length, labels.length)
  const originals = labels.map((x, i) => {
    assert.equal(x.id, rows[i].id)
    assert.equal(x.section, rows[i].section)
    const question = rows[i].question
    assert(!x.note?.includes(question))
    assert.notEqual(x.title, question.replace(/[。？！?!]+$/gu, ''))
    return { ...x, question }
  })
  const pairs = pairsFrom(originals.filter((x) => plan.primary.includes(x.section) && x.tag !== 'mixed'))
  const all: (Trial5 & { question: string })[] = [...originals, ...pairs]
  assert.equal(all.length, new Set(all.map((x) => x.id)).size)
  return all
}
