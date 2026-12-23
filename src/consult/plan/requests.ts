import { emergency } from '../immediate.ts'
import { splitMissingSubject } from '../missing-details.ts'
import { begin } from './index.ts'

export type Initial = ReturnType<typeof begin>
export type Request = { question: string; initial: Initial }

// Punctuation, a new line or "also" by itself cannot establish a new person.
// Never tear a bare amount or a list of numbered legal provisions out of context.
const boundary = /[。！？!?、,;；\n]|[ \t　]+/
const lead =
  /^(?!(?:別件|別の(?:質問|事例|人|件|契約|ケース))で(?:は|も)?(?:は?な[くい]|ありません|無[くい]))(?:それとは別に|これとは別に|別件(?:です(?:が|けど)?|でして|として|では|で|も|は|[：:、,])|別の(?:件|相談|質問|人|事例|ケース|契約)(?:です(?:が|けど)?|として|について(?:です(?:が)?)?|では|で|は|[：:、,])|(?:話は|話が)変わ(?:って|りますが)|(?:もう|あと)(?:一つ|ひとつ|1つ|１つ|一件|1件|１件)(?:の)?(?:相談|質問)(?:です(?:が)?|がありま(?:す|して)|は|[：:、,])?)[、,。:：\s]*/
const ordinal =
  /(?:^|[。！？!?;；\n\s])(?:[QＱqｑ問]\s*)?([1-9１-９])(?:[．.](?![0-9０-９])|[)）：:、])\s*|[①-⑨]\s*|(?:^|[。！？!?;；\n\s])[（(]([1-9１-９])[）)]\s*/g
function substantive(q: string) {
  return /[\p{L}\p{N}]/u.test(q)
}
function numbered(question: string) {
  const markers = [...question.matchAll(ordinal)]
  if (markers.length < 2 || question.slice(0, markers[0].index).trim()) return
  const parts: string[] = []
  for (const [i, m] of markers.entries()) {
    const n = m[1] ?? m[2] ?? m[0].trim()
    if (Number(n.normalize('NFKC')) !== i + 1) return
    const end = markers[i + 1]?.index ?? question.length
    const punctuation = markers[i + 1]?.[0].match(/^[。！？!?]/)?.[0] ?? ''
    const part = (question.slice(m.index + m[0].length, end) + punctuation).trim()
    if (!substantive(part) || /^(?:同じ|前と|その場合|それなら|上記|続き|先ほど|その人)/.test(part)) return
    // "①年収500万円 ②控除80万円" is a list of facts, not two tasks.
    // A concrete emergency is an independent request even without a question mark.
    if (
      !emergency(part) &&
      !/[?？]|いつ|どう|どこ|どの|何|なに|いく(?:ら|つ)|教え|ですか|ますか|したい|違い|比較|知りたい|調べて|見せて|ください|下さい|^.+[条項]$/.test(
        part,
      )
    )
      return
    parts.push(part)
  }
  return parts
}
export function splitRequests(question: string): string[] {
  const q = question.trim()
  if (!q || q.length > 300) return [q]
  const list = numbered(q)
  if (list) return list
  const out: string[] = []
  let start = 0,
    depth = 0
  for (let i = 0; i < q.length; i++) {
    if ('「『【（(“'.includes(q[i])) depth++
    if ('」』】）)”'.includes(q[i])) depth = Math.max(0, depth - 1)
    if (depth || !boundary.test(q[i])) continue
    const match = lead.exec(q.slice(i + 1).trimStart())
    if (!match) continue
    const rest = q
      .slice(i + 1)
      .trimStart()
      .slice(match[0].length)
    const part = q.slice(start, i + 1).replace(/[、,;；\s]+$/, '')
    if (!substantive(part) || !substantive(rest)) continue
    out.push(part)
    start = q.length - rest.length
    i = start - 1
  }
  if (!out.length) return [q]
  return [...out, q.slice(start)]
}

// A follow-up explicitly marked as unrelated also needs its own blank intake.
export function separateFollowUp(text: string) {
  const q = text.trim()
  if (!q || q.length > 300) return
  const body = q.replace(lead, '')
  if ((body !== q || splitRequests(q).length > 1) && substantive(body)) return body
}
export function readRequests(question: string): Request[] {
  return splitRequests(question)
    .flatMap(splitMissingSubject)
    .map((q) => ({ question: q, initial: begin(q) }))
}
