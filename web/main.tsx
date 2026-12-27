import { lazy, Suspense, useEffect, useState } from 'react'
import { assessment } from './external/navigation.ts'
import { createRoot } from 'react-dom/client'
import {
  BookOpenText,
  ChartNoAxesCombined,
  CircleHelp,
  LockKeyhole,
  Files,
  History,
  LibraryBig,
  MessagesSquare,
  Scale,
} from 'lucide-react'
import { examples } from '../src/examples/index.ts'
import { getRule } from '../src/registry.ts'
import type { Receipt } from '../src/receipt.ts'
import type { Example } from '../src/examples/types.ts'
import { About, External, base, baseline } from './ui.tsx'
import { Workbench, fromExample, initial } from './work.tsx'
import type { Draft } from './work.tsx'
import { Laws } from './laws.tsx'
import { provisionIndex } from '../src/provision-index.ts'
import { Examples, Results, emptyFilters } from './views.tsx'
import { Archive } from './archive.tsx'
import { Logs, createEntry, readHistory, storageKey } from './logs.tsx'
import type { Entry } from './logs.tsx'
import { Parliament } from './ornament.tsx'
import { QuestionBox } from './search.tsx'
import './styles.css'
import './workspace.css'
import './visuals.css'
import './library.css'
import './report.css'
import './records.css'
import './history.css'
import './laws.css'
import { LiveAudit } from './audit.tsx'
import './audit.css'
import { FieldReview } from './field-review.tsx'
import { studyFor } from '../checks/readings.ts'
import './field-review.css'
import { openQuestions } from './consult/requests.tsx'
import { Consult, fresh, fromFields, type Conversation } from './consult/index.tsx'
import './print.css'
import { PublicLog } from './published.tsx'
import { Probe } from './probe.tsx'

const compoundFailure = () => ({
  default: () => (
    <section className="panel empty" role="alert">
      <h1>複合質問の検査を読み込めませんでした</h1>
      <button type="button" className="button soft" onClick={() => location.reload()}>
        再読み込み
      </button>
    </section>
  ),
})
const ExternalResults = lazy(() =>
  import('./external/index.tsx').catch(() => ({
    default: () => (
      <section role="alert" className="panel empty">
        <h1>質問の評価を読み込めませんでした</h1>
        <button className="button outline" onClick={() => location.reload()}>
          再読み込み
        </button>
      </section>
    ),
  })),
)
const TrafficReport = lazy(() => import('./consult/traffic-report.tsx').catch(compoundFailure))
const CompoundReport = lazy(() => import('./consult/compound-report.tsx').catch(compoundFailure))
const JourneyView = lazy(() => import('./consult/journey.tsx').catch(compoundFailure))
const ConsultInspector = lazy(() =>
  import('./consult/inspection.tsx').catch(() => ({
    default: () => (
      <section className="panel empty" role="alert">
        <h1>相談の検査記録を読み込めませんでした</h1>
        <button className="button outline" onClick={() => location.reload()}>
          再読み込み
        </button>
        <a className="text-link" href="#results">
          検証レポートに戻る
        </a>
      </section>
    ),
  })),
)

const pages = [
  { id: 'work', label: '判定する', icon: Scale },
  { id: 'ask', label: '相談する', icon: MessagesSquare },
  { id: 'examples', label: '事例集', icon: Files },
  { id: 'results', label: '検証レポート', icon: ChartNoAxesCombined },
  { id: 'laws', label: '法令索引', icon: LibraryBig },
  { id: 'logs', label: '履歴', icon: History },
]
function route() {
  const [name, key, peer, tail] = location.hash.slice(1).split('/')
  if (name === 'probe') return { page: 'probe' }
  if (name === 'pair' && !tail) {
    const a = examples.find((e) => e.id === key)
    const b = examples.find((e) => e.id === peer)
    if (a && b && a.rule === b.rule && a !== b)
      return { page: 'work', draft: { ...fromExample(b), compare: { facts: a.facts, example: a.id } } }
  }
  if (name === 'case') {
    const e = examples.find((x) => x.id === key)
    if (e) return { page: 'work', draft: fromExample(e) }
  }
  if (name === 'rule' && getRule(key)) return { page: 'work', draft: { id: key, facts: {} } as Draft }
  return { page: pages.some((p) => p.id === name) ? name : name ? 'unknown' : 'work' }
}
function loadSaved() {
  try {
    return { list: readHistory(), error: false }
  } catch {
    return { list: [] as Entry[], error: true }
  }
}
function App() {
  const [page, setPage] = useState(() => route().page)
  const [draft, setDraft] = useState<Draft>(() => route().draft ?? initial)
  const [fragment, setFragment] = useState(() => location.hash)
  const [filters, setFilters] = useState(emptyFilters)
  const [consult, setConsult] = useState<Conversation>(fresh)
  function guide(c: Conversation) {
    setConsult(c)
    location.hash = 'ask'
  }
  const [about, setAbout] = useState(false)
  const [history, setHistory] = useState(loadSaved)
  const [selected, setSelected] = useState('')
  useEffect(() => {
    function onRoute(event: HashChangeEvent) {
      const next = route()
      const withinReport = [new URL(event.oldURL).hash, location.hash].every((hash) =>
        /^#results(?:\/(?:proofs|mutations|classifier|rule)(?:\/[^/]+)?)?$/.test(hash),
      )
      // Preserve focus and scroll for the report's tab and filter controls.
      const withinConsult = [new URL(event.oldURL).hash, location.hash].every((hash) =>
        /^#results\/consult(?:\/|$)/.test(hash),
      )
      // Keep the selected row and scroll position when opening a shareable audit record.
      const previousAudit = new URL(event.oldURL).hash.match(
        /^#results\/unknown\/((?:eighth|ninth)(?:-confirm)?)(?:\/([^/]+))?(?:\/[^/]+)?$/,
      )
      const nextAudit = location.hash.match(
        /^#results\/unknown\/((?:eighth|ninth)(?:-confirm)?)(?:\/([^/]+))?(?:\/[^/]+)?$/,
      )
      const withinAudit =
        previousAudit &&
        nextAudit &&
        previousAudit[1] === nextAudit[1] &&
        (previousAudit[2] ?? 'single') === (nextAudit[2] ?? 'single')
      const grid = /^#laws\/traffic\/(f\d+-\d+)\/[a-z]+$/
      const priorGrid = grid.exec(new URL(event.oldURL).hash)
      const switchingVehicle = priorGrid && priorGrid[1] === grid.exec(location.hash)?.[1]
      if (!withinReport && !withinConsult && !withinAudit && !switchingVehicle) {
        window.scrollTo(0, 0)
        document.querySelector('main')?.focus({ preventScroll: true })
      }
      if (next.draft) setDraft(next.draft)
      setPage(next.page)
      setFragment(location.hash)
      setAbout(false)
    }
    function storage(e: StorageEvent) {
      if (e.key === storageKey || !e.key) setHistory(loadSaved())
    }
    window.addEventListener('hashchange', onRoute)
    window.addEventListener('storage', storage)
    return () => {
      window.removeEventListener('hashchange', onRoute)
      window.removeEventListener('storage', storage)
    }
  }, [])
  useEffect(() => {
    if (/^#results\/readings(?:\/|$)/.test(fragment)) {
      document.title = (studyFor(fragment.split('/')[2])?.topic ?? '事例を読み解く') + ' | 条文ラボ'
      return
    }
    if (/^#results\/unknown(?:\/|$)/.test(fragment)) {
      document.title = assessment(fragment).title + ' | 条文ラボ'
      return
    }
    if (/^#results\/traffic(?:\/|$)/.test(fragment)) {
      document.title = '反則金・点数の質問を検査する | 条文ラボ'
      return
    }
    if (fragment.startsWith('#results/compound/')) {
      document.title = '相談を再現する | 条文ラボ'
      return
    }
    if (fragment === '#results/compound') {
      document.title = '複合質問の検査 | 条文ラボ'
      return
    }
    if (fragment.startsWith('#logs/compare/')) {
      document.title = '旧版と比べる | 条文ラボ'
      return
    }
    if (/^#results\/consult(?:\/|$)/.test(fragment)) {
      document.title = '相談の検査記録 | 条文ラボ'
      return
    }
    if (fragment === '#results/audit') {
      document.title = '公開ログの一括照合 | 条文ラボ'
      return
    }
    if (fragment === '#laws/traffic' || fragment.startsWith('#laws/traffic/')) {
      document.title = '交通違反の点数と反則金 | 条文ラボ'
      return
    }
    if (fragment.startsWith('#laws/article/')) {
      document.title =
        (provisionIndex().paragraphs.get(fragment.slice('#laws/article/'.length))?.citation.label ??
          '条文が見つかりません') + ' | 条文ラボ'
      return
    }
    document.title =
      (fragment.startsWith('#logs/public/')
        ? '公開ログ'
        : page === 'work'
          ? getRule(draft.id)?.name
          : page === 'probe'
            ? '検査を再現'
            : (pages.find((p) => p.id === page)?.label ?? 'ページが見つかりません')) + ' | 条文ラボ'
  }, [page, draft.id, fragment])
  function write(change: (entries: Entry[]) => Entry[]) {
    try {
      const list = change(readHistory())
      if (list.length) localStorage.setItem(storageKey, JSON.stringify(list))
      else localStorage.removeItem(storageKey)
      setHistory({ list, error: false })
    } catch (e) {
      setHistory({ ...history, error: true })
      throw e
    }
  }
  function save(r: Receipt) {
    write((list) => (list.some((x) => x.receipt.sha256 === r.sha256) ? list : [createEntry(r), ...list]))
    setSelected(r.sha256)
  }
  function update(e: Entry, prior?: string) {
    write((list) => {
      const before = list.find((x) => x.receipt.sha256 === e.receipt.sha256)
      if (!before || before.review?.at !== prior) throw Error('レビューは別の画面で変更されています。')
      return list.map((x) => (x.receipt.sha256 === e.receipt.sha256 ? e : x))
    })
  }
  function remove(e: Entry) {
    try {
      write((list) => list.filter((x) => x.receipt.sha256 !== e.receipt.sha256))
    } catch {
      return
    }
    setSelected('')
  }
  function edit(d: Draft) {
    setDraft(d)
    if (page !== 'work') location.hash = 'work'
    else if (location.hash && location.hash !== '#work') window.history.replaceState(null, '', '#work')
  }
  function askExample(question: string) {
    guide({ current: openQuestions(question), past: [...consult.past.slice(-23), consult.current] })
  }
  function load(e: Example) {
    setDraft(fromExample(e))
    location.hash = 'case/' + e.id
    window.scrollTo(0, 0)
  }
  return (
    <>
      <a
        href="#content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        本文へ移動
      </a>
      <aside className="rail" aria-label="サイトメニュー">
        <a href="#work" className="brand">
          <img src="./mark.svg" width="38" height="38" alt="" />
          <span>
            条文ラボ <small>LAW AS CODE</small>
          </span>
        </a>
        <nav aria-label="メインメニュー">
          {pages.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={page === id || (page === 'probe' && id === 'results') ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>
                {id === 'results' ? (
                  <>
                    検証<span className="rail-long">レポート</span>
                  </>
                ) : (
                  label
                )}
              </span>
              {id === 'logs' && history.list.length > 0 && (
                <span className="save-count">{history.list.length}</span>
              )}
            </a>
          ))}
        </nav>
        <div className="bookmarks">
          <h2>ピックアップ</h2>
          {[
            ['break-overtime', '休憩時間'],
            ['wage-tokyo', '地域別最低賃金'],
            ['income-nta', '所得税の計算'],
            ['cooling-last', 'クーリング・オフ'],
            ['inheritance-two', '法定相続分'],
          ].map(([key, label]) => (
            <a
              key={key}
              href={'#case/' + key}
              className={page === 'work' && draft.example === key ? 'here' : ''}
            >
              <span aria-hidden="true" />
              {label}
            </a>
          ))}
        </div>
        <div className="rail-end">
          <Parliament />
          <div className="statute-date">
            <span>法令基準日</span>
            <b>{baseline}</b>
          </div>
          <div className="rail-menu">
            <button className="plain" onClick={() => setAbout(true)}>
              <CircleHelp size={16} />
              使い方
            </button>
            <External href={base}>GitHub</External>
          </div>
        </div>
      </aside>
      <header className="toolbar">
        <div className="container">
          <a href="#work" className="compact-brand" aria-label="条文ラボ">
            <img src="./mark.svg" width="31" height="31" alt="" />
            <span>条文ラボ</span>
          </a>
          {page === 'ask' ? (
            <span className="ask-header-title">
              <MessagesSquare size={19} />
              相談する
            </span>
          ) : (
            <QuestionBox
              useCandidate={(id, facts) => edit({ id, facts, origin: 'question' })}
              consult={(id, question, facts) => guide(fromFields(id, facts, question, Object.keys(facts)))}
            />
          )}
          <span className="privacy">
            <LockKeyhole size={13} />
            入力はこの端末で処理
          </span>
          <button
            className="icon-button compact-help"
            title="使い方と注意点"
            aria-label="使い方と注意点"
            onClick={() => setAbout(true)}
          >
            <CircleHelp size={19} />
          </button>
        </div>
      </header>
      <main className="container" id="content" tabIndex={-1}>
        {page === 'ask' ? (
          <Consult
            conversation={consult}
            set={setConsult}
            openDetails={(id, facts) => edit({ id, facts: { ...facts }, origin: 'consult' })}
          />
        ) : page === 'work' ? (
          <Workbench
            draft={draft}
            guide={() =>
              guide(
                fromFields(
                  draft.id,
                  draft.facts,
                  '',
                  draft.origin === 'question' ? Object.keys(draft.facts) : [],
                ),
              )
            }
            change={edit}
            load={load}
            save={save}
            openLog={(sha) => {
              setSelected(sha)
              location.hash = 'logs'
            }}
            saved={history.list.map((x) => x.receipt.sha256)}
          />
        ) : page === 'examples' ? (
          <Examples filters={filters} set={setFilters} />
        ) : page === 'results' && /^#results\/readings(?:\/|$)/.test(fragment) ? (
          <FieldReview id={fragment.split('/')[2]} />
        ) : page === 'results' && /^#results\/consult(?:\/|$)/.test(fragment) ? (
          <Suspense fallback={<p role="status">相談の検査記録を読み込み中…</p>}>
            <ConsultInspector id={fragment.split('/')[2]} />
          </Suspense>
        ) : page === 'results' && /^#results\/traffic(?:\/|$)/.test(fragment) ? (
          <Suspense fallback={<p role="status">原表との照合を読み込み中…</p>}>
            <TrafficReport id={fragment.split('/').slice(2).join('/')} ask={askExample} />
          </Suspense>
        ) : page === 'results' && /^#results\/compound(?:\/|$)/.test(fragment) ? (
          <Suspense fallback={<p role="status">複合質問の検査を読み込み中…</p>}>
            {fragment.split('/')[2] ? (
              <JourneyView id={fragment.split('/')[2]} ask={askExample} />
            ) : (
              <CompoundReport ask={askExample} />
            )}
          </Suspense>
        ) : page === 'results' && /^#results\/unknown(?:\/|$)/.test(fragment) ? (
          <Suspense fallback={<p role="status">質問の評価を読み込み中…</p>}>
            <ExternalResults fragment={fragment} />
          </Suspense>
        ) : page === 'results' && fragment === '#results/audit' ? (
          <LiveAudit />
        ) : page === 'results' ? (
          <Results fragment={fragment} />
        ) : page === 'probe' ? (
          <Probe key={fragment} path={fragment} edit={edit} />
        ) : page === 'laws' ? (
          <Laws
            fragment={fragment}
            choose={(id) =>
              guide({ ...fromFields(id, {}), past: [...consult.past.slice(-23), consult.current] })
            }
          />
        ) : page === 'logs' && fragment.startsWith('#logs/compare/') ? (
          <Archive id={fragment.slice('#logs/compare/'.length)} edit={edit} />
        ) : page === 'logs' && fragment.startsWith('#logs/public/') ? (
          <PublicLog
            key={fragment}
            id={fragment.slice('#logs/public/'.length)}
            save={save}
            saved={history.list.map((x) => x.receipt.sha256)}
          />
        ) : page === 'logs' ? (
          <Logs
            entries={history.list}
            error={history.error}
            selected={selected}
            select={setSelected}
            edit={edit}
            update={update}
            remove={remove}
          />
        ) : (
          <div className="panel empty">
            <h1>ページが見つかりません</h1>
            <a href="#work">判定画面に戻る</a>
          </div>
        )}
      </main>
      <footer>
        <div className="container footer-inner">
          <div>
            <div className="footer-meta">
              <BookOpenText size={16} />
              法令基準日 {baseline}　
              <External href={base + '/tree/' + __COMMIT__}>版 {__COMMIT__.slice(0, 7)}</External>
            </div>
            <p>学習・検証用です。個別の判断には適用条件と最新の原文を確認してください。</p>
          </div>
          <div className="actions">
            <button className="plain" onClick={() => setAbout(true)}>
              利用上の注意
            </button>
            <External href={base}>GitHub</External>
          </div>
        </div>
      </footer>
      {about && <About close={() => setAbout(false)} />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
