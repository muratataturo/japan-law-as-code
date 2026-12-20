import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import type { Advice, Reading } from '../checks/external/regression.ts'

type Runtime = {
  guides: typeof import('../src/consult/guides.ts').guides
  observe: typeof import('../checks/external/score.ts').observe
  splitRequests: typeof import('../src/consult/plan/requests.ts').splitRequests
  guideLinks: typeof import('../src/consult/guides.ts').guideLinks
  guidesFor: typeof import('../src/consult/guides.ts').guidesFor
  articleIntent: typeof import('../src/consult/articles.ts').articleIntent
}
export async function loadRuntime(dir: string): Promise<Runtime> {
  const uri = (file: string) => pathToFileURL(resolve(dir, file)).href
  const { observe } = await import(uri('checks/external/score.ts'))
  const { splitRequests } = await import(uri('src/consult/plan/requests.ts'))
  const { guidesFor, guideLinks, guides } = await import(uri('src/consult/guides.ts'))
  const { articleIntent } = await import(uri('src/consult/articles.ts'))
  return { observe, splitRequests, guidesFor, guideLinks, articleIntent, guides }
}

export function capture(
  runtime: Runtime,
  advice: Record<string, Advice>,
  id: string,
  question: string,
): Reading {
  const { observe, splitRequests, articleIntent, guidesFor } = runtime
  const observed = observe(question)
  const routes = splitRequests(question).map((part) => {
    const article = !!articleIntent(part)?.lookup
    const guides = article
      ? []
      : guidesFor(part).map((g) => {
          advice[g.id] = snapshot(runtime, g)
          return g.id
        })
    return { article, guides }
  })
  return { id, observed, routes }
}
export function snapshot({ guideLinks }: Runtime, g: Runtime['guides'][number]): Advice {
  const { title, answer, limit, refs } = g
  return {
    title,
    answer,
    limit,
    refs,
    sources: g.sources.map((k) => {
      const s = guideLinks[k]
      return { title: s.title, url: s.url, ...('locator' in s ? { locator: s.locator } : {}) }
    }),
  }
}
