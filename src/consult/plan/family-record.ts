import { digest, type replay } from '../../receipt.ts'
import { type ConsultRecord, issueConsult, verifyConsult } from './record.ts'
import { familyEstimate, familyIds, type FamilyInput } from './family.ts'

const version = 'jp-law-simple-family/v1'
type Link = { version: string; input: FamilyInput; calculation: ReturnType<typeof familyEstimate> }
export type WithFamily = ConsultRecord & { family?: Link }

// Optional, additive calculation. A consultation without it retains its exact byte format,
// code identity and verification path, including logs downloaded before this feature existed.
export async function issueLinked(
  inputs: unknown,
  engine: string,
  consult: string,
  family?: FamilyInput,
): Promise<WithFamily> {
  const record = await issueConsult(inputs, engine, consult)
  if (family === undefined) return record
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
  const { sha256: _, ...content } = record
  const merged = { ...content, family: { version, input, calculation } }
  return { ...merged, sha256: await digest(merged) }
}

export async function verifyLinked(
  raw: unknown,
  engine: string,
  consult: string,
): Promise<Awaited<ReturnType<typeof replay>>> {
  if (!raw || typeof raw !== 'object' || !('family' in raw)) return verifyConsult(raw, engine, consult)
  try {
    const { sha256, family, ...base } = raw as WithFamily
    if (!family || !family.input || typeof sha256 !== 'string') return 'invalid'
    if ((await digest({ ...base, family })) !== sha256) return 'modified'
    if (family.version !== version) return 'version'
    const status = await verifyConsult({ ...base, sha256: await digest(base) }, engine, consult)
    if (status !== 'match') return status
    const expected = await issueLinked(base.inputs, engine, consult, family.input)
    return expected.sha256 === sha256 ? 'match' : 'mismatch'
  } catch {
    return 'invalid'
  }
}
