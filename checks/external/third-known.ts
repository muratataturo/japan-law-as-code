import {
  pins3,
  compareThird,
  gradeThird,
  original3,
  groups3,
  type Attempt3,
  type Graded3,
  type Advice3,
  type Reading3,
} from './third-report.ts'
import type { Followup } from './known.ts'

export const recheck3 = {
  initial: '581b752b64c29b4c211c99b74abf91d8ee9e6293',
  before: pins3.candidate,
  after: '868b61d55810cfe8e022d6a8fe7f41b062b1115c',
} as const
export type Retry3 = Reading3 & { id: string; followups?: Followup[] }
export type FileProof3 = { title: string; sha256: string; bytes: number; checked: string }
export type Proofs3 = Record<string, FileProof3>
function allowed(value: object, keys: string[]) {
  if (Object.keys(value).some((k) => !keys.includes(k))) throw Error('再検査に指定外の列があります。')
}
export function replayRows<T extends { id: string; reference: Reading3; candidate: Reading3 }>(
  initial: T[],
  readings: Retry3[],
) {
  if (initial.length !== readings.length) throw Error('初見と再検査の行数が一致しません。')
  if (new Set(initial.map((x) => x.id)).size !== initial.length) throw Error('設問IDに重複があります。')
  return initial.map((sample, i): T => {
    const { id, followups, ...next } = readings[i]
    allowed(next, ['observed', 'routes', 'fields'])
    allowed(next.observed, ['mode', 'selected', 'suggestions', 'parts'])
    for (const p of next.observed.parts ?? []) allowed(p, ['mode', 'selected', 'suggestions'])
    for (const r of next.routes) allowed(r, ['guides', 'article'])
    if (id !== sample.id) throw Error('設問IDと順序が一致しません。')
    const parts = next.observed.parts ?? [next.observed]
    const seen = new Set<number>()
    for (const x of followups ?? []) {
      allowed(x, ['part', 'prompt', 'choices'])
      const route = next.routes[x.part]
      if (
        !Number.isInteger(x.part) ||
        !route ||
        seen.has(x.part) ||
        route.article ||
        (route.guides.length && !route.guides.includes('shift-change')) ||
        !['outside', 'choice'].includes(parts[x.part]?.mode) ||
        !x.prompt.trim() ||
        x.choices.some((c) => !c.trim()) ||
        new Set(x.choices).size !== x.choices.length
      )
        throw Error('聞き返しの記録が選択結果と対応しません。')
      seen.add(x.part)
    }
    return { ...sample, reference: sample.candidate, candidate: next }
  })
}
export type Known3 = Graded3 & {
  followups: Followup[]
  added: string[]
  recovered: boolean
  stopped: boolean
}
// The initial expectations contain only advice IDs available at first sight.
// Keep the strict comparison and attribute *additional* IDs separately.
// Do not promote a new answer to a correct prediction by changing the labels.
export function reviewRows(initial: Attempt3[], readings: Retry3[], introduced: string[]): Known3[] {
  const fresh = new Set(introduced)
  if (fresh.size !== introduced.length || introduced.some((id) => !id.trim()))
    throw Error('追加案内のIDが不正です。')
  const rows = replayRows(initial, readings).map(gradeThird)
  return rows.map((r, i) => {
    if ([...r.before.guides.selected, ...r.sample.guides].some((id) => fresh.has(id)))
      throw Error('初見で利用できた案内を追加案内にはできません。')
    return {
      ...r,
      followups: readings[i].followups ?? [],
      added: r.after.guides.extra.filter((id) => fresh.has(id)),
      recovered: !r.before.success && r.after.success && !!r.sample.expected.length,
      stopped: !r.before.success && r.after.success && !r.sample.expected.length,
    }
  })
}
type Detail = Pick<Known3, 'recovered' | 'stopped' | 'added' | 'followups'> & {
  after: Pick<Known3['after'], 'guides' | 'row' | 'noDirect'>
}
export function knownDetails(rows: Detail[]) {
  return {
    recovered: rows.filter((r) => r.recovered).length,
    stopped: rows.filter((r) => r.stopped).length,
    newAdviceIds: rows.reduce((n, r) => n + r.added.length, 0),
    newAdviceRows: rows.filter((r) => r.added.length).length,
    oldUnmatched: rows.reduce((n, r) => n + r.after.guides.extra.length - r.added.length, 0),
    questions: rows.filter((r) => r.followups.length).length,
    nothing: rows.filter((r) => r.after.noDirect && !r.followups.length && !r.after.row.suggestions.length)
      .length,
  }
}
export function knownReport3(
  initial: Attempt3[],
  readings: Retry3[],
  hashes: { initial: string; recheck: string },
  introduced: string[],
  advice: Advice3,
  sources: Proofs3,
) {
  if (initial.length !== 448 || Object.values(hashes).some((x) => !/^[a-f0-9]{64}$/.test(x)))
    throw Error('記録の件数または指紋が不正です。')
  const rows = reviewRows(initial, readings, introduced)
  checkSources(rows, advice, sources)
  const measure = (part: Known3[]) => {
    const strict = compareThird(part)
    return { ...strict, extra: knownDetails(part) }
  }
  return {
    format: 'jp-law-ask-third-known/v1',
    pins: recheck3,
    hashes,
    main: measure(rows.filter(original3)),
    groups: Object.fromEntries(groups3.map((k) => [k, measure(rows.filter((x) => x.sample.section === k))])),
    pairs: measure(rows.filter((x) => x.sample.tag === 'paired')),
    introduced,
    advice,
    sources,
  }
}

export function checkSources(
  rows: { sample: { guides: string[] }; after: { guides: { selected: string[] } } }[],
  advice: Advice3,
  sources: Proofs3,
) {
  const used = new Set(Object.values(advice).flatMap((a) => a.sources.map((s) => s.url)))
  if (
    Object.keys(sources).length !== used.size ||
    !Object.values(advice).every(
      (a) =>
        a.sources.length &&
        a.sources.every((s) => {
          const proof = sources[s.url]
          return (
            proof?.title === s.title &&
            /^[0-9a-f]{64}$/.test(proof.sha256) &&
            Number.isSafeInteger(proof.bytes) &&
            proof.bytes > 0 &&
            /^\d{4}-\d\d-\d\d$/.test(proof.checked)
          )
        }),
    )
  )
    throw Error('再検査の案内と資料の指紋が対応しません。')
  const ids = new Set(rows.flatMap((r) => [...r.after.guides.selected, ...r.sample.guides]))
  if (ids.size !== Object.keys(advice).length || [...ids].some((k) => !Object.hasOwn(advice, k)))
    throw Error('再検査の案内本文が選択結果と違います。')
}
