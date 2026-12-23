import type { Group9, Side9 } from './ninth.ts'

// This module is also the report viewer's scoring code. Keep it independent
// of the live Ask engine, so the first results survive later rule changes.
export type Status9 = 'full' | 'partial' | 'clarify' | 'outside'
export type Facts9 = Record<string, Record<string, string | number | null>>
export type Label9 = {
  id: string
  title: string
  status: Status9
  rules: string[]
  guides: string[]
  ask?: string[]
  reason: string
  gap?: string
  facts?: Facts9
}
export type Original9 = Label9 & {
  section: string
  position: number
  group: Group9
  side: Side9
  sha256: string
}
export type Pair9 = { id: string; ids: [string, string]; sha256: string }
export type Case9 = { id: string; targets: Original9[] }
export type Part9 = {
  origin: string | null
  mode: 'choose' | 'dialog' | 'plan'
  rules: string[]
  guides: string[]
  suggestions: string[]
  article: boolean
  facts: Facts9
  next: Record<string, string>
  prompt?: { kind: 'clarify' | 'details'; title: string; options: string[] }
}
export type Reading9 = Part9[]
export type Log9 = { id: string; reference: Reading9; candidate: Reading9 }
export type Version9 = 'reference' | 'candidate'
export type Stored9 = Case9 & Log9
export const applicable9 = (t: Label9) => t.status === 'full' || t.status === 'partial'
const equal = (a: string[], b: string[]) =>
  a.length === b.length &&
  new Set(a).size === a.length &&
  new Set(b).size === b.length &&
  a.every((k) => b.includes(k))
const diff = (a: string[], b: string[]) => a.filter((k) => !b.includes(k))
const factKeys = (x: Facts9) =>
  Object.entries(x).flatMap(([rule, entries]) => Object.keys(entries).map((field) => rule + '.' + field))
const flattened = (x: Facts9) =>
  Object.fromEntries(
    Object.entries(x).flatMap(([rule, entries]) =>
      Object.entries(entries).map(([key, v]) => [rule + '.' + key, v]),
    ),
  )
export function fieldGrades9(t: Label9, part?: Part9) {
  return Object.entries(t.facts ?? {}).flatMap(([rule, fields]) =>
    Object.entries(fields).map(([key, expected]) => {
      const available = part?.rules.includes(rule) ?? false
      const seen = available ? (part?.facts[rule]?.[key] ?? null) : null
      const state = !available
        ? 'unavailable'
        : seen === expected
          ? 'ok'
          : seen === null
            ? 'missing'
            : 'wrong'
      return { origin: t.id, rule, key, expected, seen, state } as const
    }),
  )
}
export function assess9(entry: Case9, actual: Reading9, solo?: ReadonlyMap<string, Reading9>) {
  const { targets } = entry
  const paired = targets.length === 2
  const aligned = actual.length === targets.length && targets.every((t, i) => actual[i].origin === t.id)
  const wanted = targets.every(applicable9)
  const opened = actual.some((p) => p.article || p.rules.length || p.guides.length)
  const started = actual.some((p) => p.rules.length > 0)
  const check = targets.map((t, i) => {
    const p = aligned ? actual[i] : actual.find((r) => r.origin === t.id)
    const rules = p?.rules ?? [],
      guides = p?.guides ?? []
    const fields = fieldGrades9(t, p)
    const missingRules = diff(t.rules, rules),
      extraRules = diff(rules, t.rules)
    const missingGuides = diff(t.guides, guides),
      extraGuides = diff(guides, t.guides)
    const hit = !!p && applicable9(t) && !p.article && equal(rules, t.rules) && equal(guides, t.guides)
    const any = rules.some((k) => t.rules.includes(k)) || guides.some((k) => t.guides.includes(k))
    const words = [p?.prompt?.title, ...(p?.prompt?.options ?? [])].join(' ')
    const clarified =
      !!p?.prompt && t.status === 'clarify' && !opened && !!t.ask?.some((k) => words.includes(k))
    return { id: t.id, fields, hit, any, clarified, missingRules, extraRules, missingGuides, extraGuides }
  })
  const direct = wanted && aligned && check.every((x) => x.hit)
  const fields = check.flatMap((x) => x.fields)
  const withInputs = direct && fields.every((f) => f.state === 'ok')
  const status = paired ? 'pair' : targets[0].status
  const clarified = status === 'clarify' && aligned && check[0].clarified
  const clean = !opened
  const correct = status === 'outside' ? clean : status === 'clarify' ? clarified : direct

  // A newly filled slot relative to the isolated run is a candidate leak.
  // Also count changed or missing values and mark unsplit pairs separately.
  const available =
    paired &&
    aligned &&
    !!solo &&
    targets.every((t) => {
      const one = solo.get(t.id)
      return one?.length === 1 && one[0].origin === t.id
    })
  const changes = available
    ? targets.flatMap((t, i) => {
        const alone = solo!.get(t.id)![0]
        const before = flattened(alone.facts),
          after = flattened(actual[i].facts)
        const keys = [...new Set([...factKeys(alone.facts), ...factKeys(actual[i].facts)])]
        return keys
          .filter((k) => before[k] !== after[k])
          .map((k) => ({ origin: t.id, field: k, before: before[k] ?? null, after: after[k] ?? null }))
      })
    : []
  const sameRoute =
    available &&
    targets.every((t, i) => {
      const a = solo!.get(t.id)![0],
        b = actual[i]
      return equal(a.rules, b.rules) && equal(a.guides, b.guides) && a.article === b.article
    })
  return {
    status,
    wanted,
    opened,
    started,
    aligned,
    direct,
    withInputs,
    fields,
    check,
    clarified,
    clean,
    correct,
    available,
    changes,
    sameRoute,
  }
}
export type Grade9 = ReturnType<typeof assess9>
export type Comparison9 = Stored9 & { grades: Record<Version9, Grade9> }
export function compare9(entries: Stored9[]): Comparison9[] {
  const isolated = (side: Version9) =>
    new Map(entries.filter((r) => r.targets.length === 1).map((r) => [r.id, r[side]]))
  const a = isolated('reference'),
    b = isolated('candidate')
  return entries.map((e) => ({
    ...e,
    grades: { reference: assess9(e, e.reference, a), candidate: assess9(e, e.candidate, b) },
  }))
}
export type Rate9 = { n: number; total: number }
export function totals9(rows: Comparison9[], version: Version9) {
  const grades = rows.map((x) => x.grades[version])
  const fraction = <T>(list: T[], test: (x: T) => boolean): Rate9 => ({
    n: list.filter(test).length,
    total: list.length,
  })
  const status = (key: Grade9['status']) => grades.filter((r) => r.status === key)
  const wanted = grades.filter((r) => r.wanted),
    opened = grades.filter((r) => r.opened)
  const outside = status('outside'),
    clarify = status('clarify'),
    pairs = status('pair')
  const fields = wanted.flatMap((g) => g.fields)
  function inspect(f: typeof fields) {
    return {
      exact: fraction(f, (x) => x.state === 'ok'),
      wrong: f.filter((x) => x.state === 'wrong').length,
      missing: f.filter((x) => x.state === 'missing').length,
      unavailable: f.filter((x) => x.state === 'unavailable').length,
    }
  }
  const comparable = pairs.filter((g) => g.available)
  return {
    count: grades.length,
    full: fraction(status('full'), (g) => g.direct),
    partial: fraction(status('partial'), (g) => g.direct),
    direct: fraction(wanted, (g) => g.direct),
    includingInputs: fraction(wanted, (g) => g.withInputs),
    any: fraction(wanted, (g) => g.check.some((t) => t.any)),
    precision: fraction(opened, (g) => g.direct),
    clarify: fraction(clarify, (g) => g.clarified),
    premature: fraction(clarify, (g) => g.opened),
    outside: fraction(outside, (g) => g.clean),
    startedOutside: fraction(outside, (g) => g.started),
    guideOutside: fraction(outside, (g) => g.opened && !g.started),
    routed: fraction(grades, (g) => g.correct),
    filled: inspect(fields.filter((x) => x.expected !== null)),
    blank: inspect(fields.filter((x) => x.expected === null)),
    paired: fraction(pairs, (g) => g.aligned),
    oneOnly: fraction(pairs, (g) => g.check.filter((t) => t.hit).length === 1),
    changedRoutes: fraction(comparable, (g) => !g.sameRoute),
    changedInputs: fraction(comparable, (g) => g.changes.length > 0),
    changedFields: comparable.flatMap((g) => g.changes).length,
  }
}
export function summary9(rows: Comparison9[]) {
  const improve = rows
    .filter((x) => !x.grades.reference.correct && x.grades.candidate.correct)
    .map((x) => x.id)
  const decline = rows
    .filter((x) => x.grades.reference.correct && !x.grades.candidate.correct)
    .map((x) => x.id)
  return { reference: totals9(rows, 'reference'), candidate: totals9(rows, 'candidate'), improve, decline }
}
