import { asOf, cite } from './source.ts'

export type Scalar = number | string
export type Facts = Record<string, Scalar>
export type Field = { label: string; help?: string } & (
  | { type: 'integer'; unit: string; min: number; max: number }
  | { type: 'choice'; choices: Record<string, string> }
  | { type: 'date' }
)
export function integer(label: string, unit: string, min = 0, max = 1_000_000, help?: string) {
  return { type: 'integer' as const, label, unit, min, max, ...(help ? { help } : {}) }
}
export function choice<const C extends Record<string, string>>(label: string, choices: C, help?: string) {
  return { type: 'choice' as const, label, choices, ...(help ? { help } : {}) }
}
export function date(label: string, help?: string) {
  return { type: 'date' as const, label, ...(help ? { help } : {}) }
}
export function scope(label: string, standard: string, extra = '例外や不明点がある') {
  return choice(label, { standard, review: extra })
}
type Fields = Record<string, Field>
type Input<F extends Fields> = {
  -readonly [K in keyof F]: F[K] extends { type: 'integer' }
    ? number
    : F[K] extends { choices: infer C }
      ? keyof C & string
      : string
}
export type Status = 'met' | 'unmet' | 'calculated' | 'review' | 'missing' | 'invalid' | 'unsupported'
export const statusNames: Record<Status, string> = {
  met: '条件を満たす',
  unmet: '条件に届かない',
  calculated: '計算結果',
  review: '個別確認',
  missing: '情報不足',
  invalid: '入力エラー',
  unsupported: '収録対象外',
}
export type Step = { label: string; detail: string; refs: string[] }
export type Outcome = {
  status: Status
  headline: string
  detail: string
  values: Facts
  fieldsToCheck?: string[]
}
export type Decision = Outcome & {
  asOf: string
  rule: string
  steps: Step[]
  refs: string[]
  issues: string[]
}
export type StepFn = (label: string, detail: string, ref: string, ...refs: string[]) => void
type RuleSpec<F extends Fields> = {
  id: string
  area: string
  name: string
  question: string
  scope: string
  primary: string
  reading?: { title: string; url: string }[]
  fields: F
  // When no step has run, let validated fields narrow the reference list.
  // This hook cannot fill gaps or decide a substantive outcome.
  inputRefs?: (facts: Readonly<Partial<Input<F>>>) => [string, ...string[]]
  // A known disqualifying condition may settle coverage alone. This check
  // runs on both partial and complete input, after validating every supplied field.
  excludeCoverage?: (facts: Readonly<Partial<Input<F>>>) => Exclusion | undefined
  // An incompleteReview hook can only produce a documented hold.
  incompleteReview?: (facts: Partial<Input<F>>) => Hold | undefined
  run: (facts: Input<F>, step: StepFn) => Outcome
}
type Exclusion = { headline: string; detail: string; refs: [string, ...string[]] }
type Hold = { detail: string; reason: string; refs: [string, ...string[]] }
export type Rule = Omit<RuleSpec<Fields>, 'run' | 'incompleteReview' | 'inputRefs' | 'excludeCoverage'> & {
  // Only conditional rules can omit a field. Supplied values still pass validation.
  inactive?: (facts: Readonly<Facts>) => readonly string[]
  excludeCoverage?: (facts: Facts) => Exclusion | undefined
  inputRefs?: (facts: Facts) => [string, ...string[]]
  run: (facts: Facts, step: StepFn) => Outcome
  incompleteReview?: (facts: Facts) => Hold | undefined
}
export function rule<const F extends Fields>(spec: RuleSpec<F>): Rule {
  cite(spec.primary)
  const { incompleteReview, inputRefs, excludeCoverage, ...rest } = spec
  return {
    ...rest,
    ...(inputRefs ? { inputRefs: (facts: Facts) => inputRefs(facts as Partial<Input<F>>) } : {}),
    ...(excludeCoverage
      ? { excludeCoverage: (facts: Facts) => excludeCoverage(facts as Partial<Input<F>>) }
      : {}),
    ...(incompleteReview
      ? { incompleteReview: (facts: Facts) => incompleteReview(facts as Partial<Input<F>>) }
      : {}),
    run: (facts, step) => spec.run(facts as Input<F>, step),
  }
}
// A conditional rule must handle an absent value explicitly even in run().
// In particular, inactive money fields never become numeric zero by default.
export function conditionalRule<const F extends Fields>(
  spec: Omit<RuleSpec<F>, 'run'> & {
    inactive: (facts: Readonly<Partial<Input<F>>>) => readonly (keyof F & string)[]
    run: (facts: Readonly<Partial<Input<F>>>, step: StepFn) => Outcome
  },
): Rule {
  const { inactive, run, ...common } = spec
  return {
    ...rule<F>({ ...common, run: (facts, step) => run(facts, step) }),
    inactive: (facts) => inactive(facts as Partial<Input<F>>),
  }
}

export function result(status: Status, headline: string, detail: string, values: Facts = {}): Outcome {
  return { status, headline, detail, values }
}
export const review = (detail: string) => result('review', '個別の確認が必要です', detail)
export function invalid(detail: string, first: string, ...other: string[]): Outcome {
  return {
    ...result('invalid', '入力の組み合わせを確認してください', detail),
    fieldsToCheck: [first, ...other],
  }
}
export function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(value)) return false
  const dt = new Date(value + 'T00:00:00Z')
  return Number.isFinite(dt.getTime()) && dt.toISOString().slice(0, 10) === value
}
export function fieldError(field: Field, value: unknown): string | undefined {
  switch (field.type) {
    case 'integer':
      if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < field.min || value > field.max)
        return field.label + 'は' + field.min + '〜' + field.max + field.unit + 'の整数で入力してください。'
      break
    case 'date':
      if (!validDate(value)) return field.label + 'は実在する日付（YYYY-MM-DD）で入力してください。'
      break
    case 'choice':
      if (typeof value !== 'string' || !Object.hasOwn(field.choices, value))
        return field.label + 'の選択肢を確認してください。'
  }
}
export function assess(rule: Rule | undefined, raw: unknown): Decision {
  const facts: Facts = {}
  const context = (r: Rule): [string, ...string[]] => r.inputRefs?.(facts) ?? [r.primary]
  const steps: Step[] = []
  const step: StepFn = (label, detail, ...refs) => {
    steps.push({ label, detail, refs })
  }
  function finish(out: Outcome, issues: string[] = []): Decision {
    const refs = rule ? [...new Set(steps.length ? steps.flatMap((s) => s.refs) : context(rule))] : []
    return { asOf, rule: rule?.id ?? '', ...out, steps, refs, issues }
  }
  if (!rule) return finish(result('unsupported', '未収録のルールです', '収録一覧から論点を選んでください。'))
  if (
    !raw ||
    typeof raw !== 'object' ||
    Array.isArray(raw) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(raw))
  )
    return finish(result('invalid', '入力形式を確認してください', '項目名と値の組を一つ入力してください。'))
  const input = raw as Record<string, unknown>
  const absent: string[] = []
  const wrongKeys: string[] = []
  const errors: string[] = []
  for (const key of Object.keys(input))
    if (!Object.hasOwn(rule.fields, key)) errors.push('未定義の項目があります。')
  for (const [key, field] of Object.entries(rule.fields)) {
    const value = input[key]
    if (!Object.hasOwn(input, key) || value === undefined || value === null || value === '') {
      absent.push(key)
    } else {
      const message = fieldError(field, value)
      if (message) {
        errors.push(message)
        wrongKeys.push(key)
      } else facts[key] = value as Scalar
    }
  }
  if (errors.length)
    return finish(
      {
        ...result('invalid', '入力を確認してください', errors.join(' ')),
        ...(wrongKeys.length ? { fieldsToCheck: wrongKeys } : {}),
      },
      errors,
    )
  const exclusion = rule.excludeCoverage?.(facts)
  if (exclusion) {
    step('この制度の対象外となる理由', exclusion.detail, ...exclusion.refs)
    return finish(result('unmet', exclusion.headline, exclusion.detail, { covers: 0 }))
  }
  const inactive = rule.inactive?.(facts)
  const absentKeys = inactive ? absent.filter((k) => !inactive.includes(k)) : absent
  if (absentKeys.length) {
    const missing = absentKeys.map((k) => rule.fields[k].label)
    const hold = rule.incompleteReview?.(facts)
    if (hold) {
      step('数値を補わず個別確認', hold.reason, ...hold.refs)
      return finish(review(hold.detail), missing)
    }
    return finish(
      {
        ...result('missing', '判定に必要な情報が足りません', missing.join('、') + 'を入力してください。'),
        fieldsToCheck: absentKeys,
      },
      missing,
    )
  }
  const outcome = rule.run(facts, step)
  if (outcome.status === 'review' && !steps.length)
    step('この実装で判定を保留した理由', outcome.detail, ...context(rule))
  return finish(outcome)
}
