import { useState } from 'react'
import { ArrowRight, BookOpenText, ChevronDown, ReceiptText, Scale } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { serviceSchedule, standardServices, type Service } from '../../src/rules/service-schedule.ts'
import { serviceSources } from '../../src/rules/services.ts'
import { yen } from '../../src/rules/tax.ts'
import schedule from '../../data/service-schedule.json' with { type: 'json' }
import { External } from '../ui.tsx'
import './service-result.css'

function typeOfService(facts: Facts) {
  return standardServices.find((key) => key === facts.service)
}

function limitDescription(key: Service) {
  const row = serviceSchedule[key]
  return row.percent ? '契約残額の' + row.percent + '％' : '1か月分の対価'
}

export function ServiceSchedule({ facts }: { facts: Facts }) {
  const [selected, setSelected] = useState<Service>(typeOfService(facts) ?? 'esthetic')
  const row = serviceSchedule[selected]
  const raw = schedule.rows[standardServices.indexOf(selected)]
  return (
    <details className="course-guide">
      <summary>
        <BookOpenText size={17} aria-hidden />
        対象の7種類と解約の基準
        <ChevronDown size={15} aria-hidden />
      </summary>
      <div className="course-body">
        <div className="course-tabs" role="group" aria-label="別表第四の役務を選択">
          {standardServices.map((key) => (
            <button type="button" key={key} onClick={() => setSelected(key)} aria-pressed={selected === key}>
              {serviceSchedule[key].label}
            </button>
          ))}
        </div>
        <h3>
          {row.label}
          <small>別表第四の{row.item}の項</small>
        </h3>
        <p>{raw[0].replace(/^[一二三四五六七]　/, '')}</p>
        <dl className="course-record">
          <div>
            <dt>期間と金額</dt>
            <dd>{row.months}か月超 ＋ 5万円超</dd>
          </div>
          <div>
            <dt>開始前の上限</dt>
            <dd>{yen(row.before)}</dd>
          </div>
          <div>
            <dt>開始後の損害額</dt>
            <dd>
              {yen(row.limit)}と{limitDescription(selected)}の低い方
            </dd>
          </div>
        </dl>
        <p>
          期間と金額は両方を超える必要があります。解約は特定継続的役務提供契約の中途解約に限ります。開始後は提供済みの対価が別にかかります。遅延損害金を除きます。
        </p>
        <details className="course-law">
          <summary>
            施行令の原文を読む
            <ChevronDown size={14} aria-hidden />
          </summary>
          <dl>
            {schedule.headings.map((heading, i) => (
              <div key={i}>
                <dt>{heading}</dt>
                <dd>{raw[i]}</dd>
              </div>
            ))}
          </dl>
          <External href={'https://laws.e-gov.go.jp/law/' + schedule.revision.slice(0, 15)}>
            特定商取引法施行令　別表第四
          </External>
        </details>
        <External href={serviceSources.serviceDays.url}>消費者庁の解説と適用条件</External>
        <small>ここで種類を切り替えても回答は変わりません。</small>
      </div>
    </details>
  )
}

function Breakdown({ facts, decision }: { facts: Facts; decision: Decision }) {
  const key = typeOfService(facts)
  if (!key || decision.status !== 'calculated') return null
  const row = serviceSchedule[key]
  const { damage, ceiling } = decision.values
  if (typeof ceiling !== 'number' || typeof damage !== 'number' || typeof facts.supplied !== 'number')
    return null
  const monthly = row.percent === 0
  const variable = monthly
    ? Number(facts.monthFee)
    : ((Number(facts.servicePrice) - facts.supplied) * (row.percent / 10)) / 10
  const full = ceiling > 0 ? (damage / ceiling) * 100 : 0
  return (
    <figure className="course-sheet">
      <figcaption>
        <ReceiptText size={18} aria-hidden />
        開始後の請求上限<span>{row.label}</span>
      </figcaption>
      <div className="course-compare">
        <div data-chosen={row.limit === damage}>
          <small>定額の上限</small>
          <strong>{yen(row.limit)}</strong>
        </div>
        <Scale size={19} aria-hidden />
        <div data-chosen={variable === damage}>
          <small>{limitDescription(key)}</small>
          <strong>{yen(variable)}</strong>
        </div>
      </div>
      <p>{row.limit === variable ? 'どちらも同額です。' : '低い方を損害額の上限に使います。'}</p>
      <dl className="course-record">
        <div>
          <dt>
            <i />
            提供済みの対価
          </dt>
          <dd>{yen(facts.supplied)}</dd>
        </div>
        <div>
          <dt>
            <i />
            損害額の上限
          </dt>
          <dd>＋ {yen(damage)}</dd>
        </div>
        <div>
          <dt>合計の上限</dt>
          <dd>{yen(ceiling)}</dd>
        </div>
      </dl>
      {ceiling > 0 && (
        <div className="course-bar" aria-hidden>
          <span style={{ width: full + '%' }} />
        </div>
      )}
      <p>支払済みの額との差額や返金額は計算に含みません。</p>
    </figure>
  )
}

export function ServiceResult({
  id,
  facts,
  decision,
  change,
}: {
  id: string
  facts: Facts
  decision: Decision
  change: (id: string) => void
}) {
  const course =
    ['svcfee', 'svcqual', 'svcquit', 'svcgoods'].includes(id) ||
    (id === 'cooling' && facts.method === 'service')
  if (!course) return null
  const action =
    (id === 'svcqual' && decision.status === 'met') || (id === 'svcquit' && decision.status === 'unmet')
      ? ['cooling', 'クーリング・オフの期限を確認']
      : id === 'svcquit' && decision.status === 'met' && facts.subject === 'direct'
        ? ['svcfee', '中途解約の上限を計算']
        : id !== 'svcqual' && decision.status === 'review'
          ? ['svcqual', '対象の期間・金額を確認']
          : id === 'cooling' && decision.status === 'unmet'
            ? ['svcquit', '中途解約の条件を確認']
            : undefined
  return (
    <>
      {id === 'svcfee' && <Breakdown facts={facts} decision={decision} />}
      <ServiceSchedule facts={facts} />
      {action && (
        <button className="button soft ask-follow" onClick={() => change(action[0])}>
          {action[1]}
          <ArrowRight size={16} />
        </button>
      )}
    </>
  )
}
