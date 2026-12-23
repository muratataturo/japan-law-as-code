import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { loadRuntime, snapshot } from './external-runtime.ts'
import type { Trial9 } from '../checks/external/ninth-labels.ts'
import type { Advice } from '../checks/external/regression.ts'
import type { Part9, Reading9, Original9, Facts9 } from '../checks/external/ninth-grade.ts'

const normalize = (s: string) => s.trim().replace(/[。！？!?]+$/u, '')
type Runtime = Awaited<ReturnType<typeof loadRuntime>>

// Apply the same visibility checks as the entry point in web/consult.
// Only the question string crosses into the pinned application. Match its
// split to the input texts *after* routing. Do not store the texts themselves.
export async function ninthObserver(dir: string, runtime: Runtime, version: string) {
  const url = (s: string) => pathToFileURL(dir + '/src/' + s + '.ts').href
  const { readRequests }: typeof import('../src/consult/plan/requests.ts') = await import(
    url('consult/plan/requests')
  )
  const { itemFor }: typeof import('../src/consult/plan/index.ts') = await import(url('consult/plan/index'))
  const { topicRule }: typeof import('../src/consult/plan/topics.ts') = await import(
    url('consult/plan/topics')
  )
  const { progress }: typeof import('../src/consult/dialog.ts') = await import(url('consult/dialog'))
  const { clarify }: typeof import('../src/consult/clarify.ts') = await import(url('consult/clarify'))
  const { emergency }: typeof import('../src/consult/immediate.ts') = await import(url('consult/immediate'))
  const { missingDetails, needsPicture }: typeof import('../src/consult/missing-details.ts') = await import(
    url('consult/missing-details')
  )
  const { fieldError }: typeof import('../src/engine.ts') = await import(url('engine'))
  const { cite }: typeof import('../src/source.ts') = await import(url('source'))
  const { onFootGuide, resolveRef }: typeof import('../src/consult/guides.ts') = await import(
    url('consult/guides')
  )
  const { validGuideView, useGuideView }: typeof import('../src/consult/guide-views.ts') = await import(
    url('consult/guide-views')
  )
  const guides: Record<string, Advice> = {}
  const ids = new Set<string>()
  function keep(g: Runtime['guides'][number]) {
    const key = g.view ? g.id + '@' + g.view : g.id
    const value = snapshot(runtime, g)
    if (Object.hasOwn(guides, key)) assert.deepEqual(guides[key], value, key)
    else guides[key] = value
    return key
  }
  function expect(target: Original9) {
    for (const id of target.rules) {
      const rule = topicRule(id)
      assert(rule, id)
      ids.add(id)
      const given = target.facts![id]
      assert.deepEqual(Object.keys(given).sort(), Object.keys(rule.fields).sort(), target.id)
      for (const [k, v] of Object.entries(given))
        if (v !== null) assert.equal(fieldError(rule.fields[k], v), undefined, target.id + ' ' + k)
    }
    for (const key of target.guides) {
      const [id, view] = key.split('@')
      const g = runtime.guides.find((v) => v.id === id)
      assert(g, key)
      if (!view) assert.equal(keep(g), key)
      else if (view === 'on-foot') assert.equal(keep(onFootGuide(g)), key)
      else {
        assert(validGuideView(id, view), key)
        assert.equal(keep(useGuideView(g, view)), key)
      }
    }
  }
  function run(trial: Trial9, originals: ReadonlyMap<string, string>): Reading9 {
    const requests = readRequests(trial.question)
    return requests.map(({ question: q, initial }): Part9 => {
      const origins = trial.targets.filter((t) => normalize(originals.get(t.id)!) === normalize(q))
      const origin = origins.length === 1 ? origins[0].id : null
      const mode = initial.kind
      const sessions =
        initial.kind === 'choose'
          ? []
          : initial.kind === 'plan'
            ? initial.plan.items.map((x) => x.session)
            : [initial.session]
      const question =
        initial.kind === 'plan'
          ? ((initial.plan.active ? itemFor(initial.plan)?.session.question : undefined) ??
            initial.plan.question)
          : initial.kind === 'choose'
            ? initial.question
            : initial.session.question
      const suggestions = initial.kind === 'choose' ? initial.matches.map((x) => x.id) : []
      const urgent = mode === 'choose' && emergency(question)
      const lookup = urgent ? undefined : runtime.articleIntent(question)
      const article = !!lookup?.lookup
      const shown = article ? [] : runtime.guidesFor(question).map(keep)
      const context =
        mode === 'choose' && !article && (!shown.length || shown.includes('shift-change'))
          ? clarify(question)
          : undefined
      const weatherOnly =
        /天気|天候|明日の気温/.test(question) && !/法|規定|規制|条文|責任|手当|義務/.test(question)
      const canSearch =
        mode === 'choose' && !context && !lookup && !suggestions.length && !shown.length && !weatherOnly
      const missing =
        canSearch || (!urgent && mode === 'choose' && !lookup && !!shown.length && needsPicture(question))
          ? missingDetails(question)
          : undefined
      const prompt: Part9['prompt'] = context
        ? { kind: 'clarify', title: context.prompt, options: context.options.map((o) => o.label) }
        : missing
          ? {
              kind: 'details',
              title: missing.title,
              options: missing.retain?.choices.map((o) => o.label) ?? [],
            }
          : undefined
      const facts: Facts9 = {},
        next: Record<string, string> = {}
      const rules = sessions.map((s) => s.rule.id)
      assert.equal(rules.length, new Set(rules).size, trial.id)
      for (const id of [...rules, ...suggestions]) ids.add(id)
      for (const s of sessions) {
        for (const [k, v] of Object.entries(s.facts)) {
          const field = s.rule.fields[k]
          assert(
            field && ['integer', 'date', 'choice'].includes(field.type) && !fieldError(field, v),
            trial.id + ' ' + k,
          )
        }
        facts[s.rule.id] = { ...s.facts }
        const { key, stage } = progress(s)
        next[s.rule.id] = key ?? stage
      }
      const part = {
        origin,
        mode,
        rules,
        guides: shown,
        suggestions,
        article,
        facts,
        next,
        ...(prompt ? { prompt } : {}),
      }
      for (const x of trial.targets) assert(!JSON.stringify(part).includes(originals.get(x.id)!), x.id)
      return part
    })
  }
  function catalog() {
    const refs = new Set(Object.values(guides).flatMap((g) => g.refs))
    const rules = Object.fromEntries(
      [...ids].sort().map((id) => {
        const rule = topicRule(id)
        assert(rule, id)
        const { name, fields, primary, scope } = rule
        const { sha256, url, label, revision } = cite(primary)
        refs.add(primary)
        return [id, { name, fields, primary, scope, source: { sha256, url, label, revision } }]
      }),
    )
    const laws = Object.fromEntries(
      [...refs].sort().map((key) => {
        const { title, volume } = resolveRef(key)
        return [key, { title, volume: volume.key, revision: volume.revision, sha256: volume.sha256 }]
      }),
    )
    return { version, rules, laws, guides }
  }
  return { run, expect, catalog }
}
