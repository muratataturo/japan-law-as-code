import assert from 'node:assert/strict'
import { digest, pageKey, skeleton } from './sampling.ts'
import { textBank } from './text-bank.ts'
import policy from './ninth-policy.json' with { type: 'json' }
import sources from './ninth-sources.json' with { type: 'json' }

export const protocol9 = '0fa601b71bd057eef0a590c3df466ea3b31bf5e8'
export type Group9 = 'road' | 'work' | 'tax' | 'home' | 'consumer'
export type Side9 = 'first' | 'reserve'
export type Source9 = (typeof sources)[number]
export type Entry9 = {
  section: string
  id: string
  position: number
  group: Group9
  side: Side9
  question: string
}
export type History9 = {
  history: { question: string; url: string; listing?: string }[]
  examples: string[]
  literals: string[]
  sources: string[]
}

const headers: Record<string, RegExp> = {
  multi: /^[QＱ][0-9０-９]+(?:[-－][0-9０-９]+)?\s/u,
  labelnum: /^質問[0-9０-９]+[:：]/u,
  qcolon: /^[QＱ][:：]/u,
  q: /^[QＱ]\s/u,
  numspace: /^[QＱ][0-9０-９]+\s/u,
  ask: /^問[0-9０-９]+[:：]/u,
  qdot: /^[QＱ][0-9０-９]+[.．]/u,
  numcolon: /^[QＱ][0-9０-９]+[:：]/u,
  dash: /^[0-9０-９]+[-－ー][0-9０-９]+\s/u,
  label: /^質問\s/u,
  dot: /^[QＱ][.．]/u,
  series: /^[QＱ][0-9０-９]+[-－][0-9０-９]+[.．:：]/u,
  mark: /^(?=.+[?？]$)/u,
  ends: /^(?=.+[?？。]$)/u,
  full: /^(?=.+。$)/u,
  bullet: /^(?:【相談】\s*)?○/u,
  optional: /^[QＱ](?:[0-9０-９]+|\s)/u,
  num: /^[QＱ][0-9０-９]+/u,
}
export function checkPlan9() {
  const publishers = new Map<string, string>(),
    urls = new Set<string>(),
    ids = new Set<string>()
  for (const s of sources) {
    assert(policy.groups.includes(s.group) && policy.sides.includes(s.side))
    const key = pageKey(new URL(s.url))
    assert(/^https:\/\/[a-z0-9.-]+\.jp\//.test(s.url) && !urls.has(key))
    assert(/^[a-z]+$/.test(s.id) && !ids.has(s.id))
    assert(!publishers.has(s.owner) || publishers.get(s.owner) === s.side, '発行元を分けます。' + s.id)
    assert(Object.hasOwn(headers, s.rule) && /^(h[234]|h4\|h5|td|dt|p)$/.test(s.tag))
    urls.add(key)
    ids.add(s.id)
    publishers.set(s.owner, s.side)
  }
  for (const group of policy.groups)
    for (const side of policy.sides) {
      const n = sources.filter((s) => s.group === group && s.side === side).length
      assert(n >= policy.minSources && n <= policy.maxSources)
    }
}

// Source-specific markers are recognized before whitespace is collapsed.
// Never strip a number that follows the marker (e.g. an amount or a year).
export function ninthListing(s: Source9, page: string): Entry9[] {
  const entries: Entry9[] = []
  const rule = headers[s.rule]
  assert(rule && /^(h[234]|h4\|h5|td|dt|p)$/.test(s.tag))
  const html = page.replace(/<!--[\s\S]*?-->|<(?:script|style)\b[\s\S]*?<\/(?:script|style)>/gi, '')
  const tag = new RegExp('<(' + s.tag + ')\\b[^>]*>([\\s\\S]*?)<\\/\\1>', 'gi')
  for (const [, , fragment] of html.matchAll(tag)) {
    const visible = fragment
      .replace(/<[^>]+>/g, '')
      .replace(/&(?:nbsp|emsp|#160);/g, ' ')
      .replaceAll('&rarr;', '→')
      .replaceAll('&hellip;', '…')
      .replaceAll('&ldquo;', '“')
      .replaceAll('&rdquo;', '”')
      .replaceAll('&amp;', '&')
      .replaceAll('&quot;', '"')
      .replaceAll('&#39;', "'")
      .replace(/[\u200b\ufeff]/gu, '')
      .replace(/\s+/gu, ' ')
      .trim()
    if (!rule.test(visible)) continue
    const content = s.id === 'gpark' ? visible.replace(/→[^→]*（PDFファイル：\d+KB）$/u, '') : visible
    const value = content.replace(rule, '')
    for (const chunk of s.rule === 'bullet' ? value.split('○') : [value]) {
      const question = chunk.trim(),
        position = entries.length + 1,
        id = s.id + '-' + position
      assert(
        question &&
          !/[<>�]|&(?:#?\w+);|[AＡ][:：]|^(?:[AＡ][\d０-９]|回答[:：]|答え[:：])|アドバイス】|PDF|ダウンロードは|https?:\/\//u.test(
            question,
          ),
        '質問欄を確認してください。' + id,
      )
      entries.push({ id, section: s.id, group: s.group as Group9, side: s.side as Side9, position, question })
    }
  }
  assert.equal(entries.length, s.count, s.id + ' の設問数は ' + entries.length)
  return entries
}

export function select9(entries: Entry9[], past: History9) {
  const key = (url: string) => pageKey(new URL(url))
  const refs = new Set(past.sources.map(key)),
    pages = new Set(past.history.flatMap((x) => [key(x.url), key(x.listing ?? x.url)]))
  const old = textBank(
    past.history.map((x) => x.question),
    policy.suffix,
  )
  const internal = textBank([...past.examples, ...past.literals], policy.suffix),
    used = textBank([], policy.suffix)
  const links = new Map(sources.map((x) => [x.id, key(x.url)]))
  function reason({ section, question }: Entry9): string {
    const page = links.get(section)!
    if (
      Array.from(skeleton(question)).length < policy.minLength ||
      Array.from(question).length > policy.maxLength
    )
      return 'length'
    if (pages.has(page)) return 'prior-page'
    if (refs.has(page)) return 'reference-page'
    if (old.contains(question)) return 'prior-text'
    if (internal.contains(question)) return 'internal-text'
    if (used.contains(question)) return 'duplicate'
    used.add(question)
    return 'selected'
  }
  const records = entries.map((row) => {
    const { question, ...rest } = row
    return { ...rest, length: Array.from(question).length, sha256: digest(question), status: reason(row) }
  })
  assert.equal(records.length, new Set(records.map((r) => r.id)).size)
  const groups = sources.map(({ id: section, side, group }) => {
    const rows = records.filter((x) => x.section === section)
    const eligible = rows
      .filter((x) => x.status === 'selected')
      .map((r) => ({ r, rank: digest(policy.seed + '/order/' + r.sha256) }))
    eligible.sort((a, b) => (a.rank < b.rank ? -1 : a.rank > b.rank ? 1 : 0))
    for (const { r } of eligible.slice(policy.limit)) r.status = 'limit'
    return {
      section,
      side,
      group,
      total: rows.length,
      selected: Math.min(policy.limit, eligible.length),
      sha256: digest(JSON.stringify(rows)),
    }
  })
  const stats = (a: unknown[]) => ({ count: a.length, sha256: digest(JSON.stringify(a)) })
  return {
    format: 'jp-law-ask-ninth-sample/v1',
    protocol: protocol9,
    sourceDigest: digest(JSON.stringify(sources)),
    candidate: policy.candidate,
    reference: policy.reference,
    comparison: {
      history: stats(past.history),
      examples: stats(past.examples),
      literals: stats(past.literals),
      sources: stats(past.sources),
    },
    groups,
    records,
  }
}
export type Sample9 = ReturnType<typeof select9>
