import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { history, verifyPrevious } from './read-sixth.ts'
import { sixthExamples } from './sixth-examples.ts'
import { sixthPages } from './sixth-pages.ts'
import { sixthListing } from '../checks/external/sixth.ts'
import oldPlan from '../checks/external/sixth-plan.json' with { type: 'json' }
import sixth from '../checks/external/sixth.json' with { type: 'json' }
import { digest } from '../checks/external/sampling.ts'
import { seventhListing, sampleSeventh, type Entry7 } from '../checks/external/seventh.ts'
import plan from '../checks/external/seventh-plan.json' with { type: 'json' }
import { seventhPages, protocol7, pdfHashes } from './seventh-pages.ts'

export const seventhFile = 'checks/external/seventh.json'

async function collect(entries: Entry7[]) {
  assert.equal(plan.suffix, oldPlan.suffix)
  const { prior, complete, questions } = await history()
  const pages = await sixthPages()
  const last = oldPlan.sources.flatMap((s) => sixthListing(s.id, pages.get(s.id)!))
  verifyPrevious(last, sixth.records)
  const old = [...prior, ...complete, ...questions, ...last]
  const { examples, literals, sources } = await sixthExamples(plan.candidate)
  const { records, groups } = sampleSeventh(entries, old, [...examples, ...literals], sources)
  const summarize = (list: unknown[]) => ({ count: list.length, sha256: digest(JSON.stringify(list)) })
  return {
    format: 'jp-law-ask-seventh-sample/v1',
    protocol: protocol7,
    candidate: plan.candidate,
    reference: plan.reference,
    comparison: {
      prior: summarize(
        old.map(({ url, listing, question }: { url: string; listing?: string; question: string }) => [
          url,
          listing ?? url,
          question,
        ]),
      ),
      examples: summarize(examples),
      literals: summarize(literals),
      sources: summarize(sources),
    },
    pdfHashes,
    groups,
    records,
  }
}
type Manifest7 = Awaited<ReturnType<typeof collect>>
export function verifyEntries(entries: Entry7[], records: Manifest7['records']) {
  assert.equal(entries.length, records.length)
  return entries.filter(({ question, ...location }, i) => {
    const { status, sha256, length, ...saved } = records[i]
    assert.deepEqual(location, saved)
    assert(
      length === question.length && sha256 === digest(question),
      '第7回の質問の指紋が異なります。' + location.id,
    )
    return status === 'selected'
  })
}

export async function readSeventh(action: 'init' | 'download' | 'check' | 'history' = 'check') {
  const pages = await seventhPages(action === 'download')
  const entries = plan.sources.flatMap((s) => seventhListing(s.id, pages.get(s.id)!))
  // Normal replay needs only these 19 originals. Reconstructing the duplicate
  // decisions is a separate check requiring all previous source archives.
  const manifest: Manifest7 =
    action === 'init' ? await collect(entries) : JSON.parse(readFileSync(seventhFile, 'utf8'))
  assert.equal(manifest.protocol, protocol7)
  assert.equal(manifest.candidate, plan.candidate)
  assert.equal(manifest.reference, plan.reference)
  assert.deepEqual(manifest.pdfHashes, pdfHashes)
  const rows = verifyEntries(entries, manifest.records)
  if (action === 'history')
    assert.deepEqual(await collect(entries), manifest, '抽出・除外記録が一致しません。')
  return { manifest, rows }
}
