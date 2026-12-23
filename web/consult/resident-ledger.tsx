import { useState } from 'react'
import { CalendarDays, Check, ListChecks, RotateCcw } from 'lucide-react'
import {
  checkHeadline,
  ledgerChecks,
  firstSeason,
  firstSeasonText,
} from '../../src/consult/resident-letter-views.ts'
import { refundDelays, refundTiming } from '../../src/consult/payment-guides.ts'
import type { Guide } from '../../src/consult/guides.ts'
import './resident-ledger.css'

export function NoticeComparison() {
  const [done, mark] = useState<readonly string[]>([])
  const total = ledgerChecks.length
  return (
    <section className="notice-match" aria-label="住民税の通知を照合">
      <strong>{checkHeadline}</strong>
      <div className="notice-meter">
        <ListChecks size={19} aria-hidden />
        <b>手元の通知で確認</b>
        <span aria-live="polite" aria-atomic="true">
          <span className="sr-only">確認済み </span>
          {done.length} / {total}
        </span>
      </div>
      <div className="notice-marks" aria-hidden>
        {ledgerChecks.map((q, i) => (
          <i key={q} data-checked={i < done.length} />
        ))}
      </div>
      <div role="group" aria-label="通知のチェック項目">
        {ledgerChecks.map((q) => (
          <label key={q}>
            <input
              type="checkbox"
              checked={done.includes(q)}
              onChange={(e) => mark(e.target.checked ? [...done, q] : done.filter((k) => k !== q))}
            />
            <span>{q}</span>
          </label>
        ))}
      </div>
      <footer>
        <small>チェックは保存しません</small>
        <button type="button" className="text-link" disabled={!done.length} onClick={() => mark([])}>
          <RotateCcw size={13} aria-hidden />
          クリア
        </button>
      </footer>
      {done.length === total && (
        <p role="status">
          <Check size={15} aria-hidden />
          確認はここまでです。金額が合わない、支払った期と重なる場合は通知元にご確認ください。
        </p>
      )}
    </section>
  )
}

export function FirstYear({ answer }: { answer: string }) {
  return (
    <>
      <p>{answer.replace(firstSeasonText, '')}</p>
      <div className="notice-calendar">
        <b>
          <CalendarDays size={16} aria-hidden />
          いわき市の例 · 天引きの初年度
        </b>
        <ol aria-label="年金分の住民税を納める月の例">
          {firstSeason.map(({ months, how }) => (
            <li key={how}>
              <span>{how}</span>
              <div>
                {months.map((m) => (
                  <b key={m}>{m}</b>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}
export function RefundTiming({ topic }: { topic: Guide }) {
  return (
    <>
      <p>{topic.answer.replace(refundTiming, '')}</p>
      <div className="refund-delay">
        <b>処理状況を確認できる目安</b>
        <dl>
          {refundDelays.map(({ way, delay }) => (
            <div key={way}>
              <dt>{way}から</dt>
              <dd>{delay}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  )
}
