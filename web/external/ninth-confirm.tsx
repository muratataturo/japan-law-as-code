import catalog from '../../checks/external/ninth-reserve-catalog.json' with { type: 'json' }
import raw from '../../checks/external/ninth-reserve-observed.jsonl?raw'
import labels from '../../checks/external/ninth-reserve-labels.jsonl?raw'
import report from '../../checks/external/ninth-reserve-report.json' with { type: 'json' }
import lock from '../../checks/external/ninth-reserve-lock.json' with { type: 'json' }
import type { Pair9 } from '../../checks/external/ninth-grade.ts'
import { ninthData, type Library9 } from './ninth-data.ts'
import Ninth from './ninth.tsx'
const data = ninthData(
  'reserve',
  '622f0fede4a5558a9e54e07787d973e57661a83a',
  labels,
  raw,
  lock.pairs as Pair9[],
  report,
  catalog as Library9,
)
export default function Confirm(props: { group?: string; initial?: string }) {
  return <Ninth data={data} {...props} />
}
