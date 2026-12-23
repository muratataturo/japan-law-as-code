import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { seventhObserver } from './seventh-version.ts'
import { loadRuntime, snapshot } from './external-runtime.ts'
import type { Advice6 } from '../checks/external/sixth-report.ts'
import { scoringInput } from '../checks/external/eighth-grade.ts'
import type { Trial8 } from '../checks/external/eighth-labels.ts'

type Runtime = Awaited<ReturnType<typeof loadRuntime>>
type Guide = Runtime['guides'][number]
export const shownKey = (id: string, view?: string) => (view ? id + '-view-' + view : id)
// Retain the same readRequests/fields/next-step gates as round seven.
// Observe the actual guide returned to the viewer before any transform can
// collapse different explanations into one dictionary entry.
export async function eighthObserver(dir: string, runtime: Runtime, includeLabels: boolean) {
  const advice: Advice6 = {}
  function retain(g: Guide) {
    const key = shownKey(g.id, g.view),
      entry = snapshot(runtime, g)
    if (advice[key]) assert.deepEqual(advice[key], entry, '同じ表示IDの内容に差があります。' + key)
    else advice[key] = entry
    return key
  }
  const viewsFile = dir + '/src/consult/guide-views.ts'
  const views: typeof import('../src/consult/guide-views.ts') | undefined = existsSync(viewsFile)
    ? await import(pathToFileURL(viewsFile).href)
    : undefined
  const { onFootGuide }: typeof import('../src/consult/guides.ts') = await import(
    pathToFileURL(dir + '/src/consult/guides.ts').href
  )
  function addExpected(id: string) {
    if (advice[id]) return
    const [base, view] = id.split('-view-')
    const guide = runtime.guides.find((g) => g.id === base)
    assert(guide, id)
    if (view === 'on-foot') assert.equal(retain(onFootGuide(guide)), id)
    else if (view) {
      assert(views && views.validGuideView(base, view), id)
      assert.equal(retain(views.useGuideView(guide, view)), id)
    } else assert.equal(retain(guide), id)
  }
  const calls: Guide[][] = []
  const observer = await seventhObserver(
    dir,
    {
      ...runtime,
      guidesFor(q) {
        const visible = runtime.guidesFor(q)
        calls.push(visible)
        return visible
      },
    },
    false,
  )
  function run(target: Trial8, question: string, originals: ReadonlyMap<string, string>) {
    const reading = observer.run(scoringInput(target), question, originals)
    for (const part of reading.parts)
      if (!part.article) {
        const visible = calls.shift()
        assert(visible)
        assert.deepEqual(
          visible.map((g) => g.id),
          part.guides,
        )
        part.guides = visible.map(retain)
      }
    assert.equal(calls.length, 0)
    if (includeLabels) target.guides.forEach(addExpected)
    return reading
  }
  return { run, advice }
}
