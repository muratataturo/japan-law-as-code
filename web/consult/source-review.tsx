import { useId, useState } from 'react'
import { ChevronDown, FileClock } from 'lucide-react'
import review from '../../data/consult-reference-review.json' with { type: 'json' }
import { External, github } from '../ui.tsx'
import './source-review.css'

export function SourceReview() {
  const id = useId()
  const [open, setOpen] = useState(false)
  return (
    <div className="consult-review">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <FileClock aria-hidden size={17} />
        <span>台東区の資料を再確認した記録</span>
        <ChevronDown aria-hidden size={16} />
      </button>
      <div id={id} hidden={!open}>
        <p>
          <time dateTime={review.reviewedOn}>{review.reviewedOn.replaceAll('-', '.')}</time>
          に再取得した2ページは、初回とファイル全体のハッシュが異なりました。
          再取得した資料で、試算に使う次の項目を確認しました。
        </p>
        {review.documents.map(
          ({ url, title, subject, original, full }) =>
            original && (
              <div className="review-sheet" key={url}>
                <External href={url}>{title}</External>
                <p>{subject}</p>
                <div className="review-versions">
                  <span>
                    初回 <code>{original.sha256.slice(0, 12)}</code>
                  </span>
                  <span>
                    再確認 <code>{full.sha256.slice(0, 12)}</code>
                  </span>
                </div>
              </div>
            ),
        )}
        <p>
          表示はHTMLのSHA-256の先頭12文字です。相談ログに収録した資料のハッシュは初回のものです。初回の原文は保存していないため、変更箇所は特定できません。
        </p>
        <div className="review-links">
          <External href={github('data/consult-reference-review.json')}>ハッシュの全文</External>
          <External href={github('data/consult-reference-review.md')}>照合方法と注意点</External>
        </div>
      </div>
    </div>
  )
}
