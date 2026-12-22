import initial from '../../checks/external/fifth-report.json' with { type: 'json' }
import report from '../../checks/external/fifth-known-report.json' with { type: 'json' }
import raw from '../../checks/external/fifth-known.jsonl?raw'
import { review5 } from '../../checks/external/fifth-known.ts'
import Fifth, { originals } from './fifth.tsx'

const rows = review5(
  originals,
  raw
    .trimEnd()
    .split('\n')
    .map((x) => JSON.parse(x)),
)
const known = {
  rows,
  byId: new Map(rows.map((r) => [r.sample.id, r])),
  report,
  advice: { reference: initial.advice.candidate, candidate: report.advice },
}
export default function FifthKnown(props: { group?: string; initial?: string }) {
  return <Fifth {...props} known={known} />
}
