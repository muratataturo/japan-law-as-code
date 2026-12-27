import { jsonFile } from '../src/log-file.ts'
import { ParkingTable } from './parking-table.tsx'
import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowUpRight,
  BookOpenText,
  Check,
  ChevronRight,
  Clipboard,
  CodeXml,
  ExternalLink,
  FileCode2,
  FlaskConical,
  Scale,
  Search,
  X,
  Info,
  TriangleAlert,
  CircleHelp,
  CircleCheckBig,
  CircleAlert,
  NotebookText,
} from 'lucide-react'
import { statusNames } from '../src/engine.ts'
import type { Status, Facts, Decision, Rule } from '../src/engine.ts'
import { rules, getRule } from '../src/registry.ts'
import { articleLink } from '../src/provision-index.ts'
import { cite, asOf } from '../src/source.ts'
import { examples } from '../src/examples/index.ts'
import { kindNames } from '../src/examples/types.ts'
import type { Example } from '../src/examples/types.ts'
import references from '../data/references.lock.json' with { type: 'json' }
import manifest from '../proofs/manifest.json' with { type: 'json' }
import proofReport from '../proofs/results.json' with { type: 'json' }
import matrix from '../checks/matrix.json' with { type: 'json' }

export const base = 'https://github.com/muratataturo/japan-law-as-code'
export const github = (path: string) => base + '/blob/' + __COMMIT__ + '/' + path
export const number = (n: number) => n.toLocaleString('ja-JP')
export const baseline = asOf.replaceAll('-', '.')
export const proofs = manifest.map((row) => ({
  name: String(row[0]),
  ids: row[1] as string[],
  text: String(row[2]),
}))
export const report = { matrix, proofReport }
export const areas = [...new Set(rules.map((r) => r.area))]
export const normal = (s: string) => s.normalize('NFKC').toLowerCase().replace(/\s/g, '')
export function statusTone(value: Status) {
  return value === 'met'
    ? 'green'
    : value === 'calculated'
      ? 'blue'
      : value === 'unmet' || value === 'invalid'
        ? 'red'
        : 'amber'
}
export function StatusBadge({ value, label }: { value: Status; label?: string }) {
  const Icon = {
    met: CircleCheckBig,
    calculated: Check,
    unmet: CircleAlert,
    review: TriangleAlert,
    missing: CircleHelp,
    invalid: CircleAlert,
    unsupported: CircleHelp,
  }[value]
  return (
    <span className={'badge ' + statusTone(value)}>
      <Icon size={15} />
      {label ?? statusNames[value]}
    </span>
  )
}
export function Kind({ e }: { e: Example }) {
  return <span className={'tag ' + (e.source ? 'tag-public' : '')}>{kindNames[e.kind]}</span>
}
export function External({
  href,
  children,
  className = 'external',
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <ArrowUpRight size={15} aria-hidden />
    </a>
  )
}
export function PageTitle({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  )
}
export function SearchBox({
  value,
  setValue,
  placeholder,
}: {
  value: string
  setValue: (s: string) => void
  placeholder: string
}) {
  return (
    <label className="search-box">
      <Search size={18} />
      <input
        aria-label={placeholder}
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
      />
    </label>
  )
}
export function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="empty">
      <NotebookText size={28} />
      <h3>{title}</h3>
      <p>{detail}</p>
    </div>
  )
}
export function Dialog({
  title,
  eyebrow,
  close,
  children,
  wide = false,
}: {
  title: string
  eyebrow: string
  close: () => void
  children: ReactNode
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const previous = document.body.style.overflow
    const trigger = document.activeElement
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = previous
      // Close before React detaches the dialog so focus can return to the invoking control.
      if (trigger instanceof HTMLElement && trigger.isConnected && document.activeElement === document.body)
        trigger.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={wide ? 'wide' : ''}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      aria-labelledby="dialog-title"
    >
      <div className="dialog-inner">
        <div className="dialog-heading">
          <div>
            <div className="eyebrow">{eyebrow}</div>
            <h2 id="dialog-title">{title}</h2>
          </div>
          <button className="icon-button" aria-label="閉じる" onClick={close}>
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function CopyButton({ value, label = 'コピー' }: { value: string; label?: string }) {
  const [state, setState] = useState('')
  return (
    <button
      type="button"
      className="plain"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setState('コピーしました')
        } catch {
          setState('コピーできませんでした')
        }
        setTimeout(() => setState(''), 1800)
      }}
    >
      {state ? <Check size={15} /> : <Clipboard size={15} />}
      {state || label}
    </button>
  )
}
export function PeriodChange({ id }: { id: string }) {
  const c = cite(id)
  if (!c.transition) return null
  const { before, after } = c.transition
  return (
    <details className="period-change">
      <summary>請求期間の改正　2年から5年へ</summary>
      <p>離婚日などで適用する期間が変わります。改正附則と個別の例外も確認してください。</p>
      {[before, after].map((p, i) => {
        const term = i === 0 ? '二年' : '五年'
        const text = i === 0 ? before.text : c.text
        return (
          <div key={p.revision}>
            <strong>
              {i === 0 ? '改正前' : '改正後'}　{p.asOf} 時点
            </strong>
            <p>
              {text.split(term).map((s, j) => (
                <span key={j}>
                  {j > 0 && <mark>{term}</mark>}
                  {s}
                </span>
              ))}
            </p>
            <External
              href={'https://laws.e-gov.go.jp/law/' + c.lawId + '/' + p.revision.slice(c.lawId.length + 1)}
            >
              この日のe-Gov原文
            </External>
            <code>履歴ID　{p.revision}</code>
            <code>SHA-256　{p.sha256}</code>
          </div>
        )
      })}
    </details>
  )
}
export function Article({ id, close }: { id: string; close: () => void }) {
  const c = cite(id)
  return (
    <Dialog title={c.label} eyebrow="法令の根拠" close={close}>
      <div className="dialog-content">
        <div className="section-line">
          <span className="tag tag-public">{c.caption.replace(/[（）]/g, '') || c.location}</span>
          <span className="muted">法令基準日 {baseline}</span>
        </div>
        <blockquote>{c.text}</blockquote>
        {c.relatedTable && <ParkingTable table={c.relatedTable} />}
        <PeriodChange id={id} />
        <p className="small muted">
          出典はデジタル庁「e-Gov
          法令検索」。項番号・ルビ等を整形した抜粋です。表の配置や前後の条項は原文で確認できます。
        </p>
        <dl className="metadata">
          <dt>法令名</dt>
          <dd>{c.law}</dd>
          <dt>改正版の施行日</dt>
          <dd>{c.effectiveFrom}</dd>
          <dt>履歴 ID</dt>
          <dd className="mono">{c.revision}</dd>
          <dt>項の SHA-256</dt>
          <dd className="mono">{c.sha256}</dd>
        </dl>
        <div className="actions">
          <External href={c.url} className="button primary">
            <ExternalLink size={16} />
            e-Gov で原文を開く
          </External>
          <External href={articleLink(c.key)}>この項の参照事例を開く</External>
          <External href={c.api}>同じ版の API</External>
          <CopyButton value={c.text} label="条文をコピー" />
        </div>
      </div>
    </Dialog>
  )
}
export function RefLink({
  id,
  open,
  compact = false,
}: {
  id: string
  open: (id: string) => void
  compact?: boolean
}) {
  const c = cite(id)
  return (
    <button className="ref-link" type="button" onClick={() => open(id)}>
      {!compact && <BookOpenText size={15} />}
      {c.label}
      <ChevronRight size={14} />
    </button>
  )
}
export function DecisionSteps({
  data,
  open,
  depth = 3,
}: {
  data: Decision
  open: (id: string) => void
  depth?: 3 | 4
}) {
  const Title = depth === 4 ? 'h4' : 'h3'
  return data.steps.length ? (
    <ol className="steps">
      {data.steps.map((step, i) => (
        <li key={i}>
          <span className="step-num">{i + 1}</span>
          <div className="step-copy">
            <Title>{step.label}</Title>
            <p>{step.detail}</p>
            <div className="ref-list">
              {step.refs.map((key) => (
                <RefLink key={key} id={key} open={open} />
              ))}
            </div>
          </div>
        </li>
      ))}
    </ol>
  ) : (
    <div className="validation-stop">
      <p>入力の確認で停止しました。関連する条文を参照できます。</p>
      <div className="ref-list">
        {data.refs.map((key) => (
          <RefLink key={key} id={key} open={open} />
        ))}
      </div>
    </div>
  )
}

export function MethodNote({ text }: { text: string }) {
  return (
    <div className="note">
      <Info size={16} />
      <p>{text}</p>
    </div>
  )
}
export function SourceNote({ example: e }: { example?: Example }) {
  if (!e?.source) return null
  const info = references.documents.find((r) => r.url === e.source?.url.split('#')[0])
  return (
    <div className="source-note">
      <span className="mini-title">設例の出典</span>
      <External href={e.source.url}>{e.source.title}</External>
      <p>{e.source.note}</p>
      {info && (
        <details className="source-record">
          <summary>
            取得記録 ・ {references.checkedOn} ・ {info.type === 'text/html' ? 'HTML' : 'PDF'}
          </summary>
          <p className="hash">SHA-256　{info.sha256}</p>
          <External href={github('data/references.lock.json')}>出典の照合記録</External>
        </details>
      )}
    </div>
  )
}
export function ProofList({ id }: { id?: string }) {
  const selected = proofs.filter((p) => !id || p.ids.includes(id))
  const calls = id ? (proofReport.byRule as Record<string, number>)[id] : 0
  return (
    <div className="proof-list">
      <MethodNote
        text={
          selected.length
            ? 'Lean で証明したのは、下記の数式や条件の性質です。入力した事実や法解釈の正しさは、別に確認する必要があります。'
            : 'このルールには、まだ対応する Lean 定理がありません。設例と組合せ検査で確認しています。'
        }
      />
      {calls > 0 && (
        <div className="proof-coverage" role="status">
          <strong>{selected.length}定理</strong>
          <span>
            Leanの出力と判定を <b>{number(calls)}回</b> 照合
          </span>
          <External href={github('scripts/proofs.ts')}>照合コード</External>
        </div>
      )}
      {selected.map((p) => (
        <div className="proof-row" key={p.name}>
          <FileCode2 size={20} />
          <div>
            <strong>{p.text}</strong>
            <External href={github('proofs/JapanLaw.lean#L' + __PROOF_LINES__['JapanLaw.' + p.name])}>
              {p.name}
            </External>
          </div>
        </div>
      ))}
      <div className="actions">
        <External href={github('proofs/README.md')}>
          <CodeXml size={16} />
          証明の再現手順
        </External>
      </div>
    </div>
  )
}
export function AreaChips({ area, onChange }: { area: string; onChange: (s: string) => void }) {
  return (
    <div className="chips" aria-label="分野で絞り込む">
      {['', ...areas].map((a) => (
        <button
          key={a}
          onClick={() => onChange(a)}
          aria-pressed={a === area}
          className={'chip ' + (a === area ? 'active' : '')}
        >
          {a || 'すべて'}
        </button>
      ))}
    </div>
  )
}
export function RulePicker({
  close,
  select,
  extra,
}: {
  close: () => void
  select: (id: string) => void
  extra?: Rule
}) {
  const [q, setQ] = useState(''),
    [area, setArea] = useState('')
  const selected = (extra ? [extra, ...rules] : rules).filter(
    (r) =>
      (!area || r.area === area) &&
      normal([r.name, r.question, cite(r.primary).label, r.area, r.id].join(' ')).includes(normal(q)),
  )
  return (
    <Dialog
      wide
      title="ルールを選ぶ"
      eyebrow={rules.length + 'ルールを収録' + (extra ? '・給与試算にも対応' : '')}
      close={close}
    >
      <div className="dialog-content">
        <SearchBox value={q} setValue={setQ} placeholder="ルール名・法令名で探す" />
        <AreaChips area={area} onChange={setArea} />
        <div className="picker-list">
          {selected.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                close()
                select(r.id)
              }}
            >
              <div>
                <span className="meta">
                  {r.area}　{extra?.id === r.id ? '2026年分の給与試算' : cite(r.primary).label}
                </span>
                <strong>{r.name}</strong>
                <span>{r.question}</span>
              </div>
              <ChevronRight size={18} />
            </button>
          ))}
        </div>
        {!selected.length && (
          <Empty title="見つかりませんでした" detail="分野を変えるか、短い語で検索してください。" />
        )}
      </div>
    </Dialog>
  )
}
export function ExamplePicker({
  id,
  close,
  select,
}: {
  id: string
  close: () => void
  select: (e: Example) => void
}) {
  const items = examples.filter((e) => e.rule === id)
  return (
    <Dialog title={getRule(id)!.name + 'の事例'} eyebrow={items.length + '件の比較用データ'} close={close}>
      <div className="dialog-content">
        <div className="example-links">
          {items.map((e) => (
            <button
              key={e.id}
              onClick={() => {
                close()
                select(e)
              }}
            >
              <Kind e={e} />
              <strong>{e.title}</strong>
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
        <a className="external" href="#examples" onClick={close}>
          <FlaskConical size={16} />
          全分野の事例を見る
        </a>
      </div>
    </Dialog>
  )
}
export function downloadJson(data: unknown, filename: string) {
  downloadFile(jsonFile(data), filename + '.json', 'application/json')
}
export function downloadFile(content: string, filename: string, type: string) {
  const a = document.createElement('a')
  const url = URL.createObjectURL(new Blob([content], { type }))
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function duration(minutes: number) {
  const h = Math.floor(minutes / 60),
    m = minutes % 60
  return (h ? h + '時間' : '') + (m || !h ? m + '分' : '')
}
function humanValue(value: unknown, unit: string) {
  if (typeof value !== 'number') return String(value) + unit
  if (unit === '分' && Number.isSafeInteger(value) && value >= 60)
    return number(value) + '分（' + duration(value) + '）'
  if (unit === 'bp') return String(value / 100) + '%（' + number(value) + 'bp）'
  return number(value) + unit
}
export function describe(id: string, facts: Facts) {
  const fields = getRule(id)?.fields ?? {}
  return Object.entries(fields).map(([key, field]) => {
    const v = facts[key]
    return [
      field.label,
      v === undefined || v === ''
        ? '未入力'
        : field.type === 'choice'
          ? Object.hasOwn(field.choices, v)
            ? field.choices[v]
            : String(v)
          : field.type === 'integer'
            ? humanValue(v, field.unit)
            : String(v),
    ]
  })
}
export function FactList({ id, facts }: { id: string; facts: Facts }) {
  return (
    <dl className="fact-list">
      {describe(id, facts).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
export function About({ close }: { close: () => void }) {
  return (
    <Dialog title="条文ラボについて" eyebrow="日本法のルールを検証" close={close}>
      <div className="dialog-content prose">
        <Scale size={26} />
        <p>
          条文の条件を、具体的な事実で試すための公開プロジェクトです。法令は {asOf}{' '}
          を基準に収録しています。例外や経過措置のすべてには対応していません。
        </p>
        <p>
          入力はこのブラウザで計算します。外部の AI
          や分析サービスには送信しません。「ログに保存」を選ぶと、入力した事実がこのブラウザに残ります。個人を識別できる情報は入力しないでください。
        </p>
        <p>判定は学習・検証用です。個別の契約、訴訟、税務などは原文や窓口、専門家に確認してください。</p>
        <div className="actions">
          <External href={base}>GitHub</External>
          <External href={github('data/README.md')}>法源の記録</External>
          <External href={github('docs/classifier.md')}>分類の仕組み</External>
        </div>
      </div>
    </Dialog>
  )
}
