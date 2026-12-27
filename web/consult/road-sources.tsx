import { ListChecks, ChevronDown } from 'lucide-react'
import type { Decision, Rule } from '../../src/engine.ts'
import { baseline, DecisionSteps, External, RefLink } from '../ui.tsx'
import './road-sources.css'

// Highlight the provision that decided this branch. A scope check can
// cite the general rule before the relevant paragraph appears.
function anchor(d: Decision) {
  switch (d.rule) {
    case 'siglamp':
      return d.values.moment === 'exit' ? 'trafficOrder.21.2' : 'trafficOrder.21.1'
    case 'siglane':
    case 'sigturn':
    case 'sigscale':
      return 'trafficOrder.21.1'
    case 'siground':
      return 'trafficOrder.21.2'
    case 'lanechange':
      return d.values.reason === 'idle'
        ? 'traffic.26_2.1'
        : d.values.reason === 'danger'
          ? 'traffic.26_2.2'
          : 'traffic.26_2.3'
    case 'turnpath':
      return d.values.approach === 'marked'
        ? 'traffic.35.1'
        : d.values.path === 'circle'
          ? 'traffic.37_2.2'
          : d.steps.find((s) => s.label === '曲がるとき')?.refs[0]
    case 'laneassist':
      return d.values.duty === 'ordinary' ? 'traffic.26_2.2' : d.steps.at(-1)?.refs[0]
  }
}
export function RoadSources({
  decision: d,
  rule,
  open,
}: {
  decision: Decision
  rule: Rule
  open: (id: string) => void
}) {
  const target = anchor(d)
  const first = [target, rule.primary].find((k) => k && d.refs.includes(k)) ?? d.refs[0]
  const missing = d.refs.filter((k) => !d.steps.some((s) => s.refs.includes(k)))
  return (
    <section className="ask-references road-law" aria-label="判断の流れと根拠条文">
      <div>
        根拠条文<span>{baseline} 時点</span>
      </div>
      <div className="ref-list">
        <RefLink id={first} open={open} />
      </div>
      <details key={d.rule}>
        <summary>
          <ListChecks size={17} aria-hidden />
          <span>判断の流れと条文{d.refs.length}項を見る</span>
          <ChevronDown size={17} aria-hidden />
        </summary>
        <DecisionSteps data={d} open={open} />
        {!!missing.length && (
          <div className="ref-list">
            {missing.map((id) => (
              <RefLink key={id} id={id} open={open} />
            ))}
          </div>
        )}
        {!!rule.reading?.length && (
          <div className="road-reading">
            <strong>公的な解説</strong>
            {rule.reading.map((r) => (
              <External key={r.url} href={r.url}>
                {r.title}
              </External>
            ))}
          </div>
        )}
      </details>
    </section>
  )
}
