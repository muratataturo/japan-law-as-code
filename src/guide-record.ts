import { articleRecord, identical, selectArticle } from './article-record.ts'
import { guides, resolveRef, guideLinks } from './consult/guides.ts'
import type { ArticleText, VolumeEntry } from './law-volume.ts'
import { asOf } from './source.ts'

type Load = (v: VolumeEntry) => Promise<ArticleText[]>
export async function guideRecord(id: string, read: Load) {
  const guide = guides.find((g) => g.id === id)
  if (!guide) throw Error('案内が見つかりません。')
  const { title, answer, limit } = guide
  const references = await Promise.all(
    guide.refs.map(async (ref) => {
      const { volume, num, paragraph, title } = resolveRef(ref)
      const request = { num, paragraph, prefix: volume.title, title, appendix: false }
      const selection = selectArticle(request, await read(volume))
      if (!selection) throw Error('案内の参照位置が見つかりません。')
      return articleRecord(volume, request, selection)
    }),
  )
  const guidance = { title, answer, limit }
  return {
    format: 'jp-law-guide/v1' as const,
    id,
    asOf,
    guidance,
    sources: guide.sources.map((k) => guideLinks[k]),
    references,
  }
}
export type GuideRecord = Awaited<ReturnType<typeof guideRecord>>
export async function verifyGuide(raw: unknown, read: Load) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false
  const data = raw as Partial<GuideRecord>
  if (data.format !== 'jp-law-guide/v1' || data.asOf !== asOf || !guides.some((g) => g.id === data.id))
    return false
  // Rebuild only from local identifiers. User-supplied URLs, file names and data
  // must not influence what gets fetched, read or rendered in the viewer.
  return identical(await guideRecord(data.id!, read), raw)
}
