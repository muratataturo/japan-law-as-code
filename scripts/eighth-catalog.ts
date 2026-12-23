import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import type { Advice6 } from '../checks/external/sixth-report.ts'
import type { Attempt8 } from '../checks/external/eighth-report.ts'

// Bind the human-readable labels to the code the observer actually loaded.
export async function catalog8(
  dir: string,
  version: string,
  rows: Attempt8[],
  side: 'candidate' | 'reference',
  advice: Advice6,
) {
  const file = (name: string) => pathToFileURL(dir + '/src/' + name + '.ts').href
  const { topicRule }: typeof import('../src/consult/plan/topics.ts') = await import(
    file('consult/plan/topics')
  )
  const { resolveRef }: typeof import('../src/consult/guides.ts') = await import(file('consult/guides'))
  const { cite }: typeof import('../src/source.ts') = await import(file('source'))
  const ids = new Set(
    rows.flatMap((t) => {
      const obs = t[side].observed
      return [
        ...(side === 'candidate' ? t.expected : []),
        ...obs.selected,
        ...obs.suggestions,
        ...(obs.parts ?? []).flatMap((p) => p.suggestions),
      ]
    }),
  )

  const refs = new Set(Object.values(advice).flatMap((a) => a.refs))
  const rules = Object.fromEntries(
    [...ids].sort().map((id) => {
      const rule = topicRule(id)
      assert(rule, id)
      const { name, fields, primary, scope } = rule
      const { sha256, url, label, revision } = cite(primary)
      refs.add(primary)
      return [id, { name, fields, primary, scope, source: { sha256, url, label, revision } }]
    }),
  )
  const laws = Object.fromEntries(
    [...refs].sort().map((key) => {
      const { title, volume } = resolveRef(key)
      return [key, { title, volume: volume.key, revision: volume.revision, sha256: volume.sha256 }]
    }),
  )

  return { version, rules, laws }
}
