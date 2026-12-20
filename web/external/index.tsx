import { lazy, Suspense } from 'react'
import { ArrowLeft, BookOpen, FilePenLine, FileSearch } from 'lucide-react'
import './evaluation.css'
const Known = lazy(() => import('./known.tsx'))
const Retrieval = lazy(() => import('./retrieval.tsx'))
const Second = lazy(() => import('./second.tsx'))
const Local = lazy(() => import('./local.tsx'))
const Published = lazy(() => import('./published.tsx'))
export default function ExternalResults({ fragment }: { fragment: string }) {
  const [, , key, id, child] = fragment.split('/')
  const known = key === 'known'
  const repeat = key === 'again'
  const second = key === 'second'
  const local = key === 'try'
  const study = key === 'retrieval'
  const section = repeat ? id : key
  const firstGroup = ['audit', 'focus', 'municipal', 'two', 'mixed'].includes(section) ? '/' + section : ''
  const links = [
    ['初回の結果', firstGroup],
    ['修正前後の比較', '/again' + firstGroup],
    ['新しい588問', '/second'],
    ['同じ質問で再検査', '/known'],
    ['条文検索 140問', '/retrieval'],
  ]
  const active = known ? 3 : study ? 4 : second ? 2 : repeat ? 1 : 0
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
            {known
              ? '同じ質問で再検査'
              : study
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
            {known
              ? '2回の初見評価を終え、改善に使った質問を固定版で試し直しました。'
              : study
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
      {!local && (
        <nav className="faq-sessions" aria-label="測定時点">
          {links.map(([label, suffix], i) => (
            <a
              key={label}
              href={'#results/unknown' + suffix}
              aria-current={i === active ? 'page' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
      )}
      <Suspense key={local ? 'local' : 'published'} fallback={<p role="status">読み込み中…</p>}>
        {known ? (
          <Known key={fragment} group={id} initial={child} />
        ) : study ? (
          <Retrieval initial={id} />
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
