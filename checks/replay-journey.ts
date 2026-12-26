import { parts, type Journey } from './compound-journeys.ts'
import {
  acknowledgeReview,
  canPreviewSalary,
  begin,
  focusTopic,
  offers,
  confirm,
  respond,
  itemFor,
  reuse,
} from '../src/consult/plan/index.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { issueLinked } from '../src/consult/plan/family-record.ts'
import { salaryScopeWarnings } from '../src/consult/plan/salary-input.ts'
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
    let pending = from
    const questions: string[] = []
    while (true) {
      // Eligibility can depend on a preceding answer, e.g. the three
      // deductions must be confirmed before reusing a pension estimate.
      if (pending && offers(plan).some((offer) => offer.from === pending)) {
        plan = reuse(plan, pending)
        pending = undefined
      }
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
      // When the one-click example is offered, the individual profile
      // button is absent. It would also fill unprovided insurance as 0.
      if (
        example.rule === 'salary' &&
        key === 'profile' &&
        example.facts[key] === 'example' &&
        canPreviewSalary(plan)
      )
        throw Error('試算例と個別の回答を混在させず、画面で選べる条件を指定してください。' + example.id)
      if (
        example.rule === 'salary' &&
        key === 'profile' &&
        example.facts[key] === 'standard' &&
        salaryScopeWarnings(itemFor(plan).session.question).length
      )
        throw Error('給与の試算前提が質問と一致しません。' + example.id)
      questions.push(key)
      plan = respond(plan, key, example.facts[key])
    }
    if (pending) throw Error('確認後も引き継ぎ候補がありません。' + example.id)
    turns.push({ example: example.id, rule: example.rule, questions, status: example.status, from })
  }
  const record = await issueLinked(confirmedInputs(plan), engine, consult)
  return { id: sample.id, order, turns, record }
}
