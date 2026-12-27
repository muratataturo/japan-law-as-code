import { offenceIds } from '../../src/rules/offences.ts'
import { ListChecks, ChevronDown } from 'lucide-react'
import type { Decision, Rule } from '../../src/engine.ts'
import { baseline, DecisionSteps, External, RefLink } from '../ui.tsx'
import './road-sources.css'

// Highlight the provision that decided this branch. A scope check can
// cite the general rule before the relevant paragraph appears.
function anchor(d: Decision) {
  if (offenceIds.has(d.rule))
    return d.steps.find((s) => s.label === '該当する種別')?.refs[0] ?? d.steps.at(-1)?.refs[0]
  switch (d.rule) {
    case 'licfine':
      return d.values.forgotYen
        ? 'traffic.121.1'
        : d.values.conditionYen
          ? 'traffic.119.1'
          : d.values.absentMax
            ? 'traffic.117_2_2.1'
            : d.steps.at(-1)?.refs[0]
    case 'phonefine':
      return d.values.dangerMax
        ? 'traffic.117_4.1'
        : d.values.holdingYen
          ? 'traffic.118.1'
          : d.steps.at(-1)?.refs[0]
    case 'speedfine':
      return d.status === 'unmet' ? 'traffic.22.1' : 'traffic.125.1'
    case 'followgap':
    case 'highgap':
      return 'traffic.26.1'
    case 'tramstop':
      return 'traffic.31.1'
    case 'busstart':
      return 'traffic.31_2.1'
    case 'passcut':
      return 'traffic.32.1'
    case 'passgain':
      return 'traffic.27.1'
    case 'yieldpass':
      return 'traffic.27.2'
    case 'passkind':
      return 'traffic.2.1'
    case 'passdouble':
      return 'traffic.29.1'
    case 'passzone':
      return d.values.zone === 'priority' ? 'traffic.36.2' : 'traffic.30.1'
    case 'passcentre':
      return 'traffic.17.5'
    case 'crosspass':
      return d.steps.some((s) => s.label === '追越し目的の進路変更・側方通過')
        ? 'traffic.30.1'
        : 'traffic.38.3'
    case 'passkeep':
      return ['slow', 'except'].includes(String(d.values.band))
        ? 'trafficOrder.9.1'
        : d.values.band === 'next'
          ? 'traffic.20.3'
          : 'traffic.20.1'
    case 'passside':
      return d.refs.includes('traffic.28.3')
        ? 'traffic.28.3'
        : d.values.side === 'left'
          ? 'traffic.28.2'
          : 'traffic.28.1'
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
