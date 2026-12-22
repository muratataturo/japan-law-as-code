import initial from '../../checks/external/fourth-report.json' with { type: 'json' }
import report from '../../checks/external/fourth-known-report.json' with { type: 'json' }
import raw from '../../checks/external/fourth-known.jsonl?raw'
import { review4 } from '../../checks/external/fourth-known.ts'
import { original4, FourthReview } from './fourth.tsx'

const all = review4(
  original4,
  raw
    .trimEnd()
    .split('\n')
    .map((x) => JSON.parse(x)),
  report.introduced,
)
const dataset = {
  all,
  groups: report.groups,
  advice: { reference: initial.advice.candidate, candidate: report.advice },
  meta: { pins: report.pins, hashes: report.hashes, sources: report.sources },
}
export default function KnownFourth(props: { group?: string; initial?: string }) {
  return <FourthReview {...props} dataset={dataset} />
}
