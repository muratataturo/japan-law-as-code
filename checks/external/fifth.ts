import plan from './fifth-plan.json' with { type: 'json' }
import { digest, grams, nearDuplicate, pageKey, skeleton } from './sampling.ts'
import type { Prior } from './third.ts'

export const fifthSections = ['saitama', 'labor', 'care', 'junior', 'teen', 'adult', 'hokkaido'] as const
export type Section5 = (typeof fifthSections)[number]
export type Entry5 = Prior & {
  id: string
  section: Section5
  listing: string
  owner: string
  position: number
  road: boolean
}

const clean = (raw: string) => {
  const text = raw
    .replace(/<br\s*\/?>|&nbsp;|\s+/giu, ' ')
    .replace(/ +/g, ' ')
    .trim()
  if (!text || /[<>]|&(?:\w+|#\w+);/i.test(text))
    throw Error('質問欄に空欄・未処理のタグや文字参照があります。')
  return text
}

export function fifthListing(section: Section5, pages: ReadonlyMap<string, string>): Entry5[] {
  const s = plan.sources.find((r) => r.id === section)!
  const read = (url: string) => {
    const body = pages.get(url)
    if (!body) throw Error('原本がありません。' + section)
    return body
  }
  const rows: Entry5[] = []
  const road = plan.road.includes(section)
  function add(text: string, n: number, listing = s.url, url = listing) {
    if (n !== rows.length + 1) throw Error('出題順が異なります。' + section)
    const statement = clean(text)
    const open = (section === 'hokkaido' && n === 4) || (section === 'adult' && n === 5)
    if (open && !statement.includes('標識')) throw Error('標識の記述問題が異なります。')
    const question = statement + (road && !open ? plan.suffix : '')
    rows.push({ section, owner: s.owner, id: section + '-' + n, position: n, road, question, url, listing })
  }
  if (section === 'hokkaido') {
    for (let i = 1; i <= s.count; i++) {
      const url = s.url.replace('{n}', String(i))
      const matches = [...read(url).matchAll(/第([0-9０-９]+)問[ 　]+([\s\S]*?)<\/font>/g)]
      if (matches.length !== 1) throw Error('北海道の問題欄を確認してください。' + i)
      const [, number, body] = matches[0]
      add(body.replace(/^&#9312;\s*/u, ''), Number(number.normalize('NFKC')), url)
    }
  } else {
    const html = read(s.url)
    if (section === 'saitama') {
      const matches = html.matchAll(/<h2 class="ttl_type1_link"><a href="([^"]+)">([^<>]+)<\/a><\/h2>/g)
      for (const [, path, body] of matches) {
        if (!/^\/001\/153\/004\/002\/001\/002\/p\d{6}\.html$/.test(path))
          throw Error('税の質問へのリンクを確認してください。')
        add(body, rows.length + 1, s.url, new URL(path, s.url).href)
      }
    } else if (section === 'labor') {
      for (const [, n, body] of html.matchAll(
        /<img alt="問(\d+)"[^>]*>\s*<strong>([^<>]+)<\/strong>\s*<\/p>/g,
      ))
        add(body, +n)
    } else if (section === 'care') {
      for (const [, n, body] of html.matchAll(
        /<span class="check__q-num">Q(\d+)<\/span>\s*<span class="check__q-text">([\s\S]*?)<\/span>/g,
      ))
        add(body, +n)
    } else {
      const prefix = { junior: 'k', teen: 'ck', adult: 'o' }[section]
      const matches = html.matchAll(
        /<h3><a id="kotsu_q_([a-z]+)(\d+)">問題(\d+)<\/a><\/h3>\s*([\s\S]*?)<div class="articleall2">/g,
      )
      for (const [, p, n, printed, body] of matches) {
        if (p !== prefix || n !== printed) throw Error('伊勢市の問題番号が一致しません。')
        const text = body
          .replace(/<p class="image(?:right|center)"><img [^>]+><\/p>/g, '')
          .replace(/<\/?p>/g, ' ')
          .trim()
          .replace(
            /(?:答えを「○」か「&times;」で選んでね！|「[○〇]」か「&times;」かを決めてから(?:「答え」|答え)を確認してください[！。])$/u,
            '',
          )
        add(text, +n, s.url, s.url + '#kotsu_q_' + p + n)
      }
    }
  }
  if (rows.length !== s.count) throw Error(section + ' の件数が変わりました。' + rows.length)
  return rows
}

function forms(q: string) {
  const plain = q.endsWith(plan.suffix) ? q.slice(0, -plan.suffix.length) : q
  return [...new Set([skeleton(plain), skeleton(q)])]
}
function bank(texts: string[]) {
  const set = new Map<string, Set<string>>()
  function add(q: string) {
    for (const s of forms(q)) set.set(s, grams(s))
  }
  for (const q of texts) add(q)
  function contains(q: string) {
    for (const s of forms(q)) {
      if (set.has(s)) return true
      const g = grams(s)
      for (const prior of set.values()) if (nearDuplicate(prior, g)) return true
    }
    return false
  }
  return { add, contains }
}
const key = (u: string) => pageKey(new URL(u))
export function sampleFifth(
  entries: Entry5[],
  prior: (Prior & { listing?: string })[],
  examples: string[],
  sources: string[],
) {
  const seen = new Set(prior.flatMap((x) => [key(x.url), key(x.listing ?? x.url)]))
  const refs = new Set(sources.map(key))
  const historic = bank(prior.map((x) => x.question)),
    internal = bank(examples),
    used = bank([])
  function reason(r: Entry5) {
    if (forms(r.question)[0].length < plan.minSkeleton || r.question.length > plan.maxLength) return 'length'
    const addresses = [key(r.url), key(r.listing)]
    if (addresses.some((x) => seen.has(x))) return 'prior-page'
    if (addresses.some((x) => refs.has(x))) return 'reference-page'
    if (historic.contains(r.question)) return 'prior-text'
    if (internal.contains(r.question)) return 'internal-text'
    if (used.contains(r.question)) return 'within-fifth'
    used.add(r.question)
    return 'selected'
  }
  const rows: Entry5[] = []
  const records = entries.map((entry) => {
    const { question, ...location } = entry
    const status = reason(entry)
    if (status === 'selected') rows.push(entry)
    return { ...location, status, length: question.length, sha256: digest(question) }
  })
  if (new Set(records.map((r) => r.id)).size !== entries.length) throw Error('第5回に重複したIDがあります。')
  const groups = fifthSections.map((section) => {
    const group = records.filter((x) => x.section === section)
    return {
      section,
      total: group.length,
      selected: group.filter((x) => x.status === 'selected').length,
      sha256: digest(JSON.stringify(group)),
    }
  })
  return { rows, records, groups }
}
