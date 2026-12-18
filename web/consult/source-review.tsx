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
          <strong>住民税の資料2件で、試算に使う本文は一致しました。</strong>
          <time dateTime={review.faq.observedOn}>{review.faq.observedOn.replaceAll('-', '.')}</time>
          に確認した差は、本文の外にある「よくある質問」3件の掲載順です。
        </p>
        {review.documents.map(
          ({ url, title, subject, original, full, faqObservation }) =>
            original &&
            faqObservation && (
              <div className="review-sheet" key={url}>
                <External href={url}>{title}</External>
                <p>{subject}</p>
                <div className="review-versions">
                  <span>
                    初回 <code>{original.sha256.slice(0, 12)}</code>
                  </span>
                  <span>
                    12月18日 <code>{full.sha256.slice(0, 12)}</code>
                  </span>
                  <span>
                    12月19日 <code>{faqObservation.sha256.slice(0, 12)}</code>
                  </span>
                </div>
              </div>
            ),
        )}
        <p>
          3件のリンクを各版の順に戻すと、HTML全体のSHA-256も3版すべてで一致します。上は先頭12文字です。相談ログには初回の値を記録しています。
        </p>
        <div className="review-links">
          <External href={github('data/consult-reference-review.json')}>ハッシュの全文</External>
          <External href={github('data/consult-reference-review.md')}>照合方法と注意点</External>
        </div>
      </div>
    </div>
  )
}
