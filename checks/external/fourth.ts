import { digest, grams, pageKey, skeleton, nearDuplicate } from './sampling.ts'
import { type Prior } from './third.ts'
import plan from './fourth-plan.json' with { type: 'json' }

function clean(text: string) {
  const question = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
  if (!question || /[<>]|&(?:\w+|#\w+);/i.test(question)) throw Error('質問が空欄か、文字参照が未処理です。')
  return question
}

function bank(items: string[]) {
  const seen = new Map([...new Set(items.map(skeleton))].map((s) => [s, grams(s)]))
  return {
    contains(s: string, g: Set<string>) {
      if (seen.has(s)) return true
      for (const prior of seen.values()) if (nearDuplicate(prior, g)) return true
      return false
    },
    add(s: string, g: Set<string>) {
      seen.set(s, g)
    },
  }
}
export const fourthProtocol = 'df40b5b1d496beadda8e1f3f249a0434ecbdaaa2'
export const fourthSections = ['labour', 'city', 'cycle', 'police', 'quiz'] as const
export type FourthSection = (typeof fourthSections)[number]
export type FourthEntry = Prior & {
  section: FourthSection
  id: string
  owner: string
  position: number
  listing: string
  traffic: boolean
}
export const fourthSource = (section: FourthSection) => plan.sources.find((x) => x.id === section)!

// Never follow arbitrary hyperlinks from an index. Only recurse into
// municipal FAQ directory pages inside the agreed tree, never into answers.
const root = new URL(fourthSource('city').url)
const tree = new URL('./', root).pathname
export function cityPage(url: string) {
  const u = new URL(url)
  if (
    u.origin !== root.origin ||
    u.username ||
    u.password ||
    u.search ||
    u.hash ||
    !u.pathname.startsWith(tree) ||
    !/^(?:[0-9]{7}\/){0,2}index\.html$/.test(u.pathname.slice(tree.length))
  )
    throw Error('対象外の目次です。')
  return u.href
}
export function cityLinks(url: string, html: string) {
  const base = cityPage(url)
  const panel = html.split('</main>')[0].split('<!-- ▲▲▲ END box ▲▲▲ -->')
  if (panel.length !== 2 || !html.includes('</main>')) throw Error('市の索引の境界を確認してください。')
  const links = Array.from(panel[1].matchAll(/<a href="([^"]+)">([^<>]+)<\/a>/g))
  if (!links.length || links.length !== Array.from(panel[1].matchAll(/<a\b/g)).length)
    throw Error('FAQのリンク形式が変わりました。')
  return links.map(([, href, caption]) => {
    const target = new URL(href, base)
    if (target.origin !== root.origin || target.username || target.password || target.search || target.hash)
      throw Error('市のFAQ以外のリンクがあります。')
    if (target.pathname.endsWith('/index.html')) {
      if (
        new URL('./', target).pathname.split('/').length !==
          new URL('./', base).pathname.split('/').length + 1 ||
        !target.pathname.startsWith(new URL('./', base).pathname)
      )
        throw Error('市の下位分類ではありません。')
      return { url: cityPage(target.href), question: null }
    }
    if (!/^\/faq\/[a-z_]+\/(?:\d{7}\/)+\d{7}\.html$/.test(target.pathname))
      throw Error('市のFAQ記事へのリンクではありません。')
    const question = clean(
      caption.replace(/[（(]\s*FAQID[\-－ー：: ]+[\d０-９・、,～〜－\-~\s]+[）)]d?\s*$/iu, ''),
    )
    if (/FAQID/i.test(question)) throw Error('FAQ番号の形式を確認してください。')
    return { url: target.href, question }
  })
}

type PageLoader = (url: string) => Promise<string>
export async function cityEntries(read: PageLoader) {
  const src = fourthSource('city')
  const seen = new Set<string>()
  const out: FourthEntry[] = []
  async function visit(listing: string) {
    if (seen.has(listing) || seen.size >= src.directories!)
      throw Error('目次の循環、重複または件数変化があります。')
    seen.add(listing)
    const links = cityLinks(listing, await read(listing))
    for (const { url, question } of links) {
      if (question === null) await visit(url)
      else {
        const position = out.length + 1
        out.push({
          section: 'city',
          id: 'city-' + position,
          owner: src.owner,
          url,
          listing,
          position,
          question,
          traffic: false,
        })
      }
    }
  }
  await visit(src.url)
  if (out.length !== src.count || seen.size !== src.directories)
    throw Error('市の目次数または設問数が変わりました。')
  return out
}
export function fourListing(section: Exclude<FourthSection, 'city'>, html: string): FourthEntry[] {
  const src = fourthSource(section)
  const pattern =
    section === 'labour'
      ? /<a href="\/bunya\/roudoukijun\/faq_kijyunhou_(\d+)\.html">([^<>]+)<\/a>/g
      : section === 'cycle'
        ? /<span class="faq_title_text">()([^<>]+)<\/span>/g
        : section === 'police'
          ? /<h3 class="sttl02">Q(\d+)\.([^<>]+)<\/h3>/g
          : /<h2>Q(\d+)[　 ]+([^<>]+)<\/h2>/g
  if (section === 'police') {
    const contents = html.split('<h2 class="sttl01">交通安全</h2>')[1]?.split('</ul>')[0] ?? ''
    const ids = Array.from(contents.matchAll(/href="#cont(\d+)"/g), (x) => x[1])
    if (ids.join() !== '26,27,28,29,30,31,32') throw Error('交通安全の目次を確認してください。')
  }
  const entries = Array.from(html.matchAll(pattern), ([, n, raw], index) => {
    const position = n ? Number(n) : index + 1
    if (!Number.isSafeInteger(position) || position < 1 || (section !== 'labour' && position !== index + 1))
      throw Error('設問の番号が変わりました。')
    const traffic = section === 'cycle' || (section === 'police' && position >= 26 && position <= 32)
    const url =
      section === 'labour'
        ? new URL('/bunya/roudoukijun/faq_kijyunhou_' + position + '.html', src.url).href
        : src.url
    const question = clean(raw) + (section === 'quiz' ? plan.quizSuffix : '')
    return {
      section,
      id: section + '-' + position,
      owner: src.owner,
      url,
      listing: src.url,
      position,
      question,
      traffic,
    }
  })
  if (entries.length !== src.count || entries.some((r, i) => i > 0 && r.position <= entries[i - 1].position))
    throw Error('質問の件数か順序が変わりました。' + section)
  return entries
}

const key = (url: string) => pageKey(new URL(url))
export function fourthSample(
  entries: FourthEntry[],
  earlier: Prior[],
  examples: string[],
  sources: string[],
) {
  const pages = new Set(earlier.map((r) => key(r.url)))
  const refs = new Set(sources.map(key))
  const prior = bank(earlier.map((r) => r.question))
  const internal = bank(examples)
  const taken = bank([])
  const rows: FourthEntry[] = []
  function reason(row: FourthEntry) {
    const text = skeleton(row.question)
    if (text.length < plan.minSkeleton || row.question.length > plan.maxLength) return 'length'
    if (pages.has(key(row.url))) return 'prior-page'
    if (refs.has(key(row.url))) return 'reference-page'
    const g = grams(text)
    if (prior.contains(text, g)) return 'prior-text'
    if (internal.contains(text, g)) return 'internal-text'
    if (taken.contains(text, g)) return 'within-fourth'
    taken.add(text, g)
    return 'selected'
  }
  if (new Set(entries.map((x) => x.id)).size !== entries.length) throw Error('設問IDに重複があります。')
  const groups = fourthSections.map((section) => {
    const records = entries
      .filter((r) => r.section === section)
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
      format: 'jp-law-ask-fourth-sample/v1',
      protocol: fourthProtocol,
      candidate: plan.candidate,
      comparison: {
        prior: earlier.length,
        pages: pages.size,
        examples: examples.length,
        references: refs.size,
      },
      groups,
    },
  }
}
