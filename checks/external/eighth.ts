import assert from 'node:assert/strict'
import { digest, pageKey, skeleton } from './sampling.ts'
import { textBank } from './text-bank.ts'
import type { Prior } from './third.ts'
import plan from './eighth-plan.json' with { type: 'json' }

export type Split8 = 'audit' | 'confirm'
export type Corpus8 = 'work' | 'life' | 'road'
export type Entry8 = Prior & {
  id: string
  section: string
  group: Corpus8
  split: Split8
  position: number
  listing: string
  owner: string
}

// Match the visible question marker before removing spaces. The first number
// in the actual question can be adjacent to a list number in the cleaned text.
const headers: Record<string, [string, RegExp]> = {
  daito: ['h3', /^Q[:：]/],
  ichihara: ['h2', /^Q\d+\./],
  fukui: ['h3', /^Q\d+\s/],
  sode: ['h3', /^Q．?/],
  itoi: ['h3', /^\d+．/],
  koto: ['h4', /^\d+\.\s*Q：/],
  shimo: ['h4', /^\d+\s/],
  house: ['h4', /^Q\d+:/],
  cool: ['h4', /^Q\d+\s/],
  jonan: ['h2', /^Q\d+\s/],
  ogaki: ['h2', /^Q\d+：/],
  hitachi: ['h2', /^質問\s/],
  cycleH: ['h2', /^Ｑ[0-9０-９]+\s*：/],
  cycleY: ['h3', /^Q．/],
  parkI: ['p', /^問[0-9０-９]+\s/],
  parkG: ['h3', /^問\d+\./],
  garage: ['h2', /^[QＱ][0-9０-９]+\s/],
  akita: ['h4', /^[QＱ][0-9０-９]+\s/],
}

const visible = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replace(/[\s\u200b]+/gu, ' ')
    .trim()
export function eighthListing(section: string, raw: string): Entry8[] {
  const spec = plan.sources.find((s) => s.id === section)
  assert(
    spec && ['work', 'life', 'road'].includes(spec.group) && ['audit', 'confirm'].includes(spec.split),
    '第8回の計画外の資料です。',
  )
  const { group, split, url: listing, owner, count } = spec
  const html = raw.replace(/<!--[\s\S]*?-->|<(?:script|style)\b[\s\S]*?<\/(?:script|style)>/gi, '')
  const rows: Entry8[] = []
  function add(text: string, href = listing) {
    const position = rows.length + 1,
      id = section + '-' + position
    const address = new URL(href, listing)
    assert.equal(address.origin, new URL(listing).origin, id)
    const question = text.replace(/\s+/gu, '')
    assert(
      question && !/[<>�]|&(?:#?\w+);|[AＡ][）：]|^(?:[AＡ][.\d]|回答|答え)|[(（]PDF[:：／/]/u.test(question),
      id + ' の質問欄に異常があります。',
    )
    rows.push({
      id,
      section,
      group: group as Corpus8,
      split: split as Split8,
      position,
      listing,
      owner,
      url: address.href,
      question,
    })
  }
  if (section === 'kana' || section === 'miyagi') {
    for (const [, href, label] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      if (
        section === 'kana' &&
        /^(?:https?:\/\/www\.pref\.kanagawa\.jp)?\/documents\/\d+\/[\w.-]+\.pdf$/.test(href)
      )
        add(visible(label), href.replace(/^http:/, 'https:'))
      if (section === 'miyagi' && /^\/site\/soudannqa\/[\w-]+\.html$/.test(href)) add(visible(label), href)
    }
  } else if (section === 'suwa' || section === 'shunan') {
    const [lead, answer] = section === 'suwa' ? ['Ｑ ', ' Ａ '] : ['Q）', ' A）']
    for (const [, raw] of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
      const p = visible(raw)
      if (!p.startsWith(lead)) continue
      const parts = p.slice(lead.length).split(answer)
      assert.equal(parts.length, 2, '回答と分離できません。' + section + '-' + (rows.length + 1))
      add(parts[0])
    }
  } else if (section === 'bunkyo') {
    for (const [, label, block] of html.matchAll(
      /<h3\b[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)<h4\b[^>]*>回答<\/h4>/gi,
    )) {
      assert.equal(visible(label), '質問')
      assert(!/<h[2-6]\b/i.test(block))
      add(visible(block))
    }
  } else if (section === 'nagoya') {
    const article = html.match(/<h1>道路のQ＆A<\/h1>([\s\S]*?)<\/article>/)?.[1]
    assert(article, '名古屋市の案内本文がありません。')
    for (const [, text] of article.matchAll(/<h2>([^<>]+)<\/h2>/gi)) add(visible(text))
  } else {
    assert(Object.hasOwn(headers, section))
    const [tag, pattern] = headers[section]
    for (const [, part] of html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi'))) {
      const text = visible(part)
      if (pattern.test(text)) add(text.replace(pattern, ''))
    }
  }
  assert.equal(rows.length, count, section + ' の項目数に差があります。' + rows.length)
  return rows
}

export function sampleEighth(
  entries: Entry8[],
  previous: (Prior & { listing?: string })[],
  examples: string[],
  sources: string[],
) {
  const key = (u: string) => pageKey(new URL(u))
  const pages = new Set(previous.flatMap((x) => [key(x.url), key(x.listing ?? x.url)]))
  const refs = new Set(sources.map(key))
  const bank = (rows: string[]) => textBank(rows, plan.suffix)
  const old = bank(previous.map((r) => r.question)),
    internal = bank(examples),
    used = bank([])
  function decide({ question, listing, url }: Entry8) {
    if (skeleton(question).length < plan.minSkeleton || question.length > plan.maxLength) return 'length'
    const links = [key(listing), key(url)]
    if (links.some((u) => pages.has(u))) return 'prior-page'
    if (links.some((u) => refs.has(u))) return 'reference-page'
    if (old.contains(question)) return 'prior-text'
    if (internal.contains(question)) return 'internal-text'
    if (used.contains(question)) return 'within-eighth'
    used.add(question)
    return 'selected'
  }
  const records = entries.map((row) => {
    const { question, ...meta } = row
    return { ...meta, status: decide(row), length: question.length, sha256: digest(question) }
  })
  assert.equal(new Set(records.map((r) => r.id)).size, records.length)
  const groups = plan.sources.map(({ id: section, split }) => {
    const rows = records.filter((r) => r.section === section)
    return {
      section,
      split,
      total: rows.length,
      selected: rows.filter((r) => r.status === 'selected').length,
      sha256: digest(JSON.stringify(rows)),
    }
  })
  return { records, groups }
}
