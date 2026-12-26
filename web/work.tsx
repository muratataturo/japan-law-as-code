import { entryField, entryFields, replaceFact } from '../src/consult/fields.ts'
import { useEffect, useRef, useState } from 'react'
import { fieldError, validDate } from '../src/engine.ts'
import { optionsFor } from '../src/consult/options.ts'
import type { Facts, Field, Rule, Scalar } from '../src/engine.ts'
import { getRule, decide } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import type { Example } from '../src/examples/types.ts'
import { issue } from '../src/receipt.ts'
import type { Receipt } from '../src/receipt.ts'
import { cite } from '../src/source.ts'
import {
  ArrowLeftRight,
  ArrowUp,
  Bookmark,
  BookOpenText,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CircleAlert,
  Download,
  FileJson2,
  FlaskConical,
  History,
  Minus,
  MessagesSquare,
  Plus,
  Printer,
  RotateCcw,
  Settings2,
  Scale,
} from 'lucide-react'
import {
  Article,
  CopyButton,
  DecisionSteps,
  ExamplePicker,
  External,
  FactList,
  MethodNote,
  duration,
  ProofList,
  RefLink,
  RulePicker,
  SourceNote,
  StatusBadge,
  statusTone,
  baseline,
  downloadJson,
  github,
  number,
  proofs,
  report,
} from './ui.tsx'
import { PayDifference } from './consult/month-pay.tsx'
import { ExampleAudit } from './evidence.tsx'
import { ContourLines } from './ornament.tsx'
import { RateField } from './rate-field.tsx'
import { Compare, Metrics } from './metrics.tsx'
import { PrintRecord } from './print.tsx'

type Conditions = {
  facts: Facts
  example?: string
  origin?: 'question' | 'record' | 'consult'
}
export type Draft = Conditions & { id: string; compare?: Conditions }
export function fromExample(e: Example): Draft {
  return { id: e.rule, example: e.id, facts: { ...e.facts } }
}
export const initial = fromExample(examples[0])
export const inputId = (key: string) => 'fact-' + key
function FieldEditor({
  name,
  field,
  value,
  change,
  issue,
}: {
  name: string
  field: Field
  value: string | number | undefined
  change: (v: string | number) => void
  issue?: string
}) {
  const id = inputId(name)
  const ids = [issue ? id + '-issue' : undefined, field.help ? id + '-help' : undefined].filter(Boolean)
  const accessibility = {
    'aria-invalid': issue ? true : undefined,
    'aria-describedby': ids.join(' ') || undefined,
  }
  const [help, setHelp] = useState(false)
  const hours = field.type === 'integer' && field.unit === '分' && typeof value === 'number' && value >= 60
  if (field.type === 'integer' && field.unit === 'bp')
    return <RateField id={id} field={field} value={value} change={change} issue={issue} />
  const caption = issue
    ? ''
    : hours
      ? Math.floor(Number(value) / 60) + '時間' + (Number(value) % 60 ? (Number(value) % 60) + '分' : '')
      : field.type === 'integer' && field.unit === '円' && typeof value === 'number' && value >= 1000
        ? number(value) + '円'
        : ''
  return (
    <div className={'form-field' + (issue ? ' needs-edit' : '')}>
      <div className="field-label">
        <label htmlFor={id}>{field.label}</label>
        {field.help && (
          <button
            type="button"
            title={field.help}
            aria-label={field.label + 'の説明'}
            aria-expanded={help}
            onClick={() => setHelp(!help)}
            className="help-btn"
          >
            <CircleHelp size={15} />
          </button>
        )}
        {caption && <span className="converted">{caption}</span>}
      </div>
      {field.type === 'choice' ? (
        <div className="select-control">
          <select id={id} value={value ?? ''} onChange={(e) => change(e.target.value)} {...accessibility}>
            <option value="">選択してください</option>
            {value !== undefined && !Object.hasOwn(field.choices, value) && (
              <option value={value}>不明な値（{value}）</option>
            )}
            {Object.entries(field.choices).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <span className="select-caption" aria-hidden="true">
            {value === undefined
              ? '選択してください'
              : Object.hasOwn(field.choices, value)
                ? field.choices[value]
                : '不明な値（' + value + '）'}
          </span>
          <ChevronDown size={16} />
        </div>
      ) : field.type === 'date' ? (
        <input
          id={id}
          type={value !== undefined && !validDate(value) ? 'text' : 'date'}
          placeholder="YYYY-MM-DD"
          value={value ?? ''}
          onChange={(e) => change(e.target.value)}
          {...accessibility}
        />
      ) : (
        <div className="numeric">
          <button
            type="button"
            aria-label={field.label + 'を1減らす'}
            disabled={typeof value !== 'number' || value <= field.min}
            onClick={() => change(Number(value) - 1)}
          >
            <Minus size={17} />
          </button>
          <input
            id={id}
            type="text"
            autoComplete="off"
            inputMode="numeric"
            maxLength={18}
            spellCheck={false}
            placeholder="未入力"
            value={value ?? ''}
            onChange={(e) => {
              const text = e.target.value.normalize('NFKC').trim()
              const formatted = /^-?\d{1,3}(,\d{3})+$/.test(text) ? text.replaceAll(',', '') : text
              change(
                /^-?\d+$/.test(formatted) && Number.isSafeInteger(Number(formatted))
                  ? Number(formatted)
                  : text,
              )
            }}
            {...accessibility}
          />
          <span>{field.unit}</span>
          <button
            type="button"
            aria-label={field.label + 'を1増やす'}
            disabled={typeof value !== 'number' || value >= field.max}
            onClick={() => change(Number(value) + 1)}
          >
            <Plus size={17} />
          </button>
        </div>
      )}
      {issue && (
        <p className="inline-issue" id={id + '-issue'}>
          <CircleAlert size={15} aria-hidden="true" />
          {issue}
        </p>
      )}
      {field.help && (
        <p id={id + '-help'} className={help || value === undefined ? 'hint' : 'sr-only'}>
          {field.help}
        </p>
      )}
    </div>
  )
}

function QuickValues({
  rule,
  name,
  facts,
  choose,
}: {
  rule: Rule
  name: string
  facts: Facts
  choose: (value: Scalar) => void
}) {
  const field = entryField(rule, name, facts)
  // Short enumerations already have a selector. Keep arbitrary input available beside every example.
  if (field.type === 'choice' && name !== 'prefecture') return null
  const options = optionsFor(rule, name, facts)
  if (!options.length) return null
  const roomy = options.some((o) => o.label.length > 8)
  return (
    <div
      className={'quick fact-values' + (roomy ? ' roomy' : '')}
      role="group"
      aria-label={field.label + 'の入力例'}
      data-picks={name}
    >
      {options.map(({ value, label }) => {
        const selected = facts[name] === value
        return (
          <button
            type="button"
            className={selected ? 'selected' : ''}
            key={value}
            aria-pressed={selected}
            aria-controls={inputId(name)}
            onClick={() => choose(value)}
          >
            <span>{label}</span>
            {field.type === 'date' && <small>{String(value).replaceAll('-', '/')}</small>}
          </button>
        )
      })}
    </div>
  )
}

function heading(text: string) {
  const parts = text.match(
    /^(判定に必要な情報が|入力の組み合わせを|個別の確認が|再可決の人数要件を|議決権数の要件を)(.+)$/,
  )
  return parts ? (
    <>
      <span className="word-group">{parts[1]}</span>
      <span className="word-group">{parts[2]}</span>
    </>
  ) : (
    text
  )
}

const tabs = [
  ['steps', '判定の流れ'],
  ['source', '根拠条文'],
  ['proof', 'Lean 証明'],
  ['json', 'JSON'],
]
type Props = {
  draft: Draft
  guide: () => void
  change: (d: Draft) => void
  load: (e: Example) => void
  save: (receipt: Receipt) => void
  openLog: (sha: string) => void
  saved: string[]
}
function useReceipt(id: string, facts?: Facts, reference?: string) {
  const [receipt, setReceipt] = useState<Receipt>()
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    setReceipt(undefined)
    setError('')
    if (!facts) return
    issue(id, facts, __ENGINE__, reference)
      .then((x) => {
        if (active) setReceipt(x)
      })
      .catch(() => {
        if (active) setError('ログは HTTPS または localhost で利用できます。')
      })
    return () => {
      active = false
    }
  }, [id, facts, reference])
  const current =
    receipt &&
    receipt.record.facts === facts &&
    receipt.record.decision.rule === id &&
    receipt.record.example?.id === reference
      ? receipt
      : undefined
  return { current, error, setError }
}

export function Workbench({ draft, change, load, save, openLog, saved, guide }: Props) {
  const { id, facts } = draft
  const rule = getRule(id)!
  const data = decide(id, facts)
  const scenario = examples.find((e) => e.id === draft.example)
  const altered = !!scenario && Object.keys(rule.fields).some((k) => scenario.facts[k] !== facts[k])
  const reference = altered ? undefined : scenario?.id
  const pinned = draft.compare
  const currentConditions: Conditions = { facts, example: draft.example, origin: draft.origin }
  const fixedExample = pinned && examples.find((e) => e.id === pinned.example && e.rule === id)
  const fixedId =
    pinned && fixedExample && Object.keys(rule.fields).every((k) => fixedExample.facts[k] === pinned.facts[k])
      ? fixedExample.id
      : undefined
  function showComparison() {
    const panel = document.getElementById('comparison')
    panel?.scrollIntoView({ block: 'start' })
    panel?.focus({ preventScroll: true })
  }
  const [picker, setPicker] = useState<'' | 'rule' | 'case'>('')
  const [ref, setRef] = useState('')
  const [tab, setTab] = useState('steps')
  function focusBasis() {
    const target = document.getElementById('basis-panel')
    target?.scrollIntoView({ block: 'start' })
    target?.focus({ preventScroll: true })
  }
  const [note, setNote] = useState('')
  const [resetField, setResetField] = useState<{ key: string; facts: Facts }>()
  const [showDetails, setShowDetails] = useState(false)
  const outcome = useRef<HTMLElement>(null)
  const [showJump, setShowJump] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        setShowJump(!entry.isIntersecting && entry.boundingClientRect.bottom < 0)
      },
      { rootMargin: '0px 0px -80px' },
    )
    observer.observe(outcome.current!)
    return () => observer.disconnect()
  }, [])
  const { current, error, setError } = useReceipt(id, facts, reference)
  const { current: fixed, error: fixedError } = useReceipt(id, pinned?.facts, fixedId)
  useEffect(() => setNote(''), [id, facts, reference])
  useEffect(() => {
    setTab('steps')
    setShowDetails(false)
  }, [id, draft.example])
  const isSaved = current && saved.includes(current.sha256)
  function edit(key: string, value: string | number) {
    const { facts: next, reset } = replaceFact(rule, facts, key, value === '' ? undefined : value)
    setResetField(reset && facts[reset] !== undefined ? { key: reset, facts: next } : undefined)
    change({ ...draft, facts: next, origin: draft.origin === 'consult' ? undefined : draft.origin })
  }
  function newRule(next: string, provided?: Facts) {
    change({ id: next, facts: provided ?? {}, origin: provided ? 'question' : undefined })
    setTab('steps')
  }
  const count = report.matrix.results.find((x) => x.rule === id)!.rows
  const proofsCount = proofs.filter((p) => p.ids.includes(id)).length
  const isBreak = id === 'break'
  const canCompare = !['invalid', 'missing', 'review'].includes(data.status)
  const detail = data.steps.length ? '' : ' input-issue'
  return (
    <>
      <div className={'bench-heading' + (rule.name.length > 6 ? ' long-name' : '')}>
        <div className="topic-heading">
          <h1>
            <button
              className="topic-select"
              onClick={() => setPicker('rule')}
              aria-label={rule.name + '・ルールを変更'}
              title="ルールを変更"
            >
              <span>{rule.name}</span>
              <ChevronDown size={20} />
            </button>
          </h1>
          <span className="area-label">{rule.area}</span>
        </div>
        <div className="result-footer">
          <div className="actions">
            <button
              className={'button ' + (isSaved ? 'soft' : 'primary')}
              disabled={!current}
              onClick={() => {
                if (!current) return
                if (isSaved) {
                  openLog(current.sha256)
                  return
                }
                try {
                  save(current)
                  setNote('この端末に保存しました。履歴でレビューを付けられます。')
                } catch {
                  setError('端末に保存できません。JSONをダウンロードしてください。')
                }
              }}
            >
              {isSaved ? <History size={16} /> : <Bookmark size={16} />}
              <span>{isSaved ? '保存済み・履歴を見る' : 'ログに保存'}</span>
            </button>
            <button
              className="button outline file-button"
              aria-label="JSON をダウンロード"
              title="JSON をダウンロード"
              disabled={!current}
              onClick={() => current && downloadJson(current, 'law-' + id + '-' + current.sha256.slice(0, 8))}
            >
              <Download size={16} />
              <span>JSON</span>
            </button>
          </div>
          <button
            aria-label="判定を印刷"
            title="判定を印刷"
            className="icon-button"
            disabled={!current || (!!pinned && !fixed)}
            onClick={() => window.print()}
          >
            <Printer size={18} />
          </button>
        </div>
      </div>
      <section
        className={'judgement outcome tone-' + statusTone(data.status) + detail}
        aria-label="判定結果"
        ref={outcome}
        tabIndex={-1}
      >
        <ContourLines />
        <div className="verdict">
          <div className="status-line">
            <h2>{scenario && !altered ? '事例の判定' : '判定結果'}</h2>
            <i />
            <StatusBadge value={data.status} />
          </div>
          <div aria-live="polite" aria-atomic="true" className="headline">
            <h3>
              {isBreak && data.status === 'unmet' ? (
                <>
                  <b>{data.values.shortfall}</b>
                  <em>分</em>不足しています
                </>
              ) : (
                heading(data.headline)
              )}
            </h3>
            <p>
              {isBreak && canCompare && typeof facts.work === 'number'
                ? '実働' + duration(facts.work) + 'の場合、必要な休憩は' + data.values.required + '分です。'
                : data.detail}
            </p>
            <div className="outcome-citation">
              {data.steps.length === 0 && data.refs.length > 1 ? (
                <button
                  className="ref-link context-jump"
                  onClick={() => {
                    setTab('source')
                    focusBasis()
                  }}
                >
                  <BookOpenText size={15} />
                  参考条文の候補 {data.refs.length}件 <ChevronRight size={14} />
                </button>
              ) : (
                <RefLink id={data.refs.includes(rule.primary) ? rule.primary : data.refs[0]} open={setRef} />
              )}
              <span className="asof">{baseline} 時点</span>
            </div>
          </div>
          {data.status === 'review' && id === 'cooling' && facts.method === 'online' && (
            <button className="button outline" onClick={() => newRule('mail-return')}>
              通信販売の返品を確認
              <ChevronRight size={16} />
            </button>
          )}
          {draft.origin === 'question' && canCompare && (
            <p className="muted small">仮入力を含む結果です。入力欄と適用の前提を確認してください。</p>
          )}
        </div>
        {!altered && scenario?.id === 'paymonth-gifu-expression' && <PayDifference />}
        <Metrics decision={data} facts={facts} />
      </section>
      {(error || fixedError) && (
        <div role="alert" className="red-text small">
          {error || fixedError}
        </div>
      )}
      {note && (
        <div role="status" className="small saved-message">
          <Check size={15} />
          {note}
        </div>
      )}
      {pinned && (
        <Compare
          facts={facts}
          id={id}
          other={pinned.facts}
          comparisonId={fixedId}
          swap={() => change({ id, ...pinned, compare: currentConditions })}
          clear={() => {
            change({ ...draft, compare: undefined })
            outcome.current?.focus({ preventScroll: true })
            outcome.current?.scrollIntoView({ block: 'start' })
          }}
        />
      )}

      <div className="mobile-shortcut">
        <button type="button" onClick={focusBasis}>
          <BookOpenText size={14} />
          判定の根拠を見る <ChevronRight size={15} />
        </button>
      </div>
      <div className="workspace">
        <div className="left-col">
          <section className="panel input-card">
            <div className="panel-title">
              <h2>
                <Settings2 size={19} />
                判定条件
              </h2>
              <button
                className="plain"
                onClick={() => {
                  if (scenario)
                    change({
                      ...fromExample(scenario),
                      compare: draft.compare,
                    })
                  else change({ id, facts: {}, compare: draft.compare })
                }}
              >
                <RotateCcw size={14} />
                {scenario ? '元に戻す' : '入力を消す'}
              </button>
            </div>
            <div className="input-body">
              <div className="case-pane">
                <button className="case-select" onClick={() => setPicker('case')}>
                  <FlaskConical size={16} />
                  <span>
                    {scenario ? (altered ? '変更中・' : '事例・') + scenario.title : '事例から条件を読み込む'}
                  </span>
                  <ChevronRight size={16} />
                </button>
                {scenario && <ExampleAudit example={scenario} altered={altered} />}
              </div>
              {draft.origin === 'question' && (
                <MethodNote text="質問から読み取れた条件は仮入力です。未入力の項目を補い、数値や単位、地域を確認してください。" />
              )}
              {draft.origin === 'consult' ? (
                <a className="guided-start" href="#ask">
                  <MessagesSquare size={16} />
                  相談に戻る
                  <ChevronRight size={15} />
                </a>
              ) : (
                data.status === 'missing' && (
                  <button type="button" className="guided-start" onClick={guide}>
                    <MessagesSquare size={16} />
                    不足項目を一問ずつ入力
                    <ChevronRight size={15} />
                  </button>
                )
              )}
              <div className="fields">
                {entryFields(rule, facts).map(([k, f]) => (
                  <div key={id + k}>
                    <FieldEditor
                      name={k}
                      field={f}
                      value={facts[k]}
                      change={(v) => edit(k, v)}
                      issue={
                        data.status === 'invalid' && data.fieldsToCheck?.includes(k)
                          ? (fieldError(f, facts[k]) ?? data.detail)
                          : undefined
                      }
                    />
                    {resetField?.facts === facts && resetField.key === k && (
                      <p className="hint" role="status">
                        条件が変わりました。「{f.label}」をもう一度入力してください。
                      </p>
                    )}
                    <QuickValues rule={rule} name={k} facts={facts} choose={(v) => edit(k, v)} />
                  </div>
                ))}
              </div>
              <div className="input-foot">
                <button
                  disabled={!canCompare && !pinned}
                  className="button outline full"
                  onClick={() => {
                    if (pinned) showComparison()
                    else change({ ...draft, compare: currentConditions })
                  }}
                >
                  <ArrowLeftRight size={16} />
                  {pinned ? '比較表を見る' : '現在の条件を固定して比較'}
                </button>
                <span className="auto">
                  <i />
                  入力に合わせて自動で再計算
                </span>
              </div>
            </div>
          </section>
          <div className="scope">
            <h3>
              <Scale size={16} />
              このルールの範囲
            </h3>
            <p>{rule.scope}</p>
          </div>
        </div>
        <div className="right-col">
          <section className="panel explanation" id="basis-panel" tabIndex={-1}>
            <div className="tabs" role="group" aria-label="検証の詳細">
              {tabs.map(([key, label]) => (
                <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
                  {label}
                  {key === 'source' && <span>{data.refs.length}</span>}
                </button>
              ))}
            </div>
            <div className="tab-body">
              {tab === 'steps' && (
                <>
                  {data.steps.length ? (
                    <DecisionSteps data={data} open={setRef} depth={4} />
                  ) : (
                    <div className="waiting">
                      <BookOpenText size={22} />
                      <p>
                        {data.status === 'invalid' || data.status === 'missing'
                          ? '入力の確認で停止しました。以下はこの論点の参考条文です。'
                          : data.detail}
                      </p>
                      <div className="ref-list">
                        {data.refs.map((key) => (
                          <RefLink key={key} id={key} open={setRef} />
                        ))}
                      </div>
                    </div>
                  )}
                  {altered && scenario?.source && (
                    <p className="muted small">
                      以下は変更前の事例の出典です。現在の入力は元の事例と異なります。
                    </p>
                  )}
                  <SourceNote example={scenario} />
                  <div className="foot-line">
                    <button
                      className="plain"
                      onClick={() => setShowDetails(!showDetails)}
                      aria-expanded={showDetails}
                    >
                      <FileJson2 size={15} />
                      判定の記録
                      <ChevronDown size={14} />
                    </button>
                    <a href={'#results/rule/' + id} className="text-link">
                      {number(count)}件の検査{proofsCount ? ' ・ ' + proofsCount + '定理' : ''}
                      <ChevronRight size={14} />
                    </a>
                  </div>
                  {showDetails && (
                    <>
                      <FactList id={id} facts={facts} />
                      <p className="hash">SHA-256　{current?.sha256}</p>
                      <External href={github('src/registry.ts')}>判定コードを見る</External>
                    </>
                  )}
                </>
              )}
              {tab === 'source' && (
                <div className="source-list">
                  {data.refs.map((k) => {
                    const c = cite(k)
                    return (
                      <div className="preview-ref" key={k}>
                        <RefLink id={k} open={setRef} />
                        <p>
                          {c.text.slice(0, 140)}
                          {c.text.length > 140 ? '…' : ''}
                        </p>
                        <button className="plain" onClick={() => setRef(k)}>
                          本文と版を確認
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    )
                  })}
                  {altered && scenario?.source && (
                    <p className="muted small">
                      以下は変更前の事例の出典です。現在の入力は元の事例と異なります。
                    </p>
                  )}
                  <SourceNote example={scenario} />
                  {rule.reading?.map((r) => (
                    <External key={r.url} href={r.url}>
                      {r.title}
                    </External>
                  ))}
                </div>
              )}
              {tab === 'proof' && <ProofList id={id} />}
              {tab === 'json' && current && (
                <div>
                  <div className="section-line">
                    <span className="mini-title">判定ログ</span>
                    <CopyButton value={JSON.stringify(current, null, 2)} label="JSON をコピー" />
                  </div>
                  <pre tabIndex={0}>{JSON.stringify(current, null, 2)}</pre>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
      {showJump && (
        <button
          className="mobile-result"
          onClick={() => {
            outcome.current?.scrollIntoView({ block: 'start' })
            outcome.current?.focus({ preventScroll: true })
          }}
        >
          <strong className={statusTone(data.status)}>{data.headline}</strong>
          <span>
            結果へ
            <ArrowUp size={15} />
          </span>
        </button>
      )}
      {current && (!pinned || fixed) && (
        <PrintRecord
          current={{ receipt: current, facts, suggested: draft.origin === 'question' }}
          pinned={
            fixed && pinned
              ? { receipt: fixed, facts: pinned.facts, suggested: pinned.origin === 'question' }
              : undefined
          }
        />
      )}
      {picker === 'rule' && <RulePicker close={() => setPicker('')} select={newRule} />}
      {picker === 'case' && <ExamplePicker id={id} close={() => setPicker('')} select={load} />}
      {ref && <Article id={ref} close={() => setRef('')} />}
    </>
  )
}
