import { excluded, hintsFor } from './language.ts'
import { vocabulary } from './vocabulary.ts'
import { rules } from '../registry.ts'
import { validDate } from '../engine.ts'
import type { Facts } from '../engine.ts'

export type Match = { id: string; score: number; terms: string[]; direct: boolean }
export type Routing = { state: 'candidate' | 'ambiguous' | 'outside'; matches: Match[] }
export const model = 'ja-char-tfidf-v2'
const strip = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[・\s、。！？?「」『』(),/.]/g, '')
    .replace(/第(\d+)条/g, '$1条')
    .replace(/クーリング[-ー]?オフ/g, 'クーリングオフ')
function grams(text: string) {
  const features = new Set<string>()
  for (const size of [2, 3])
    for (let i = 0; i + size <= text.length; i++) features.add(text.slice(i, i + size))
  return features
}
type Vector = { weights: Map<string, number>; norm: number }
const prototypes = rules.map((r) => {
  if (!vocabulary[r.id]) throw new Error('Missing prototypes for ' + r.id)
  const phrases = [...new Set([...vocabulary[r.id], r.name])].map(strip)
  const words = new Set(phrases.flatMap((p) => [...grams(p)]))
  return { id: r.id, phrases, words }
})
const freq = new Map<string, number>()
for (const { words } of prototypes) for (const word of words) freq.set(word, (freq.get(word) ?? 0) + 1)
function vector(text: string): Vector {
  const weights = new Map<string, number>()
  let sum = 0
  for (const word of grams(text)) {
    const w = 1 + Math.log((1 + prototypes.length) / (1 + (freq.get(word) ?? 0)))
    weights.set(word, w)
    sum += w * w
  }
  return { weights, norm: Math.sqrt(sum) }
}
function cosine(a: Vector, b: Vector) {
  if (!a.norm || !b.norm) return 0
  let sum = 0
  for (const [word, w] of a.weights) sum += w * (b.weights.get(word) ?? 0)
  return sum / (a.norm * b.norm)
}
const corpus = prototypes.map(({ id, phrases }) => ({
  id,
  examples: phrases.map((p) => ({ p, v: vector(p) })),
}))
// Deterministic character n-gram retrieval. A ranking score is not a probability.
// Exact matching provides an explanation for short inputs, cosine handles minor wording changes.
export function route(question: string, contextual = true): Routing {
  const text = strip(question.slice(0, 300))
  if (text.length < 2) return { state: 'outside', matches: [] }
  const q = vector(text)
  const matches = corpus
    .map(({ id, examples }) => {
      const terms = examples
        .filter(({ p }) => text.includes(p))
        .map((x) => x.p)
        .sort((a, b) => b.length - a.length)
      let similarity = 0,
        nearest = ''
      for (const { p, v } of examples) {
        const value = cosine(v, q)
        if (value > similarity) {
          similarity = value
          nearest = p
        }
      }
      const spans = contextual ? hintsFor(id, text) : []
      terms.unshift(...spans)
      const direct = terms.length > 0
      const strength = direct
        ? Math.min(0.65, 0.35 + 0.043 * terms[0].length + 0.035 * (terms.length - 1))
        : 0
      const score = Math.round(Math.min(1, direct ? strength + 0.35 * similarity : 0.85 * similarity) * 100)
      return {
        id,
        score: spans.length ? Math.max(70, score) : score,
        terms: direct ? terms.slice(0, 3) : [nearest],
        direct,
      }
    })
    .filter((x) => (!contextual || !excluded(x.id, text)) && (x.direct || x.score >= 38))
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
    .slice(0, 3)
  if (!matches.length) return { state: 'outside', matches: [] }
  const top = matches[0]
  const multiple =
    matches.length > 1 &&
    (matches[1].score >= top.score - 11 ||
      (matches[1].direct &&
        top.direct &&
        !top.terms.some((a) => matches[1].terms.some((b) => a.includes(b)))))
  return { state: multiple || !top.direct ? 'ambiguous' : 'candidate', matches }
}

function amount(s: string) {
  const x = s.match(/^(\d{1,12})(万|億)?$/)
  if (!x) return undefined
  const value = Number(x[1]) * (x[2] === '億' ? 1e8 : x[2] === '万' ? 1e4 : 1)
  return Number.isSafeInteger(value) ? value : undefined
}
function duration(text: string) {
  const m = text.match(/^(?:(\d{1,4})時間(半)?)?(?:(\d{1,4})分)?$/)
  if (!m || (!m[1] && !m[3]) || (m[2] && m[3]) || (m[1] && Number(m[3]) >= 60)) return
  return Number(m[1] || 0) * 60 + (m[2] ? 30 : Number(m[3] || 0))
}
// Only extract explicit anchors. Never supply defaults for applicability, exceptions or consent.
export function suggestions(id: string, question: string): Facts {
  const s = question
    .slice(0, 300)
    .normalize('NFKC')
    .replace(/(?<=\d),(?=\d{3}(?:\D|$|,))/g, '')
    .replace(/\s/g, '')
  const facts: Facts = {}
  if (question.length > 300 || /時間半\d|ないか|実働.{0,10}実働|休憩.{0,10}休憩|(?<!\d)[−-]\d/.test(s))
    return facts
  if (
    /(?:ではなく|じゃなく|ではない|違う|不明|仮に|または|もしくは|かもしれ|未確認|〜|~|[0-9]から[0-9])/.test(
      s,
    )
  )
    return facts
  if (id === 'break') {
    const durations = [...s.matchAll(/(?:\d+(?:\.\d+)?時間(?:半|\d+分)?|\d+分)/g)]
    if (durations.length <= 2) {
      const work = s.match(
        /(?:実働|実労働(?:時間)?|勤務時間)(?:が|は|で|:)?(\d+時間(?:半|\d+分)?|\d+分)/,
      )?.[1]
      const rest = s.match(/休憩(?:時間)?(?:が|は|で|:|を)?(\d+時間(?:半|\d+分)?|\d+分)/)?.[1]
      if (work && duration(work) !== undefined) facts.work = duration(work)!
      if (rest && duration(rest) !== undefined) facts.rest = duration(rest)!
      if (/休憩(?:は)?(?:なし|無し)/.test(s) && !rest) facts.rest = 0
    }
  }
  if (id === 'holiday' || id === 'wage') {
    const dates = [...s.matchAll(/(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})日?/g)]
    if (dates.length === 1) {
      const d = dates[0]
        .slice(1)
        .map((v) => v.padStart(2, '0'))
        .join('-')
      if (validDate(d)) facts.day = d
    }
  }
  if (id === 'notice') {
    const matches = [...s.matchAll(/(\d{1,4})日前/g)]
    if (matches.length === 1) facts.notice = Number(matches[0][1])
  }
  const money = [...s.matchAll(/(\d+(?:万|億)?)円/g)]
  if (money.length === 1 && !/[.\-−]/.test(s.slice(0, money[0].index)) && amount(money[0][1]) !== undefined) {
    const value = amount(money[0][1])!
    if (id === 'income' && /(?:課税所得|所得控除後|課税総所得金額)(?:が|は|の)?\d/.test(s))
      facts.taxable = value
    if (id === 'wage' && /時給(?:が|は|の)?\d/.test(s) && !/最低時給|希望時給/.test(s)) facts.hourly = value
    if (id === 'interest' && /元本(?:が|は|の)?\d/.test(s)) facts.principal = value
  }
  if (['interest', 'damages', 'consumer-delay'].includes(id)) {
    const rates = [...s.matchAll(/(?:年利|年率|年)(\d{1,3})(?:\.(\d{1,2}))?%/g)]
    if (rates.length === 1)
      facts.rate = Number(rates[0][1]) * 100 + Number((rates[0][2] ?? '').padEnd(2, '0'))
  }
  return facts
}
