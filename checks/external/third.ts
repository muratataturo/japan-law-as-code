import { digest, grams, nearDuplicate, pageKey, skeleton, type Sample } from './sampling.ts'
import plan from './third-plan.json' with { type: 'json' }

export const thirdProtocol = 'fe8e072ffd97c2e4ffa7aea6e5db4f1dcc1d73ff'
export const thirdSections = ['work', 'tax', 'family', 'privacy', 'road'] as const
export type ThirdSection = (typeof thirdSections)[number]
export type ThirdItem = {
  section: ThirdSection
  id: string
  owner: string
  url: string
  position: number
  question: string
}
export const thirdSource = (section: ThirdSection) => plan.sources.find((x) => x.id === section)!
export function workPages(html: string) {
  const base = thirdSource('work').url
  const links = Array.from(html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)).flatMap(([table]) =>
    Array.from(table.matchAll(/href="([^"]+)"/gi), ([, href]) => {
      if (
        !/^(?:https:\/\/www\.pref\.saitama\.lg\.jp)?\/(?:a0816|a0809)\/rodo\/[a-zA-Z0-9_/-]+\.html$/.test(
          href,
        )
      )
        throw Error('埼玉県の相談先URLが変化しました。')
      return new URL(href, base).href
    }),
  )
  if (links.length !== 65 || new Set(links).size !== links.length)
    throw Error('労働相談の掲載順または件数を確認してください。')
  return links
}
export function clean(text: string) {
  const q = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\/?(?:br|p|span|strong|a|b|em|u|font|sup|ul|li)\b[^<>]*>/gi, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
  if (!q || /[<>]|&(?:\w+|#\w+);/i.test(q)) throw Error('質問に空欄または未処理の文字があります。')
  return q
}
export function workQuestion(html: string) {
  const pattern =
    /<p\b[^>]*>\s*<(?:strong|b)>質問です<\/(?:strong|b)>\s*<\/p>([\s\S]*?)<p\b[^>]*>\s*<(?:strong|b)>ここがポイント<\/(?:strong|b)>\s*<\/p>/g
  const found = Array.from(html.matchAll(pattern))
  if (found.length !== 1) throw Error('質問欄と解説の境界を確認してください。')
  return clean(found[0][1])
}
export function listings(section: 'tax' | 'family' | 'privacy', html: string) {
  const { url, owner } = thirdSource(section)
  const pattern =
    section === 'tax'
      ? /<div class="question-text">([\s\S]*?)<\/div>/g
      : section === 'family'
        ? /<dt class="module-sub-page-parts-basic-parts-item-title">([\s\S]*?)<\/dt>/g
        : /<dt class="faq-q accordion-ttl"[^>]*>[\s\S]*?<span class="q-body">([\s\S]*?)<\/span>\s*<\/dt>/g
  const out: ThirdItem[] = Array.from(html.matchAll(pattern), ([, raw], i) => {
    const position = i + 1
    const key = section === 'family' ? raw.match(/<a id="([\w-]+)"/)?.[1] : undefined
    if (section === 'family' && !key) throw Error('家事事件のページ内位置が確認できません。')
    const question = clean(section === 'tax' ? raw.replace(/^[０-９0-9]+[\s　]+/u, '') : raw)
    return {
      id: section + '-' + position,
      section,
      owner,
      url: key ? url + '#' + key : url,
      position,
      question,
    }
  })
  if (out.length !== { tax: 49, family: 252, privacy: 8 }[section])
    throw Error('質問件数が変わりました。' + section)
  return out
}
export function roadArchive(pool: Sample[]): ThirdItem[] {
  return pool
    .filter((row) => {
      const url = new URL(row.url)
      return url.hostname === 'www.mlit.go.jp' && url.pathname.startsWith('/road/soudan/')
    })
    .sort((a, b) => a.line - b.line)
    .map(({ url, line, question, owner }) => ({
      id: 'road-' + line,
      section: 'road',
      position: line,
      owner,
      url,
      question,
    }))
}
export type Prior = { url: string; question: string }
type Bucket =
  | 'length'
  | 'prior-page'
  | 'reference-page'
  | 'prior-text'
  | 'internal-text'
  | 'within-third'
  | 'selected'
const key = (url: string) => pageKey(new URL(url))
export function bank(items: string[]) {
  const all = new Set(items.map(skeleton))
  const features = [...all].map(grams)
  return {
    contains: (s: string, g: Set<string>) => all.has(s) || features.some((p) => nearDuplicate(p, g)),
    add(s: string, g: Set<string>) {
      all.add(s)
      features.push(g)
    },
  }
}
export function thirdSample(entries: ThirdItem[], earlier: Prior[], examples: string[], sources: string[]) {
  const previous = new Set(earlier.map((r) => key(r.url)))
  const references = new Set(sources.map(key))
  const prior = bank(earlier.map((r) => r.question))
  const internal = bank(examples)
  const selected = bank([])
  const rows: ThirdItem[] = []
  function reason(row: ThirdItem): Bucket {
    const text = skeleton(row.question)
    if (text.length < plan.minSkeleton || row.question.length > plan.maxLength) return 'length'
    const url = key(row.url)
    if (previous.has(url)) return 'prior-page'
    if (references.has(url)) return 'reference-page'
    const g = grams(text)
    if (prior.contains(text, g)) return 'prior-text'
    if (internal.contains(text, g)) return 'internal-text'
    if (selected.contains(text, g)) return 'within-third'
    selected.add(text, g)
    return 'selected'
  }
  if (new Set(entries.map((x) => x.id)).size !== entries.length) throw Error('出典の行が重複しています。')
  const grouped = thirdSections.map((section) => {
    const records = entries
      .filter((e) => e.section === section)
      .map((row) => {
        const status = reason(row)
        if (status === 'selected') rows.push(row)
        const { question, ...location } = row
        return { ...location, status, length: question.length, sha256: digest(question) }
      })
    const selected = records.filter((r) => r.status === 'selected').length
    return { section, total: records.length, selected, sha256: digest(JSON.stringify(records)), records }
  })
  return {
    rows,
    manifest: {
      format: 'jp-law-ask-third-sample/v1',
      protocol: thirdProtocol,
      candidate: plan.candidate,
      comparison: {
        prior: earlier.length,
        pages: previous.size,
        references: references.size,
        examples: examples.length,
      },
      groups: grouped,
    },
  }
}
