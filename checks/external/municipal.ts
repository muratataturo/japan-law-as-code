import { digest, grams, nearDuplicate, skeleton, type Sample } from './sampling.ts'

export const council = {
  owner: 'CC-BY 4.0 子育てオープンデータ協議会',
  source: 'https://www.asukoe.co.jp/news/kosodate_opendata_report/',
  url: 'https://www.asukoe.co.jp/wp-content/uploads/342cebcee287f1fbe89944e56ea7a8fe.xlsx',
  license: 'https://creativecommons.org/licenses/by/4.0/',
  sha256: '27ddcb03f5f7cce12d27fc28e4db16eb80e618b0e151a3c6a73a8126205f72bb',
  columnSha256: 'f607be31a3d5423552c44f2adeec395c7124541e0a3975ecb52a791919a7b664',
}

export function municipalCorpus(data: [number, string][], previous: Pick<Sample, 'question'>[]) {
  const seen = new Set(previous.map((x) => skeleton(x.question)))
  const prior = Array.from(seen, grams)
  const selected: { line: number; question: string }[] = []
  const stats = { source: data.length, length: 0, repeated: 0, similar: 0, selected: 0 }
  for (const [line, question] of data) {
    const normalized = skeleton(question)
    if (normalized.length < 5 || question.length > 300) {
      stats.length++
      continue
    }
    if (seen.has(normalized)) {
      stats.repeated++
      continue
    }
    seen.add(normalized)
    const features = grams(normalized)
    if (prior.some((s) => nearDuplicate(features, s))) {
      stats.similar++
      continue
    }
    selected.push({ line, question })
    prior.push(features)
  }
  stats.selected = selected.length
  const ids = selected.map((r) => [r.line, digest(r.question)])
  return { rows: selected, plan: { archive: council, stats, sha256: digest(JSON.stringify(ids)) } }
}
