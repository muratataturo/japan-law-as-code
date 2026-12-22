import assert from 'node:assert/strict'
import plan from './seventh-plan.json' with { type: 'json' }
import { textBank } from './text-bank.ts'
import { digest, pageKey, skeleton } from './sampling.ts'
import type { Prior } from './third.ts'

type Group7 = 'work' | 'life' | 'road'
export type Entry7 = Prior & {
  id: string
  section: string
  group: Group7
  position: number
  listing: string
  owner: string
  page?: number
}
const strip = (s: string) =>
  s
    .replace(/<!--[\s\S]*?-->|<[^>]+>|&nbsp;|[\s\u200b]+/gi, '')
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
const captions: Record<string, [string, RegExp]> = {
  cityF: ['h2', /^Q(\d+)[.．](.+)$/],
  cityY: ['p', /^Q(\d+)．(.+?)(?:A\1．.+)?$/],
  nursingS: ['h2', /^Ｑ：()(.+)$/],
  contract: ['p', /^Q[1-3]?()(.+)$/],
  driveY: ['h2', /^Q()(.+)$/],
  gifu: ['h2', /^(\d+)\.(.+)$/],
  sanroad: ['h4', /^Ｑ(\d+)：(.+)$/],
  tokyo: ['h4', /^()(.+)$/],
  shimane: ['p', /^Q[:：]()(.+)$/],
  oki: ['h2', /^Q()(.+)$/],
  shiga: ['h2', /^Q-(\d+)_(.+)$/],
  tochi: ['h4', /^Q(\d+)[.．](.+)$/],
  sai: ['h3', /^Q(\d+)(.+)$/],
}

// Read only the numbered links, headings or question blocks in the fixed
// 19 sources. Titles, names and navigation outside those blocks are not hints.
export function seventhListing(section: string, raw: string): Entry7[] {
  const s = plan.sources.find((x) => x.id === section)
  assert(s && ['life', 'work', 'road'].includes(s.group), '計画外の資料です。')
  const { url, owner, count, group } = s
  const rows: Entry7[] = []
  const add = (input: string, n = rows.length + 1, href = url, page?: number) => {
    const address = new URL(href, url)
    const clean = strip(input)
    assert(
      clean &&
        !/[<>\uFFFD]|&(?:\w+|#\w+);|(?:^|[。？?])(?:[AＡ][0-9]*[.．：:]|回答\d)|\(PDF\//.test(clean) &&
        n === rows.length + 1 &&
        address.origin === new URL(url).origin,
      section + ' の設問、番号または掲載位置に異常があります。' + n,
    )
    rows.push({
      id: section + '-' + n,
      section,
      group: group as Group7,
      position: n,
      owner,
      listing: url,
      url: address.href,
      ...(page ? { page } : {}),
      question: clean + (section === 'hyo' ? plan.suffix : ''),
    })
  }
  if (s.pages) {
    const pages = raw.replace(/\f\s*$/, '').split('\f')
    assert.equal(pages.length, s.pages, section)
    for (const [i, text] of pages.entries()) {
      if (section === 'hyo') {
        const numbered = text.split(/^(?=[\d０-９]+[ \t]+)/m).filter((line) => /^[\d０-９]+[ \t]/.test(line))
        for (const item of numbered) {
          const [, n, q] = item.match(/^([\d０-９]+)[ \t]+([\s\S]+)$/)!
          add(q, Number(n.normalize('NFKC')), '#page=1', 1)
        }
      } else {
        assert.equal(section, 'nursing')
        for (const [, q] of text.matchAll(/^Q[ \t]+([\s\S]*?)^A[ \t]+/gm))
          add(q, rows.length + 1, '#page=' + (i + 1), i + 1)
      }
    }
  } else if (section === 'hiro') {
    const area = raw.slice(raw.indexOf('<h3>1．'), raw.indexOf('<h2>個別'))
    assert.equal([...area.matchAll(/<h3>/g)].length, 13)
    for (const [, href, q] of area.matchAll(/<li>\s*(?:（参考）)?<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g))
      add(q, rows.length + 1, href)
  } else if (section === 'tokyoAcc') {
    const area = raw.slice(raw.indexOf('■詳細版'))
    for (const [, href, q] of area.matchAll(/(?:\d+-\d+|9)．\s*<a href="([^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/g))
      add(q, rows.length + 1, href)
  } else if (section === 'cityT') {
    for (const [, anchor, n, q] of raw.matchAll(/<h3 id="(\w+)">質問(\d+)<\/h3>([\s\S]*?)<h3>回答\2<\/h3>/g))
      add(q, Number(n), '#' + anchor)
  } else if (section === 'osakaIndex') {
    for (const [, href, n, q] of raw.matchAll(/<a href="([^"]+)"[^>]*>質問(\d+)：([\s\S]*?)<\/a>/g))
      add(q.replace(/（[ぁ-んー]+）/g, ''), Number(n) - 28, href)
  } else {
    const [tag, pattern] = captions[section]
    for (const [, attrs, body] of raw.matchAll(
      new RegExp('<' + tag + '\\b([^>]*)>([\\s\\S]*?)</' + tag + '>', 'gi'),
    )) {
      const blocks = section === 'sanroad' ? strip(body).split(/(?=Ｑ\d+：)/) : [strip(body)]
      for (const text of blocks) {
        const match = text.match(pattern)
        if (!match) continue
        const [, n, q] = match
        const anchor = (attrs + ' ' + body).match(/\bid="([-\w]+)"/)?.[1]
        add(q, Number(n) || rows.length + 1, anchor ? '#' + anchor : url)
      }
    }
  }
  assert.equal(rows.length, count, section + ' の設問数が変わりました。' + rows.length)
  return rows
}

export function sampleSeventh(
  entries: Entry7[],
  prior: (Prior & { listing?: string })[],
  examples: string[],
  sources: string[],
) {
  const key = (value: string) => pageKey(new URL(value))
  const seen = new Set(prior.flatMap((r) => [key(r.url), key(r.listing ?? r.url)]))
  const refs = new Set(sources.map(key))
  const bank = (texts: string[]) => textBank(texts, plan.suffix)
  const old = bank(prior.map((r) => r.question)),
    internal = bank(examples),
    used = bank([])
  function reason(row: Entry7) {
    const q = row.question,
      plain = q.endsWith(plan.suffix) ? q.slice(0, -plan.suffix.length) : q
    if (plan.needsImage.includes(row.id)) return 'image'
    if (skeleton(plain).length < plan.minSkeleton || q.length > plan.maxLength) return 'length'
    const addresses = [key(row.url), key(row.listing)]
    if (addresses.some((u) => seen.has(u))) return 'prior-page'
    if (addresses.some((u) => refs.has(u))) return 'reference-page'
    if (old.contains(q)) return 'prior-text'
    if (internal.contains(q)) return 'internal-text'
    if (used.contains(q)) return 'within-seventh'
    used.add(q)
    return 'selected'
  }
  const records = entries.map((row) => {
    const { question, ...source } = row
    return { ...source, status: reason(row), length: question.length, sha256: digest(question) }
  })
  assert.equal(new Set(records.map((r) => r.id)).size, records.length)
  const groups = plan.sources.map(({ id: section }) => {
    const rows = records.filter((r) => r.section === section)
    return {
      section,
      total: rows.length,
      selected: rows.filter((r) => r.status === 'selected').length,
      sha256: digest(JSON.stringify(rows)),
    }
  })
  return { records, groups }
}
