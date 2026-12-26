import { type ActMatch, lawOrigin, lookupArticle, volumes, type ArticleRequest } from './consult/articles.ts'
import { volumePath, type ArticleText, type VolumeEntry } from './law-volume.ts'
import { asOf, cite, supplement } from './source.ts'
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
// The article volumes cover the main text only. Keep a selected supplementary
// paragraph tied to its own ledger digest, never to a same-numbered main article.
export function supplementRecord(volume: VolumeEntry, num: string, paragraph: number) {
  if (!supplement(num) || !Number.isSafeInteger(paragraph) || paragraph < 1)
    throw Error('附則の条項を確認してください。')
  const ref = cite(volume.key + '.' + num + '.' + paragraph)
  if (ref.lawId !== volume.id || ref.revision !== volume.revision)
    throw Error('附則と本則で法令の版が異なります。')
  return {
    format: 'jp-law-supplement/v1' as const,
    asOf,
    id: ref.lawId,
    title: ref.law,
    revision: ref.revision,
    effectiveFrom: ref.effectiveFrom,
    url: ref.url,
    file: 'data/provisions.json',
    sha256: ref.sha256,
    requestedArticle: num,
    requestedParagraph: paragraph,
    article: num,
    label: ref.location.replace(/第\d+項$/, ''),
    caption: ref.caption,
    paragraphs: [{ number: paragraph, text: ref.text }],
  }
}
export async function verifyArticle(raw: unknown, read: (entry: VolumeEntry) => Promise<ArticleText[]>) {
  if (!raw || typeof raw !== 'object') return false
  const data = raw as Partial<ArticleRecord>
  if (data.format === 'jp-law-supplement/v1') {
    const volume = volumes.find((v) => v.id === data.id)
    if (!volume || typeof data.requestedArticle !== 'string' || typeof data.requestedParagraph !== 'number')
      return false
    try {
      return identical(supplementRecord(volume, data.requestedArticle, data.requestedParagraph), raw)
    } catch {
      return false
    }
  }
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
