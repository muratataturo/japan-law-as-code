import { digest, grams, nearDuplicate, pageKey, skeleton, type Sample } from './sampling.ts'

// These pages are selected in full, before labelling. Never use the answers,
// a prediction, ranks from the app or statutory citations to sample questions.
export const secondSources = [
  ...[3, 3, 2, 5, 3, 1, 1, 2, 3].map((size, i) => ({
    key: 'work' + (i + 1),
    owner: '栃木労働局',
    size,
    section: 'work' as const,
    url:
      'https://jsite.mhlw.go.jp/tochigi-roudoukyoku/hourei_seido_tetsuzuki/roudoukijun_keiyaku/roukijou/soudan_jirei/q_and_a' +
      (i + 1) +
      '.html',
  })),
  {
    key: 'labour',
    owner: '厚生労働省「確かめよう労働条件」',
    size: 81,
    section: 'work' as const,
    url: 'https://www.check-roudou.mhlw.go.jp/qa/index.html',
  },
  {
    key: 'bike',
    owner: '警察庁「自転車ポータルサイト」',
    size: 17,
    section: 'bicycle' as const,
    url: 'https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html',
  },
  {
    key: 'chiba',
    owner: '千葉県警察',
    size: 3,
    section: 'bicycle' as const,
    url: 'https://www.police.pref.chiba.jp/faq/bicycle.html',
  },
]
export const secondSections = ['reserve', 'work', 'bicycle'] as const
export type SecondSection = (typeof secondSections)[number]
type Page = (typeof secondSources)[number]
export type Item = {
  id: string
  section: SecondSection
  question: string
  owner: string
  url: string
  group: string
}
const workerPage = 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/'
// Previously cited in examples or guides, or their question headings were
// exposed during source discovery. Exclude even if their wording has changed.
const exposed = ['yukyu/q1', 'yukyu/q3', 'kaiko/q2', 'kaiko/q4', 'roudoujikan/q1', 'koyou/q1', 'parttime/q1']
export function pageItems(page: Page, input: string) {
  const text = input.replace(/<!--[\s\S]*?-->/g, '')
  const items: Item[] = []
  function add(value: string, url = page.url) {
    const question = value
      .replace(/<br\s*\/?>/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (question.length === 0 || question.length > 300 || /[<>]|&(?:[a-z]+|#\w+);/i.test(question))
      throw Error('質問欄の形式が変わりました。 ' + page.key)
    items.push({
      id: page.key + '-' + (items.length + 1),
      section: page.section,
      question,
      owner: page.owner,
      url,
      group: page.key,
    })
  }
  if (page.key === 'bike') {
    for (const m of text.matchAll(/<label for="(cp_tabfour\d+)">([\s\S]*?)<\/label>/g)) add(m[2])
  } else if (page.key === 'chiba') {
    for (const m of text.matchAll(
      /<div id="(\d+_ac_\d+)" class="accordion_header">\s*<span>[^<]*<\/span>\s*<p>([\s\S]*?)<\/p>/g,
    ))
      add(m[2], page.url + '#' + m[1])
  } else if (page.key === 'labour') {
    for (const m of text.matchAll(
      /<a href="(\/qa\/roudousya\/[a-z]+\/q\d+\.html)"(?: class="new")?>([\s\S]*?)<\/a>/g,
    ))
      add(m[2], new URL(m[1], page.url).href)
  } else {
    for (const m of text.matchAll(
      /<tr[^>]*>\s*<td[^>]*>(.*?)<\/td>\s*<td[^>]*>\s*<a href="[^"]*\/q_and_a\d+[^"]*"[^>]*>[^<]{1,3}<\/a>/gs,
    ))
      add(m[1])
  }
  if (items.length !== page.size)
    throw Error('質問の件数が変わりました。 ' + page.key + ' ' + items.length + '件')
  return items
}
export function secondSample(
  pages: Map<string, string>,
  reserve: Sample[],
  prior: { url?: string; question: string }[],
) {
  const rows: Item[] = reserve.map((r) => ({
    id: 'gov-' + r.line,
    section: 'reserve',
    question: r.question,
    owner: r.owner,
    url: r.url,
    group: r.category,
  }))
  const known = prior.concat(rows)
  const excluded = new Set([
    ...exposed.map((path) => pageKey(new URL(workerPage + path + '.html'))),
    ...known.flatMap((r) => (r.url ? [pageKey(new URL(r.url))] : [])),
  ])
  const seen = known.map((x) => grams(skeleton(x.question)))
  const files = secondSources.map((page) => {
    const body = pages.get(page.key)
    if (!body) throw Error('不足 ' + page.key)
    const items = pageItems(page, body)
    let priorPage = 0,
      similar = 0
    for (const item of items) {
      if (excluded.has(pageKey(new URL(item.url)))) {
        priorPage++
        continue
      }
      const tokens = grams(skeleton(item.question))
      if (seen.some((v) => nearDuplicate(v, tokens))) {
        similar++
        continue
      }
      seen.push(tokens)
      rows.push(item)
    }
    return {
      key: page.key,
      total: items.length,
      priorPage,
      similar,
      selected: items.length - priorPage - similar,
      sha256: digest(JSON.stringify(items.map(({ id, url, question }) => [id, url, question]))),
    }
  })
  if (new Set(rows.map((q) => q.id)).size !== rows.length) throw Error('質問IDが重複しています。')
  const groups = secondSections.map((section) => {
    const list = rows.filter((r) => r.section === section)
    return { section, size: list.length, sha256: digest(JSON.stringify(list)) }
  })
  return { rows, plan: { version: 'jp-law-second-sample/v1', files, groups } }
}
