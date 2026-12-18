import { useEffect, useRef, useState } from 'react'
import {
  BookOpenCheck,
  Check,
  CheckCheck,
  ChevronRight,
  Download,
  History,
  MessageSquareText,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'
import type { Receipt } from '../src/receipt.ts'
import { replay, replayLabels } from '../src/receipt.ts'
import type { CheckLog } from '../src/check-log.ts'
import { verifyFile, checkMessages } from '../src/check-log.ts'
import { SampleShelf, publicLink } from './published.tsx'
import { loadRow } from './load-row.ts'
import { rowLink } from './distribution.tsx'
import { checkMeta } from '../src/check-log.ts'
import type { Facts } from '../src/engine.ts'
import { getRule } from '../src/registry.ts'
import type { Draft } from './work.tsx'
import {
  Article,
  External,
  FactList,
  PageTitle,
  DecisionSteps,
  StatusBadge,
  SourceNote,
  base,
  downloadJson,
  MethodNote,
} from './ui.tsx'

const reviewLabels = { agree: '妥当', unsure: '要確認', revise: '要修正' }
type Rating = keyof typeof reviewLabels
export type Entry = {
  at: string
  commit: string
  receipt: Receipt
  review?: { rating: Rating; note: string; at: string }
}
export const storageKey = 'jp-law-lab/history/v1'
function isFacts(data: unknown): data is Facts {
  return (
    typeof data === 'object' &&
    data !== null &&
    !Array.isArray(data) &&
    Object.values(data).every((v) => typeof v === 'string' || typeof v === 'number')
  )
}
export function createEntry(receipt: Receipt): Entry {
  return {
    receipt,
    commit: __COMMIT__,
    at: new Date().toISOString(),
  }
}
export function readHistory(): Entry[] {
  const raw = localStorage.getItem(storageKey)
  if (!raw) return []
  const entries = JSON.parse(raw)
  if (
    !Array.isArray(entries) ||
    !entries.every((e: Entry) => {
      const d = e?.receipt?.record?.decision
      return (
        typeof e?.at === 'string' &&
        Number.isFinite(Date.parse(e.at)) &&
        typeof e.commit === 'string' &&
        /^[a-f0-9]{40}$/.test(e.commit) &&
        typeof e.receipt?.sha256 === 'string' &&
        /^[a-f0-9]{64}$/.test(e.receipt.sha256) &&
        typeof d?.rule === 'string' &&
        typeof d.headline === 'string' &&
        (!e.review ||
          (typeof e.review.rating === 'string' &&
            Object.hasOwn(reviewLabels, e.review.rating) &&
            typeof e.review.note === 'string'))
      )
    })
  )
    throw Error('履歴の保存形式を確認してください。')
  return entries
}
function time(iso: string) {
  return new Date(iso).toLocaleString('ja-JP', { dateStyle: 'medium', timeStyle: 'short' })
}
type CheckResult = keyof typeof replayLabels
function Recheck({ label, check = false }: { label: CheckResult | undefined; check?: boolean }) {
  return (
    <div className={'recheck ' + (label === 'match' ? 'green' : label ? 'amber' : '')} role="status">
      <ShieldCheck size={18} />
      {label ? (check ? checkMessages : replayLabels)[label] : 'この版で再計算しています…'}
    </div>
  )
}
function rawDownload(r: Receipt) {
  downloadJson(r, 'law-' + r.sha256.slice(0, 10))
}
function LogDetail({
  entry,
  edit,
  remove,
  update,
}: {
  entry: Entry
  edit: (d: Draft) => void
  remove: () => void
  update: (e: Entry) => void
}) {
  const { receipt: r } = entry
  const { decision: d, facts } = r.record
  const [result, setResult] = useState<CheckResult>()
  const [ref, setRef] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [rating, setRating] = useState<Rating | ''>(entry.review?.rating ?? '')
  const [memo, setMemo] = useState(entry.review?.note ?? '')
  const [message, setMessage] = useState('')
  useEffect(() => {
    let active = true
    replay(r, __ENGINE__).then((s) => {
      if (active) setResult(s)
    })
    return () => {
      active = false
    }
  }, [r])
  const ok = result === 'match' && isFacts(facts)
  const changed = memo !== (entry.review?.note ?? '') || rating !== (entry.review?.rating ?? '')
  return (
    <section className="panel log-detail">
      <div className="section-line">
        <strong>{time(entry.at)} 保存</strong>
        {ok && <StatusBadge value={d.status} />}
      </div>
      <Recheck label={result} />
      {ok && (
        <>
          <h2>{getRule(d.rule)?.name}</h2>
          {r.record.example && (
            <a className="text-link" href={'#case/' + r.record.example.id}>
              {r.record.example.title}
              <ChevronRight size={15} />
            </a>
          )}
          <h3>{d.headline}</h3>
          <p>{d.detail}</p>
          <FactList id={d.rule} facts={facts} />
          <details open>
            <summary>判定の流れと根拠</summary>
            <DecisionSteps data={d} open={setRef} />
            <p className="muted small">{r.record.scope}</p>
            <SourceNote example={r.record.example} />
          </details>
          <div className="review">
            <h3>
              <MessageSquareText size={17} />
              判定へのレビュー
            </h3>
            <div className="chips" aria-label="レビューの評価">
              {(Object.keys(reviewLabels) as Rating[]).map((k) => (
                <button
                  className={'chip ' + (rating === k ? 'active' : '')}
                  key={k}
                  onClick={() => {
                    setRating(k)
                    setMessage('')
                  }}
                  aria-pressed={rating === k}
                >
                  {reviewLabels[k]}
                </button>
              ))}
            </div>
            <textarea
              aria-label="レビューの理由"
              maxLength={1200}
              placeholder="妥当と考えた根拠や、気になる例外を書き留める"
              rows={3}
              value={memo}
              onChange={(e) => {
                setMemo(e.target.value)
                setMessage('')
              }}
            />
            <div className="actions">
              <button
                className="button primary"
                disabled={!rating || !changed}
                onClick={() => {
                  if (!rating) return
                  try {
                    update({ ...entry, review: { rating, note: memo, at: new Date().toISOString() } })
                    setMessage('レビューを保存しました。')
                  } catch {
                    setMessage('保存できませんでした。ほかのタブで変更されていないか確認してください。')
                  }
                }}
              >
                <Check size={16} />
                レビューを保存
              </button>
              {entry.review && (
                <button
                  className="plain"
                  onClick={() => downloadJson(entry, 'review-' + r.sha256.slice(0, 10))}
                >
                  <Download size={16} />
                  レビュー付き JSON
                </button>
              )}
            </div>
            {message && (
              <p role="status" className="small">
                {message}
              </p>
            )}
            <p className="muted small">レビューは照合の対象外です。評価とメモはこの端末に保存されます。</p>
          </div>
        </>
      )}
      <details>
        <summary>バージョンと判定ログ</summary>
        <div className="mono hash">SHA-256　{r.sha256}</div>
        <External href={base + '/tree/' + entry.commit}>保存時のコード {entry.commit.slice(0, 7)}</External>
        <pre tabIndex={0}>{JSON.stringify(r, null, 2)}</pre>
      </details>
      <div className="actions">
        {ok && (
          <button
            className="button soft"
            onClick={() =>
              edit({
                id: d.rule,
                facts: { ...facts },
                origin: 'record',
                example: r.record.example?.id,
              })
            }
          >
            <RotateCcw size={16} />
            条件を開く
          </button>
        )}
        <button className="button outline" onClick={() => rawDownload(r)}>
          <Download size={16} />
          判定 JSON
        </button>
        <button className="plain danger" onClick={() => setConfirm(!confirm)}>
          <Trash2 size={16} />
          削除
        </button>
      </div>
      {confirm && (
        <div className="confirmation">
          <p>この判定ログとレビューをこの端末から削除しますか？</p>
          <div className="actions">
            <button className="button outline" onClick={() => setConfirm(false)}>
              キャンセル
            </button>
            <button className="button danger" onClick={remove}>
              削除する
            </button>
          </div>
        </div>
      )}
      {ref && <Article id={ref} close={() => setRef('')} />}
    </section>
  )
}

function VerifyFile({ edit }: { edit: (d: Draft) => void }) {
  const file = useRef<HTMLInputElement>(null)
  const [result, setResult] = useState<CheckResult>()
  const [receipt, setReceipt] = useState<Receipt>()
  const [check, setCheck] = useState<CheckLog>()
  const [generated, setGenerated] = useState(false)
  const [name, setName] = useState('')
  const request = useRef(0)
  async function verify(f: File) {
    const seq = ++request.current
    setReceipt(undefined)
    setGenerated(false)
    setCheck(undefined)
    setResult(undefined)
    setName(f.name)
    try {
      if (f.size > 1000000) throw Error()
      const json = JSON.parse(await f.text())
      const { kind, result } = await verifyFile(json, __ENGINE__, loadRow)
      if (seq !== request.current) return
      setGenerated(kind === 'check')
      setResult(result)
      if (result === 'match') {
        setReceipt(kind === 'receipt' ? json : json.receipt)
        if (kind === 'check') setCheck(json)
      }
    } catch {
      if (seq === request.current) setResult('invalid')
    }
  }
  const d = receipt?.record.decision
  const facts = receipt?.record.facts
  return (
    <section className="panel file-check">
      <div className="section-line">
        <div>
          <h2>
            <BookOpenCheck size={19} />
            ログを照合
          </h2>
          <p className="small muted">
            判定・検査ログの JSON（1 MB 以内）を端末内で照合します。レビュー本文は照合対象外です。
          </p>
        </div>
        <input
          ref={file}
          hidden
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void verify(f)
            e.target.value = ''
          }}
        />
        <button className="button outline" onClick={() => file.current?.click()}>
          <Upload size={16} />
          JSON を選ぶ
        </button>
      </div>
      {name && (
        <div className="import-result">
          <strong>{name}</strong>
          <Recheck label={result} check={generated} />
          {check && (
            <p className="verified-probe">
              組合せ検査　{check.probe.rule}　{check.probe.index.toLocaleString('ja-JP')} 行目
            </p>
          )}
          {d && (
            <>
              <p>
                {getRule(d.rule)?.name}　{d.headline}
              </p>
              <p className="hash">SHA-256　{check?.sha256 ?? receipt?.sha256}</p>
              {check ? (
                <a className="button soft" href={rowLink(checkMeta(check.probe.rule)!, check.probe.index)}>
                  検査行を開く
                  <ChevronRight size={15} />
                </a>
              ) : (
                isFacts(facts) && (
                  <button
                    className="button soft"
                    onClick={() =>
                      edit({ id: d.rule, facts, origin: 'record', example: receipt?.record.example?.id })
                    }
                  >
                    条件を開く
                    <ChevronRight size={15} />
                  </button>
                )
              )}
              <details>
                <summary>照合した内容</summary>
                <pre tabIndex={0}>{JSON.stringify(check ?? receipt, null, 2)}</pre>
              </details>
            </>
          )}
        </div>
      )}
    </section>
  )
}

type Props = {
  entries: Entry[]
  selected: string
  select: (s: string) => void
  edit: (d: Draft) => void
  update: (e: Entry) => void
  remove: (e: Entry) => void
  error: boolean
}
function Folio() {
  return (
    <svg
      className="folio"
      viewBox="0 0 220 158"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="117" cy="79" r="67" fill="#d9e8d7" stroke="none" />
      <path
        d="M18 135h179m-164 5h46m9 0h89M71 146h56M8 90h39m107-42h53m-20 7h25M33 43h18m-28 5h29"
        strokeWidth=".8"
      />
      <g transform="rotate(-13 112 82)">
        <path d="M45 110V40q0-8 8-8h88v94H59q-14 0-14-16Z" fill="#91b6a8" />
        <path d="M45 112a13 13 0 0 1 13-13h85v26H58a13 13 0 0 1-13-13Z" fill="#fbfaf1" />
        <path d="M58 31V99M52 34v64m7 9h76m-80 5h80m-76 5h80" strokeWidth="1" />
        <path d="M114 112v26l8-7 8 7v-26" fill="#ecc588" />
      </g>
      <g transform="rotate(10 126 67)">
        <path d="M84 17h74l16 16v89H84Z" fill="#fffefa" />
        <path d="M158 17v16h16M98 36h39M98 48h62M98 56h58M98 64h62M98 72h48M98 86h61M98 94h62M98 102h26" />
        <path d="M112 84h14v4h-14Z" fill="#edd29d" stroke="none" />
      </g>
      <circle cx="166" cy="105" r="25" fill="#f5d091" />
      <circle cx="166" cy="105" r="20" strokeWidth="1" />
      <path d="m156 105 7 7 14-15" strokeWidth="3" />
    </svg>
  )
}
export function Logs({ entries, selected, select, edit, update, remove, error }: Props) {
  const active = entries.find((x) => x.receipt.sha256 === selected) ?? entries[0]
  return (
    <>
      <PageTitle title="判定履歴">
        <div className="history-tools">
          <span>
            <History size={16} />
            保存 {entries.length} 件
          </span>
          <a href={publicLink('income-nta')} className="button outline">
            公開ログを見る
            <ChevronRight size={15} />
          </a>
        </div>
      </PageTitle>
      <VerifyFile edit={edit} />
      {error && (
        <MethodNote text="端末の履歴を読み書きできませんでした。保存設定と空き容量を確認してください。" />
      )}
      {!entries.length ? (
        <>
          <div className="panel new-history">
            <div>
              <h2>判定を保存して、根拠を読み返せます</h2>
              <p>
                判定画面で「ログに保存」を押すと、このブラウザに記録が残ります。条文を開いて確認し、評価とメモを加えられます。
              </p>
              <a href="#work" className="button primary">
                判定する
                <ChevronRight size={16} />
              </a>
            </div>
            <Folio />
          </div>
          <SampleShelf />
        </>
      ) : (
        <div className="log-grid">
          <div className="panel saved-list">
            {entries.map((entry) => (
              <button
                key={entry.receipt.sha256}
                onClick={() => select(entry.receipt.sha256)}
                aria-pressed={active === entry}
              >
                <div>
                  <span>
                    {time(entry.at)}
                    {entry.review && (
                      <span className="review-tag">
                        <CheckCheck size={14} />
                        {reviewLabels[entry.review.rating]}
                      </span>
                    )}
                  </span>
                  <strong>{getRule(entry.receipt.record.decision.rule)?.name ?? '旧版の判定'}</strong>
                  <p>
                    {typeof entry.receipt.record.example?.title === 'string'
                      ? entry.receipt.record.example.title
                      : entry.receipt.record.decision.headline}
                  </p>
                </div>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
          <LogDetail
            key={active.receipt.sha256}
            entry={active}
            edit={edit}
            remove={() => remove(active)}
            update={update}
          />
        </div>
      )}
    </>
  )
}
