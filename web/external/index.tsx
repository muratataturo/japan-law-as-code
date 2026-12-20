import { lazy, Suspense } from 'react'
import { ArrowLeft, BookOpen, FilePenLine, FileSearch } from 'lucide-react'
import './evaluation.css'
const Retrieval = lazy(() => import('./retrieval.tsx'))
const Second = lazy(() => import('./second.tsx'))
const Local = lazy(() => import('./local.tsx'))
const Published = lazy(() => import('./published.tsx'))
export default function ExternalResults({ fragment }: { fragment: string }) {
  const [, , key, id, child] = fragment.split('/')
  const repeat = key === 'again'
  const second = key === 'second'
  const local = key === 'try'
  const study = key === 'retrieval'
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
          <h1>
            {study
              ? '条文検索の初回検査'
              : local
                ? '手元の質問で試す'
                : second
                  ? '新しい質問での評価'
                  : repeat
                    ? '修正前後の比較'
                    : '初めて見る質問での評価'}
          </h1>
          <p>
            {study
              ? '法令QAの140問で、質問文だけから出典の一部を含む条を探しました。'
              : local
                ? '期待するテーマを先に指定して、公開中の版が最初に選ぶテーマと比べます。'
                : second
                  ? '新たな588問で、必要な計算や案内を選べたか比較しました。'
                  : repeat
                    ? '取りこぼしを修正後、同じ質問を再測定しました。'
                    : '外部FAQ 1,371問で、最初のテーマ選びを調べました。'}
          </p>
        </div>
        {study ? (
          <a className="button primary" href="#laws/find">
            <FileSearch size={16} />
            質問で条文を探す
          </a>
        ) : local ? (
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
        {study ? (
          <>
            <nav className="faq-sessions" aria-label="測定時点">
              <a href="#results/unknown">初回の結果</a>
              <a href="#results/unknown/again">修正前後の比較</a>
              <a href="#results/unknown/second">新しい588問</a>
              <a aria-current="page" href="#results/unknown/retrieval">
                条文検索 140問
              </a>
            </nav>
            <Retrieval initial={id} />
          </>
        ) : local ? (
          <Local />
        ) : second ? (
          <Second key={fragment} group={id} initial={child} />
        ) : (
          <Published key={fragment} group={repeat ? id : key} initial={repeat ? child : id} repeat={repeat} />
        )}
      </Suspense>
    </div>
  )
}
