import { BasicBenefitResult } from './basic-benefit.tsx'
import { RejobResult } from './reemployment.tsx'
import { WeekResult } from './week.tsx'
import { PayBreakdown } from './month-pay.tsx'
import { VisitorSummaryView } from './visitors.tsx'
import { ExpenseTable } from './expenses.tsx'
import { TaxSumView } from './tax-sum.tsx'
import { selectedSum } from '../../src/consult/plan/tax-sum.ts'
import { SourceReview } from './source-review.tsx'
import { useEffect, useState } from 'react'
import { BookOpenCheck, ChevronDown, Download, FileJson, FileText } from 'lucide-react'
import { entryField } from '../../src/consult/fields.ts'
import { formatValue } from '../../src/consult/options.ts'
import { confirmedGift } from '../../src/consult/plan/gift.ts'
import { PayPanel } from './pay-comparison.tsx'
import { confirmedComparison, type Plan } from '../../src/consult/plan/index.ts'
import { topicRule } from '../../src/consult/plan/topics.ts'
import { confirmedInputs } from '../../src/consult/plan/record.ts'
import { issueLinked, type WithFamily as ConsultRecord } from '../../src/consult/plan/family-record.ts'
import { yen } from '../../src/rules/tax.ts'
import { downloadFile, downloadJson, External, StatusBadge } from '../ui.tsx'
import { answerMemo } from '../../src/consult/plan/memo.ts'
import './record.css'

export function RecordView({ record }: { record: ConsultRecord }) {
  return (
    <div className="record-view">
      <div className="record-head">
        <strong>相談ログ</strong>
        <span>
          {record.topics.filter((t) => t.decision).length}件の結果 ・ 未確定
          {record.topics.filter((t) => !t.decision).length}件
        </span>
      </div>
      {record.visitor && <VisitorSummaryView value={record.visitor} />}
      {record.expense && <ExpenseTable value={record.expense} />}
      {record.sum && (
        <details className="record-part sum-link">
          <summary>参考合計と内訳</summary>
          <TaxSumView sum={record.sum} />
        </details>
      )}
      {record.gift && (
        <details className="record-part gift-link">
          <summary>贈与の区分と根拠</summary>
          <p>{record.gift.calculation.scope}</p>
          <p>
            {yen(record.gift.input.amount)}の贈与について、{record.gift.calculation.reason}
          </p>
          <External href={record.gift.calculation.source.url}>
            {record.gift.calculation.source.title}
          </External>
        </details>
      )}
      {record.comparison && (
        <details className="record-part pay-link">
          <summary>2つの年収の比較と根拠</summary>
          <PayPanel data={record.comparison.calculation} />
        </details>
      )}
      {record.family && (
        <details className="record-part family-link">
          <summary>正味の遺産額から3件を計算</summary>
          <p>{record.family.calculation.scope}</p>
          <p>
            課税価格の合計額 {yen(record.family.input.net)} から基礎控除{' '}
            {yen(record.family.calculation.amount)} を差し引き、課税遺産総額{' '}
            {yen(record.family.calculation.taxable)} として計算しました。
          </p>
          <External href={record.family.calculation.source.url}>
            {record.family.calculation.source.title}
          </External>
        </details>
      )}
      {record.topics.map((topic, i) => {
        const input = record.inputs[i]
        const rule = topicRule(input.id)!
        const { facts, origins } = input
        if (!facts || !topic.decision)
          return (
            <p className="record-pending" key={topic.id}>
              {topic.name}　未確定のため入力を除外
            </p>
          )
        const tax = 'references' in topic ? topic : undefined
        const estimate = tax?.estimate
        const receipt = topic.receipt ?? topic.income
        const decision = topic.decision
        return (
          <details key={topic.id} className="record-part">
            <summary>
              <span>
                <b>{rule.name}</b>
                <StatusBadge value={decision.status} />
              </span>
              <span>{decision.headline}</span>
            </summary>
            <p>{decision.detail}</p>
            <BasicBenefitResult facts={facts} decision={decision} />
            <RejobResult facts={facts} decision={decision} />
            <WeekResult facts={facts} decision={decision} />
            <PayBreakdown facts={facts} decision={decision} />
            <dl>
              {Object.entries(rule.fields).map(([key]) => {
                if (!Object.hasOwn(facts, key)) return null
                const field = entryField(rule, key, facts)
                const origin = origins?.[key]
                return (
                  <div key={key}>
                    <dt>{field.label}</dt>
                    <dd>
                      {formatValue(field, facts[key])}
                      {origin && (
                        <small>
                          {topicRule(origin.from)!.name}の{origin.kind === 'result' ? '計算結果' : '回答'}
                          から引き継ぎ
                        </small>
                      )}
                    </dd>
                  </div>
                )
              })}
            </dl>
            <p className="record-scope">{rule.scope}</p>
            <ol>
              {estimate?.steps.map((step) => (
                <li key={step.label}>
                  <b>{step.label}</b>
                  <p>{step.detail}</p>
                  {step.sources.map((key) => {
                    const src = tax!.references.sources[key]
                    return (
                      <External key={key} href={src.url}>
                        {src.title}
                      </External>
                    )
                  })}
                </li>
              ))}
              {!estimate &&
                decision.steps.map((step, i) => (
                  <li key={i}>
                    <b>{step.label}</b>
                    <p>{step.detail}</p>
                  </li>
                ))}
            </ol>
            {estimate?.local && <SourceReview />}
            {receipt?.record.citations.map((c) => (
              <External key={c.key} href={c.url}>
                {c.label}
              </External>
            ))}
          </details>
        )
      })}
      <div className="answer-memo">
        <span>回答・入力条件・出典をまとめて読み返せます。金額や日付も含まれます。</span>
        <button
          type="button"
          className="button outline"
          onClick={() =>
            downloadFile(
              answerMemo(record),
              'law-consult-' + record.sha256.slice(0, 10) + '.txt',
              'text/plain;charset=utf-8',
            )
          }
        >
          <FileText size={16} /> 回答メモを保存
        </button>
      </div>
      <p className="hash">SHA-256　{record.sha256}</p>
      <details className="record-json">
        <summary>JSON の内容を見る</summary>
        <pre tabIndex={0}>{JSON.stringify(record, null, 2)}</pre>
      </details>
    </div>
  )
}

function BuildRecord({ plan }: { plan: Plan }) {
  const [record, setRecord] = useState<ConsultRecord>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    void issueLinked(
      confirmedInputs(plan),
      __ENGINE__,
      __CONSULT__,
      plan.family,
      confirmedComparison(plan),
      confirmedGift(plan),
      selectedSum(plan)?.input,
    ).then(
      (data) => {
        if (active) setRecord(data)
      },
      () => {
        if (active) setFailed(true)
      },
    )
    return () => {
      active = false
    }
  }, [plan])
  if (!record)
    return (
      <p role="status">
        {failed
          ? 'ログを作れませんでした。利用環境と判定条件を確認してください。'
          : '判定と根拠を照合できる形にしています…'}
      </p>
    )
  return (
    <>
      <RecordView record={record} />
      <p>
        確定した金額や日付、選んだ条件を含みます。質問の原文と未確定の入力は含みません。保存したファイルは「履歴」で照合できます。
      </p>
      <button
        type="button"
        className="button soft"
        onClick={() => downloadJson(record, 'law-consult-' + record.sha256.slice(0, 10))}
      >
        <Download size={16} />
        相談ログを保存
      </button>
    </>
  )
}
export function RecordPanel({ plan }: { plan: Plan }) {
  const [expanded, setExpanded] = useState(false)
  const entries = confirmedInputs(plan)
  if (!entries.some((x) => x.facts)) return null
  return (
    <details
      className="consult-record"
      onToggle={(event) => {
        if (event.target === event.currentTarget) setExpanded(event.currentTarget.open)
      }}
    >
      <summary>
        <span>
          {plan.items.length > 1 ? <BookOpenCheck size={17} /> : <FileJson size={17} />}相談ログの確認・保存
        </span>
        <ChevronDown size={16} />
      </summary>
      {expanded && (
        <BuildRecord
          key={JSON.stringify([
            entries,
            plan.family,
            confirmedComparison(plan),
            confirmedGift(plan),
            selectedSum(plan)?.input,
          ])}
          plan={plan}
        />
      )}
    </details>
  )
}
