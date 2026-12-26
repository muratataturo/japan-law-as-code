import { jobTiming } from './consult/job-timing.ts'
import { articleRecord, identical, selectArticle, supplementRecord } from './article-record.ts'
import { guides, resolveRef, guideLinks, onFootGuide, type Guide } from './consult/guides.ts'
import type { ArticleText, VolumeEntry } from './law-volume.ts'
import { useGuideView, validGuideView } from './consult/guide-views.ts'
import { roadOffices } from './consult/road-infrastructure.ts'
import { officeIssues } from './consult/street-requests.ts'
import { asOf } from './source.ts'

type Load = (v: VolumeEntry) => Promise<ArticleText[]>
export type OfficeSelection = { road: number; issue: number }
function validSelection(s: OfficeSelection | undefined) {
  return (
    !!s &&
    Number.isInteger(s.road) &&
    s.road >= 0 &&
    s.road < roadOffices.length &&
    Number.isInteger(s.issue) &&
    s.issue >= 0 &&
    s.issue < officeIssues.length
  )
}
function officeSnapshot({ road, issue }: OfficeSelection) {
  const { label: category, detail: contact } = roadOffices[road]
  const { label: purpose, detail } = officeIssues[issue]
  return { road, issue, category, purpose, contact, detail }
}
export async function guideRecord(id: string, read: Load, view?: Guide['view'], selected?: OfficeSelection) {
  if (selected !== undefined && (id !== 'road-office' || !validSelection(selected)))
    throw Error('道路の相談先を確認してください。')
  const base = guides.find((g) => g.id === id)
  if (!base) throw Error('案内が見つかりません。')
  const guide = view === 'on-foot' ? onFootGuide(base) : view !== undefined ? useGuideView(base, view) : base
  const { title, answer, limit } = guide
  const references = await Promise.all(
    guide.refs.map(async (ref) => {
      const { volume, num, paragraph, title, appendix } = resolveRef(ref)
      if (appendix) return supplementRecord(volume, num, paragraph!)
      const request = { num, paragraph, prefix: volume.title, title, appendix: false }
      const selection = selectArticle(request, await read(volume))
      if (!selection) throw Error('案内の参照位置が見つかりません。')
      return articleRecord(volume, request, selection)
    }),
  )
  const timing = jobTiming(id)
  const guidance = { title, answer, limit, ...(timing ? { timing: [...timing] } : {}) }
  return {
    format: 'jp-law-guide/v1' as const,
    id,
    ...(view ? { view } : {}),
    asOf,
    guidance,
    ...(id === 'road-office' ? { office: officeSnapshot(selected ?? { road: 0, issue: 0 }) } : {}),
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
    !validGuideView(data.id!, data.view)
  )
    return false
  if (data.id === 'road-office' ? !validSelection(data.office) : data.office !== undefined) return false
  // Rebuild only from local identifiers. User-supplied URLs, file names and data
  // must not influence what gets fetched, read or rendered in the viewer.
  return identical(await guideRecord(data.id!, read, data.view, data.office), raw)
}
