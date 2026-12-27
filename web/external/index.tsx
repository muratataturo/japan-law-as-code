import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ArrowLeft, BookOpen, FilePenLine, FileSearch } from 'lucide-react'
import { assessment } from './navigation.ts'
import './evaluation.css'
const NinthConfirm = lazy(() => import('./ninth-confirm.tsx'))
const Ninth = lazy(() => import('./ninth-first.tsx'))
const Eighth = lazy(() => import('./eighth-audit.tsx'))
const EighthConfirm = lazy(() => import('./eighth-confirm.tsx'))
const Seventh = lazy(() => import('./seventh.tsx'))
const Sixth = lazy(() => import('./sixth.tsx'))
const FifthKnown = lazy(() => import('./fifth-known.tsx'))
const Fifth = lazy(() => import('./fifth.tsx'))
const FourthKnown = lazy(() => import('./fourth-known.tsx'))
const Fourth = lazy(() => import('./fourth.tsx'))
const ThirdKnown = lazy(() => import('./third-known.tsx'))
const Third = lazy(() => import('./third.tsx'))
const Known = lazy(() => import('./known.tsx'))
const Retrieval = lazy(() => import('./retrieval.tsx'))
const Second = lazy(() => import('./second.tsx'))
const Local = lazy(() => import('./local.tsx'))
const Published = lazy(() => import('./published.tsx'))
function Sessions({ links, active }: Pick<ReturnType<typeof assessment>, 'links'> & { active: string }) {
  const rail = useRef<HTMLDivElement>(null)
  const [overflow, set] = useState({ left: false, right: false })
  function measure() {
    const el = rail.current
    if (!el) return
    set({ left: el.scrollLeft > 1, right: el.scrollWidth - el.clientWidth - el.scrollLeft > 1 })
  }
  useLayoutEffect(() => {
    const el = rail.current
    if (!el) return
    function reveal() {
      const selected = el!.querySelector<HTMLElement>('[aria-current]')
      if (selected) el!.scrollLeft = selected.offsetLeft - (el!.clientWidth - selected.offsetWidth) / 2
      measure()
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(el)
    return () => observer.disconnect()
  }, [active])
  const step = (sign: number) => {
    const el = rail.current
    if (el) el.scrollLeft += sign * el.clientWidth * 0.77
  }
  return (
    <nav className="faq-rounds" aria-label="測定時点">
      <div className="faq-sessions" ref={rail} onScroll={measure}>
        {links.map(([page, label, suffix]) => (
          <a
            key={label}
            href={'#results/unknown' + suffix}
            aria-current={page === active ? 'page' : undefined}
          >
            {label}
          </a>
        ))}
      </div>
      {overflow.left && (
        <button type="button" className="faq-left" aria-label="前の検査を表示" onClick={() => step(-1)}>
          <ChevronLeft size={17} />
        </button>
      )}
      {overflow.right && (
        <button type="button" className="faq-right" aria-label="次の検査を表示" onClick={() => step(1)}>
          <ChevronRight size={17} />
        </button>
      )}
    </nav>
  )
}

export default function ExternalResults({ fragment }: { fragment: string }) {
  const { key: active, name: key, id, child, title, description, links } = assessment(fragment)
  const eighth = active === 'eighth' || active === 'eighth-confirm'
  const ninth = active === 'ninth' || active === 'ninth-confirm'
  const current = ninth || eighth || active === 'sixth' || active === 'seventh'
  const local = active === 'try',
    study = active === 'retrieval',
    repeat = active === 'again'
  return (
    <div
      className={
        current
          ? 'faq faq-current' +
            (ninth ? ' faq-ninth' : active === 'seventh' ? ' faq-seventh' : eighth ? ' faq-eighth' : '')
          : 'faq'
      }
    >
      <div className="faq-back">
        <a className="text-link" href={local ? '#results/unknown' : '#results'}>
          <ArrowLeft size={16} />
          {local ? '初めて見る質問での評価' : '検証レポート'}
        </a>
        {current && (
          <label className="s6-history">
            <span className="sr-only">検査を切り替える</span>
            <select
              value={'/' + active}
              onChange={(e) => {
                window.location.hash = '#results/unknown' + e.target.value
              }}
            >
              {links.map(([page, label, suffix]) => (
                <option key={page} value={suffix}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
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
      {!local && !current && <Sessions links={links} active={active} />}
      <Suspense key={local ? 'local' : 'published'} fallback={<p role="status">読み込み中…</p>}>
        {active === 'ninth-confirm' ? (
          <NinthConfirm group={id} initial={child} key={id ?? 'single'} />
        ) : active === 'ninth' ? (
          <Ninth group={id} initial={child} key={id ?? 'single'} />
        ) : active === 'eighth-confirm' ? (
          <EighthConfirm group={id} initial={child} key={id ?? 'single'} />
        ) : active === 'eighth' ? (
          <Eighth group={id} initial={child} key={id ?? 'single'} />
        ) : active === 'seventh' ? (
          <Seventh key={fragment} group={id} initial={child} />
        ) : active === 'sixth' ? (
          <Sixth key={fragment} group={id} initial={child} />
        ) : active === 'fifth' ? (
          <Fifth key={fragment} group={id} initial={child} />
        ) : active === 'fifth-known' ? (
          <FifthKnown key={fragment} group={id} initial={child} />
        ) : active === 'fourth-known' ? (
          <FourthKnown key={fragment} group={id} initial={child} />
        ) : active === 'fourth' ? (
          <Fourth key={fragment} group={id} initial={child} />
        ) : active === 'third-known' ? (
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
