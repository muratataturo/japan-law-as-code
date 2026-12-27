import { includesCalculation } from './provision-questions.ts'
import ledger from '../../data/provisions.json' with { type: 'json' }
import { kanjiNumber } from '../article-number.ts'
import { common, sharedAliases } from '../law-aliases.ts'
import type { CatalogRow } from '../catalog.ts'
import type { ArticleText, VolumeEntry } from '../law-volume.ts'
import manifest from '../../data/articles.lock.json' with { type: 'json' }

export type ArticleRequest = {
  num: string
  paragraph?: number
  item?: number
  title: string
  prefix: string
  appendix: boolean
}
export type ArticleIntent = {
  requests: ArticleRequest[]
  revision: boolean
  unsupported: boolean
  lookup: boolean
}
export type ActMatch = { id: string; title: string; revision: string; volume?: VolumeEntry }
export const volumes: VolumeEntry[] = manifest.entries
// Embedded references can be part of the official title, for example a
// cabinet office order named after the article that delegates definitions.
const titlesWithCitations = volumes
  .flatMap((v) => [v.title, ...v.aliases])
  .filter((v) => /[0-9一二三四五六七八九十百千]+条/.test(v))
const n = '[0-9一二三四五六七八九十百千〇零]+'
const expressions = () =>
  new RegExp(
    '第?(' + n + ')条(?!件|例|約|項目)((?:の' + n + ')*)(?:第?(' + n + ')項)?(?:第?(' + n + ')号)?',
    'g',
  )
const valid = (s: string) => /^[1-9]\d{0,5}$/.test(s)
const era =
  /改正前|改正当時|当時の|施行前|旧(?:法|条文|規定|民法|刑法|憲法)|過去の|旧版|(?:昭和|大正|明治|平成).+年(?:の|時点)|(?:[12]\d{3}|令和[元\d一二三四五六七八九十]{1,3})年(?:\d+月(?:\d+日)?)?(?:の|現在|時点|当時|施行|版)|新旧|施行予定|改正案/
// A later "同法" may follow an explanation of the first provision. Keep it
// inside one clause and decline to guess across another act or instrument.
const refersBack =
  /^(?:(?!法(?!定)|規則|条例|附則|付則|令|[。!?;]).){1,70}(?:及び|並びに|[とや、,・])(?:そして)?同法の?$/
const connection = /^(?:[、。,・\/とや+及び並に]|それから|また|または|又は|あわせて|同法の?)+$/
const independent =
  /(?:\d+|[一二三四五六七八九十百千]+)(?:分(?:間)?(?:の?休憩|働|勤務)|時間|日働|[億万千百]*円|歳|日生まれ)|何分|何日間|いくら|何歳まで|いつまでに|何時間|適用される|当てはまる|違法ですか|違反ですか|最低(?:基準|限度|額)|上限|下限|年齢の?境目|(?:を|の)計算|要件|適用条件|何人|何割|何パーセント|何日まで|何年まで|(?:契約|賃貸借|損害賠償|手当|保険料|給付|休暇)(?:の扱い)?について/
const range = new RegExp(
  '(?:条(?:の' +
    n +
    ')*|項|号)(?:から|ないし|[~〜～−-])(?:第)?' +
    n +
    '(?:条|項|号)|(?:項|号)(?:と|、|,|・|及び|や)第?' +
    n +
    '(?:項|号)',
)
export function articleIntent(question: string): ArticleIntent | undefined {
  if (
    question.length > 300 ||
    (!question.includes('条') && !question.includes('本則') && !question.includes('全文'))
  )
    return
  const text = question
    .normalize('NFKC')
    .replace(/\s+/g, '')
    // In 憲法59条の3分の2 the 3 is a denominator, not a branch number.
    .replace(new RegExp('(条(?:の' + n + ')*)の(?=' + n + '分の' + n + ')', 'g'), '$1、')
    .replace(new RegExp('(条(?:の' + n + ')*|項)(?:の|、|,)第?(' + n + ')([項号])', 'g'), '$1第$2$3')
  // A condition such as "法40条に従って寄る" is different from
  // asking for an article. Keep explicit citations and lookup requests intact.
  if (
    /(?:道交法|道路交通法|法)第?40条(?:の規定)?に(?:従|したが)/.test(text) &&
    /進路変更|車線変更|通行帯|緊急自動車/.test(text) &&
    !/条文|原文|全文|本則|根拠|引用|解説|読みたい|見せて|条.{0,4}条/.test(text) &&
    text.split('条').length === 2
  )
    return
  // A few single-provision laws have no article numbers. One of their official titles
  // itself contains a citation, which must never be mistaken for a reference to another act.
  const body = volumes.find(
    (v) =>
      v.articles === 1 &&
      [v.title, ...v.aliases, ...(common.get(v.key) ?? [])].some(
        (t) => text.startsWith(trim(t)) && /^(?:の)?(?:本則|全文|条文)/.test(text.slice(trim(t).length)),
      ),
  )
  if (body) {
    const m = text.match(new RegExp('(?:本則|条文|全文)(?:の?第?(' + n + ')項)?'))
    const para = m?.[1] && kanjiNumber(m[1])
    return {
      requests: [
        {
          num: 'body',
          title: '本則' + (para ? ' 第' + para + '項' : ''),
          appendix: false,
          prefix: body.title,
          ...(para ? { paragraph: Number(para) } : {}),
        },
      ],
      revision: era.test(text),
      lookup: true,
      unsupported: (!!para && !valid(para)) || range.test(text) || /本則.*(?:条|附則)/.test(text),
    }
  }
  const requests: ArticleRequest[] = []
  const masked = titlesWithCitations.reduce(
    (s, title) => s.replaceAll(title, '・'.repeat(title.length)),
    text,
  )
  let start = 0,
    unsupported = false
  for (const m of masked.matchAll(expressions())) {
    const raw = text.slice(start, m.index)
    const appendix = /(?:附則|付則)(?:\([^()]*\))?の?$/.test(raw)
    const inherit = requests.length > 0 && (connection.test(raw) || refersBack.test(raw))
    const prefix = inherit
      ? requests.at(-1)!.prefix
      : raw.replace(/(?:附則|付則)(?:\([^()]*\))?の?$/, '').replace(/の$/, '')
    const parts = [m[1], ...m[2].split('の').slice(1)].map(kanjiNumber)
    const para = m[3] && kanjiNumber(m[3]),
      item = m[4] && kanjiNumber(m[4])
    start = m.index + m[0].length
    if (
      parts.some((p) => !valid(p)) ||
      (para && !valid(para)) ||
      (item && !valid(item)) ||
      /[.．\-〇零0-9万億第]$/.test(raw) ||
      /^(?:の第?[〇零一二三四五六七八九十百千万0-9]|第?[〇零一二三四五六七八九十百千万0-9]+(?:項|号)|[.－\-]\d|第[項号])/.test(
        text.slice(start),
      )
    )
      unsupported = true
    requests.push({
      num: parts.join('_'),
      title: m[0],
      prefix,
      appendix: appendix || (inherit && requests.at(-1)!.appendix),
      ...(para ? { paragraph: Number(para) } : {}),
      ...(item ? { item: Number(item) } : {}),
    })
  }
  if (!requests.length) return
  if (requests.length > 6 || range.test(text)) unsupported = true
  const revision = era.test(text)
  // A person's age or amount may be an independent question, but 二十歳 is also
  // part of two official law titles. Exclude titles before testing for case facts.
  const facts = text.replace(/二十歳未満ノ者ノ(?:喫煙|飲酒)ノ禁止ニ関スル法律/g, '')
  const lookup =
    revision ||
    unsupported ||
    requests.some((q) => q.appendix) ||
    (!independent.test(facts) && !includesCalculation(facts)) ||
    requests.some((q) => {
      const acts = resolveLaw(q, builtInNames)
      const v = acts.length === 1 ? acts[0].volume : undefined
      if (!v || !Object.hasOwn(ledger.laws, v.key)) return true
      const provisions = ledger.laws[v.key as keyof typeof ledger.laws].articles as Record<
        string,
        { paragraphs: Record<string, unknown> }
      >
      return (
        !Object.hasOwn(provisions, q.num) ||
        (q.paragraph !== undefined && !Object.hasOwn(provisions[q.num].paragraphs, q.paragraph))
      )
    })
  return { requests: requests.slice(0, 6), revision, unsupported, lookup }
}

const trim = (s: string) => s.normalize('NFKC').replace(/[\s・「」『』]/g, '')
export function lawNames(catalog: CatalogRow[]) {
  const entries = new Map(volumes.map((v) => [v.id, v]))
  const byName = new Map<string, ActMatch[]>()
  function add(act: ActMatch, name: string) {
    const key = trim(name)
    if (!key) return
    const list = byName.get(key) ?? []
    if (!list.some((x) => x.id === act.id)) list.push(act)
    byName.set(key, list)
  }
  for (const v of volumes) {
    const value = { id: v.id, title: v.title, revision: v.revision, volume: v }
    add(value, v.title)
    for (const name of [...v.aliases, ...(common.get(v.key) ?? [])])
      if (!sharedAliases.has(trim(name))) add(value, name)
  }
  for (const [id, title, , , status, revision, alias] of catalog) {
    if (status !== 'CurrentEnforced') continue
    const volume = entries.get(id)
    const act = { id, title, revision, ...(volume ? { volume } : {}) }
    add(act, title)
    for (const name of alias?.split(',') ?? []) add(act, name)
  }
  return byName
}
const builtInNames = lawNames([])
export function resolveLaw(query: ArticleRequest, names: ReturnType<typeof lawNames>) {
  const prefix = trim(query.prefix)
  if (!prefix) return []
  for (let i = 0; i < prefix.length; i++) {
    const list = names.get(prefix.slice(i))
    if (!list) continue
    if (
      i > 0 &&
      !/(?:の|[、。,?！!?とや:+]|及び|並びに|では|は|なら|にも|だと|の場合|次に|まず|教えて|日本の|根拠は|について|現行|現行の|改正|改正後の|第\d+版)$/.test(
        prefix.slice(0, i),
      )
    )
      return []
    return list
  }
  return []
}
export function lookupArticle(request: ArticleRequest, articles: ArticleText[]) {
  if (request.appendix) return
  const exact = articles.find((a) => a.num === request.num)
  if (exact) return exact
  // Grouped notices are only evidence for the level actually named by the source.
  // 38:84 covers 39, never a hypothetical 39_2. 57:57_3 covers 57 and 57_2.
  return articles.find(
    (a) =>
      a.num.includes(':') &&
      a.paragraphs.length === 1 &&
      a.paragraphs[0].text === '削除' &&
      inDeletion(request.num, a.num),
  )
}
export function inDeletion(num: string, range: string) {
  const [lo, hi] = range.split(':')
  if (!lo || !hi) return false
  if (num === lo || num === hi) return true
  if (/^\d+$/.test(lo) && /^\d+$/.test(hi))
    return /^\d+$/.test(num) && Number(lo) < Number(num) && Number(num) < Number(hi)
  const [base, upper] = hi.split('_')
  const [from, lower] = lo.split('_')
  const parts = num.split('_')
  return (
    from === base &&
    parts.length === 2 &&
    parts[0] === base &&
    /^[1-9]\d*$/.test(parts[1]) &&
    Number(lower ?? 1) < Number(parts[1]) &&
    Number(parts[1]) < Number(upper)
  )
}
export function lawOrigin(act: ActMatch) {
  return 'https://laws.e-gov.go.jp/law/' + act.id + '/' + act.revision.slice(act.id.length + 1)
}
