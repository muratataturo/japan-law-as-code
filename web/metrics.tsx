import type { Facts, Decision } from '../src/engine.ts'
import { describe, number } from './ui.tsx'
import { ArrowLeftRight, ChevronRight, X, ArrowDown, ArrowUp } from 'lucide-react'
import { collectionIds } from '../src/router/collection.ts'
import { CreditsResult, showCredits } from './consult/credits.tsx'
import { OffenceResult, showOffence } from './consult/offences.tsx'
import { VelocityResult, showVelocity } from './consult/velocity.tsx'
import { SpacingResult, showSpacing } from './consult/spacing.tsx'
import { PassingResult, showPassing } from './consult/passing.tsx'
import { MovementResult, showMovement } from './consult/manoeuvres.tsx'
import { ReliefResult, showRelief } from './consult/pension-relief.tsx'
import { BillingResult, showBilling } from './consult/billing.tsx'
import { ExchangeResult, showExchange } from './consult/exchange.tsx'
import { VisitorResult } from './consult/visitors.tsx'
import { PermitResult } from './consult/international.tsx'
import { BasicBenefitResult } from './consult/basic-benefit.tsx'
import { RejobResult } from './consult/reemployment.tsx'
import { WeekResult } from './consult/week.tsx'
import { PayBreakdown } from './consult/month-pay.tsx'
import { ResidentResult } from './consult/resident.tsx'
import { figureFor } from './visuals.tsx'
import { decide, getRule } from '../src/registry.ts'

import { metricLabel, metricValue, compareAmount } from './measurements.ts'
export { metricLabel, metricValue } from './measurements.ts'

export function Metrics({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  if (showOffence(d)) return <OffenceResult decision={d} facts={facts} />
  if (showCredits(d)) return <CreditsResult decision={d} facts={facts} />
  if (showVelocity(d)) return <VelocityResult decision={d} facts={facts} />
  if (showSpacing(d)) return <SpacingResult decision={d} facts={facts} />
  if (showPassing(d)) return <PassingResult decision={d} facts={facts} />
  if (showMovement(d)) return <MovementResult decision={d} facts={facts} />
  if (showRelief(d)) return <ReliefResult decision={d} facts={facts} />
  if (showBilling(d)) return <BillingResult decision={d} facts={facts} />
  if (showExchange(d)) return <ExchangeResult decision={d} facts={facts} />
  if (
    (d.rule === 'visitperiod' && d.values.through) ||
    (d.rule === 'visitdocs' && (d.status === 'met' || d.status === 'unmet'))
  )
    return <VisitorResult decision={d} facts={facts} />
  if (
    (d.rule === 'idpissue' && d.status === 'met') ||
    (d.rule === 'idpphoto' && (d.status === 'met' || d.status === 'unmet')) ||
    (d.rule === 'idpreturn' && d.status === 'calculated' && d.values.start)
  )
    return <PermitResult facts={facts} decision={d} />
  if (d.rule === 'jobdaily' && d.status === 'calculated')
    return <BasicBenefitResult decision={d} facts={facts} />
  if (d.rule === 'rejob' && (d.status === 'calculated' || d.status === 'unmet'))
    return <RejobResult decision={d} facts={facts} />
  if (d.rule === 'weekextra' && d.status === 'calculated') return <WeekResult decision={d} facts={facts} />
  if (d.rule === 'paymonth' && d.status === 'calculated') return <PayBreakdown decision={d} facts={facts} />
  if (d.rule === 'break' && d.values.required !== undefined) {
    const required = Number(d.values.required),
      rest = Number(facts.rest),
      missing = Number(d.values.shortfall)
    const share = required > 0 ? Math.min(1, rest / required) : 1
    return (
      <div
        className="break-chart"
        role="img"
        aria-label={'取得' + rest + '分、必要' + required + '分、不足' + missing + '分'}
      >
        <div className="clock">
          <svg viewBox="0 0 182 182" aria-hidden="true">
            {Array.from({ length: 60 }, (_, i) => {
              const big = i % 5 === 0
              const f = share * 60 - i
              return (
                <g key={i} transform={'rotate(' + 6 * i + ' 91 91)'}>
                  <path
                    d={big ? 'M91 5 V24' : 'M91 7 V20'}
                    stroke={f >= 1 ? 'var(--aqua)' : 'var(--peach)'}
                    strokeWidth={big ? 4 : 3.1}
                    strokeLinecap="round"
                  />
                  {f > 0 && f < 1 && (
                    <path
                      d={big ? 'M91 5 V24' : 'M91 7 V20'}
                      stroke="var(--aqua)"
                      strokeWidth={big ? 4 : 3.1}
                      strokeLinecap="round"
                      pathLength="1"
                      strokeDasharray={f + ' 1'}
                    />
                  )}
                </g>
              )
            })}
          </svg>
          <div aria-hidden="true">
            <span>充足率</span>
            <b>
              {required ? Math.min(100, Math.floor((rest * 100) / required)) : '–'}
              <small>{required ? '%' : ''}</small>
            </b>
          </div>
        </div>
        <div className="clock-data">
          <span>
            <i />
            取得した休憩
            <strong>
              {number(rest)}
              <small>分</small>
            </strong>
          </span>
          <span>
            <i />
            必要な休憩
            <strong>
              {number(required)}
              <small>分</small>
            </strong>
          </span>
          {missing > 0 && (
            <span className="deficit">
              <i />
              不足
              <strong>
                {number(missing)}
                <small>分</small>
              </strong>
            </span>
          )}
        </div>
      </div>
    )
  }
  if (
    (['met', 'unmet', 'calculated'].includes(d.status) && collectionIds.has(d.rule)) ||
    (d.status === 'calculated' && ['resbill', 'respay', 'respension', 'resplace', 'resexit'].includes(d.rule))
  )
    return <ResidentResult decision={d} facts={facts} />
  const art = figureFor({ decision: d, facts })
  if (art) return art
  const values = Object.entries(d.values)
  if (values.length < 2) return null
  return (
    <div className="values">
      {values.map(([key, v]) => (
        <div key={key}>
          <span>{metricLabel(d.rule, key)}</span>
          <b>{metricValue(d.rule, key, v)}</b>
        </div>
      ))}
    </div>
  )
}
function ReadableFact({ value }: { value: string }) {
  const parts = value.match(/^([\d,]+分)（(\d+時間(?:\d+分)?)）$/)
  return parts ? (
    <>
      <span>{parts[1]}</span>
      <small>{parts[2]}</small>
    </>
  ) : (
    value
  )
}

export function Compare({
  facts,
  id,
  other,
  comparisonId,
  swap,
  clear,
}: {
  facts: Facts
  id: string
  other: Facts
  comparisonId?: string
  swap: () => void
  clear: () => void
}) {
  const before = decide(id, other)
  const after = decide(id, facts)
  const fields = Object.entries(getRule(id)!.fields)
  const prior = describe(id, other)
  const now = describe(id, facts)
  function displayInput(i: number, source: Facts, formatted: string) {
    const [key, field] = fields[i]
    const input = source[key]
    if (field.type === 'integer' && typeof input === 'string' && input !== '')
      return '文字列 ' + JSON.stringify(input)
    return formatted
  }
  const changes = now.flatMap(([name, value], i) => {
    const key = fields[i][0]
    if (facts[key] === other[key]) return []
    return [{ key, name, a: displayInput(i, other, prior[i][1]), b: displayInput(i, facts, value) }]
  })
  const outputs = [...new Set([...Object.keys(before.values), ...Object.keys(after.values)])].filter(
    (k) => before.values[k] !== after.values[k],
  )
  const sameConclusion =
    before.headline === after.headline &&
    before.status === after.status &&
    before.detail === after.detail &&
    outputs.length === 0
  return (
    <section id="comparison" className="panel compare" tabIndex={-1} aria-labelledby="compare-heading">
      <div className="section-line">
        <h3 id="compare-heading">条件を比較</h3>
        <div className="compare-tools">
          {changes.length > 0 && (
            <button
              className="plain"
              type="button"
              onClick={swap}
              aria-label="入れ替え（固定した条件と現在の条件）"
            >
              <ArrowLeftRight size={15} />
              入れ替え
            </button>
          )}
          <button type="button" className="plain" onClick={clear} aria-label="比較を解除">
            <X size={15} />
            解除
          </button>
        </div>
      </div>
      {!changes.length ? (
        <p className="muted">条件を固定しました。入力を変えると、結果の違いがここに表示されます。</p>
      ) : (
        <table className="facts-table">
          <caption className="sr-only">変わった入力、判定、差のある出力</caption>
          <thead>
            <tr className="comparison-caption">
              <th scope="col">項目</th>
              <th scope="col">
                {comparisonId ? (
                  <a href={'#case/' + comparisonId} aria-label="固定した条件の事例を開く">
                    固定した条件
                    <ChevronRight size={13} />
                  </a>
                ) : (
                  '固定した条件'
                )}
              </th>
              <th scope="col">現在の条件</th>
            </tr>
          </thead>
          <tbody>
            {changes.map(({ key, name, a, b }) => (
              <tr key={key} className="changed-input">
                <th scope="row">{name}</th>
                <td>
                  <ReadableFact value={a} />
                </td>
                <td>
                  <ReadableFact value={b} />
                </td>
              </tr>
            ))}
            <tr className="conclusions">
              <th scope="row">判定</th>
              <td>{before.headline}</td>
              <td>
                {sameConclusion ? (
                  <>
                    <span className="same-outcome">同じ判定</span>
                    <span className="sr-only">{after.headline}</span>
                  </>
                ) : (
                  after.headline
                )}
              </td>
            </tr>
            {outputs.map((key) => {
              const a = before.values[key],
                b = after.values[key]
              return (
                <tr key={'result-' + key}>
                  <th scope="row">{metricLabel(id, key)}</th>
                  <td>{a === undefined ? '出力なし' : metricValue(id, key, a)}</td>
                  <td>
                    {b === undefined ? '出力なし' : metricValue(id, key, b)}
                    {compareAmount(id, key) &&
                      typeof a === 'number' &&
                      typeof b === 'number' &&
                      (a < b ? (
                        <ArrowUp size={14} aria-label="増加" role="img" />
                      ) : (
                        <ArrowDown size={14} aria-label="減少" role="img" />
                      ))}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}
