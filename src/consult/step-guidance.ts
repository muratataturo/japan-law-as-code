import type { Guidance } from './guides.ts'

type Point = readonly [string, string]
export type Notes = Guidance & { steps: readonly Point[] }
export function explain(
  title: string,
  steps: readonly [Point, Point, ...Point[]],
  limit: string,
  refs: string[],
  sources: Guidance['sources'],
): Notes {
  return { title, steps, answer: steps.map(([k, t]) => k + '　' + t).join('\n'), limit, refs, sources }
}
