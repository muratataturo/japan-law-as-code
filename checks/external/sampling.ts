import { createHash } from 'node:crypto'

export const govArchive = {
  name: 'matsuxr/JaGovFaqs-22k',
  revision: 'a9fd35ae0f7d984cef7c054cfa6ae68bc7b5d354',
  sha256: '6c0b62f05ebac1c6130612f61d5d7d461ea75a276ecd04bb276b775043b2a4ca',
  license: 'https://creativecommons.org/licenses/by/4.0/',
}
export const archiveUrl = `https://huggingface.co/datasets/${govArchive.name}/resolve/${govArchive.revision}/data.jsonl`
export const digest = (text: string | Uint8Array) => createHash('sha256').update(text).digest('hex')

// This file deliberately imports no router, prompts, model, answers or examples.
// Strata control the composition of the sample. They are NOT the expected classes.
const strata = [
  [
    'work',
    /解雇|労働時間|有[給休]|年休|残業|時間外労働|休日|退職|失業|雇[い止]|育休|産休|育児休業|介護休業|労働契約|労基法|賃金|休業手当|休憩|パートタイム|雇用契約|労働基準|最低時給/,
  ],
  ['succession', /相続|遺産|贈与|遺言|遺留分|死亡届|死去|亡くな/],
  ['tax', /年収|税率|課税所得|所得税|住民税|給料|給与所得|源泉徴収|ふるさと納税|基礎控除|確定申告/],
  [
    'transport',
    /自転車|道路交通|交差点|道路標識|駐車|交通違反|チャイルドシート|免許証|運転免許|歩道|自動車|歩行者|通行|横断歩道|運転者/,
  ],
  [
    'life',
    /子ども|子供|こども|児童|出生|妊娠|出産|未成年|成人|結婚|婚姻|転入|転出|転居|住民票|引越|引っ越|選挙|投票|戸籍|たばこ|飲酒/,
  ],
  ['pension', /国民年金|年金保険料|年金受給|厚生年金|国民健康保険|社会保険|介護保険|健康保険/],
  [
    'contract',
    /クーリング|訪問販売|返品|キャンセル|解約|借金|利息|金利|賃貸|借家|利率|滞納|審査請求|消費者契約|株主総会|議決|契約|不服申立|取消訴訟/,
  ],
  ['other', /./s],
] as const
const seed = 'jp-law-external-v1'
export type Stratum = (typeof strata)[number][0]
export type Split = 'dev' | 'audit' | 'reserve'
export type Sample = {
  line: number
  question: string
  owner: string
  url: string
  category: Stratum
  split: Split
  sha256: string
}
export const norm = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{Z}\s]/gu, '')
export const skeleton = (s: string) => norm(s).replace(/[0-9]+/g, '#')
const key = (s: Sample) => digest(seed + '/order/' + s.sha256)
// Do not split different anchors or query strings for the same web page.
export const pageKey = (url: URL) => url.hostname + url.pathname.replace(/\/(?:index\.html?)?$/, '')
const shard = (url: URL): Split => {
  const page = pageKey(url)
  const n = parseInt(digest(seed + '/page/' + page).slice(0, 8), 16) % 10
  return n < 3 ? 'dev' : n < 7 ? 'audit' : 'reserve'
}
export function grams(text: string) {
  const chars = Array.from(text)
  return new Set(chars.slice(2).map((_, i) => chars.slice(i, i + 3).join('')))
}
// Avoid selecting a near copy of a previously selected question for a later set.
export function nearDuplicate(a: Set<string>, b: Set<string>) {
  const min = Math.min(a.size, b.size)
  if (min < 3 || min * 5 < 4 * Math.max(a.size, b.size)) return false
  let same = 0
  for (const g of a) if (b.has(g)) same++
  return same * 5 >= (a.size + b.size - same) * 4
}
export function sampleCorpus(raw: string) {
  const seen = new Set<string>()
  const stats = { source: 0, invalid: 0, length: 0, repeated: 0, eligible: 0 }
  const pool: Sample[] = []
  for (const [i, line] of raw.split(/\r?\n/).entries()) {
    if (!line.trim()) continue
    stats.source++
    const { Question, copyright, url } = JSON.parse(line)
    if (
      typeof Question !== 'string' ||
      typeof copyright !== 'string' ||
      typeof url !== 'string' ||
      !URL.canParse(url) ||
      !/^https?:\/\//i.test(url)
    ) {
      stats.invalid++
      continue
    }
    const question = Question.trim()
    const template = skeleton(question)
    if (question.length > 300 || template.length < 5) {
      stats.length++
      continue
    }
    if (seen.has(template)) {
      stats.repeated++
      continue
    }
    seen.add(template)
    const txt = norm(question)
    const category = strata.find(([, re]) => re.test(txt))![0]
    pool.push({
      line: i + 1,
      question,
      owner: copyright,
      url,
      category,
      split: shard(new URL(url)),
      sha256: digest(question),
    })
  }
  stats.eligible = pool.length
  const rank = new Map(pool.map((x) => [x, key(x)]))
  pool.sort((a, b) => (rank.get(a)! < rank.get(b)! ? -1 : 1))
  const prior: Set<string>[] = []
  const groups: Record<Split, Sample[]> = { dev: [], audit: [], reserve: [] }
  const manifest = []
  for (const split of ['dev', 'audit', 'reserve'] as const) {
    const limit = split === 'dev' ? 40 : 64
    for (const [category] of strata) {
      const eligible = pool.filter((x) => x.category === category && x.split === split)
      const rows: Sample[] = []
      let similar = 0
      for (const row of eligible) {
        const features = grams(skeleton(row.question))
        if (prior.some((s) => nearDuplicate(features, s))) {
          similar++
          continue
        }
        rows.push(row)
        prior.push(features)
        if (rows.length >= limit) break
      }
      groups[split].push(...rows)
      const ids = rows.map((x) => [x.line, x.sha256])
      manifest.push({
        split,
        category,
        eligible: eligible.length,
        limit,
        similar,
        selected: rows.length,
        sha256: digest(JSON.stringify(ids)),
      })
    }
  }
  return { pool, groups, protocol: { seed, archive: govArchive, stats, manifest } }
}
