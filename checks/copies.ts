import type { Suite, Probe } from './scenarios.ts'

// Enumerate the finite choices from a separate table, including paths with no extra fields.
const status = ['unmet', 'calculated', 'calculated', 'calculated', 'review', 'invalid'] as const
const routeTable = [
  [1, 1, 2, -1, 4],
  [1, -1, 2, -1, 4],
  [5, -1, 4, -1, 4],
  [4, 4, 4, 4, 4],
] as const
function requests(p: Probe) {
  const recordTypes = ['current', 'former', 'dead', 'review']
  const people = ['self', 'house', 'agent', 'other', 'review']
  for (const [i, record] of recordTypes.entries())
    for (const [j, caller] of people.entries()) {
      const k = routeTable[i][j]
      const base = { record, caller }
      if (k === -1) p(base, 'missing')
      for (const [n, purpose] of ['right', 'public', 'reason', 'search', 'review'].entries()) {
        if (k !== -1 && n !== 0) continue
        const r = k === -1 ? [3, 3, 3, 0, 4][n] : k
        p(
          k === -1 ? { ...base, purpose } : base,
          status[r],
          r > 3 ? {} : { ownRequest: +(r === 1), byAgent: +(r === 2), byPetition: +(r === 3) },
        )
      }
    }
}
function fields(p: Probe) {
  const records = ['ordinary', 'wide', 'former', 'other', 'past', 'review']
  const marks = ['relation', 'domicile', 'number', 'code']
  // 1 requestable, 0 unavailable, 2 further consideration, 3 stop
  const table = ['1111', '1011', '1111', '2200', '2200', '3333']
  for (const [i, channel] of records.entries())
    for (const [j, mark] of marks.entries()) {
      const n = Number(table[i][j])
      p(
        { channel, mark },
        (['unmet', 'met', 'calculated', 'review'] as const)[n],
        n === 3 ? {} : { specify: +(n === 1), additionalReview: +(n === 2) },
      )
    }
}
function atDesk(family: boolean, p: Probe) {
  const records = family
    ? ['full', 'archive', 'original', 'extract', 'history', 'unsupported', 'review']
    : ['current', 'domicile', 'removed', 'extract', 'review']
  const people = family
    ? ['self', 'spouse', 'line', 'other', 'agent', 'mail', 'review']
    : ['self', 'house', 'agent', 'other', 'review']
  const recordCount = family ? 3 : 1,
    peopleCount = family ? 3 : 2
  for (const [i, paper] of records.entries()) {
    if (paper === 'review') {
      p({ paper }, 'review')
      continue
    }
    if (i >= recordCount) {
      p({ paper }, 'unmet', { widePossible: 0 })
      continue
    }
    p({ paper }, 'missing')
    for (const [j, who] of people.entries()) {
      if (who === 'review') {
        p({ paper, who }, 'review')
        continue
      }
      if (j >= peopleCount) {
        p({ paper, who }, 'unmet', { widePossible: 0 })
        continue
      }
      p({ paper, who }, 'missing')
      p({ paper, who, photo: 'valid' }, 'met', { widePossible: 1 })
      p({ paper, who, photo: 'none' }, 'unmet', { widePossible: 0 })
      p({ paper, who, photo: 'review' }, 'review')
    }
  }
}
export const copiesSuites: Suite[] = [
  {
    rule: 'copyrequest',
    method: '現在・転出等・死亡と請求者の組み合わせを表にし、第三者の理由を全列挙。',
    generate: requests,
  },
  {
    rule: 'copyentry',
    method: '請求経路と記載項目を掛け合わせ、追加審査・省略・請求・保留の別表で照合。',
    generate: fields,
  },
  {
    rule: 'copywide',
    method: '書類・同一世帯・代理・本人確認の組み合わせを広域住民票の対象表で照合。',
    generate: (p) => atDesk(false, p),
  },
  {
    rule: 'familywide',
    method: '戸籍の種類、直系・配偶者・兄弟姉妹、請求方法と本人確認の全経路。',
    generate: (p) => atDesk(true, p),
  },
]
