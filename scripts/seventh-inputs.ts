import assert from 'node:assert/strict'
import { readSeventh } from './read-seventh.ts'
import { pairQuestions, pairSeed } from '../checks/external/pair.ts'
import { digest } from '../checks/external/sampling.ts'
import {
  readSeventhLabels,
  type Pair7,
  type Trial7,
  type Original7,
  type Target7,
} from '../checks/external/seventh-labels.ts'
import plan from '../checks/external/seventh-plan.json' with { type: 'json' }
import labels from '../checks/external/seventh-labels/plan.json' with { type: 'json' }

function target(original: Original7): Target7 {
  const { area, id, title, tag, expected, guides, note, gap, facts } = original
  return {
    area,
    id,
    title,
    tag,
    expected,
    guides,
    note,
    ...(gap ? { gap } : {}),
    ...(facts ? { facts } : {}),
  }
}

export async function seventhInputs() {
  const { rows } = await readSeventh()
  const gold = readSeventhLabels()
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
  const all: (Trial7 & { question: string })[] = [...pool]
  for (const section of ['two', 'mixed'] as const) {
    const pairs = pairQuestions(pool, section)
    assert.deepEqual(labels.pairs[section], {
      size: pairs.length,
      sha256: digest(JSON.stringify(pairs.map((x) => [x.id, digest(x.question), x.expected]))),
    })
    for (const x of pairs) {
      const match = /^(two|mixed)-(\w+-\d+)-(\w+-\d+)$/.exec(x.id)
      assert(match && match[1] === section)
      const parts: Pair7['parts'] = [target(byId.get(match[2])!), target(byId.get(match[3])!)]
      assert.deepEqual(
        x.expected,
        parts.flatMap((p) => p.expected),
      )
      all.push({
        ...x,
        section,
        group: section,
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
