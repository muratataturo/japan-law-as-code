import { residentViews, type ResidentView } from './resident-views.ts'
import { taxExplanationViews } from './resident-explanations.ts'
import { letterViews } from './resident-letter-views.ts'
import { residentCaseViews } from './resident-case-views.ts'
import { roadViews } from './road-views.ts'
import { workViews } from './workplace-views.ts'
import type { workplaceHelp } from './plan/workplace-help.ts'
import type { Guide } from './guides.ts'

// The same allow-list controls visible content, JSON downloads and replay.
// Keep prior IDs stable when adding a more specific question.
export const guideViews = {
  ...residentViews,
  ...letterViews,
  ...taxExplanationViews,
  ...residentCaseViews,
  ...workViews,
  ...roadViews,
}
export type GuideView = keyof typeof guideViews
export function validGuideView(id: string, view: unknown): view is GuideView {
  return (
    typeof view === 'string' && Object.hasOwn(guideViews, view) && guideViews[view as GuideView].id === id
  )
}
export function useGuideView(guide: Guide, view: GuideView): Guide {
  if (!validGuideView(guide.id, view)) throw Error('この案内には指定された説明がありません。')
  const { title, answer, limit, sources, refs } = guideViews[view]
  return { ...guide, title, answer, limit, sources, refs, view }
}
export function residentDetail(guide: Guide, lines: string[]) {
  for (const k of Object.keys(residentViews) as ResidentView[]) {
    if (guide.id === residentViews[k].id && lines.some((s) => residentViews[k].when(s)))
      return useGuideView(guide, k)
  }
  return guide
}
export function workerDetail(guide: Guide, help: ReturnType<typeof workplaceHelp>) {
  for (const k of Object.keys(workViews) as (keyof typeof workViews)[]) {
    const entry = workViews[k]
    if (guide.id === entry.id && help[entry.when]) return useGuideView(guide, k)
  }
  return guide
}
