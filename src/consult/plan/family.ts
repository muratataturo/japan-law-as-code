import { decide, getRule } from '../../registry.ts'
import { type Facts } from '../../engine.ts'
import { unlink } from './share.ts'
import { start } from '../dialog.ts'
import type { Part, Plan } from './index.ts'
import refs from '../../../data/references.lock.json' with { type: 'json' }

export type FamilyInput = { spouse: 'yes' | 'no'; children: number; net: number }
export const familyIds = ['inheritance', 'allowance', 'estate'] as const
export function isFamily(id?: string) {
  return familyIds.some((k) => k === id)
}

export const familyScope =
  '実子が1人以上で、相続人はその子と、いる場合の法律上の配偶者のみと仮定します。養子・代襲・放棄・欠格・遺言などの事情は含めません。各人の実際の取り分や納税額、配偶者の税額軽減、申告の要否は扱いません。'
const url = 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4152.htm'
const reference = refs.documents.find((x) => x.url === url)!
export const familySource = { url, sha256: reference.sha256, title: '国税庁 No.4152｜相続税の計算' }

export function familyEstimate(input: FamilyInput) {
  const { spouse, children, net } = input
  if (
    !['yes', 'no'].includes(spouse) ||
    !Number.isSafeInteger(children) ||
    children < 1 ||
    children > 99 ||
    !Number.isSafeInteger(net) ||
    net < 0 ||
    net > 1_000_000_000_000 ||
    net % 1000 !== 0
  )
    throw Error('正味の遺産額と家族構成を確認してください。')
  const inheritance = {
    spouse,
    children,
    grandchildren: 0,
    ancestors: 0,
    full: 0,
    half: 0,
    applicability: 'standard',
  }
  const allowance = {
    others: children + Number(spouse === 'yes'),
    adopted: 0,
    natural: 'yes',
    applicability: 'standard',
  }
  const deduction = decide('allowance', allowance)
  if (deduction.status !== 'calculated' || typeof deduction.values.amount !== 'number')
    throw Error('基礎控除を計算できませんでした。')
  const amount = deduction.values.amount
  const taxable = Math.max(0, net - amount)
  const estate = { taxable, ...inheritance }
  const inputs = { inheritance, allowance, estate } satisfies Record<string, Facts>
  const shares = decide('inheritance', inheritance)
  const total = decide('estate', estate)
  if (shares.status !== 'calculated' || total.status !== 'calculated' || typeof total.values.tax !== 'number')
    throw Error('相続関係を確認してください。')
  return {
    inputs,
    net,
    amount,
    taxable,
    shares: shares.headline,
    tax: total.values.tax,
    scope: familyScope,
    source: familySource,
  }
}

function familyQuestion(plan: Plan) {
  return plan.items.find((item) => isFamily(item.session.rule.id))?.session.question ?? plan.question
}

export function canCombineFamily(plan: Plan) {
  if (plan.family) return true
  const family = plan.items.filter((p) => isFamily(p.session.rule.id))
  return (
    family.length >= 2 &&
    family.every((p) => p.session.question === familyQuestion(plan)) &&
    family.some((p) => p.session.rule.id === 'estate') &&
    !/養子|代襲|放棄|遺言|遺留分|欠格|課税遺産総額|控除後の遺産|孫|子(?:供|ども)?(?:は|が)?(?:なし|いない|0人)/.test(
      familyQuestion(plan).normalize('NFKC'),
    ) &&
    family.every(
      (p) =>
        !p.confirmed &&
        !p.session.last &&
        !p.session.skipped.length &&
        !p.session.editing &&
        p.session.facts.taxable === undefined,
    )
  )
}

function replaceFamily(plan: Plan, next: Part[], family?: FamilyInput): Plan {
  for (const id of familyIds) plan = unlink(plan, id)
  const first = plan.items.findIndex((x) => isFamily(x.session.rule.id))
  const items = [
    ...plan.items.slice(0, first),
    ...next,
    ...plan.items.slice(first).filter((x) => !isFamily(x.session.rule.id)),
  ]
  return { ...plan, items, family, active: undefined }
}
export function combineFamily(plan: Plan, input: FamilyInput) {
  if (!canCombineFamily(plan)) throw Error('個別の回答は上書きできません。')
  const { inputs } = familyEstimate(input)
  const parts = familyIds.map((id) => ({
    session: start(getRule(id)!, familyQuestion(plan), inputs[id]),
    confirmed: true,
    origins: {},
  }))
  return replaceFamily(plan, parts, { spouse: input.spouse, children: input.children, net: input.net })
}

export function separateFamily(plan: Plan) {
  if (!plan.family) return plan
  return replaceFamily(
    plan,
    familyIds.map((id) => ({
      session: start(getRule(id)!, familyQuestion(plan), {}),
      confirmed: false,
      origins: {},
    })),
  )
}
