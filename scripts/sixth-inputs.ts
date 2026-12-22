import assert from 'node:assert/strict'
import { readSixth } from './read-sixth.ts'
import { pairQuestions, pairSeed } from '../checks/external/pair.ts'
import { digest } from '../checks/external/sampling.ts'
import {
  readSixthLabels,
  type Pair6,
  type Trial6,
  type Original6,
  type Target6,
} from '../checks/external/sixth-labels.ts'
import plan from '../checks/external/sixth-plan.json' with { type: 'json' }
import labels from '../checks/external/sixth-labels/plan.json' with { type: 'json' }

function target(original: Original6): Target6 {
  const { id, title, tag, expected, guides, note, gap, facts } = original
  return { id, title, tag, expected, guides, note, ...(gap ? { gap } : {}), ...(facts ? { facts } : {}) }
}

export async function sixthInputs() {
  const { rows } = await readSixth()
  const gold = readSixthLabels()
  assert.equal(rows.length, gold.length)
  assert.equal(plan.pairs, pairSeed)
  const pool = gold.map((x, i) => {
    const { question, id } = rows[i]
    assert.equal(id, x.id)
    assert.equal(digest(question), x.source.sha256)
    assert(!JSON.stringify(x).includes(question))
    assert.notEqual(x.title, question.replace(/[。？！?!]+$/gu, ''))
    return { ...x, question }
  })
  const byId = new Map(pool.map((x) => [x.id, x]))
  const all: (Trial6 & { question: string })[] = [...pool]
  for (const section of ['two', 'mixed'] as const) {
    const pairs = pairQuestions(pool, section)
    assert.deepEqual(labels.pairs[section], {
      size: pairs.length,
      sha256: digest(JSON.stringify(pairs.map((x) => [x.id, digest(x.question), x.expected]))),
    })
    for (const x of pairs) {
      const match = /^(two|mixed)-(\w+-\d+)-(\w+-\d+)$/.exec(x.id)
      assert(match && match[1] === section)
      const parts: Pair6['parts'] = [target(byId.get(match[2])!), target(byId.get(match[3])!)]
      assert.deepEqual(
        x.expected,
        parts.flatMap((p) => p.expected),
      )
      all.push({
        ...x,
        section,
        tag: 'paired',
        parts,
        title: parts.map((p) => p.title).join(' ／ '),
        guides: [...new Set(parts.flatMap((p) => p.guides))],
      })
    }
  }
  assert.equal(new Set(all.map((x) => x.id)).size, all.length)
  return all
}
