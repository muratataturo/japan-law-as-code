import plan from './sixth-plan.json' with { type: 'json' }
import { digest, grams, nearDuplicate, pageKey, skeleton } from './sampling.ts'
import type { Prior } from './third.ts'

type Entry6 = Prior & {
  id: string
  section: string
  owner: string
  listing: string
  position: number
  page?: number
  road: boolean
}

type Word = { x: number; y: number; h: number; text: string }

// Coordinate ranges are specific to the seven pinned documents. Read the
// numbered cells only. Skip headers, answers, furigana and illustration labels.
function pdfQuestions(id: string, xml: string, count: number, pages: number) {
  const contents = [...xml.matchAll(/<page [^>]+>([\s\S]*?)<\/page>/g)]
  if (contents.length !== pages) throw Error(id + ' の設問ページ数が変わりました。')
  const rows: { text: string; page: number }[] = []
  for (const [i, content] of contents.entries()) {
    const words: Word[] = [
      ...content[1].matchAll(
        /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="[\d.]+" yMax="([\d.]+)">([^<>]+)<\/word>/g,
      ),
    ]
      .map(([, x, y, y2, t]) => ({
        x: Number(x),
        y: Number(y),
        h: Number(y2) - Number(y),
        text: t.replaceAll('&quot;', '"').replaceAll('&apos;', "'").replaceAll('&amp;', '&'),
      }))
      .sort((a, b) => Math.round(a.y) - Math.round(b.y) || a.x - b.x)
    const hyogo = id === 'hyogo'
    const saitama = id === 'saitama'
    const tottori = id === 'tottori'
    const ishTable = id === 'ish3' || id === 'ish4'
    const column = saitama ? 104 : ishTable ? 60 : 76
    const header = (w: Word) =>
      w.text.normalize('NFKC').match(ishTable || tottori ? /^問(\d+)$/ : /^(\d+)$/)?.[1]
    const numbers = words.filter((w) => w.x < column && w.h > 7 && header(w))
    if (numbers.length !== (hyogo ? (i ? 16 : 14) : tottori ? (i ? 13 : 12) : count))
      throw Error(id + ' の問題番号が変わりました。')
    const body = words.filter(({ h, x, y, text }) => {
      if (x < column || h <= 7) return false
      if (hyogo) return y >= numbers[0].y - 3
      if (tottori) return y > 116 && x < 477
      if (saitama) return y > 165 && y < 746
      if (ishTable) return y > 97 && y < 730 && x < 465
      return y > 90 && y < 703 && !/^図[１２３４1-4]/.test(text)
    })
    // The first item in the fourth sheet spans five lines. Its last line
    // extends below the midpoint of the first two number labels.
    const boundary = (n: number) => {
      if (n === 0) return -Infinity
      if (n === numbers.length) return Infinity
      if (id === 'ish4' && n === 1) return 185
      if (saitama || ishTable || tottori) return (numbers[n - 1].y + numbers[n].y) / 2
      return numbers[n].y - 3
    }
    for (const [j, number] of numbers.entries()) {
      const pos = rows.length + 1
      if (Number(header(number)) !== pos) throw Error(id + ' の番号が不連続です。' + pos)
      const text = body
        .filter((w) => w.y >= boundary(j) && w.y < boundary(j + 1))
        .map((w) => w.text)
        .join('')
      rows.push({ page: i + 1, text })
    }
  }
  return rows
}

export function sixthListing(section: string, raw: string): Entry6[] {
  const s = plan.sources.find((s) => s.id === section)
  if (!s) throw Error('第6回にない取得元です。')
  const { url, owner, pages } = s
  const rows: Entry6[] = []
  const add = (text: string, position: number, address = url, page?: number) => {
    const clean = text.replace(/[\s\u200b]+/gu, '')
    if (
      !clean ||
      /[<>\uFFFD]|&(?:\w+|#\w+);/.test(clean) ||
      position !== rows.length + 1 ||
      new URL(address).origin !== new URL(url).origin
    )
      throw Error(section + ' の番号、文字列またはURLが変わりました。' + position)
    rows.push({
      id: section + '-' + position,
      section,
      position,
      owner,
      listing: s.listing ?? url,
      url: address,
      ...(page ? { page } : {}),
      road: !!pages,
      question: clean + (pages ? plan.suffix : ''),
    })
  }
  if (pages) {
    for (const { text, page } of pdfQuestions(section, raw, s.count, pages))
      add(text, rows.length + 1, url + '#page=' + page, page)
  } else if (section === 'labor') {
    const matches = [...raw.matchAll(/<a href="([^"]*#qa(\d+))"[^>]*>([^<>]+)<\/a>/gi)]
    const last = matches.pop()
    if (!last || last[2] !== '43' || last[3] !== 'Q43') throw Error('末尾の参照が変わりました。')
    for (const [, href, num, q] of matches) add(q, Number(num), new URL(href, url).href)
  } else if (section === 'tax') {
    // One Q marker and its question occupy two consecutive strong tags.
    for (const [, q] of raw.matchAll(/<strong[^>]*>\s*Q：(?:<\/strong><strong>)?([^<>]+)<\/strong>/g))
      add(q, rows.length + 1)
  } else if (section === 'benefit') {
    for (const [, num, q] of raw.matchAll(/<h3>質問([0-9]+)　([^<]+)<\/h3>/g)) add(q, Number(num))
  }
  if (rows.length !== s.count) throw Error(section + ' の件数が変わりました。' + rows.length)
  return rows
}

function forms(q: string) {
  const plain = q.endsWith(plan.suffix) ? q.slice(0, -plan.suffix.length) : q
  return [...new Set([skeleton(plain), skeleton(q)])]
}
export function bank(texts: string[]) {
  const seen = new Set<string>()
  const index = new Map<string, Set<string>[]>()
  function add(q: string) {
    for (const s of forms(q)) {
      if (seen.has(s)) continue
      seen.add(s)
      const g = grams(s)
      for (const t of g) {
        if (!index.has(t)) index.set(t, [])
        index.get(t)!.push(g)
      }
    }
  }
  for (const q of texts) add(q)
  function contains(q: string) {
    for (const s of forms(q)) {
      if (seen.has(s)) return true
      const g = grams(s)
      // Jaccard >= 4/5 implies at most floor(|g|/5) missing trigrams.
      // At least one of these rare trigrams must match. Still run the
      // original exact comparison on every potential match.
      const probes = [...g]
        .map((t) => index.get(t) ?? [])
        .sort((a, b) => a.length - b.length)
        .slice(0, Math.floor(g.size / 5) + 1)
      const checked = new Set<Set<string>>()
      for (const list of probes)
        for (const other of list) {
          if (checked.has(other)) continue
          if (nearDuplicate(other, g)) return true
          checked.add(other)
        }
    }
    return false
  }
  return { add, contains }
}
const key = (u: string) => pageKey(new URL(u))

export function sampleSixth(
  entries: Entry6[],
  prior: (Prior & { listing?: string })[],
  examples: string[],
  sources: string[],
) {
  const seen = new Set(prior.flatMap((x) => [key(x.url), key(x.listing ?? x.url)]))
  const refs = new Set(sources.map(key))
  const historic = bank(prior.map((x) => x.question)),
    internal = bank(examples),
    used = bank([])
  function reason(r: Entry6) {
    if (plan.needsImage.includes(r.id)) return 'image'
    if (forms(r.question)[0].length < plan.minSkeleton || r.question.length > plan.maxLength) return 'length'
    const addresses = [key(r.url), key(r.listing)]
    if (addresses.some((x) => seen.has(x))) return 'prior-page'
    if (addresses.some((x) => refs.has(x))) return 'reference-page'
    if (historic.contains(r.question)) return 'prior-text'
    if (internal.contains(r.question)) return 'internal-text'
    if (used.contains(r.question)) return 'within-sixth'
    used.add(r.question)
    return 'selected'
  }
  const rows: Entry6[] = []
  const records = entries.map((entry) => {
    const { question, ...location } = entry
    const status = reason(entry)
    if (status === 'selected') rows.push(entry)
    return { ...location, status, length: question.length, sha256: digest(question) }
  })
  if (new Set(records.map((r) => r.id)).size !== entries.length) throw Error('第6回に重複したIDがあります。')
  const groups = plan.sources.map(({ id: section }) => {
    const group = records.filter((r) => r.section === section)
    return {
      section,
      total: group.length,
      selected: group.filter((r) => r.status === 'selected').length,
      sha256: digest(JSON.stringify(group)),
    }
  })
  return { rows, records, groups }
}
