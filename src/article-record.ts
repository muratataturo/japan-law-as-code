import { type ActMatch, lawOrigin, lookupArticle, volumes, type ArticleRequest } from './consult/articles.ts'
import { volumePath, type ArticleText, type VolumeEntry } from './law-volume.ts'
import { asOf } from './source.ts'
export type ArticleSelection = {
  article: ArticleText
  paragraphs: { number: number; text: string; layout?: true }[]
}
export function selectArticle(
  request: ArticleRequest,
  articles: ArticleText[],
): ArticleSelection | undefined {
  const article = lookupArticle(request, articles)
  if (!article) return
  const paragraphs = article.paragraphs
    .map((p, i) => ({ number: i + 1, ...p }))
    .filter((p) => request.paragraph === undefined || request.paragraph === p.number)
  if (!paragraphs.length) return
  return { article, paragraphs }
}
// Store only the resolved reference, never the question or an inferred legal conclusion.
export function articleRecord(volume: VolumeEntry, request: ArticleRequest, selection: ArticleSelection) {
  const { article, paragraphs } = selection
  const { id, title, revision, effectiveFrom, sha256 } = volume
  const act: ActMatch = { id, title, revision }
  return {
    format: 'jp-law-article/v1',
    asOf,
    id,
    title,
    revision,
    effectiveFrom,
    url: lawOrigin(act),
    file: volumePath(volume),
    sha256,
    requestedArticle: request.num,
    requestedParagraph: request.paragraph ?? null,
    article: article.num,
    label: article.title,
    caption: article.caption,
    notes: article.notes ?? [],
    paragraphs,
  }
}
export type ArticleRecord = ReturnType<typeof articleRecord>
export function identical(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b))
    return false
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(
      ([k, v]) => Object.hasOwn(b, k) && identical(v, (b as Record<string, unknown>)[k]),
    )
  )
}
export async function verifyArticle(raw: unknown, read: (entry: VolumeEntry) => Promise<ArticleText[]>) {
  if (!raw || typeof raw !== 'object') return false
  const data = raw as Partial<ArticleRecord>
  if (
    data.format !== 'jp-law-article/v1' ||
    data.asOf !== asOf ||
    typeof data.requestedArticle !== 'string' ||
    !/^(?:body|[1-9]\d*(?:_[1-9]\d*)*)$/.test(data.requestedArticle)
  )
    return false
  const volume = volumes.find((x) => x.id === data.id)
  if (!volume || volume.revision !== data.revision || volume.sha256 !== data.sha256) return false
  const q: ArticleRequest = {
    title: '',
    num: data.requestedArticle,
    paragraph: data.requestedParagraph ?? undefined,
    prefix: '',
    appendix: false,
  }
  const result = selectArticle(q, await read(volume))
  return !!result && identical(articleRecord(volume, q, result), data)
}
