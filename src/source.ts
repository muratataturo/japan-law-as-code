import garageTables from '../data/garage-tables.json' with { type: 'json' }
import parkingTariff from '../data/parking-table.json' with { type: 'json' }
import histories from '../data/family-transition.json' with { type: 'json' }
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
  relatedTable?: typeof parkingTariff
  garageTables?: typeof garageTables
  transition?: (typeof histories)[keyof typeof histories]
}
// The 2021 amendment is archived under 不動産登記法 in the e-Gov ledger.
// Keep the supplement's article namespace separate from articles in the main body.
export function supplement(num: string) {
  // The original supplementary provisions have no AmendLawNum in e-Gov.
  if (num === 'root_body') return { article: 'body', descriptor: undefined, prefix: '附則' }
  const original = num.match(/^root_(\d+(?:_\d+)*)$/)
  if (original) return { article: original[1], descriptor: undefined, prefix: '附則' }
  if (num === 'h16n104_19')
    return {
      article: '19',
      descriptor: '平成一六年六月一一日法律第一〇四号',
      prefix: '附則（平成16年法律第104号）',
    }
  if (num === 'h26n64_14')
    return {
      article: '14',
      descriptor: '平成二六年六月一一日法律第六四号',
      prefix: '附則（平成26年法律第64号）',
    }
  if (num === 'h18co4_body')
    return {
      article: 'body',
      descriptor: '平成一八年二月二〇日内閣府令第四号',
      prefix: '附則（平成18年内閣府令第4号）',
    }
  if (num === 'h28co49_16')
    return {
      article: '16',
      descriptor: '平成二八年七月一五日内閣府令第四九号',
      prefix: '附則（平成28年内閣府令第49号）',
    }
  const family = num.match(/^r6n33_(\d+)$/)
  if (family)
    return {
      article: family[1],
      descriptor: '令和六年五月二四日法律第三三号',
      prefix: '附則（令和6年法律第33号）',
    }
  const split = num.match(/^r7n74_(\d+)$/)
  if (split)
    return {
      article: split[1],
      descriptor: '令和七年六月二〇日法律第七四号',
      prefix: '附則（令和7年法律第74号）',
    }
  const gifts = num.match(/^r5n3_(\d+)$/)
  if (gifts)
    return {
      article: gifts[1],
      descriptor: '令和五年三月三一日法律第三号',
      prefix: '附則（令和5年法律第3号）',
    }
  const match = num.match(/^r3n24_(\d+)$/)
  return match
    ? {
        article: match[1],
        descriptor: '令和三年四月二八日法律第二四号',
        prefix: '附則（令和3年法律第24号）',
      }
    : undefined
}

// Only resolve references present in the pinned ledger. Do not fall back to the latest version.
export function cite(key: string): Citation {
  const [act, num, paragraph, ...rest] = key.split('.')
  const law = ledger.laws[act as Act]
  const article = law && (law.articles as Record<string, Article>)[num]
  const p = article?.paragraphs?.[paragraph]
  if (rest.length || !p?.sha256) throw new Error('Unknown provision ' + key)
  const appendix = supplement(num)
  const [n, ...branches] = (appendix?.article ?? num).split('_')
  const label =
    (appendix?.prefix ?? '') +
    (appendix?.article === 'body'
      ? ''
      : num === 'body'
        ? '本則'
        : '第' + n + '条' + branches.map((x) => 'の' + x).join('')) +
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
    ...(key === 'storageOrder.root_body.2' ? { garageTables: structuredClone(garageTables) } : {}),
    ...(key === 'trafficOrder.17_3.1' ? { relatedTable: structuredClone(parkingTariff) } : {}),
    ...(Object.hasOwn(histories, key) ? { transition: histories[key as keyof typeof histories] } : {}),
  }
}
