import { common, sharedAliases } from './law-aliases.ts'
import type { ArticleText, VolumeEntry } from './law-volume.ts'
import { kanjiNumber } from './article-number.ts'

export type EvidenceVolume = Pick<VolumeEntry, 'key' | 'title' | 'aliases'>
export type EvidenceHit = {
  key: string
  num: string
  title: string
  caption: string
  paragraph: number
  snippet: string
  heading: string[]
  matches: string[]
  expanded: string[]
  named: boolean
  direct: boolean
}
type Document = {
  key: string
  article: ArticleText
  id: string
  caption: string
  size: number
}
type Posting = { rows: number[]; caption: number[] }
type Term = { text: string; weight: number; word: string; at: number; expansion: boolean }
type Match = { text: string; value: number; expansion: boolean }

// Keep separators between words. Neither caption/body boundaries nor
// consecutive paragraphs create a phrase or a two-character term.
const normal = (s: string) => s.normalize('NFKC').toLowerCase()
const clean = (s: string) =>
  normal(s)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
const symbols = /[\p{Script=Han}\p{Script=Katakana}a-z]/u
const core = /^[\p{Script=Han}\p{Script=Katakana}][\p{Script=Han}\p{Script=Katakana}ー]$/u
// A generic verb, a location or an isolated unit of a longer foreign word
// cannot by itself justify suggesting a provision.
const weak = new Set(
  '禁止 違法 合法 許可 可能 予想 場所 天気 期限 対象 以上 最高 最低 本人 一般 自分 相手 申請 相談 知識 条件 通常 会社 根拠 報告 使用 規制 東京 京都 大阪 地域 意味 下記 目的 義務 対応 昨日 明日 今日 来週'.split(
    ' ',
  ),
)
const standalone = (s: string) => core.test(s) && !weak.has(s) && /\p{Script=Han}/u.test(s)
const general = new Set(
  '削除 規定 当該 以下 以上 場合 次条 条文 法律 法令 基づ 定め 何条 適切 正し 誤っ 選択 説明 必要 事項 内容 原則 教え 正解 方法 質問 具体 関す 記述 制度 次の 場合 対し 同法 関係 参照 正確 理由 事例'.split(
    ' ',
  ),
)
const filler =
  /正しいもの|誤っているもの|次のうち|次の中で|選択肢|もっとも適切|最も適切|いずれか|どれですか|について|において|に関して|に関する|に基づく|に定める|とされている|教えてください|どうなりますか|を教えて|について知りたい|ください/g
const copayment =
  /(?:病院|医療費|受診|国保|国民健康保険).*(?:自己負担|窓口負担|一部負担)|(?:自己負担|窓口負担|一部負担).*(?:病院|医療費|受診|国保|国民健康保険)/
const variants: [RegExp, string][] = [
  [/チャリ|自転車に乗/, '自転車'],
  [/路駐/, '駐車'],
  [/(?:路上)?駐車.*禁止.*場所|駐車禁止.*場所/, '駐車を禁止する場所'],
  [/契約.*更新.*(?:断|拒否)/, '更新拒絶'],
  [/追い越/, '追越し'],
  [/自転車.*(?:追い抜|間隔|追い越|追越|側方|距離)/, '安全な速度'],
  [/自転車.*(?:追い抜|間隔|側方)/, '十分な間隔'],
  [/交通事故.*(?:警察|報告)/, '警察官'],
  [/自己都合退職|自己都合で退職/, '自己の都合によつて退職'],
  [/自己都合.*給付制限|雇用保険.*給付制限/, '基本手当を支給しない'],
  [/自己都合.*給付制限/, '正当な理由'],
  [/未成年.*(?:契約|取消|取り消)/, '法律行為'],
  [/未成年.*(?:取消|取り消)/, '法定代理人の同意'],
  [/年収.*税金|給料.*税金/, '給与所得'],
  [/年収.*税金/, '所得税の税率'],
  [/給与.*税金|年収.*税金/, '給与所得控除'],
  [/残業代/, '割増賃金'],
  [/追い越.*(?:間隔|方法|距離|注意)/, '追越しの方法'],
  [/医療費.*負担/, '一部負担金'],
  [copayment, '一部負担金'],
  [copayment, '療養の給付'],
  [
    /(?:国保|国民健康保険).*(?:自己負担|窓口負担|一部負担)|(?:自己負担|窓口負担|一部負担).*(?:国保|国民健康保険)/,
    '療養の給付を受ける場合の一部負担金',
  ],
  [/スマホ|スマートフォン/, '携帯電話'],
  [/一時停車|止まれの標識/, '一時停止'],
  [/歩行者.*渡|渡.*歩行者/, '横断歩道'],
  [/有休|有給休/, '年次有給休暇'],
  [/出勤率/, '出勤した労働者'],
  [/勤務.*休憩|休憩.*何時間/, '労働時間'],
  [/休憩.*(?:何時間|何分)|何時間.*休憩/, '労働時間が'],
  [/配偶者控除.*(?:所得|収入|年収)/, '控除対象配偶者'],
  [/所得の範囲|所得制限/, '合計所得金額'],
  [/残業/, '時間外労働'],
  [/クビ|首にされた/, '解雇'],
  [/給料|給与の支払/, '賃金'],
  [/アパート|借家|賃貸マンション/, '建物の賃貸借'],
  [/立ち退|立退き/, '明渡し'],
  [/ウソの広告|うその広告|大げさな広告/, '誇大広告'],
  [/インサイダー/, '重要事実'],
  [/インサイダー/, '会社関係者'],
  [/遺産の取り分|相続の取り分/, '法定相続分'],
]
function* pairs(s: string) {
  for (let i = 0; i < s.length; ) {
    const next = i + (s.codePointAt(i)! > 0xffff ? 2 : 1)
    if (next === s.length) break
    const word = s.slice(i, next + (s.codePointAt(next)! > 0xffff ? 2 : 1))
    if (!word.includes(' ') && symbols.test(word) && !general.has(word)) yield { word, at: i }
    i = next
  }
}

const byId = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
const ordered = (a: Match, b: Match) => b.value - a.value || byId(a.text, b.text)
const toQuery = (text: string) => normal(Array.from(text).slice(0, 300).join('')).replace(/\s+/g, ' ').trim()
type Name = { name: string; key: string }
const numberPattern =
  /第?([0-9一二三四五六七八九十百千]+)条(?!例|約|件)((?:の[0-9一二三四五六七八九十百千]+)*)/g
function understand(s: string, names: Name[]) {
  let q = toQuery(s)
  const named = new Set<string>()
  const direct = new Map<string, number | undefined>()
  // Remove the longest law names first. Do not parse a citation inside
  // the title of an implementing order as a reference to a different law.
  for (const { name, key } of names) {
    if (!q.includes(name)) continue
    if (sharedAliases.has(name)) {
      // A name may refer to another act beyond this set of readable laws.
      // Ask can resolve the choice using the full law catalog.
      if (
        q
          .split(name)
          .slice(1)
          .some((t) => /^[の、・\s]*第?[0-9一二三四五六七八九十百千]+条/.test(t))
      )
        return {
          named: new Set<string>(),
          direct: new Map<string, number | undefined>(),
          words: [],
          extra: [],
        }
      q = q.replaceAll(name, ' ')
      continue
    }
    for (const tail of q.split(name).slice(1)) {
      const reference = tail.match(
        /^[の、・\s]*第?([0-9一二三四五六七八九十百千]+)条(?!例|約|件)((?:の[0-9一二三四五六七八九十百千]+)*)(?:第?([0-9一二三四五六七八九十百千]+)項)?/,
      )
      if (reference)
        direct.set(
          key + '/' + [reference[1], ...reference[2].split('の').slice(1)].map(kanjiNumber).join('_'),
          reference[3] ? Number(kanjiNumber(reference[3])) : undefined,
        )
    }
    named.add(key)
    q = q.replaceAll(name, ' ')
  }
  const original = q
    .replace(numberPattern, ' ')
    .replace(filler, ' ')
    .replace(/(?:東京都?|京都府?|大阪府?)(?:市|区)?(?=[のにでへをからま]|$)/g, ' ')
  const extra = [
    ...new Set(
      variants
        .filter(([pattern, value]) => pattern.test(original) && !original.includes(value))
        .map(([, text]) => text),
    ),
  ]
  const words = clean(original).split(' ').filter(Boolean)
  return { named, direct, words, extra }
}

// Re-rank by contiguous phrases. A long common phrase is counted once
// per distinct query pair, even when the paragraph repeats it many times.
function phrases(terms: Term[], text: string) {
  const found: Match[] = []
  let score = 0
  for (const t of terms) {
    if (!text.includes(t.text)) continue
    let part = t.text
    for (let j = t.at + part.length; j < t.word.length && part.length < 32; ) {
      const next = j + (t.word.codePointAt(j)! > 0xffff ? 2 : 1)
      const longer = t.word.slice(t.at, next)
      if (!text.includes(longer)) break
      part = longer
      j = next
    }
    const value = t.weight * (1 + Math.min(2.4, Math.log2(part.length / 2)))
    score += value
    found.push({ text: part, value, expansion: t.expansion })
  }
  found.sort(ordered)
  const shown: Match[] = []
  for (const item of found) {
    if (shown.some((x) => x.text.includes(item.text))) continue
    if (found.some((x) => x.text !== item.text && x.text.includes(item.text))) continue
    shown.push(item)
    if (shown.length >= 4) break
  }
  return { score, shown }
}

function excerpt(text: string, anchor?: string) {
  const full = clean(text)
  const start = Math.max(0, (anchor ? full.indexOf(anchor) : 0) - 34)
  const at = start > 0 && /[\uDC00-\uDFFF]/.test(full[start]) ? start - 1 : start
  const out = Array.from(full.slice(at, at + 264))
    .slice(0, 132)
    .join('')
  return (at ? '…' : '') + out + (at + out.length < full.length ? '…' : '')
}

// An ephemeral in-memory index. Each posting list alternates document
// number and frequency. Caption presence is kept in its own field.
export class EvidenceIndex {
  private readonly documents: Document[] = []
  private readonly postings = new Map<string, Posting>()
  private readonly names: Name[] = []
  private readonly keys = new Set<string>()
  private total = 0

  add(v: EvidenceVolume, articles: readonly ArticleText[]) {
    if (this.keys.has(v.key)) throw Error('同じ法令が重複しています。')
    this.keys.add(v.key)
    const names = new Set([v.title, ...v.aliases, ...(common.get(v.key) ?? [])])
    for (const name of names) if (name.length >= 2) this.names.push({ name: normal(name), key: v.key })
    const seen = new Set<string>()
    for (const article of articles) {
      if (seen.has(article.num)) throw Error('同じ条文が重複しています。')
      seen.add(article.num)
      if (!article.paragraphs.length || article.paragraphs.every((p) => p.text.trim() === '削除')) continue
      const caption = clean(article.caption)
      const index = this.documents.length
      const tf = new Map<string, number>()
      const heading = new Set<string>()
      let size = 0
      for (const p of article.paragraphs) {
        const body = clean(p.text)
        size += body.length
        for (const { word } of pairs(body)) tf.set(word, (tf.get(word) ?? 0) + 1)
      }
      for (const { word } of pairs(caption)) {
        heading.add(word)
        if (!tf.has(word)) tf.set(word, 0)
      }
      for (const [word, freq] of tf) {
        let row = this.postings.get(word)
        if (!row) this.postings.set(word, (row = { rows: [], caption: [] }))
        row.rows.push(index, freq)
        if (heading.has(word)) row.caption.push(index)
      }
      this.documents.push({ key: v.key, article, id: v.key + '/' + article.num, caption, size })
      this.total += size
    }
    return this
  }

  search(raw: string): EvidenceHit[] {
    const docs = this.documents
    if (!docs.length) return []
    const names = this.names.slice().sort((a, b) => b.name.length - a.name.length || byId(a.key, b.key))
    const { named, direct, words, extra } = understand(raw, names)
    const collected = new Map<string, Term>()
    for (const [list, expansion] of [
      [words, false],
      [extra, true],
    ] as const) {
      for (const word of list)
        for (const { word: text, at } of pairs(word)) {
          const p = this.postings.get(text)
          if (!p) continue
          const prev = collected.get(text)
          if (prev && (prev.expansion !== expansion || prev.word.length - prev.at >= word.length - at))
            continue
          const idf = Math.log((docs.length + 1) / (p.rows.length / 2 + 0.5))
          const weight = idf * (core.test(text) ? 1 : 0.39) * (expansion ? 0.64 : 1)
          collected.set(text, { text, weight, word, at, expansion })
        }
    }
    const terms = [...collected.values()].sort((a, b) => byId(a.text, b.text))
    if (!terms.length && !direct.size) return []
    const score = new Float64Array(docs.length)
    const support = new Uint16Array(docs.length)
    const loanwords = new Set(
      [...words, ...extra]
        .flatMap((s) => s.match(/[\p{Script=Katakana}ー]{3,}/gu) ?? [])
        .filter(
          (s) =>
            ![
              'データ',
              'ファイル',
              'ページ',
              'リンク',
              'アップロード',
              'ダウンロード',
              'インターネット',
              'サービス',
              'システム',
            ].includes(s),
        ),
    )
    const anchor = new Uint8Array(docs.length)
    const querySize = new Set(
      words.flatMap((word) => [...pairs(word)].filter((t) => core.test(t.word)).map((t) => t.word)),
    ).size
    const heading = new Uint16Array(docs.length)
    const avg = this.total / docs.length || 1
    for (const term of terms) {
      const { rows, caption } = this.postings.get(term.text)!
      for (let i = 0; i < rows.length; i += 2) {
        const index = rows[i],
          count = rows[i + 1]
        if (core.test(term.text)) support[index]++
        if (standalone(term.text)) anchor[index] = 1
        const adjustment = 1.3 * (0.49 + (0.51 * docs[index].size) / avg)
        score[index] += (term.weight * (count * 2.3)) / (adjustment + count)
      }
      for (const index of caption) {
        heading[index]++
        score[index] += term.weight * 1.64
      }
    }
    const candidates: { doc: Document; score: number; named: boolean; direct: boolean }[] = []
    for (let index = 0; index < docs.length; index++) {
      const doc = docs[index]
      const exact = direct.has(doc.id)
      const paragraph = direct.get(doc.id)
      if (paragraph !== undefined && !doc.article.paragraphs[paragraph - 1]) continue
      if (direct.size > 0 && !exact && named.size === 1) continue
      const inLaw = named.has(doc.key)
      if (!exact && (!score[index] || !support[index])) continue
      if (!exact && !inLaw && !anchor[index]) {
        if (
          !loanwords.size ||
          support[index] < 2 ||
          ![...loanwords].some(
            (word) => doc.caption.includes(word) || doc.article.paragraphs.some((p) => p.text.includes(word)),
          )
        )
          continue
      }
      if (!exact && support[index] < 2 && !inLaw && querySize > 4) continue
      if (
        !exact &&
        support[index] < 2 &&
        !heading[index] &&
        !inLaw &&
        (terms.length > 3 || score[index] < 1.8)
      )
        continue
      const points = score[index] * (inLaw ? 1.85 : 1)
      candidates.push({ doc, score: points, named: inLaw, direct: exact })
    }
    const compare = (
      a: { direct: boolean; score: number; doc: Document },
      b: { direct: boolean; score: number; doc: Document },
    ) =>
      Number(b.direct) - Number(a.direct) ||
      Math.round(b.score * 1e6) - Math.round(a.score * 1e6) ||
      byId(a.doc.id, b.doc.id)
    return candidates
      .sort(compare)
      .slice(0, 128)
      .map((c) => {
        const { article, key, caption } = c.doc
        const head = phrases(terms, caption)
        let best = { score: -1, shown: [] as Match[], i: 0 }
        for (const [i, p] of article.paragraphs.entries()) {
          const target = direct.get(c.doc.id)
          if (target !== undefined && target !== i + 1) continue
          const part = phrases(terms, clean(p.text))
          const value = part.score / (1 + Math.min(i * 0.055, 0.24))
          if (value > best.score) best = { ...part, score: value, i }
        }
        const hit: EvidenceHit = {
          key,
          num: article.num,
          title: article.title,
          caption: article.caption,
          paragraph: best.i + 1,
          heading: head.shown.map((m) => m.text),
          matches: best.shown.map((m) => m.text),
          expanded: [
            ...new Set([...head.shown, ...best.shown].filter((m) => m.expansion).map((m) => m.text)),
          ],
          named: c.named,
          direct: c.direct,
          snippet: excerpt(article.paragraphs[best.i].text, best.shown[0]?.text),
        }
        const fullCaption = caption.length >= 2 && [...words, ...extra].some((word) => word.includes(caption))
        const coverage = Math.min(
          1,
          head.shown.reduce((sum, m) => sum + m.text.length, 0) / (caption.length || 1),
        )
        const captionFactor = fullCaption
          ? words.some((word) => word.includes(caption))
            ? 3.05
            : 2.2
          : 0.28 + coverage + (head.shown.some((m) => caption.startsWith(m.text)) ? 0.25 : 0)
        const extraScore = (0.7 * best.score + captionFactor * head.score) * (c.named ? 1.85 : 1)
        return { ...c, score: c.score + extraScore, hit }
      })
      .sort(compare)
      .filter((c, _, list) => c.direct || c.score >= list[0].score * 0.25)
      .slice(0, 5)
      .map((x) => x.hit)
  }
}
