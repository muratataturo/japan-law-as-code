import { lazy, Suspense } from 'react'
import { ArrowLeft, BookOpen, FilePenLine, FileSearch } from 'lucide-react'
import { assessment } from './navigation.ts'
import './evaluation.css'
const ThirdKnown = lazy(() => import('./third-known.tsx'))
const Third = lazy(() => import('./third.tsx'))
const Known = lazy(() => import('./known.tsx'))
const Retrieval = lazy(() => import('./retrieval.tsx'))
const Second = lazy(() => import('./second.tsx'))
const Local = lazy(() => import('./local.tsx'))
const Published = lazy(() => import('./published.tsx'))
export default function ExternalResults({ fragment }: { fragment: string }) {
  const { key: active, name: key, id, child, title, description, links } = assessment(fragment)
  const local = active === 'try',
    study = active === 'retrieval',
    repeat = active === 'again'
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
          <h1>{title}</h1>
          <p>{description}</p>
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
          {links.map(([page, label, suffix]) => (
            <a
              key={label}
              href={'#results/unknown' + suffix}
              aria-current={page === active ? 'page' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
      )}
      <Suspense key={local ? 'local' : 'published'} fallback={<p role="status">読み込み中…</p>}>
        {active === 'third-known' ? (
          <ThirdKnown key={fragment} group={id} initial={child} />
        ) : active === 'third' ? (
          <Third key={fragment} group={id} initial={child} />
        ) : active === 'known' ? (
          <Known key={fragment} group={id} initial={child} />
        ) : study ? (
          <Retrieval initial={id} />
        ) : local ? (
          <Local />
        ) : active === 'second' ? (
          <Second key={fragment} group={id} initial={child} />
        ) : (
          <Published key={fragment} group={repeat ? id : key} initial={repeat ? child : id} repeat={repeat} />
        )}
      </Suspense>
    </div>
  )
}
