import { useEffect, useRef, useState } from 'react'
import {
  BookOpenCheck,
  ChevronRight,
  Download,
  History,
  MessageSquareText,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  X,
  Trash2,
  Upload,
} from 'lucide-react'
import type { ConsultRecord } from '../src/consult/plan/record.ts'
import { TrafficReview } from './consult/traffic-lookup.tsx'
import { trafficLabels, type TrafficRecord } from '../src/traffic-record.ts'
import { RecordView } from './consult/record.tsx'
import type { Receipt } from '../src/receipt.ts'
import { replay, replayLabels } from '../src/receipt.ts'
import type { CheckLog } from '../src/check-log.ts'
import { verifyGuide, type GuideRecord } from '../src/guide-record.ts'
import { ComparedGuide } from './consult/guides.tsx'
import { verifyArticle, type ArticleRecord } from '../src/article-record.ts'
import { loadVolume } from './volume-loader.ts'
import { verifyFile, checkMessages, maxLogBytes } from '../src/check-log.ts'
import type { Notes, Review } from './review.tsx'
import { ReviewPane, ReadableDownload, reviewLabels, marks } from './review.tsx'
import { ArchiveLinks } from './archive.tsx'
import { PreviousVersion } from './previous-version.tsx'
import { AuditLink } from './audit.tsx'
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
  SearchBox,
  normal,
  Empty,
} from './ui.tsx'

export type Entry = {
  at: string
  commit: string
  receipt: Receipt
  review?: Review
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
            typeof e.review.note === 'string' &&
            typeof e.review.at === 'string' &&
            Number.isFinite(Date.parse(e.review.at)) &&
            (e.review.refs === undefined ||
              (Array.isArray(e.review.refs) && e.review.refs.every((k) => typeof k === 'string')))))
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
      {label === 'match' ? (
        <ShieldCheck size={18} />
      ) : label ? (
        <ShieldAlert size={18} />
      ) : (
        <History size={18} />
      )}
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
  draft,
  change,
}: {
  entry: Entry
  edit: (d: Draft) => void
  remove: () => void
  update: (e: Entry, prior?: string) => void
  draft?: Notes
  change: (v?: Notes) => void
}) {
  const { receipt: r } = entry
  const { decision: d, facts } = r.record
  const [verification, setVerification] = useState<{ receipt: Receipt; result: CheckResult }>()
  const result = verification?.receipt === r ? verification.result : undefined
  const [ref, setRef] = useState('')
  const [confirm, setConfirm] = useState(false)
  useEffect(() => {
    let active = true
    replay(r, __ENGINE__).then((s) => {
      if (active) setVerification({ receipt: r, result: s })
    })
    return () => {
      active = false
    }
  }, [r])
  const ok = result === 'match' && isFacts(facts)
  return (
    <section className="panel log-detail" tabIndex={-1} aria-label="保存した判定の詳細">
      <div className="section-line">
        <strong>{time(entry.at)} 保存</strong>
        {ok && <StatusBadge value={d.status} />}
      </div>
      <Recheck label={result} />
      {result === 'version' && <PreviousVersion key={r.sha256} record={r} edit={edit} />}
      {result === 'version' && entry.review && (
        <details className="old-review">
          <summary>以前のレビュー（照合対象外）</summary>
          <strong>{reviewLabels[entry.review.rating]}</strong>
          <p>{entry.review.note || 'メモなし'}</p>
          <p className="small muted">{entry.review.refs?.join('、')}</p>
        </details>
      )}
      {ok && (
        <>
          <div className="section-line saved-title">
            <h2>{getRule(d.rule)?.name}</h2>
            <button
              className="plain"
              type="button"
              onClick={() => {
                const target = document.getElementById('local-review')
                target?.scrollIntoView({ block: 'start' })
                target?.focus({ preventScroll: true })
              }}
            >
              <MessageSquareText size={16} />
              レビューへ
            </button>
          </div>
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
            {r.record.example && (
              <a className="text-link view-public" href={publicLink(r.record.example.id)}>
                公開ログと照合 <ChevronRight size={15} />
              </a>
            )}
          </details>
          <ReviewPane entry={entry} update={update} open={setRef} draft={draft} change={change} />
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
        {ok && <ReadableDownload entry={entry} />}
        {result === 'version' && entry.review && (
          <button
            className="button outline"
            onClick={() => downloadJson(entry, 'review-' + r.sha256.slice(0, 10))}
          >
            以前のレビュー付き JSON
          </button>
        )}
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
  const choose = useRef<HTMLButtonElement>(null)
  const [result, setResult] = useState<CheckResult>()
  const [receipt, setReceipt] = useState<Receipt>()
  const [older, setOlder] = useState<Receipt>()
  const [check, setCheck] = useState<CheckLog>()
  const [article, setArticle] = useState<ArticleRecord | GuideRecord | 'pending' | 'failure' | 'mismatch'>()
  const [consult, setConsult] = useState<ConsultRecord>()
  const [traffic, setTraffic] = useState<TrafficRecord | keyof typeof trafficLabels>()
  const [generated, setGenerated] = useState(false)
  const [name, setName] = useState('')
  const request = useRef(0)
  function reset(name = '') {
    ++request.current
    setReceipt(undefined)
    setOlder(undefined)
    setGenerated(false)
    setCheck(undefined)
    setConsult(undefined)
    setTraffic(undefined)
    setArticle(undefined)
    setResult(undefined)
    setName(name)
  }
  async function verify(f: File) {
    reset(f.name)
    const seq = request.current
    try {
      if (f.size > maxLogBytes) throw Error()
      const json = JSON.parse(await f.text())
      if (seq !== request.current) return
      if (json?.format === 'jp-law-article/v1' || json?.format === 'jp-law-guide/v1') {
        setArticle('pending')
        try {
          const same = await (json.format === 'jp-law-guide/v1' ? verifyGuide : verifyArticle)(
            json,
            loadVolume,
          )
          if (seq === request.current) setArticle(same ? json : 'mismatch')
        } catch {
          if (seq === request.current) setArticle('failure')
        }
        return
      }
      const { kind, result } = await verifyFile(json, __ENGINE__, loadRow, __CONSULT__)
      if (seq !== request.current) return
      setGenerated(kind === 'check')
      setResult(result)
      if (kind === 'traffic') {
        setTraffic(result === 'match' ? json : result)
        return
      }
      if (kind === 'consult') {
        if (result === 'match') setConsult(json)
        return
      }
      if (result === 'version' && kind !== 'check') setOlder(kind === 'receipt' ? json : json.receipt)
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
            判定・検査・相談ログ、交通違反の原表・手続案内・条文の参照記録の JSON（{maxLogBytes / 1_000_000}{' '}
            MB
            以内）を端末内で照合します。条文の場合は対応する法令の本文を取得します。レビュー本文は照合対象外です。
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
        <button ref={choose} className="button outline" onClick={() => file.current?.click()}>
          <Upload size={16} />
          JSON を選ぶ
        </button>
      </div>
      <h3 className="archive-label">旧版のログで試す</h3>
      <ArchiveLinks />
      {name && (
        <button
          className="plain dismiss-file"
          onClick={() => {
            reset()
            choose.current?.focus()
          }}
        >
          <X size={14} />
          照合結果を閉じる
        </button>
      )}
      {name && (
        <div className="import-result">
          <strong>{name}</strong>
          {traffic ? (
            typeof traffic === 'string' ? (
              <p role="alert">{trafficLabels[traffic]}</p>
            ) : (
              <TrafficReview file={traffic} />
            )
          ) : article ? (
            <div role="status">
              {article === 'pending' ? (
                '条文の版と本文を照合しています…'
              ) : article === 'failure' ? (
                '法令本文を取得または確認できませんでした。通信状態をご確認ください。'
              ) : article === 'mismatch' ? (
                '参照記録をこの版の条文で再現できません。法令の版や内容をご確認ください。'
              ) : 'guidance' in article ? (
                <ComparedGuide record={article} />
              ) : (
                <>
                  <p className="verified-probe">条文の版・参照位置・本文が一致しました</p>
                  <p>
                    {article.title}　{article.label}
                    {article.requestedParagraph ? ' 第' + article.requestedParagraph + '項' : ''}
                  </p>
                  <p className="hash">法令履歴ID　{article.revision}</p>
                  <External href={article.url}>e-Govで原文を確認</External>
                  <details>
                    <summary>照合した本文</summary>
                    {article.paragraphs.map((p) => (
                      <p key={p.number}>
                        第{p.number}項　{p.text}
                      </p>
                    ))}
                  </details>
                </>
              )}
            </div>
          ) : (
            <Recheck label={result} check={generated} />
          )}
          {consult && <RecordView record={consult} />}
          {older && <PreviousVersion key={older.sha256} record={older} edit={edit} />}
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
  update: (e: Entry, prior?: string) => void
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
function ReviewTag({ review }: { review: Review }) {
  const Mark = marks[review.rating]
  return (
    <span className={'review-tag ' + review.rating}>
      <Mark size={14} />
      {reviewLabels[review.rating]}
    </span>
  )
}
function SavedHistory({ entries, selected, select, edit, update, remove }: Props) {
  const [q, setQ] = useState(''),
    [rating, setRating] = useState('')
  const [drafts, setDrafts] = useState<Record<string, Notes>>({})
  const completed = entries.filter((e) => e.review).length
  const subset = entries.filter((e) => {
    const data = e.receipt.record
    return (
      (!rating || (rating === 'pending' ? !e.review : e.review?.rating === rating)) &&
      normal(
        [
          getRule(data.decision.rule)?.name,
          data.decision.headline,
          typeof data.example?.title === 'string' ? data.example.title : '',
          e.review?.note,
          e.receipt.sha256,
        ].join(' '),
      ).includes(normal(q))
    )
  })
  const active = subset.find((e) => e.receipt.sha256 === selected) ?? subset[0]
  const sha = active?.receipt.sha256
  function change(v?: Notes) {
    setDrafts((values) => {
      const next = { ...values }
      if (v) next[sha] = v
      else delete next[sha]
      return next
    })
  }
  return (
    <div className="log-grid">
      <aside className="panel local-pick" aria-label="履歴の選択">
        <div className="pick-summary">
          <div>
            <h2>保存したログ</h2>
            <span>
              評価済み {completed} / {entries.length}
            </span>
          </div>
          <progress max={entries.length} value={completed} aria-label="レビューの進捗" />
          <SearchBox value={q} setValue={setQ} placeholder="ルール・事例・メモで検索" />
          <select aria-label="評価で絞り込む" value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="">すべての評価</option>
            <option value="pending">未評価</option>
            {Object.entries(reviewLabels).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="saved-list">
          {subset.map((entry) => (
            <button
              key={entry.receipt.sha256}
              onClick={() => {
                select(entry.receipt.sha256)
                requestAnimationFrame(() => {
                  const el = document.querySelector<HTMLElement>('.log-detail')
                  const compact = window.matchMedia('(max-width:760px)').matches
                  if (compact || (el && el.getBoundingClientRect().top < 0))
                    el?.scrollIntoView({ block: 'start' })
                  if (compact) el?.focus({ preventScroll: true })
                })
              }}
              aria-pressed={active === entry}
            >
              <div>
                <span>
                  {time(entry.at)}
                  {drafts[entry.receipt.sha256] ? (
                    <span className="unsaved">未保存</span>
                  ) : entry.review ? (
                    <ReviewTag review={entry.review} />
                  ) : (
                    <span>未評価</span>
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
        {(rating || q) && (
          <button
            className="plain clear-history"
            onClick={() => {
              setRating('')
              setQ('')
            }}
          >
            絞り込みを解除
          </button>
        )}
      </aside>
      {active ? (
        <LogDetail
          key={sha}
          entry={active}
          edit={edit}
          remove={() => {
            change()
            remove(active)
          }}
          update={update}
          draft={drafts[sha]}
          change={change}
        />
      ) : (
        <div className="panel">
          <Empty title="該当する履歴はありません" detail="検索語や評価の絞り込みを変えてください。" />
        </div>
      )}
    </div>
  )
}
export function Logs(props: Props) {
  const { entries, edit, error } = props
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
          <AuditLink />
        </>
      ) : (
        <SavedHistory {...props} />
      )}
    </>
  )
}
