import type { Facts, Decision } from '../src/engine.ts'
import { describe, number } from './ui.tsx'
import { ArrowLeftRight, ChevronRight, X, ArrowDown, ArrowUp } from 'lucide-react'
import { figureFor } from './visuals.tsx'
import { decide, getRule } from '../src/registry.ts'

const labels: Record<string, string> = {
  floor: '地域別最低賃金',
  effective: '発効日',
  deficit: '1時間の不足額',
  hourlyExact: '換算した時間額',
  requiredRate: '比較した最低賃金',
  grant: '付与日数',
  band: '付与区分',
  required: '必要な休憩',
  shortfall: '不足時間',
  remaining: '残りの指定',
  days: '日数',
  eligible: '要件充足',
  restricted: '就業制限',
  threshold: '満18年経過後',
  adult: '成年年齢以上',
  minimum: '基準',
  reached: '年齢到達日',
  met: '要件充足',
  end: '末日',
  first: '起算日',
  adjusted: '調整後',
  byAction: '処分の日から',
  byKnowledge: '知った日から',
  name: '名称',
  kind: '種類',
  spouse: '配偶者',
  children: '子・各人',
  grandchildren: '孫・各人',
  ancestors: '直系尊属・各人',
  full: '両親が同じ・各人',
  half: '片親が同じ・各人',
  count: '算入人数',
  amount: '基礎控除',
  base: '端数処理後',
  tax: '算出額',
  generalTax: '一般分',
  preferredTax: '特例分',
  cap: '上限年率',
  excess: '超過分',
  consent: '同意の要否',
  years: '期間',
  indefinite: '期間の定めなし',
  needed: '必要数',
  lowerMin: '衆院の必要数',
  upperMin: '参院の必要数',
}
export function metricLabel(rule: string, key: string) {
  if (key === 'minimum') return rule === 'land' ? '原則の期間' : rule === 'election' ? '必要年齢' : '定足数'
  if (key === 'needed') return rule === 'quorum' ? '必要な出席' : '必要な賛成'
  if (rule === 'notice' && key === 'days') return '平均賃金'
  return labels[key] ?? key
}
const binaryKeys = new Set(['adult', 'eligible', 'restricted', 'met', 'consent', 'indefinite'])
export function metricValue(rule: string, key: string, val: unknown): string {
  if (typeof val !== 'number') {
    const s = String(val)
    if (key === 'hourlyExact' && /^\d+ 円$/.test(s)) return number(Number.parseInt(s, 10)) + '円'
    if (key === 'kind')
      return (
        (
          {
            national: '国民の祝日',
            substitute: '振替休日',
            bridge: '祝日に挟まれた休日',
            ordinary: '該当なし',
          } as Record<string, string>
        )[s] ?? s
      )
    return s
  }
  if (key === 'band') return val === 5 ? '通常付与' : '週' + val + '日相当'
  if (binaryKeys.has(key)) return val ? 'はい' : 'いいえ'
  if (key === 'minimum')
    return (
      number(val) + (rule === 'land' ? '年' : rule === 'election' ? '歳' : rule === 'stock' ? '個' : '人')
    )
  if (['cap', 'excess'].includes(key) && rule !== 'cancellation')
    return String(val / 100) + (key === 'cap' ? '%' : 'ポイント')
  if (
    [
      'floor',
      'deficit',
      'requiredRate',
      'amount',
      'base',
      'tax',
      'generalTax',
      'preferredTax',
      'excess',
    ].includes(key)
  )
    return number(val) + '円'
  if (['required', 'shortfall'].includes(key)) return number(val) + '分'
  if (['days', 'remaining', 'grant'].includes(key)) return number(val) + (rule === 'notice' ? '日分' : '日')
  if (key === 'years') return number(val) + '年'
  return number(val) + (rule === 'stock' ? '個' : '人')
}
export function Metrics({ decision: d, facts }: { decision: Decision; facts: Facts }) {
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
                    {!binaryKeys.has(key) &&
                      key !== 'band' &&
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
