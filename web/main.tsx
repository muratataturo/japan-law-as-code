import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpenText,
  ChartNoAxesCombined,
  CircleHelp,
  CodeXml,
  FlaskConical,
  History,
  LibraryBig,
  Settings2,
} from 'lucide-react'
import { examples } from '../src/examples/index.ts'
import { getRule } from '../src/registry.ts'
import type { Receipt } from '../src/receipt.ts'
import type { Example } from '../src/examples/types.ts'
import { About, External, base, baseline } from './ui.tsx'
import { Workbench, fromExample, initial } from './work.tsx'
import type { Draft } from './work.tsx'
import { Examples, Results, Laws } from './views.tsx'
import { Logs, createEntry, readHistory, storageKey } from './logs.tsx'
import type { Entry } from './logs.tsx'
import './styles.css'

const pages = [
  { id: 'work', label: '判定する', icon: Settings2 },
  { id: 'examples', label: '事例集', icon: FlaskConical },
  { id: 'results', label: '検証レポート', icon: ChartNoAxesCombined },
  { id: 'laws', label: '法令索引', icon: LibraryBig },
  { id: 'logs', label: '履歴', icon: History },
]
function route() {
  const [name, key] = location.hash.slice(1).split('/')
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
  const [about, setAbout] = useState(false)
  const [history, setHistory] = useState(loadSaved)
  const [selected, setSelected] = useState('')
  useEffect(() => {
    function onRoute() {
      const next = route()
      if (next.draft) setDraft(next.draft)
      setPage(next.page)
      setAbout(false)
      window.scrollTo(0, 0)
      document.querySelector('main')?.focus({ preventScroll: true })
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
    document.title =
      (page === 'work'
        ? getRule(draft.id)?.name
        : (pages.find((p) => p.id === page)?.label ?? 'ページが見つかりません')) + ' | 条文ラボ'
  }, [page, draft.id])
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
  function save(r: Receipt, d: Draft) {
    write((list) => (list.some((x) => x.receipt.sha256 === r.sha256) ? list : [createEntry(r, d), ...list]))
    setSelected(r.sha256)
  }
  function update(e: Entry) {
    write((list) => {
      if (!list.some((x) => x.receipt.sha256 === e.receipt.sha256)) throw Error()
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
      <header className="mast">
        <div className="container topbar">
          <a href="#work" className="brand">
            <img src="./mark.svg" width="36" height="36" alt="" />
            条文ラボ
          </a>
          <nav aria-label="メインメニュー">
            {pages.map(({ id, label, icon: Icon }) => (
              <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}>
                <Icon size={17} />
                {label}
                {id === 'logs' && history.list.length > 0 && (
                  <span className="save-count">{history.list.length}</span>
                )}
              </a>
            ))}
          </nav>
          <div className="top-actions">
            <button
              className="icon-button"
              title="使い方と注意点"
              aria-label="使い方と注意点"
              onClick={() => setAbout(true)}
            >
              <CircleHelp size={20} />
            </button>
            <External href={base} className="repo-link">
              <CodeXml size={17} />
              GitHub
            </External>
          </div>
        </div>
      </header>
      <main className="container" id="content" tabIndex={-1}>
        {page === 'work' ? (
          <Workbench
            draft={draft}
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
          <Examples />
        ) : page === 'results' ? (
          <Results />
        ) : page === 'laws' ? (
          <Laws />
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
