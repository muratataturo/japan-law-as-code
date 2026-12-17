import type { Facts, Decision } from '../src/engine.ts'
import { describe, number } from './ui.tsx'
import { ArrowRight, ArrowDown, ArrowUp } from 'lucide-react'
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
    const scale = Math.max(required, rest, 1)
    if (!required && !rest) return null
    return (
      <div
        className="break-chart"
        role="img"
        aria-label={'取得' + rest + '分、必要' + required + '分、不足' + missing + '分'}
      >
        <div className="break-label">
          <span>
            <span className="dot" />
            取得 <b>{rest}分</b>
          </span>
          <span>
            最低 <b>{required}分</b>
          </span>
        </div>
        <div className="bar">
          <div className="actual" style={{ width: (rest / scale) * 100 + '%' }} />
          <div className="gap" style={{ width: (missing / scale) * 100 + '%' }} />
          {rest > required && required > 0 && (
            <span className="cut" style={{ left: (required / scale) * 100 + '%' }} />
          )}
        </div>
        <div className="bar-caption">
          <span>0分</span>
          <span>
            {missing > 0 ? (
              <>
                <i />
                不足 {missing}分
              </>
            ) : rest > required ? (
              '最低時間より' + (rest - required) + '分多い'
            ) : (
              '最低時間と同じ'
            )}
          </span>
        </div>
      </div>
    )
  }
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
  clear,
}: {
  facts: Facts
  id: string
  other: Facts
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
