import type { Facts, Decision } from '../src/engine.ts'
import { describe, number } from './ui.tsx'
import { ArrowRight, ArrowDown, ArrowUp } from 'lucide-react'
import { figureFor } from './visuals.tsx'
import { decide } from '../src/registry.ts'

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
  if (['adult', 'eligible', 'restricted', 'met', 'consent', 'indefinite'].includes(key))
    return val ? 'はい' : 'いいえ'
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
export function Compare({
  facts,
  id,
  other,
  comparisonId,
  clear,
}: {
  facts: Facts
  id: string
  other: Facts
  comparisonId?: string
  clear: () => void
}) {
  const before = decide(id, other),
    after = decide(id, facts)
  const prior = describe(id, other),
    now = describe(id, facts)
  const keys = [...new Set([...Object.keys(before.values), ...Object.keys(after.values)])]
  const changes = now.map(([name, value], i) => [name, prior[i][1], value]).filter(([, a, b]) => a !== b)
  return (
    <section className="panel compare">
      <div className="section-line">
        <h3>固定した条件との比較</h3>
        <button className="plain" onClick={clear}>
          比較を解除
        </button>
      </div>
      {!changes.length ? (
        <p className="muted">条件を固定しました。入力を変えると、結果の違いがここに表示されます。</p>
      ) : (
        <>
          <div className="change comparison-caption">
            <strong>変更点</strong>
            <span>
              {comparisonId ? <a href={'#case/' + comparisonId}>元の事例を開く</a> : '固定した条件'}
            </span>
            <span />
            <span>現在の条件</span>
          </div>
          {changes.map(([name, a, b]) => (
            <div className="change" key={name}>
              <strong>{name}</strong>
              <span>{a}</span>
              <ArrowRight size={14} />
              <span>{b}</span>
            </div>
          ))}
          <div className="change conclusions">
            <strong>判定</strong>
            <span>{before.headline}</span>
            <ArrowRight size={14} />
            <span>{after.headline}</span>
          </div>
          {keys
            .filter((k) => before.values[k] !== after.values[k])
            .map((k) => {
              const a = before.values[k],
                b = after.values[k]
              return (
                <div className="change" key={k}>
                  <strong>{metricLabel(id, k)}</strong>
                  <span>{a === undefined ? '—' : metricValue(id, k, a)}</span>
                  <ArrowRight size={14} />
                  <span>
                    {b === undefined ? '—' : metricValue(id, k, b)}
                    {typeof a === 'number' &&
                      typeof b === 'number' &&
                      (a < b ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
                  </span>
                </div>
              )
            })}
        </>
      )}
    </section>
  )
}
