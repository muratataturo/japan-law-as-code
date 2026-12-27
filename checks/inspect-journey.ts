import { confirmCrossing } from '../src/consult/dialog.ts'
import { journeys, parts, scenarioDigest } from './compound-journeys.ts'
import { replayJourney } from './replay-journey.ts'
import { digest } from '../src/receipt.ts'
import { begin, itemFor } from '../src/consult/plan/index.ts'
import { entryField } from '../src/consult/fields.ts'
import { promptFor } from '../src/consult/prompts.ts'
import { formatValue } from '../src/consult/options.ts'
import { topicRule } from '../src/consult/plan/topics.ts'
import { assess } from '../src/engine.ts'
import capture from '../docs/compound-replay.json' with { type: 'json' }

export { capture }
export type Snapshot = (typeof capture.rows)[number]
export async function inspectJourney(row: Snapshot, engine: string, consult: string) {
  if (capture.engineId !== engine || capture.consultId !== consult)
    throw Error('記録時と計算コードの版が異なります。')
  const sample = journeys.find((j) => j.id === row.id)
  if (!sample || row.scenario !== (await scenarioDigest(sample)))
    throw Error('質問または検査事例が記録時と異なります。')
  const initial = begin(sample.question)
  if (initial.kind !== 'plan') throw Error('テーマを再現できません。')
  const { order, turns, record } = await replayJourney(sample, engine, consult)
  if (
    (await digest({ order: row.order, turns: row.turns })) !==
    (await digest(JSON.parse(JSON.stringify({ order, turns }))))
  )
    throw Error('テーマまたは聞き返しの順序が異なります。')
  if (record.sha256 !== row.sha256) throw Error('相談ログを再計算した結果が検査記録と異なります。')
  const segment = parts(sample).map((e, i) => {
    const turn = turns[i]
    const role = topicRule(e.rule)!
    const start = itemFor(initial.plan, e.rule).session
    const entry = record.inputs.find((x) => x.id === e.rule)!
    const decision = assess(role, e.facts)
    const names = Object.keys(role.fields)
    const base = { ...start.facts }
    const origin = Object.keys(entry.origins ?? {})
    for (const key of origin) base[key] = e.facts[key]
    const inferred = names.filter((k) => k in base)
    const steps = [...inferred, ...turn.questions].map((key, index) => {
      // The proposed state describes the pedestrian. A follow-up using
      // the same field confirms the absence of traffic control.
      if (key === 'state' && confirmCrossing(start) && turn.questions.includes(key)) {
        if (index < inferred.length)
          return {
            key: 'state-proposal',
            label: '横断歩道の歩行者',
            value: formatValue(entryField(role, key, base), start.facts[key]),
            via: '質問から',
          }
        base[key] = e.facts[key]
        return {
          key,
          label: '横断歩道の信号と手信号',
          value: e.facts[key] === 'review' ? '信号または手信号がある' : 'どちらもない',
          via: undefined,
        }
      }
      const field = entryField(role, key, base)
      const source = entry.origins?.[key]
      const label = turn.questions.includes(key) ? promptFor(role, key, base) : field.label
      const via = source
        ? topicRule(source.from)!.name + (source.kind === 'result' ? 'の結果から' : 'の回答から')
        : key in start.facts
          ? '質問から'
          : undefined
      // A proposed value can disappear after a conditional follow-up.
      // Keep the proposal visible, but do not attribute it to the final decision.
      if (Object.hasOwn(start.facts, key) && !Object.hasOwn(e.facts, key)) {
        const value = formatValue(field, start.facts[key])
        delete base[key]
        return { key, label, value, via: '質問からの候補・最終判定では不使用' }
      }
      const value = formatValue(field, e.facts[key])
      base[key] = e.facts[key]
      return { key, label, value, via }
    })
    return {
      id: e.rule,
      name: role.name,
      example: e.id,
      decision,
      steps,
      questionCount: turn.questions.length,
    }
  })
  return { sample, segment, record }
}
export type Reproduced = Awaited<ReturnType<typeof inspectJourney>>
