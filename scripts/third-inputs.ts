import assert from 'node:assert/strict'
import { readThird } from './read-third.ts'
import { pairQuestions } from '../checks/external/pair.ts'
import { readThirdLabels, type Target3, type Pair3, type Trial3 } from '../checks/external/third-labels.ts'

const target = ({ id, title, expected, guides, facts }: Target3): Target3 => ({
  id,
  title,
  expected,
  guides,
  ...(facts ? { facts } : {}),
})
export async function thirdInputs() {
  const { rows } = await readThird()
  const labels = readThirdLabels()
  assert.equal(rows.length, labels.length)
  const originals = labels.map((x, i) => {
    assert.equal(x.id, rows[i].id)
    assert.equal(x.section, rows[i].section)
    return { ...x, question: rows[i].question }
  })
  const pool = originals.filter((x) => x.section !== 'road' && x.tag !== 'mixed')
  const pairs = pairsFrom(pool)
  const all: (Trial3 & { question: string })[] = [...originals, ...pairs]
  assert.equal(all.length, new Set(all.map((x) => x.id)).size)
  return all
}

export function pairsFrom(pool: (Target3 & { question: string })[]): (Pair3 & { question: string })[] {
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
