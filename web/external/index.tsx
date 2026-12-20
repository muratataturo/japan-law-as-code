import { lazy, Suspense } from 'react'
import { ArrowLeft, BookOpen, FilePenLine } from 'lucide-react'
import './evaluation.css'
const Local = lazy(() => import('./local.tsx'))
const Published = lazy(() => import('./published.tsx'))
export default function ExternalResults({ fragment }: { fragment: string }) {
  const [, , key, id, child] = fragment.split('/')
  const repeat = key === 'again'
  const local = key === 'try'
  return (
    <div className="faq">
      <div className="faq-back">
        <a className="text-link" href={local ? '#results/unknown' : '#results'}>
          <ArrowLeft size={16} />
          {local ? '初めて見る質問での評価' : '検証レポート'}
        </a>
      </div>
      <div className="faq-heading">
        <div>
          <h1>{local ? '手元の質問で試す' : repeat ? '修正前後の比較' : '初めて見る質問での評価'}</h1>
          <p>
            {local
              ? '期待するテーマを先に指定して、公開中の版が最初に選ぶテーマと比べます。'
              : repeat
                ? '取りこぼしを修正後、同じ質問を再測定しました。'
                : '外部FAQ 1,371問で、最初のテーマ選びを調べました。'}
          </p>
        </div>
        {local ? (
          <a className="button outline" href="#results/unknown">
            <BookOpen size={16} />
            初回の結果
          </a>
        ) : (
          <a className="button primary" href="#results/unknown/try">
            <FilePenLine size={16} />
            手元の質問で試す
          </a>
        )}
      </div>
      <Suspense key={local ? 'local' : 'published'} fallback={<p role="status">読み込み中…</p>}>
        {local ? (
          <Local />
        ) : (
          <Published key={fragment} group={repeat ? id : key} initial={repeat ? child : id} repeat={repeat} />
        )}
      </Suspense>
    </div>
  )
}
