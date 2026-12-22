import { articleRecord, identical, selectArticle } from './article-record.ts'
import { guides, resolveRef, guideLinks, onFootGuide, type Guide } from './consult/guides.ts'
import type { ArticleText, VolumeEntry } from './law-volume.ts'
import { useResidentView, validResidentView } from './consult/resident-views.ts'
import { asOf } from './source.ts'

type Load = (v: VolumeEntry) => Promise<ArticleText[]>
export async function guideRecord(id: string, read: Load, view?: Guide['view']) {
  const base = guides.find((g) => g.id === id)
  if (!base) throw Error('案内が見つかりません。')
  const guide =
    view === 'on-foot' ? onFootGuide(base) : view !== undefined ? useResidentView(base, view) : base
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
    ...(view ? { view } : {}),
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
  if (
    data.view !== undefined &&
    !(data.view === 'on-foot' && data.id === 'bike-stop') &&
    !validResidentView(data.id!, data.view)
  )
    return false
  // Rebuild only from local identifiers. User-supplied URLs, file names and data
  // must not influence what gets fetched, read or rendered in the viewer.
  return identical(await guideRecord(data.id!, read, data.view), raw)
}
