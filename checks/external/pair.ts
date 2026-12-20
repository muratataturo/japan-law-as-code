import { digest, skeleton } from './sampling.ts'

type Label = { id: string; question: string; expected: string[] }
export const pairSeed = 'jp-law-faq-pairs-v1'

// Generate after labelling, independently of the predictions. Never combine
// answers, facts, people or money. This tests routing for separate requests.
export function pairQuestions(rows: Label[], kind: 'two' | 'mixed'): Label[] {
  const used = new Set<string>()
  const ordered = rows
    .map((row) => ({ row, key: digest([pairSeed, kind, row.id].join('/')) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map((x) => x.row)
  if (new Set(rows.map((r) => r.id)).size !== rows.length) throw Error('質問IDが重複しています。')
  const result: Label[] = []
  const connect = (a: Label, b: Label) =>
    a.question + (/[?？。！!]$/.test(a.question) ? '' : '。') + '別件で、' + b.question
  for (const a of ordered) {
    if (a.expected.length !== 1 || used.has(a.id)) continue
    const b = ordered.find(
      (r) =>
        !used.has(r.id) &&
        r.id !== a.id &&
        skeleton(r.question) !== skeleton(a.question) &&
        (kind === 'two'
          ? r.expected.length === 1 && r.expected[0] !== a.expected[0]
          : r.expected.length === 0) &&
        Math.max(connect(a, r).length, connect(r, a).length) <= 300,
    )
    if (!b) continue
    used.add(a.id)
    used.add(b.id)
    const [first, last] = result.length % 2 ? [b, a] : [a, b]
    result.push({
      id: [kind, first.id, last.id].join('-'),
      question: connect(first, last),
      expected: [...first.expected, ...last.expected],
    })
  }
  return result
}
