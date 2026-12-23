import catalog from '../../checks/external/ninth-first-catalog.json' with { type: 'json' }
import raw from '../../checks/external/ninth-first-observed.jsonl?raw'
import labels from '../../checks/external/ninth-first-labels.jsonl?raw'
import report from '../../checks/external/ninth-first-report.json' with { type: 'json' }
import lock from '../../checks/external/ninth-first-lock.json' with { type: 'json' }
import type { Pair9 } from '../../checks/external/ninth-grade.ts'
import { ninthData, type Library9 } from './ninth-data.ts'
import Ninth from './ninth.tsx'
const data = ninthData(
  'first',
  'd95c7b234d28766188dbcd58fb80aa9c82f1ca07',
  labels,
  raw,
  lock.pairs as Pair9[],
  report,
  catalog as Library9,
)
export default function First(props: { group?: string; initial?: string }) {
  return <Ninth data={data} {...props} />
}
