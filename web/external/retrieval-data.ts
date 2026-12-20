import type { LookupRow } from '../../checks/retrieval/report.ts'
import type { Witness, WitnessRow } from '../../checks/retrieval/witness.ts'
import plan from '../../checks/retrieval/plan.json' with { type: 'json' }
import type { ArticleText } from '../../src/law-volume.ts'

export const sourceURL =
  'https://raw.githubusercontent.com/' +
  plan.dataset.repo +
  '/' +
  plan.dataset.revision +
  '/data/selection.json'
export const limit = 381345
export const sourcePage = 'https://github.com/' + plan.dataset.repo + '/tree/' + plan.dataset.revision
export type Sample = { question: string; passage: string }
const digest = async (data: ArrayBuffer) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
const fingerprint = (s: string) => digest(new TextEncoder().encode(s).buffer)

// Must follow the frozen scorer, including astral-plane characters.
// Conventional punctuation and annotation breaks do not count towards 48.
export const characters = (s: string) =>
  Array.from(
    s
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, ''),
  )
export const passagePart = (passage: string, at: number) => {
  const s = characters(passage)
  if (!Number.isSafeInteger(at) || at < 0 || at + plan.window > s.length)
    throw Error('照合位置が範囲外です。')
  const start = Math.max(0, at - 20)
  const end = at + plan.window
  return {
    before: (start ? '…' : '') + s.slice(start, at).join(''),
    match: s.slice(at, end).join(''),
    after: s.slice(end, end + 20).join('') + (end + 20 < s.length ? '…' : ''),
  }
}
export async function checkedPart(w: Witness, articles: ArticleText[]) {
  const article = articles.find((a) => a.num === w.ref.split('/')[1])
  const body = article?.paragraphs[w.paragraph - 1]
  if (!body) throw Error('照合先がありません。')
  const part = passagePart(body.text, w.offset)
  if ((await fingerprint(part.match)) !== w.sha256) throw Error('保存した抜粋と一致しません。')
  return part
}
export async function checkSource(raw: ArrayBuffer, rows: LookupRow[], marks: WitnessRow[]) {
  if (raw.byteLength !== limit || (await digest(raw)) !== plan.dataset.files['selection.json'])
    throw Error('初回の原本と一致しません。')
  const samples: Record<string, string>[] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw))[
    plan.dataset.root
  ]
  if (samples.length !== plan.dataset.count || rows.length !== samples.length || marks.length !== rows.length)
    throw Error('設問数が異なります。')
  const verified = await Promise.all(
    samples.map(async (s, i) => {
      const question = Array.from(s[plan.dataset.question]).slice(0, plan.queryChars).join('')
      const passage = s[plan.dataset.gold]
      if ((await fingerprint(question)) !== rows[i].querySha256 || rows[i].id !== marks[i].id)
        throw Error('設問の順序が異なります。')
      for (const w of marks[i].matches) {
        if ((await fingerprint(passagePart(passage, w.contextOffset).match)) !== w.sha256)
          throw Error('照合先の内容が異なります。')
      }
      return [rows[i].id, { question, passage }] as const
    }),
  )
  return new Map<string, Sample>(verified)
}
