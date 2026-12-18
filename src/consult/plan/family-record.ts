import { taxSum, sumVersion, type TaxChoice, type TaxSum } from './tax-sum.ts'
import { giftVersion, categorizeGift, type GiftInput } from './gift.ts'
import { comparePay, type PayComparison } from './pay-comparison.ts'
import { digest, issue, type replay } from '../../receipt.ts'
import { type ConsultRecord, issueConsult, verifyConsult } from './record.ts'
import { familyEstimate, familyIds, type FamilyInput } from './family.ts'

const version = 'jp-law-simple-family/v1'
type Link = { version: string; input: FamilyInput; calculation: ReturnType<typeof familyEstimate> }
const payVersion = 'jp-law-pay-comparison/v1'
type PayLink = { version: string; calculation: PayComparison; income: Awaited<ReturnType<typeof issue>> }
type GiftLink = { version: string; input: GiftInput; calculation: ReturnType<typeof categorizeGift> }
export type WithFamily = ConsultRecord & {
  family?: Link
  comparison?: PayLink
  gift?: GiftLink
  sum?: TaxSum
}

// Optional, additive calculation. A consultation without it retains its exact byte format,
// code identity and verification path, including logs downloaded before this feature existed.
export async function issueLinked(
  inputs: unknown,
  engine: string,
  consult: string,
  family?: FamilyInput,
  compareGross?: number,
  gift?: GiftInput,
  sum?: TaxChoice,
): Promise<WithFamily> {
  const record = await issueConsult(inputs, engine, consult)
  if (family === undefined && compareGross === undefined && gift === undefined && sum === undefined)
    return record
  const { sha256: _, ...content } = record
  const merged: Omit<WithFamily, 'sha256'> = { ...content }
  if (compareGross !== undefined) {
    const facts = record.inputs.find((p) => p.id === 'salary')?.facts
    if (!facts) throw Error('比較する給与の試算を先に確定してください。')
    const calculation = comparePay(facts, compareGross)
    const income = await issue(
      'income',
      { taxable: calculation.second.taxable, applicability: 'standard' },
      engine,
    )
    merged.comparison = { version: payVersion, calculation, income }
  }
  if (gift !== undefined) {
    const part = record.inputs.find((p) => p.id === 'gift')
    const input = structuredClone(gift)
    const calculation = categorizeGift(input)
    if (!part?.facts || part.origins || (await digest(part.facts)) !== (await digest(calculation.facts)))
      throw Error('贈与の区分と税額計算の入力が一致しません。')
    merged.gift = { version: giftVersion, input, calculation }
  }
  if (sum !== undefined) merged.sum = taxSum(record.inputs, compareGross, sum)
  if (family !== undefined) merged.family = await familyLink(record, family)
  return { ...merged, sha256: await digest(merged) }
}

async function familyLink(record: ConsultRecord, family: FamilyInput): Promise<Link> {
  if (!family || typeof family !== 'object' || Object.keys(family).length !== 3)
    throw Error('家族構成を確認してください。')
  const input = { spouse: family.spouse, children: family.children, net: family.net }
  const calculation = familyEstimate(input)
  for (const id of familyIds) {
    const part = record.inputs.find((p) => p.id === id)
    if (
      part?.origins ||
      !part?.facts ||
      (await digest(part.facts)) !== (await digest(calculation.inputs[id]))
    )
      throw Error('家族構成と3つの判定の入力が一致しません。')
  }
  return { version, input, calculation }
}

export async function verifyLinked(
  raw: unknown,
  engine: string,
  consult: string,
): Promise<Awaited<ReturnType<typeof replay>>> {
  if (
    !raw ||
    typeof raw !== 'object' ||
    (!('family' in raw) && !('comparison' in raw) && !('gift' in raw) && !('sum' in raw))
  )
    return verifyConsult(raw, engine, consult)
  try {
    const { sha256, ...body } = raw as WithFamily
    const { family, comparison, gift, sum, ...base } = body
    if (
      typeof sha256 !== 'string' ||
      ('sum' in body && !sum?.input) ||
      ('family' in body && !family?.input) ||
      ('gift' in body && !gift?.input) ||
      ('comparison' in body && comparison?.calculation?.annual?.after === undefined)
    )
      return 'invalid'
    if ((await digest(body)) !== sha256) return 'modified'
    if (
      (sum && sum.version !== sumVersion) ||
      (family && family.version !== version) ||
      (comparison && comparison.version !== payVersion) ||
      (gift && gift.version !== giftVersion)
    )
      return 'version'
    const status = await verifyConsult({ ...base, sha256: await digest(base) }, engine, consult)
    if (status !== 'match') return status
    const expected = await issueLinked(
      base.inputs,
      engine,
      consult,
      family?.input,
      comparison?.calculation.annual.after,
      gift?.input,
      sum?.input,
    )
    return expected.sha256 === sha256 ? 'match' : 'mismatch'
  } catch {
    return 'invalid'
  }
}
