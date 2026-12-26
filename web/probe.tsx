import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CodeXml,
  Download,
  ListFilter,
  ListOrdered,
  RotateCw,
  SquareTerminal,
} from 'lucide-react'
import { getRule, rules } from '../src/registry.ts'
import { checkMeta, createCheck } from '../src/check-log.ts'
import type { CheckLog } from '../src/check-log.ts'
import type { Facts } from '../src/engine.ts'
import { statusNames } from '../src/engine.ts'
import type { Generated } from '../checks/generate.ts'
import {
  Article,
  CopyButton,
  External,
  FactList,
  DecisionSteps,
  StatusBadge,
  describe,
  downloadJson,
  github,
  number,
} from './ui.tsx'
import { ComparisonTable, checkExample } from './evidence.tsx'
import { loadRow } from './load-row.ts'
import type { Draft } from './work.tsx'
import { rowLink, statusEntries } from './distribution.tsx'

type StartEdit = (d: Draft) => void
type Source = NonNullable<ReturnType<typeof checkMeta>>
type Target = { meta: Source; index: number }
type Loaded = { log: CheckLog; input: Generated }
function parseIndex(s: string, last: number) {
  if (!/^[1-9][0-9]*$/.test(s)) return undefined
  const index = Number(s)
  return Number.isSafeInteger(index) && index <= last ? index : undefined
}

// The visible row count is grouped. Accept a copied value from that
// label, while keeping URL parsing strict and rejecting malformed groups.
function enteredIndex(raw: string, last: number) {
  const input = raw.trim()
  if (!/^[0-9０-９,，]+$/.test(input)) return
  const digits = input.normalize('NFKC')
  if (digits.includes(',') && !/^[1-9]\d{0,2}(,\d{3})+$/.test(digits)) return
  return parseIndex(digits.replaceAll(',', ''), last)
}

export function Probe({ path, edit }: { path: string; edit: StartEdit }) {
  const parts = path.split('/')
  const [, rule, n, hash] = parts
  const meta = checkMeta(rule)
  const index = meta && parseIndex(n, meta.rows)
  if (!meta || !index || parts.length > 4)
    return (
      <div className="panel empty">
        <h1>指定の検査行はありません</h1>
        <p>
          {meta
            ? 'このルールの行番号は1〜' + number(meta.rows) + 'です。'
            : '収録しているルールから選んでください。'}
        </p>
        <a className="button soft" href="#results">
          検証レポートへ
        </a>
      </div>
    )
  if (hash !== undefined && hash !== meta.sequenceHash.slice(0, 16))
    return (
      <div className="panel empty">
        <h1>検査の版が異なります</h1>
        <p>このリンクの入力順は現在の版と一致しません。同じ行番号でも別の入力になる可能性があります。</p>
        <a className="button soft" href={rowLink(meta, index)}>
          現在の版で同じ行番号を開く
        </a>
      </div>
    )
  return <RunProbe key={meta.rule + ':' + index} meta={meta} index={index} edit={edit} />
}
function LinePicker({ meta, index }: { meta: Source; index: number }) {
  const [value, setValue] = useState(String(index))
  const [composing, setComposing] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const error = !composing && (submitted || value.trim() !== '') && !enteredIndex(value, meta.rows)
  return (
    <div className="line-picker">
      <label className="pick-rule">
        ルール
        <select
          value={meta.rule}
          onChange={(e) => {
            location.hash = rowLink(checkMeta(e.target.value)!, 1)
          }}
        >
          {rules.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <div className="pick-line">
        <label htmlFor="line-number">
          行番号 <span>／ 全 {number(meta.rows)} 行</span>
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (composing) return
            const current = String(new FormData(e.currentTarget).get('line') ?? '')
            const i = enteredIndex(current, meta.rows)
            setSubmitted(true)
            setValue(i ? String(i) : current)
            if (i) location.hash = rowLink(meta, i)
          }}
        >
          <button
            type="button"
            className="icon-button"
            aria-label="前の検査行"
            disabled={index === 1}
            onClick={() => {
              location.hash = rowLink(meta, index - 1)
            }}
          >
            <ChevronLeft size={17} />
          </button>
          <input
            inputMode="numeric"
            id="line-number"
            name="line"
            enterKeyHint="go"
            value={value}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={(e) => {
              setComposing(false)
              setValue(e.currentTarget.value)
            }}
            aria-invalid={error}
            aria-describedby={error ? 'line-error' : undefined}
            onChange={(e) => {
              setValue(e.currentTarget.value)
              setSubmitted(false)
            }}
          />
          <button
            type="button"
            className="icon-button"
            aria-label="次の検査行"
            disabled={index === meta.rows}
            onClick={() => {
              location.hash = rowLink(meta, index + 1)
            }}
          >
            <ChevronRight size={17} />
          </button>
          <button className="button primary" type="submit">
            再計算
            <RotateCw size={15} />
          </button>
        </form>
        {error && (
          <p role="alert" className="red-text small" id="line-error">
            1〜{number(meta.rows)} の整数を入力してください。先頭の0は不要です。
          </p>
        )}
      </div>
      <label className="pick-status">
        判定別の先頭行
        <select
          value=""
          onChange={(e) => {
            if (e.target.value) location.hash = rowLink(meta, Number(e.target.value))
          }}
        >
          <option disabled value="">
            判定から選ぶ
          </option>
          {statusEntries(meta.firstByStatus).map(([s, i]) => (
            <option key={s} value={i}>
              {statusNames[s]}（{number(i)}行目）
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

function RunProbe({ meta, index, edit }: Target & { edit: StartEdit }) {
  const [data, setData] = useState<Loaded>()
  const [error, setError] = useState(false)
  const rule = getRule(meta.rule)!
  useEffect(() => {
    const abort = new AbortController()
    void (async () => {
      try {
        const input = await loadRow(meta.rule, index, abort.signal)
        const log = await createCheck(meta.rule, index, input, __ENGINE__)
        if (!abort.signal.aborted) setData({ log, input })
      } catch {
        if (!abort.signal.aborted) setError(true)
      }
    })()
    return () => abort.abort()
  }, [meta, index])
  const url = new URL(rowLink(meta, index), location.href)
  url.search = ''
  return (
    <div className="probe">
      <div className="probe-nav">
        <a href={'#results/rule/' + meta.rule}>
          <ArrowLeft size={16} />
          検証レポート
        </a>
        <CopyButton label="この行のリンクをコピー" value={url.href} />
      </div>
      <div className="probe-title">
        <h1>検査を再現</h1>
        {data && (
          <button
            type="button"
            className="button outline"
            onClick={() => downloadJson(data.log, 'check-' + rule.id + '-' + index)}
          >
            <Download size={16} />
            検査ログ JSON
          </button>
        )}
      </div>
      <section className="panel controls" aria-label="検査行を選択">
        <LinePicker meta={meta} index={index} />
        <p>
          <ListFilter size={16} />
          {meta.method}。未入力や型違いなども検査します。
        </p>
      </section>
      {error ? (
        <div role="alert" className="panel empty">
          <h2>検査行を生成できませんでした</h2>
          <p>再読み込み後も続くときは、検査コードを確認してください。</p>
          <External href={github(meta.source)}>検査コード</External>
        </div>
      ) : !data ? (
        <p className="muted generating" role="status">
          入力と期待値を再生成しています…
        </p>
      ) : (
        <Inspection {...data} edit={edit} />
      )}
    </div>
  )
}

function CanEdit({ rule, facts, edit }: { rule: string; facts: Facts; edit: StartEdit }) {
  const fields = getRule(rule)!.fields
  const unknown = Object.keys(facts).some((k) => !Object.hasOwn(fields, k))
  if (unknown) return <p className="small muted">未定義の項目があるため、入力フォームには移せません。</p>
  return (
    <button
      type="button"
      className="text-link"
      onClick={() => edit({ id: rule, facts: { ...facts }, origin: 'record' })}
    >
      判定画面で条件を変える
      <ArrowRight size={16} />
    </button>
  )
}
function Inspection({ log, input, edit }: Loaded & { edit: StartEdit }) {
  const [ref, setRef] = useState('')
  const { rule, index } = log.probe
  const meta = checkMeta(rule)!
  const { matches, rows, decision: d } = checkExample({ rule, ...input })
  const { facts } = input
  const cmd = 'node scripts/matrix.ts --case=' + rule + ':' + index + ' | node scripts/law.ts verify -'
  const raw = d.status === 'invalid' || d.status === 'missing'
  const unlisted = Object.entries(facts).filter(([k]) => !Object.hasOwn(getRule(rule)!.fields, k))
  const fields = getRule(rule)!.fields
  const values = describe(rule, facts)
  return (
    <>
      <div className={'probe-verdict ' + (matches ? '' : 'disagreement')} role="status">
        {matches ? <CheckCircle2 size={26} /> : <CircleAlert size={26} />}
        <div>
          <span>
            {getRule(rule)?.name}　{number(index)} 行目
          </span>
          <h2>{matches ? '期待値と一致' : '期待値と不一致'}</h2>
        </div>
        <div className="probe-summary">
          <StatusBadge value={d.status} />
          <strong>{d.headline}</strong>
        </div>
      </div>
      <div className="probe-grid">
        <section className="panel input-log">
          <h2>
            <ListOrdered size={18} />
            生成した入力
          </h2>
          {raw ? (
            <dl className="fact-list precise">
              {Object.keys(fields).map((key, i) => {
                const field = fields[key],
                  v = facts[key]
                const bad = v !== undefined && field.type === 'integer' && typeof v !== 'number'
                return (
                  <div key={key}>
                    <dt>{field.label}</dt>
                    <dd>
                      {bad ? <span className="red-text">文字列 {JSON.stringify(v)}</span> : values[i][1]}
                    </dd>
                  </div>
                )
              })}
              {unlisted.map(([k, v]) => (
                <div key={k}>
                  <dt>未定義の項目　{k}</dt>
                  <dd className="red-text">{JSON.stringify(v)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <FactList id={rule} facts={facts} />
          )}
          <CanEdit rule={rule} facts={facts} edit={edit} />
          <details className="raw-facts" open={raw}>
            <summary>入力 JSON</summary>
            <pre tabIndex={0}>{JSON.stringify(facts, null, 2)}</pre>
          </details>
        </section>
        <section className="panel outcome-log">
          <h2>
            <BookOpenText size={18} />
            照合結果と根拠
          </h2>
          <ComparisonTable rows={rows} />
          {rows.length === 1 && <p className="muted small">この行では判定の種類だけを照合しています。</p>}
          <p className="decision-detail">{d.detail}</p>
          <DecisionSteps data={d} open={setRef} />
        </section>
      </div>
      <section className="panel probe-source">
        <div className="section-line">
          <h2>
            <SquareTerminal size={18} />
            手元で再現
          </h2>
          <CopyButton value={cmd} label="コマンドをコピー" />
        </div>
        <p className="muted small">
          同じコミットを取得し、プロジェクトのルートで実行します。Node.js 24 以降を使用してください。
        </p>
        <pre tabIndex={0}>{cmd}</pre>
        <div className="probe-links">
          <External href={github(meta.source)}>
            <CodeXml size={15} />
            生成コード
          </External>
          <External href={github('checks/matrix.json')}>集計と検査順</External>
          <External href={github('checks/README.md')}>手順と限界</External>
        </div>
        <details>
          <summary>検査ログの内容とハッシュ</summary>
          <p className="hash">SHA-256　{log.sha256}</p>
          <pre tabIndex={0}>{JSON.stringify(log, null, 2)}</pre>
        </details>
      </section>
      {ref && <Article id={ref} close={() => setRef('')} />}
    </>
  )
}
