export type Passage = { text: string; layout?: true }
export type ArticleText = {
  num: string
  title: string
  caption: string
  paragraphs: Passage[]
  notes?: string[]
}
export type VolumeEntry = {
  key: string
  id: string
  title: string
  revision: string
  effectiveFrom: string
  aliases: string[]
  articles: number
  paragraphs: number
  ranges: number
  withLayout: number
  sha256: string
  bytes: number
}
export type VolumeManifest = {
  format: string
  asOf: string
  totals: { laws: number; articles: number; paragraphs: number; ranges: number; withLayout: number }
  entries: VolumeEntry[]
}
export function volumePath(entry: Pick<VolumeEntry, 'key'>) {
  if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(entry.key)) throw Error('法令キーが不正です。')
  return 'data/articles/' + entry.key + '.jsonl'
}
export function parseVolume(raw: string): ArticleText[] {
  const articles: ArticleText[] = []
  const seen = new Set<string>()
  if (!raw.endsWith('\n')) throw Error('本文ファイルが不完全です。')
  for (const row of raw.slice(0, -1).split('\n')) {
    const a = JSON.parse(row) as ArticleText
    if (
      !a ||
      typeof a.num !== 'string' ||
      !/^(?:body|[1-9]\d*(?:_[1-9]\d*)*(?::[1-9]\d*(?:_[1-9]\d*)*)?)$/.test(a.num) ||
      seen.has(a.num) ||
      typeof a.title !== 'string' ||
      !a.title ||
      typeof a.caption !== 'string' ||
      !Array.isArray(a.paragraphs) ||
      !a.paragraphs.length ||
      a.paragraphs.some(
        (p) => !p || typeof p.text !== 'string' || !p.text.trim() || ('layout' in p && p.layout !== true),
      ) ||
      ('notes' in a && (!Array.isArray(a.notes) || a.notes.some((n) => typeof n !== 'string' || !n.trim())))
    )
      throw Error('条番号または本文の形式を確認できません。')
    seen.add(a.num)
    articles.push(a)
  }
  return articles
}
export function volumeCounts(articles: ArticleText[]) {
  const all = articles.flatMap((a) => a.paragraphs)
  return {
    articles: articles.length,
    paragraphs: all.length,
    ranges: articles.filter((a) => a.num.includes(':')).length,
    withLayout: all.filter((p) => p.layout).length,
  }
}
