import { jsonFile, maxLogBytes } from '../src/log-file.ts'
import { readFileSync } from 'node:fs'
import type { TaxChoice } from '../src/consult/plan/tax-sum.ts'
import { issueLinked } from '../src/consult/plan/family-record.ts'
import { familyEstimate, familyIds, type FamilyInput } from '../src/consult/plan/family.ts'
import { engineId, consultId } from './engine-id.ts'
import { getRule, rules } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { issue, replayLabels } from '../src/receipt.ts'
import { compareVersions } from '../src/compare-versions.ts'
import { trafficLabels } from '../src/traffic-record.ts'
import { checkMessages, verifyFile } from '../src/check-log.ts'

const [command, arg] = process.argv.slice(2)
function output(data: unknown) {
  process.stdout.write(jsonFile(data))
}
function load(path: string, limit = 1_000_000): unknown {
  const bytes = readFileSync(path === '-' ? 0 : path)
  if (bytes.byteLength > limit) throw new Error(limit / 1_000_000 + 'MB を超えるファイルです。')
  return JSON.parse(bytes.toString('utf8'))
}
try {
  if (command === 'list') output(rules.map(({ id, name, primary }) => ({ id, name, primary })))
  else if (command === 'show' && getRule(arg)) output(getRule(arg))
  else if (command === 'examples') output(examples.filter((x) => !arg || arg === x.rule))
  else if (command === 'example') {
    const example = examples.find((e) => e.id === arg)
    if (!example) throw new Error('設例 ID が見つかりません。')
    output(await issue(example.rule, example.facts, engineId, example.id))
  } else if (command === 'compare-pay') {
    const data = load(arg ?? '-')
    if (
      !data ||
      typeof data !== 'object' ||
      !('gross' in data) ||
      !('compareGross' in data) ||
      typeof data.compareGross !== 'number'
    )
      throw Error('年収と比較する年収を指定してください。')
    const { compareGross, ...facts } = data
    output(await issueLinked([{ id: 'salary', facts }], engineId, consultId, undefined, compareGross))
  } else if (command === 'sum-taxes') {
    const data = load(arg ?? '-')
    if (
      !data ||
      typeof data !== 'object' ||
      !('inputs' in data) ||
      !('sum' in data) ||
      Object.keys(data).some((k) => !['inputs', 'sum', 'compareGross'].includes(k))
    )
      throw Error('計算の入力と集計対象を指定してください。')
    const other = 'compareGross' in data ? data.compareGross : undefined
    if (other !== undefined && typeof other !== 'number') throw Error('比較する年収は円で指定してください。')
    output(
      await issueLinked(data.inputs, engineId, consultId, undefined, other, undefined, data.sum as TaxChoice),
    )
  } else if (command === 'consult') {
    output(await issueLinked(load(arg ?? '-'), engineId, consultId))
  } else if (command === 'family') {
    const family = load(arg ?? '-') as FamilyInput
    const { inputs } = familyEstimate(family)
    output(
      await issueLinked(
        familyIds.map((id) => ({ id, facts: inputs[id] })),
        engineId,
        consultId,
        family,
      ),
    )
  } else if (command === 'compare') {
    const raw = load(arg, maxLogBytes)
    const { kind, result } = await verifyFile(raw, engineId, undefined, consultId)
    if (result !== 'version' || kind === 'check' || kind === 'consult' || kind === 'traffic')
      throw Error('異なる版の判定ログまたはレビュー付き判定ログを指定してください。')
    const receipt = kind === 'receipt' ? raw : (raw as { receipt: unknown }).receipt
    output(await compareVersions(receipt, engineId))
  } else if (command === 'verify') {
    const raw = load(arg, maxLogBytes)
    const { kind, result } = await verifyFile(raw, engineId, undefined, consultId)
    output({
      result,
      kind,
      description:
        kind === 'traffic'
          ? trafficLabels[result]
          : kind === 'check'
            ? checkMessages[result]
            : replayLabels[result],
      ...(kind === 'review' ? { excluded: 'レビュー、日時、保存時のコミットは照合対象外です。' } : {}),
    })
    if (result !== 'match') process.exitCode = 1
  } else if (getRule(command)) {
    const receipt = await issue(command, load(arg ?? '-'), engineId)
    output(receipt)
    if (['missing', 'invalid'].includes(receipt.record.decision.status)) process.exitCode = 2
  } else {
    console.error(
      'node scripts/law.ts list | show <rule> | examples [rule] | example <id> | <rule> [input.json|-] | compare-pay <salaries.json|-> | family <amounts.json|-> | sum-taxes <taxes.json|-> | consult <inputs.json|-> | verify <receipt.json|-> | compare <old-receipt.json|->',
    )
    process.exitCode = 2
  }
} catch (error) {
  console.error(error instanceof SyntaxError ? 'JSON の形式を確認してください。' : (error as Error).message)
  process.exitCode = 2
}
