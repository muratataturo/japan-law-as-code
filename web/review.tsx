import { useEffect, useState } from 'react'
import {
  Check,
  CheckCircle2,
  CircleHelp,
  Download,
  FilePenLine,
  FileText,
  MessageSquareText,
} from 'lucide-react'
import type { Entry } from './logs.tsx'
import { describe, downloadJson, downloadFile, base } from './ui.tsx'
import { getRule } from '../src/registry.ts'
import { statusNames } from '../src/engine.ts'
import type { Facts } from '../src/engine.ts'
export const reviewLabels = { agree: '妥当', unsure: '要確認', revise: '要修正' }
type Rating = keyof typeof reviewLabels
export type Review = { rating: Rating; note: string; at: string; refs?: string[] }
export type Notes = { rating: Rating | ''; note: string; refs: string[]; original: string | undefined }
export const marks = { agree: CheckCircle2, unsure: CircleHelp, revise: FilePenLine }

export function reportText(entry: Entry) {
  const {
    receipt: { record: r, sha256 },
    review,
  } = entry
  const { decision: d, example } = r
  const name = getRule(d.rule)!.name
  const lines = [
    '条文ラボ　判定記録',
    '法令基準日　' + d.asOf,
    '保存日時　' + entry.at,
    'ルール　' + name + '（' + d.rule + '）',
    ...(example ? ['事例　' + example.title + '（' + example.id + '）'] : []),
    '',
    '【結果】',
    statusNames[d.status] + '　' + d.headline,
    d.detail,
    '',
    '【入力した事実】',
    ...describe(d.rule, r.facts as Facts).map(([field, value]) => field + '　' + value),
    '入力 JSON　' + JSON.stringify(r.facts),
    '',
    '【判定の流れ】',
    ...(d.steps.length
      ? d.steps.flatMap((step, i) => [
          i + 1 + '. ' + step.label,
          step.detail,
          '参照　' + step.refs.map((k) => r.citations.find((c) => c.key === k)!.label).join('、'),
        ])
      : ['入力の確認で停止しました。']),
    '',
    '【適用範囲】',
    r.scope,
    '',
    '【根拠条文と関連条文】',
    ...r.citations.flatMap((c) => [
      c.label + '　' + c.caption,
      '改正履歴 ID　' + c.revision,
      c.url,
      c.text,
      '抜粋の SHA-256　' + c.sha256,
      '',
    ]),
    ...(example?.source
      ? ['【事例の出典】', example.source.title, example.source.url, example.source.note, '']
      : []),
    ...(r.reading.length ? ['【参考資料】', ...r.reading.flatMap((ref) => [ref.title, ref.url]), ''] : []),
    '【照合に使う情報】',
    '判定ログ SHA-256　' + sha256,
    '判定コード SHA-256　' + r.engine,
    '法源 SHA-256　' + r.ledger,
    '保存時のコード　' + base + '/tree/' + entry.commit,
    '照合には別途「判定 JSON」を使用してください。',
    '',
    '【レビュー　照合対象外】',
    ...(review
      ? [
          'レビュー日時　' + review.at,
          '評価　' + reviewLabels[review.rating],
          ...r.citations
            .filter((c) => review.refs?.includes(c.key))
            .map((c) => '評価で参照した条文　' + c.label),
          'メモ',
          review.note || '記載なし',
        ]
      : ['未評価']),
    '',
    '本記録は検証用です。入力の真偽、他の条項や例外への適合は別途ご確認ください。',
  ]
  return lines.join('\n') + '\n'
}
export function ReviewPane({
  entry,
  update,
  open,
  draft,
  change,
}: {
  entry: Entry
  update: (entry: Entry, prior?: string) => void
  open: (ref: string) => void
  draft?: Notes
  change: (v?: Notes) => void
}) {
  const { review, receipt: r } = entry
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (location.hash !== '#logs/review') return
    history.replaceState(null, '', '#logs')
    const target = document.getElementById('local-review')
    target?.scrollIntoView({ block: 'start' })
    target?.focus({ preventScroll: true })
  }, [])
  const initial: Notes = {
    rating: review?.rating ?? '',
    note: review?.note ?? '',
    original: review?.at,
    refs: review?.refs ?? [],
  }
  const value = draft ?? initial
  const changed = Boolean(draft)
  const stale = value.original !== review?.at
  function patch(p: Partial<Notes>) {
    const v = { ...value, ...p }
    change(JSON.stringify(v) === JSON.stringify(initial) ? undefined : v)
    setMessage('')
  }
  return (
    <section className="review" id="local-review" tabIndex={-1} aria-label="判定へのレビュー">
      <div className="section-line">
        <h3>
          <MessageSquareText size={17} />
          判定へのレビュー
        </h3>
        {changed ? (
          <span className="unsaved">未保存</span>
        ) : review ? (
          <span className="marked-review">
            <Check size={15} />
            保存済み
          </span>
        ) : null}
      </div>
      <div className="review-target">
        <span>{getRule(r.record.decision.rule)?.name}</span>
        <strong>{r.record.decision.headline}</strong>
        <button
          type="button"
          className="plain"
          onClick={() => {
            const el = document.querySelector<HTMLElement>('.log-detail')
            el?.scrollIntoView({ block: 'start' })
            el?.focus({ preventScroll: true })
          }}
        >
          判定に戻る
        </button>
      </div>
      <div className="review-choices" role="group" aria-label="レビューの評価">
        {(Object.keys(reviewLabels) as Rating[]).map((k) => {
          const Mark = marks[k]
          return (
            <button
              key={k}
              type="button"
              aria-pressed={k === value.rating}
              onClick={() => patch({ rating: k })}
            >
              <Mark size={17} />
              {reviewLabels[k]}
            </button>
          )
        })}
      </div>
      <fieldset className="review-refs">
        <legend>
          評価で参照した条文 <span>任意</span>
        </legend>
        {r.record.citations.map((c) => (
          <div key={c.key}>
            <label>
              <input
                type="checkbox"
                checked={value.refs.includes(c.key)}
                onChange={(e) =>
                  patch({
                    refs: e.target.checked ? [...value.refs, c.key] : value.refs.filter((k) => k !== c.key),
                  })
                }
              />
              {c.label}
            </label>
            <button
              type="button"
              className="plain"
              onClick={() => open(c.key)}
              aria-label={c.label + 'の条文を読む'}
            >
              読む
            </button>
          </div>
        ))}
      </fieldset>
      <label className="review-text">
        レビューの理由
        <textarea
          aria-label="レビューの理由"
          maxLength={1200}
          rows={3}
          placeholder="妥当と考えた根拠や、気になる例外を書き留める"
          value={value.note}
          onChange={(e) => patch({ note: e.target.value })}
        />
      </label>
      {stale && (
        <p className="red-text" role="alert">
          別のタブで更新されました。下書きを破棄すると最新の内容を表示できます。
        </p>
      )}
      <div className="actions">
        <button
          className="button primary"
          disabled={!value.rating || !changed || stale}
          onClick={() => {
            if (!value.rating) return
            try {
              update(
                {
                  ...entry,
                  review: {
                    rating: value.rating,
                    note: value.note,
                    at: new Date().toISOString(),
                    refs: value.refs,
                  },
                },
                value.original,
              )
              change()
              setMessage('レビューを保存しました。')
            } catch {
              setMessage('保存できませんでした。空き容量や他のタブでの変更を確認してください。')
            }
          }}
        >
          <Check size={16} />
          レビューを保存
        </button>
        {changed && (
          <button
            className="plain"
            onClick={() => {
              change()
              setMessage('')
            }}
          >
            下書きを破棄
          </button>
        )}
        {review && !changed && (
          <button className="plain" onClick={() => downloadJson(entry, 'review-' + r.sha256.slice(0, 10))}>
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
      <p className="muted small">
        {changed
          ? '下書きは履歴画面を離れると消えます。'
          : '評価・メモ・参照した条文はこのブラウザに保存され、判定ログの照合には含まれません。'}
      </p>
    </section>
  )
}
export function ReadableDownload({ entry }: { entry: Entry }) {
  return (
    <button
      className="plain readable-download"
      onClick={() =>
        downloadFile(
          reportText(entry),
          'law-' + entry.receipt.sha256.slice(0, 10) + '.txt',
          'text/plain;charset=utf-8',
        )
      }
    >
      <FileText size={16} />
      保存内容をテキストで出力
    </button>
  )
}
