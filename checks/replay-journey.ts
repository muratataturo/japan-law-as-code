import { parts, type Journey } from './compound-journeys.ts'
import {
  acknowledgeReview,
  begin,
  focusTopic,
  confirm,
  respond,
  itemFor,
  reuse,
} from '../src/consult/plan/index.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { issueLinked } from '../src/consult/plan/family-record.ts'
import { progress } from '../src/consult/dialog.ts'

// Reconstruct a synthetic scenario in memory. The independent browser walk uses
// actual questions, field controls and on-screen JSON; this routine never drives it.
export async function replayJourney(sample: Journey, engine: string, consult: string) {
  const initial = begin(sample.question)
  if (initial.kind !== 'plan') throw Error('複合質問から相談を開始できません。')
  let plan = initial.plan
  const items = parts(sample)
  const order = plan.items.map((x) => x.session.rule.id)
  if (order.length !== items.length || items.some((e) => !order.includes(e.rule)))
    throw Error('質問から読み取ったテーマが異なります。')
  const turns = []
  for (const example of items) {
    plan = focusTopic(plan, example.rule)
    const from = sample.reuse?.[example.rule]
    if (from) plan = reuse(plan, from)
    const questions: string[] = []
    while (true) {
      const { key, stage, decision } = progress(itemFor(plan).session)
      if (decision.status === 'invalid' || stage === 'ready' || stage === 'review') {
        if (
          decision.status !== example.status ||
          Object.entries(example.expected).some(([k, value]) => decision.values[k] !== value)
        )
          throw Error('事例の期待値と異なります。' + example.id)
        if (stage === 'ready') plan = confirm(plan)
        else if (stage === 'review' && !itemFor(plan).session.last && itemFor(plan).session.proposed.length)
          plan = acknowledgeReview(plan)
        break
      }
      if (!key || questions.includes(key) || example.facts[key] === undefined)
        throw Error('回答できない確認項目があります。' + example.id + ' ' + key)
      questions.push(key)
      plan = respond(plan, key, example.facts[key])
    }
    turns.push({ example: example.id, rule: example.rule, questions, status: example.status, from })
  }
  const record = await issueLinked(confirmedInputs(plan), engine, consult)
  return { id: sample.id, order, turns, record }
}
