import ledger from '../data/provisions.json' with { type: 'json' }
export const asOf = ledger.asOf
export type Act = keyof typeof ledger.laws
type Article = { caption: string; paragraphs: Record<string, { text: string; sha256: string }> }
export type Citation = {
  key: string
  law: string
  lawId: string
  label: string
  location: string
  caption: string
  revision: string
  effectiveFrom: string
  url: string
  api: string
  sha256: string
  text: string
}
// Only resolve references present in the pinned ledger. Do not fall back to the latest version.
export function cite(key: string): Citation {
  const [act, num, paragraph, ...rest] = key.split('.')
  const law = ledger.laws[act as Act]
  const article = law && (law.articles as Record<string, Article>)[num]
  const p = article?.paragraphs?.[paragraph]
  if (rest.length || !p?.sha256) throw new Error('Unknown provision ' + key)
  const [n, ...branches] = num.split('_')
  const label =
    (num === 'body' ? '本則' : '第' + n + '条' + branches.map((x) => 'の' + x).join('')) +
    '第' +
    paragraph +
    '項'
  const title = act === 'age' ? '年齢計算ニ関スル法律' : law.title
  return {
    key,
    law: law.title,
    lawId: law.id,
    location: label,
    label: title + label,
    caption: article.caption,
    revision: law.revision,
    effectiveFrom: law.effectiveFrom,
    url: 'https://laws.e-gov.go.jp/law/' + law.id + '/' + law.revision.slice(law.id.length + 1),
    api: 'https://laws.e-gov.go.jp/api/2/law_data/' + law.revision + '?response_format=json',
    ...p,
  }
}
