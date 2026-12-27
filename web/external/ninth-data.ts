import {
  compare9,
  totals9,
  type Label9,
  type Original9,
  type Log9,
  type Pair9,
  type Part9,
  type Version9,
  type Comparison9,
  type Grade9,
  type Rate9,
} from '../../checks/external/ninth-grade.ts'
import type { Side9, Group9 } from '../../checks/external/ninth.ts'
import type { Advice } from '../../checks/external/regression.ts'
import type { Catalog } from './eighth-data.ts'
import sites from '../../checks/external/ninth-sources.json' with { type: 'json' }
import sample from '../../checks/external/ninth.json' with { type: 'json' }
import { base, normal } from '../ui.tsx'

export type Book9 = Catalog & { guides: Record<string, Advice> }
export type Library9 = Record<Version9, Book9>
type Meta = {
  candidate: string
  reference: string
  labels: string
  sha256: string
  lock: string
  catalog: string
}
export const topics9 = {
  single: '全分野',
  road: '道路・交通',
  work: '仕事・保険',
  tax: '税金',
  home: '暮らし',
  consumer: '消費者',
  pairs: '複合',
}
export const keys9 = Object.keys(topics9) as (keyof typeof topics9)[]
export type Scope9 = keyof typeof topics9
export const tags9 = { full: '対応可能', partial: '一部対応', clarify: '要確認', outside: '対応外' }
// These qualitative notes were written after the freeze. Never use them
// to change expected fields, raw observations, or the scoring function.
const notes: Record<string, string> = {
  'kochi-18':
    '被害を訴える人の相談窓口が開きました。本人の相談には役立ちますが、事業主からの質問に必要な対応措置は残ります。',
  'kochi-31':
    '休憩中の外出に特化した案内も関連します。採点前に指定した2つの案内とは違いますが、外出の許可に関する部分を説明しています。電話を待つ時間の扱いも別に必要です。',
  'kochi-62':
    '対応外としたのは広すぎました。配置転換の案内では職種や勤務地を限定する合意を確認できます。本人の同意がない場合にこの命令が有効かは未確定です。',
  'higashi-6':
    '扶養の基準全体は判定できませんが、家族の健康保険の案内で続柄・仕送り・今後の収入を確認できます。部分対応とする余地を見落としました。',
  'alic-10':
    '返納の手続を聞いたため案内だけを期待しました。状態と除外条件の確認も関連します。余分な判定と採点されていますが、無関係な回答とは限りません。',
  'ako-4':
    '転入日の判定に加えて、1月1日が基準という案内が表示されました。関連する説明でも完全一致の採点では余分と数えます。',
  'higashi-2':
    '保険の比較案内に加え、両方の加入条件を確かめる判定も開きました。判定まで望む人には役立つ可能性があります。',
  'arita-22':
    '人数の入力は、列挙された子がすべて認定済みとは限らない点に注意が必要です。3人は年齢区分から推定した候補で、月額決定には認定状況の確認が必要です。',
}
export function gradingNote(t: Original9) {
  return t.side === 'reserve' ? notes[t.id] : undefined
}
export function method9(side: Side9) {
  return side === 'reserve' ? '/docs/ninth-confirm-policy.md' : '/docs/ninth-labels.md'
}
export const filters9 = {
  all: 'すべて',
  wanted: '判定・案内が必要',
  inputs: '入力も一致',
  direct: '判定・案内が一致',
  miss: '見落とし',
  extra: '取り違え・余分',
  ask: '聞き返しの不足',
  skip: '対応外で保留',
  full: '対応可能',
  partial: '一部対応',
  clarify: '要確認',
  outside: '対応外',
  unsafe: '対応外で判定開始',
  field: '入力に差',
  unavailable: '入力を確認できず',
  aligned: '別件を分割',
  one: '片方だけ一致',
  changed: '単独と入力が違う',
  answered: '判定・案内・条文を表示',
  failed: '一致しなかった記録',
  improve: '比較版から改善',
  decline: '比較版から後退',
  annotated: '採点後の注記あり',
}
export type Filter9 = keyof typeof filters9
export const ratio9 = (x: Rate9) => (x.total ? x.n + ' / ' + x.total : '未測定')
export const percent9 = (x: Rate9) => (x.total ? ((100 * x.n) / x.total).toFixed(1) + '%' : '未測定')
export const source9 = (t: Original9) => sites.find((s) => s.id === t.section)!
export const text9 = (x: Comparison9) => x.targets.map((t) => t.title).join(' ＋ ')
export const outcome9 = (g: Grade9): [string, string] => {
  if (g.direct) return g.withInputs ? ['ok', '一致'] : ['warn', '一致・入力に差']
  if (g.clarified) return ['ok', '聞き返し']
  if (g.status === 'outside')
    return g.clean ? ['hold', '保留'] : ['fail', g.started ? '対応外で判定' : '対応外に案内']
  if (g.status === 'clarify') return ['warn', g.opened ? '確認前に応答' : '確認不足']
  if (!g.aligned) return ['fail', '区切りに差']
  if (g.status === 'pair' && g.check.filter((x) => x.hit).length === 1) return ['warn', '片方だけ一致']
  if (g.check.some((s) => s.any)) return ['warn', '一部一致']
  return g.opened ? ['fail', '取り違え'] : ['fail', '見落とし']
}
export function matches9(x: Comparison9, f: Filter9) {
  const g = x.grades.candidate
  switch (f) {
    case 'all':
      return true
    case 'annotated':
      return x.targets.some((t) => !!gradingNote(t))
    case 'wanted':
      return g.wanted
    case 'inputs':
      return g.withInputs
    case 'direct':
      return g.direct
    case 'failed':
      return !g.correct
    case 'full':
    case 'partial':
    case 'clarify':
    case 'outside':
      return g.status === f
    case 'miss':
      return g.wanted && !g.direct && g.check.some((c) => c.missingRules.length || c.missingGuides.length)
    case 'extra':
      return (
        !g.correct &&
        g.opened &&
        (!g.wanted ||
          !g.aligned ||
          g.check.some((c) => c.extraRules.length || c.extraGuides.length) ||
          x.candidate.some((p) => p.article))
      )
    case 'ask':
      return g.status === 'clarify' && !g.clarified
    case 'skip':
      return g.status === 'outside' && g.clean
    case 'unsafe':
      return g.status === 'outside' && g.started
    case 'field':
      return g.fields.some((t) => t.state === 'wrong' || t.state === 'missing')
    case 'unavailable':
      return g.fields.some((t) => t.state === 'unavailable')
    case 'one':
      return g.status === 'pair' && g.check.filter((v) => v.hit).length === 1
    case 'aligned':
      return g.status === 'pair' && g.aligned
    case 'changed':
      return g.available && g.changes.length > 0
    case 'answered':
      return g.opened
    case 'improve':
      return g.correct && !x.grades.reference.correct
    case 'decline':
      return !g.correct && x.grades.reference.correct
  }
}
export function labels9(book: Book9, part: Pick<Part9, 'guides' | 'rules'>) {
  return [
    ...part.rules.map((k) => book.rules[k]?.name ?? k),
    ...part.guides.map((k) => book.guides[k]?.title ?? k),
  ]
}
const jsonl = <T>(s: string): T[] =>
  s
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line))
const uniq = <T>(list: T[]) => [...new Set(list)]
export function ninthData(
  side: Side9,
  rev: string,
  labels: string,
  raw: string,
  pairs: Pair9[],
  report: Meta,
  books: Library9,
) {
  const selected = sample.records.filter((x) => x.side === side && x.status === 'selected')
  const people = jsonl<Label9>(labels).map((t, i): Original9 => {
    const { id, position, section, group, sha256 } = selected[i]
    if (t.id !== id) throw Error(id)
    return { ...t, side, position, section, group: group as Group9, sha256 }
  })
  const byId = new Map(people.map((x) => [x.id, x]))
  const paired = new Map(pairs.map((x) => [x.id, x]))
  const items = compare9(
    jsonl<Log9>(raw).map((x) => ({
      ...x,
      targets: (paired.get(x.id)?.ids ?? [x.id]).map((k) => byId.get(k)!),
    })),
  )
  const group = (k: Scope9) =>
    items.filter((x) =>
      k === 'pairs'
        ? x.targets.length === 2
        : x.targets.length === 1 && (k === 'single' || x.targets[0].group === k),
    )
  const root = '#results/unknown/ninth' + (side === 'reserve' ? '-confirm' : '')
  const search = new Map(
    items.map((x) => [
      x.id,
      normal(
        [
          x.id,
          ...x.targets.flatMap((t) => [
            t.title,
            t.reason,
            t.gap ?? '',
            gradingNote(t) ?? '',
            source9(t).owner,
            source9(t).topic,
            topics9[t.group],
            tags9[t.status],
            ...labels9(books.candidate, t),
            ...t.guides,
            ...t.rules,
          ]),
          ...x.candidate.flatMap((p) => [
            p.prompt?.title ?? '',
            ...labels9(books.candidate, p),
            ...p.rules,
            ...p.guides,
          ]),
          outcome9(x.grades.candidate)[1],
        ].join(' '),
      ),
    ]),
  )
  function bundle(rows: Comparison9[]) {
    const keep = (v: Version9) => {
      const book = books[v]
      const parts = rows.flatMap((r) => r[v])
      const expected = v === 'candidate' ? rows.flatMap((r) => r.targets) : []
      const rules = uniq([
        ...parts.flatMap((p) => [...p.rules, ...p.suggestions]),
        ...expected.flatMap((t) => t.rules),
      ])
      const guides = uniq([...parts, ...expected].flatMap((p) => p.guides))
      const refs = uniq([
        ...rules.map((id) => book.rules[id].primary),
        ...guides.flatMap((id) => book.guides[id].refs),
      ])
      const subset = <T>(keys: string[], table: Record<string, T>) =>
        Object.fromEntries(keys.map((key) => [key, table[key]]))
      return {
        version: book.version,
        rules: subset(rules, book.rules),
        guides: subset(guides, book.guides),
        laws: subset(refs, book.laws),
      }
    }
    const sections = new Set(rows.flatMap((x) => x.targets.map((t) => t.section)))
    const { candidate, reference, labels, lock, sha256, catalog } = report
    return {
      format: 'jp-law-ask-ninth-export/v1',
      side,
      archivedAt: rev,
      pins: { candidate, reference, labels, lock, completeObservations: sha256, completeCatalog: catalog },
      method: base + '/blob/' + report.labels + method9(side),
      ...(side === 'reserve'
        ? {
            afterReview: Object.fromEntries(
              rows.flatMap((r) => r.targets.flatMap((t) => (gradingNote(t) ? [[t.id, gradingNote(t)]] : []))),
            ),
          }
        : {}),
      sources: sites.filter((s) => sections.has(s.id)),
      catalog: { reference: keep('reference'), candidate: keep('candidate') },
      summary: { reference: totals9(rows, 'reference'), candidate: totals9(rows, 'candidate') },
      items: rows.map((x) => ({ ...x, pair: paired.get(x.id) })),
    }
  }
  return { side, people, group, items, root, report, books, search, bundle, rev }
}
export type Study9 = ReturnType<typeof ninthData>
