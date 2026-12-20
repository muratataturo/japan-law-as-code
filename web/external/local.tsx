import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Download, FileUp, LockKeyhole, Play, Trash2, X } from 'lucide-react'
import { supported, summarize, type Gold } from '../../checks/external/score.ts'
import { downloadFile, downloadJson, normal, number, SearchBox } from '../ui.tsx'
import { Entries, names } from './entries.tsx'
import { Metrics } from './metrics.tsx'
import type { Response, Checked } from './worker.ts'

const sample: Gold[] = [
  { id: 'salary1', question: '年収5000万のそれぞれの税金について教えて', expected: ['salary'] },
  { id: 'age1', question: '18歳です。お酒もタバコも大丈夫ですか？', expected: ['alcohol', 'tobacco'] },
  { id: 'other1', question: '駅までの道を教えてください。', expected: [] },
]
const lines = (rows: Gold[]) => rows.map((r) => JSON.stringify(r)).join('\n') + '\n'
const prompts = lines(sample)
const topics = [...supported].map((id) => ({ id, title: names([id]) }))
const fileLimit = 8 * 1024 * 1024
function One({ run, disabled }: { run: (s: string) => void; disabled: boolean }) {
  const [text, input] = useState(''),
    [q, search] = useState(''),
    [ids, setIds] = useState<string[]>([])
  const [outside, skip] = useState(false)
  const match = topics.filter((t) => normal(t.id + t.title).includes(normal(q)))
  const ready = text.trim().length > 0 && (outside || ids.length)
  function toggle(id: string) {
    skip(false)
    setIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]))
  }
  return (
    <form
      className="faq-single"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault()
        if (ready && !disabled) run(lines([{ id: 'local', question: text.trim(), expected: ids }]))
      }}
    >
      <label htmlFor="faq-question">
        質問文 <small>{text.length} / 300</small>
      </label>
      <textarea
        id="faq-question"
        autoComplete="off"
        spellCheck={false}
        rows={2}
        maxLength={300}
        value={text}
        placeholder={sample[0].question}
        onChange={(e) => input(e.target.value)}
      />
      <fieldset>
        <legend>
          期待するテーマ <small>複数選択可</small>
        </legend>
        <div className="faq-chosen">
          <button
            type="button"
            aria-pressed={outside}
            onClick={() => {
              setIds([])
              skip(!outside)
            }}
          >
            対象外{outside && <Check size={14} />}
          </button>
          {ids.map((id) => (
            <button
              key={id}
              type="button"
              aria-label={names([id]) + 'を外す'}
              aria-pressed="true"
              onClick={() => toggle(id)}
            >
              {names([id])}
              <X size={14} />
            </button>
          ))}
        </div>
        <SearchBox value={q} setValue={search} placeholder="テーマ名・IDで探す" />
        <div className="faq-options">
          {match.map((t) => (
            <button key={t.id} type="button" aria-pressed={ids.includes(t.id)} onClick={() => toggle(t.id)}>
              <span>
                {t.title}
                <small>{t.id}</small>
              </span>
              {ids.includes(t.id) && <Check size={15} />}
            </button>
          ))}
          {!match.length && <p>テーマが見つかりません。別の言葉で探してください。</p>}
        </div>
      </fieldset>
      <button className="button primary" disabled={!ready || disabled}>
        <Play size={15} />
        この1問を検査
      </button>
    </form>
  )
}
function Batch({ run, disabled }: { run: (s: string) => void; disabled: boolean }) {
  const [value, input] = useState(''),
    [error, fail] = useState('')
  const pending = useRef(0)
  const [reading, load] = useState(false)
  useEffect(
    () => () => {
      pending.current++
    },
    [],
  )
  return (
    <div className="faq-batch">
      <p>
        UTF-8のJSONL形式で、1行に1問です。半角の行ID、質問文、期待するテーマIDの配列を指定してください。対象外は{' '}
        <code>[]</code> とします。1問300文字まで、最大10,000問・8 MiBです。
      </p>
      <div className="faq-links">
        <button
          className="text-link"
          disabled={disabled || reading}
          onClick={() => {
            input(prompts)
            fail('')
          }}
        >
          3問の見本を入れる
        </button>
        <button
          className="text-link"
          onClick={() => downloadFile(prompts, 'ask-sample.jsonl', 'application/x-ndjson')}
        >
          <Download size={14} />
          見本を保存
        </button>
        <button className="text-link" onClick={() => downloadJson(topics, 'ask-topics')}>
          <Download size={14} />
          全テーマのID
        </button>
      </div>
      <div className="faq-file">
        <FileUp size={18} />
        <input
          type="file"
          accept=".jsonl,.ndjson,.txt"
          aria-label="質問ファイルを選ぶ"
          disabled={disabled || reading}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            e.target.value = ''
            const n = ++pending.current
            input('')
            fail('')
            if (file.size > fileLimit) {
              fail('8 MiB以下のファイルを選んでください。')
              return
            }
            load(true)
            try {
              const s = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
              if (pending.current === n) input(s)
            } catch {
              if (pending.current === n) fail('UTF-8のテキストファイルを選んでください。')
            } finally {
              if (pending.current === n) load(false)
            }
          }}
        />
      </div>
      {error && (
        <p className="faq-error" role="alert">
          {error}
        </p>
      )}
      <textarea
        aria-label="検査するJSONL"
        autoComplete="off"
        rows={6}
        value={value}
        placeholder={prompts}
        disabled={reading || disabled}
        spellCheck={false}
        onChange={(e) => {
          fail('')
          input(e.target.value)
        }}
      />
      <button
        className="button primary"
        disabled={reading || disabled || !value.trim()}
        onClick={() => run(value)}
      >
        <Play size={15} />
        まとめて検査
      </button>
    </div>
  )
}
export default function Local() {
  const [batch, setMode] = useState(false),
    [version, reset] = useState(0)
  const [rows, setRows] = useState<Checked[]>([]),
    [status, setStatus] = useState(''),
    [error, setError] = useState('')
  const job = useRef<Worker | null>(null)
  const target = useRef<HTMLDivElement>(null)
  const stats = useMemo(() => summarize(rows), [rows])
  useEffect(() => {
    // Also cover fast back-navigation while a lazy report is still loading.
    window.addEventListener('pagehide', clear)
    window.addEventListener('hashchange', clear)
    return () => {
      window.removeEventListener('pagehide', clear)
      window.removeEventListener('hashchange', clear)
      job.current?.terminate()
      job.current = null
    }
  }, [])
  useEffect(() => {
    if (rows.length) target.current?.focus()
  }, [rows])
  function stop() {
    job.current?.terminate()
    job.current = null
    setStatus('')
  }
  function clear() {
    stop()
    setError('')
    setRows([])
    reset((n) => n + 1)
  }
  function run(text: string) {
    clearResult()
    if (new Blob([text]).size > fileLimit) {
      setError('全体を8 MiB以内にしてください。')
      return
    }
    const fail = () => {
      stop()
      setError('検査プログラムを読み込めませんでした。再読み込みしてお試しください。')
    }
    try {
      const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
      job.current = worker
      setStatus('質問を確認しています…')
      worker.onmessage = ({ data }: MessageEvent<Response>) => {
        if (worker !== job.current) return
        if ('done' in data) {
          setStatus(number(data.done) + ' / ' + number(data.total) + ' 問を照合中')
          return
        }
        stop()
        if ('error' in data) setError(data.error)
        else setRows(data.rows)
      }
      worker.onerror = worker.onmessageerror = () => {
        if (worker === job.current) fail()
      }
      worker.postMessage(text)
    } catch {
      fail()
    }
  }
  function clearResult() {
    stop()
    setError('')
    setRows([])
  }
  function save() {
    downloadJson(
      {
        format: 'jp-law-local-evaluation/v1',
        commit: __COMMIT__,
        stats,
        rows: rows.map(({ question, ...result }) => {
          void question
          return result
        }),
      },
      'ask-local-results',
    )
  }
  return (
    <>
      <aside className="faq-caution">
        <LockKeyhole size={17} />
        <p>
          質問はこのブラウザ内だけで処理します。サーバー送信や履歴への保存はしません。氏名や個人番号を含めず、行IDも匿名にしてください。画面や入力方式を変えると消去します。
        </p>
      </aside>
      <div className="panel faq-input">
        <div className="faq-head">
          <div className="faq-toggle" role="group" aria-label="入力方式">
            {['1問ずつ', 'ファイル・一括入力'].map((s, i) => (
              <button
                key={s}
                aria-pressed={batch === !!i}
                onClick={() => {
                  if (batch !== !!i) {
                    clear()
                    setMode(!!i)
                  }
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <button className="text-link" onClick={clear}>
            <Trash2 size={15} />
            すべて消去
          </button>
        </div>
        {batch ? (
          <Batch key={version} run={run} disabled={!!status} />
        ) : (
          <One key={version} run={run} disabled={!!status} />
        )}
        {error && (
          <p role="alert" className="faq-error">
            {error}
          </p>
        )}
        {status && (
          <div className="faq-head">
            <p role="status">{status}</p>
            <button className="button outline" onClick={stop}>
              中止
            </button>
          </div>
        )}
      </div>
      {rows.length > 0 && (
        <div ref={target} className="faq-latest" tabIndex={-1}>
          <h2>直前の検査結果　{number(rows.length)}問</h2>
          <p>
            版 {__COMMIT__.slice(0, 7)} での最初のテーマ選択です。入力欄の変更は次に検査したときに反映します。
          </p>
          <Metrics value={stats} />
          <Entries rows={rows} download={save} />
        </div>
      )}
    </>
  )
}
