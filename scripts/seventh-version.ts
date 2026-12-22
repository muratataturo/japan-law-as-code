import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { loadRuntime, snapshot } from './external-runtime.ts'
import { readThirdVersion } from './third-version.ts'
import type { Trial7 } from '../checks/external/seventh-labels.ts'
import type { Reading6, Advice6 } from '../checks/external/sixth-report.ts'
import type { Facts } from '../src/engine.ts'

type Runtime = Awaited<ReturnType<typeof loadRuntime>>

// Only the separator punctuation is added by pairQuestions. Check that the
// app's split still corresponds to the original subjects. Do not feed the
// identities, summaries, labels or source information to the application.
const normalize = (text: string) => text.trim().replace(/[。！？!?]+$/u, '')

export async function seventhObserver(dir: string, runtime: Runtime, saveExpected: boolean) {
  const uri = (path: string) => pathToFileURL(dir + '/' + path).href
  const { readRequests }: typeof import('../src/consult/plan/requests.ts') = await import(
    uri('src/consult/plan/requests.ts')
  )
  const { progress }: typeof import('../src/consult/dialog.ts') = await import(uri('src/consult/dialog.ts'))
  const { clarify }: typeof import('../src/consult/clarify.ts') = await import(uri('src/consult/clarify.ts'))
  const { missingDetails, needsPicture }: typeof import('../src/consult/missing-details.ts') = await import(
    uri('src/consult/missing-details.ts')
  )
  const { fieldError }: typeof import('../src/engine.ts') = await import(uri('src/engine.ts'))
  const urgentPath = dir + '/src/consult/immediate.ts'
  const emergency: typeof import('../src/consult/immediate.ts').emergency = existsSync(urgentPath)
    ? (await import(pathToFileURL(urgentPath).href)).emergency
    : () => undefined
  const pictureFollowup = existsSync(urgentPath)
  const advice: Advice6 = {}
  function run(x: Trial7, question: string, originals: ReadonlyMap<string, string>): Reading6 {
    const observed = runtime.observe(question)
    const pieces = observed.parts ?? [observed]
    const targets = x.tag === 'paired' ? x.parts : [x]
    const requests = readRequests(question)
    assert.equal(requests.length, pieces.length)
    const parts = requests.map(({ question: q, initial }, i) => {
      const matches = targets.filter((t) => normalize(originals.get(t.id)!) === normalize(q))
      const origin = matches.length === 1 ? matches[0].id : null
      const urgent = initial.kind === 'choose' && emergency(q)
      const lookup = urgent ? undefined : runtime.articleIntent(q)
      const article = !!lookup?.lookup
      const guides = article
        ? []
        : runtime.guidesFor(q).map((g) => {
            advice[g.id] = snapshot(runtime, g)
            return g.id
          })
      const sessions =
        initial.kind === 'choose'
          ? []
          : initial.kind === 'plan'
            ? initial.plan.items.map((p) => p.session)
            : [initial.session]
      assert.deepEqual(
        sessions.map((s) => s.rule.id),
        pieces[i].selected,
      )
      // Mirror the context gates in the pinned Ask UI. Never keep free text.
      const context =
        initial.kind === 'choose' && !article && (!guides.length || guides.includes('shift-change'))
          ? clarify(q)
          : undefined
      const weather = /天気|天候|明日の気温/.test(q) && !/法|規定|規制|条文|責任|手当|義務/.test(q)
      const ask =
        context?.prompt ??
        (initial.kind === 'choose' &&
        !lookup &&
        ((!initial.matches.length && !guides.length && !weather) ||
          (!urgent && pictureFollowup && guides.length > 0 && needsPicture(q)))
          ? missingDetails(q)?.title
          : undefined)
      const fields: Record<string, Facts> = {}
      const next: Record<string, string> = {}
      for (const s of sessions) {
        const { rule, facts } = s
        for (const [key, value] of Object.entries(facts)) {
          const field = rule.fields[key]
          assert(field && ['integer', 'date', 'choice'].includes(field.type))
          assert(!fieldError(field, value), x.id + ' ' + rule.id + '.' + key)
        }
        fields[rule.id] = { ...facts }
        const { key, stage } = progress(s)
        next[rule.id] = stage === 'question' ? key! : stage
      }
      return { origin, article, guides, ...(ask ? { ask } : {}), fields, next }
    })
    if (saveExpected)
      for (const id of x.guides) {
        const g = runtime.guides.find((g) => g.id === id)
        assert(g, id)
        advice[id] = snapshot(runtime, g)
      }
    return { observed, parts }
  }
  return { advice, run }
}

export async function readSeventhVersion(tmp: string, commit: string, which: 'reference' | 'candidate') {
  const { dir, runtime } = await readThirdVersion(tmp, commit, which)
  return seventhObserver(dir, runtime, which === 'candidate')
}
