import catalog from '../../checks/external/eighth-audit-catalog.json' with { type: 'json' }
import observations from '../../checks/external/eighth-audit-observed.jsonl?raw'
import report from '../../checks/external/eighth-audit-report.json' with { type: 'json' }
import { dataset8, EighthContext, type Side, type Catalog } from './eighth-data.ts'
import Eighth from './eighth.tsx'

const data = dataset8('audit', observations, report, catalog as Record<Side, Catalog>)
export default function Round(props: { group?: string; initial?: string }) {
  return (
    <EighthContext.Provider value={data}>
      <Eighth {...props} />
    </EighthContext.Provider>
  )
}
