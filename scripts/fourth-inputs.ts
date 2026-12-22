import assert from 'node:assert/strict'
import { readFourth } from './read-fourth.ts'
import { pairsFrom } from './third-inputs.ts'
import { readFourthLabels, type Trial4 } from '../checks/external/fourth-labels.ts'
import plan from '../checks/external/fourth-plan.json' with { type: 'json' }

export async function fourthInputs() {
  const { rows } = await readFourth()
  const labels = readFourthLabels()
  assert.equal(rows.length, labels.length)
  const originals = labels.map((x, i) => {
    assert.equal(x.id, rows[i].id)
    assert.equal(x.section, rows[i].section)
    const question = rows[i].question
    assert.notEqual(x.title, question.replace(/[。？！?!]+$/gu, ''))
    return { ...x, question }
  })
  const pairs = pairsFrom(originals.filter((x) => plan.primary.includes(x.section) && x.tag !== 'mixed'))
  const all: (Trial4 & { question: string })[] = [...originals, ...pairs]
  assert.equal(all.length, new Set(all.map((x) => x.id)).size)
  return all
}
