import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  compareKnown,
  knownCommit,
  knownReport,
  type Replay,
  type Followup,
} from '../checks/external/known.ts'
import { digest } from '../checks/external/sampling.ts'
import type { Advice, Reading } from '../checks/external/regression.ts'
import type { Attempt } from '../checks/external/report.ts'
import type { SecondAttempt } from '../checks/external/second-report.ts'
import { capture, loadRuntime } from './external-runtime.ts'
import { prompts } from './external-set.ts'
import { secondInputs } from './second-inputs.ts'

const args = process.argv.slice(2)
assert(args.length === 0 || (args.length === 1 && args[0] === '--record'))
const dir = 'checks/external/'
mkdirSync('.local', { recursive: true })
const tmp = resolve(mkdtempSync('.local/known-'))
try {
  const tar = tmp + '/rev.tar'
  execFileSync('git', ['archive', '--format=tar', '-o', tar, knownCommit, 'src', 'checks', 'data'])
  execFileSync('tar', ['-xf', tar, '-C', tmp])
  function pinned<T>(file: string) {
    const raw = readFileSync(tmp + '/' + dir + file, 'utf8')
    assert.equal(digest(raw), digest(readFileSync(dir + file)), file)
    return {
      rows: raw
        .trimEnd()
        .split('\n')
        .map((s) => JSON.parse(s) as T),
      hash: digest(raw),
    }
  }
  const first = pinned<Attempt>('observed.jsonl')
  const after = pinned<Reading>('after.jsonl')
  const second = pinned<SecondAttempt>('second-observed.jsonl')
  const runtime = await loadRuntime(tmp)
  const uri = (file: string) => pathToFileURL(tmp + '/src/consult/' + file).href
  const { clarify }: typeof import('../src/consult/clarify.ts') = await import(uri('clarify.ts'))
  const { missingDetails }: typeof import('../src/consult/missing-details.ts') = await import(
    uri('missing-details.ts')
  )
  const advice: Record<string, Advice> = {}
  const replay: Replay[] = []
  for (const [round, inputs, reference] of [
    ['first', prompts(), first.rows],
    ['second', secondInputs(), second.rows],
  ] as const) {
    assert.equal(inputs.length, reference.length)
    for (const [i, { id, expected, question, section }] of inputs.entries()) {
      const frozen = reference[i]
      assert.deepEqual(
        { id, expected, section },
        { id: frozen.id, expected: frozen.expected, section: frozen.section },
      )
      const reading = capture(runtime, advice, id, question)
      const items = reading.observed.parts ?? [reading.observed]
      const followups: Followup[] = []
      // Match the two contextual prompts in web/consult/index.tsx at knownCommit.
      // A field inside an already opened calculator is not a clarification here.
      for (const [part, text] of runtime.splitRequests(question).entries()) {
        const item = items[part]
        if (!['choice', 'outside'].includes(item.mode)) continue
        const { article, guides } = reading.routes[part]
        if (article) continue
        const context = (!guides.length || guides.includes('shift-change')) && clarify(text)
        if (context) {
          followups.push({ part, prompt: context.prompt, choices: context.options.map((x) => x.label) })
          continue
        }
        const weatherOnly =
          /天気|天候|明日の気温/.test(text) && !/法|規定|規制|条文|責任|手当|義務/.test(text)
        if (!runtime.articleIntent(text) && !item.suggestions.length && !guides.length && !weatherOnly) {
          const missing = missingDetails(text)
          if (missing) followups.push({ part, prompt: missing.title, choices: [] })
        }
      }
      replay.push({ round, ...reading, ...(followups.length ? { followups } : {}) })
    }
  }
  const raw = replay.map((r) => JSON.stringify(r) + '\n').join('')
  const rows = compareKnown(first.rows, after.rows, second.rows, replay)
  const report = knownReport(
    rows,
    { first: first.hash, after: after.hash, second: second.hash, replay: digest(raw) },
    advice,
  )
  for (const [file, value] of [
    ['known.jsonl', raw],
    ['known.json', JSON.stringify(report, null, 2) + '\n'],
  ]) {
    if (args[0] === '--record') writeFileSync(dir + file, value)
    else assert.equal(digest(readFileSync(dir + file)), digest(value), '記録が再現しません。' + file)
  }
  console.log('既知の質問を再測定', knownCommit, JSON.stringify(report.scores), report.hashes.replay)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
