import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { capture, loadRuntime, snapshot } from './external-runtime.ts'
import type { Label3, Pair3 } from '../checks/external/third-labels.ts'
import type { Reading3, Advice3 } from '../checks/external/third-report.ts'

// Use exactly the same observation code and field whitelist for the blind
// evaluation and any explicitly labelled in-sample recheck.
export async function readThirdVersion(tmp: string, commit: string, which: 'reference' | 'candidate') {
  const dir = tmp + '/' + which
  mkdirSync(dir)
  const tar = dir + '/release.tar'
  execFileSync('git', ['archive', '--format=tar', '-o', tar, commit, 'src', 'data', 'checks'])
  execFileSync('tar', ['-xf', tar, '-C', dir])
  const runtime = await loadRuntime(dir)
  const { readRequests }: typeof import('../src/consult/plan/requests.ts') = await import(
    pathToFileURL(dir + '/src/consult/plan/requests.ts').href
  )
  const advice: Advice3 = {}
  function run(item: Label3 | Pair3, question: string): Reading3 {
    const { observed, routes } = capture(runtime, advice, item.id, question)
    if (which === 'candidate')
      for (const id of item.guides) {
        const g = runtime.guides.find((g) => g.id === id)
        assert(g, id)
        advice[g.id] = snapshot(runtime, g)
      }
    const fields: NonNullable<Reading3['fields']> = {}
    // Only the predeclared scalar fields are retained. No free text or answers.
    if (item.tag !== 'paired' && item.facts) {
      const sessions = readRequests(question).flatMap(({ initial }) =>
        initial.kind === 'choose'
          ? []
          : initial.kind === 'plan'
            ? initial.plan.items.map((p) => p.session)
            : [initial.session],
      )
      for (const [topic, values] of Object.entries(item.facts)) {
        const matching = sessions.filter((s) => s.rule.id === topic)
        if (matching.length !== 1) continue
        for (const key of Object.keys(values)) {
          const value = matching[0].facts[key]
          if (value !== undefined) (fields[topic] ??= {})[key] = value
        }
      }
    }
    return { observed, routes, ...(Object.keys(fields).length ? { fields } : {}) }
  }
  return { run, advice, runtime, dir }
}
