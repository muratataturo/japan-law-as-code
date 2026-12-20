import type { ArticleText, VolumeEntry } from './law-volume.ts'
import { articleIntent, lawNames, lookupArticle, resolveLaw } from './consult/articles.ts'

export type TextHit = {
  key: string
  num: string
  title: string
  caption: string
  paragraph?: number
  snippet: string
  term?: string
}
export const textPath = (hit: Pick<TextHit, 'key' | 'num' | 'paragraph'>) =>
  '#laws/text/' + hit.key + '/' + hit.num + (hit.paragraph ? '/' + hit.paragraph : '')
const names = lawNames([])
const normal = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
function preview(s: string, word: string) {
  const at = word ? Math.max(s.indexOf(word) - 24, 0) : 0
  const stop = at + 102
  return (at ? '…' : '') + s.slice(at, stop) + (stop < s.length ? '…' : '')
}
export function textMatcher(query: string) {
  const q = query.normalize('NFKC').trim()
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  const ref = /^[0-9一二三四五六七八九十百千]+(?:の[0-9一二三四五六七八九十百千]+)*$/.test(q)
    ? q.replace(/^([^の]+)/, '第$1条')
    : q
  const intent = articleIntent(ref)
  const exact =
    intent?.requests.length === 1 && /(条(?:の[0-9一二三四五六七八九十百千]+)*|項|本則)$/.test(ref)
      ? intent.requests[0]
      : undefined
  const scope = exact && exact.prefix ? resolveLaw(exact, names) : undefined
  return (v: VolumeEntry, rows: ArticleText[]): TextHit[] => {
    const key = v.key
    if (exact) {
      if (
        intent?.revision ||
        intent?.unsupported ||
        exact.appendix ||
        (scope && !scope.some((x) => x.id === v.id))
      )
        return []
      const article = lookupArticle(exact, rows)
      const paragraph = exact.paragraph
      const found = article?.paragraphs[(paragraph ?? 1) - 1]
      return article && found
        ? [
            {
              key,
              num: exact.num,
              title: article.title,
              caption: article.caption,
              paragraph,
              snippet: preview(found.text, ''),
            },
          ]
        : []
    }
    const act = [v.title, ...v.aliases].map(normal)
    // Match all words in one article. Name terms can also restrict the act.
    const words = terms.filter((t) => !act.includes(t))
    const hits: TextHit[] = []
    for (const a of rows) {
      const { caption, title } = a
      const heading = normal(title + caption)
      let text: string | undefined
      if (words.length) {
        text = a.paragraphs.map((p) => normal(p.text)).join('\n')
        if (!words.every((t) => heading.includes(t) || text!.includes(t))) continue
      }
      const body = text ?? a.paragraphs[0].text
      const term = words.find((t) => body.includes(t))
      hits.push({ key, num: a.num.split(':')[0], title, caption, snippet: preview(body, term ?? ''), term })
    }
    return hits
  }
}

export async function searchVolumes(
  query: string,
  scope: VolumeEntry[],
  read: (v: VolumeEntry) => Promise<ArticleText[]>,
  progress: (n: number) => void,
  active: () => boolean,
) {
  const match = textMatcher(query)
  const sets: TextHit[][] = [],
    failed: VolumeEntry[] = []
  let next = 0,
    done = 0
  async function worker() {
    while (active() && next < scope.length) {
      const i = next++,
        v = scope[i]
      try {
        const rows = await read(v)
        if (!active()) return
        sets[i] = match(v, rows)
      } catch {
        failed.push(v)
      }
      if (active()) progress(++done)
    }
  }
  await Promise.all(Array.from({ length: Math.min(3, scope.length) }, worker))
  return { hits: sets.flat(), failed }
}
