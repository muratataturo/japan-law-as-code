import assert from 'node:assert/strict'
import test from 'node:test'
import { secondInputs } from '../scripts/second-inputs.ts'
import { observe } from '../checks/external/score.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'

// Reuse the public sample for regression only. These expected guide IDs and
// replies were chosen after reading the questions, separate from the blind run.
const expected = {
  'bike-1': 'bike-warning',
  'bike-2': 'bike-warning',
  'bike-3': 'bike-warning',
  'bike-4': 'bike-lane',
  'bike-5': 'sidewalk',
  'bike-6': 'sidewalk',
  'bike-7': 'bike-passenger',
  'bike-8': 'bike-phone',
  'bike-9': 'bike-audio',
  'bike-10': 'bike-umbrella',
  'bike-11': 'bike-load',
  'bike-12': 'bike-passing',
  'bike-13': 'bike-area',
  'bike-14': 'bike-area',
  'bike-15': 'bike-identity',
  'bike-16': 'road-payment',
  'bike-17': 'bike-points',
  'chiba-1': 'bike-lane',
  'chiba-2': 'bike-reverse',
  'chiba-3': 'bike-stop',
}
const missingSubject = new Set([
  'bike-2',
  'bike-3',
  'bike-5',
  'bike-9',
  'bike-11',
  'bike-13',
  'bike-15',
  'chiba-2',
])
test(
  '自転車の20問を再利用。主語のない8問は明示的に自転車を選び、項目の有無を確認する',
  { skip: process.env.VERIFY_SECOND !== '1' },
  () => {
    const data = secondInputs().filter((x) => x.section === 'bicycle')
    assert.deepEqual(
      data.map((x) => x.id),
      Object.keys(expected),
    )
    for (const { id, question, expected: rules } of data) {
      assert.deepEqual(observe(question).selected, rules, id)
      let text = question
      if (missingSubject.has(id)) {
        assert.equal(begin(text).kind, 'choose', id)
        assert.deepEqual(guidesFor(text), [], id)
        const answer = clarify(text)?.options.find((o) => o.label === '自転車')
        assert.ok(answer, id)
        text = answer.question
      }
      const offered = [...observe(text).selected, ...guidesFor(text).map((g) => g.id)]
      assert.ok(offered.includes(expected[id as keyof typeof expected]), id)
    }
  },
)
