import { useState, useEffect, useRef, useSyncExternalStore } from 'react'
import { Search, ChevronRight, MessageCircleQuestion, CornerDownLeft } from 'lucide-react'
import { route } from '../src/router/index.ts'
import type { Match, Routing } from '../src/router/index.ts'
import type { Facts } from '../src/engine.ts'
import { proposals } from '../src/consult/dialog.ts'
import { getRule } from '../src/registry.ts'
import { base, External, describe } from './ui.tsx'
import './questions.css'
type Handoff = (id: string, question: string, facts: Facts) => void
function Choice({
  item,
  question,
  open,
  consult,
}: {
  item: Match
  question: string
  open: (facts: Facts) => void
  consult: Handoff
}) {
  const [skipped, setSkipped] = useState<string[]>([])
  const { id, terms, direct, score } = item
  const rule = getRule(id)!
  const raw = proposals(rule, question)
  const values = Object.fromEntries(Object.entries(raw).filter(([key]) => !skipped.includes(key)))
  const descriptions = describe(id, raw)
  const rows = Object.keys(rule.fields)
    .map((key, index) => ({ key, pair: descriptions[index] }))
    .filter(({ key }) => Object.hasOwn(raw, key))
  const selected = Object.keys(values).length
  return (
    <div className="query-option">
      <button
        type="button"
        onClick={() => open(values)}
        aria-describedby={rows.length ? 'suggest-' + id : undefined}
      >
        <span className="query-label">
          <span>
            <span className="tag tag-public">{rule.area}</span>
            <strong>{rule.name}</strong>
          </span>
          <span className="query-metric">
            {direct ? '一致語' : '近い表現'}　{[...new Set(terms)].join('、')}
            <span>スコア {score}</span>
          </span>
        </span>
        <span className="query-open">
          {selected ? selected + '項目を入れて開く' : '空欄で開く'}
          <ChevronRight size={16} />
        </span>
      </button>
      {rows.length > 0 && (
        <fieldset className="suggested" id={'suggest-' + id}>
          <legend>仮入力する項目を選択</legend>
          {rows.map(({ key, pair: [label, human] }) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={!skipped.includes(key)}
                onChange={(event) =>
                  setSkipped(event.target.checked ? skipped.filter((k) => k !== key) : [...skipped, key])
                }
              />
              <span>{label}</span>
              <b>{human}</b>
            </label>
          ))}
        </fieldset>
      )}
      {!rows.length && /\d/.test(question.normalize('NFKC')) && (
        <p className="unparsed">仮入力できる数値や日付を特定できませんでした。条件を直接入力できます。</p>
      )}
      <a
        className="ask-query-link"
        href="#ask"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
          e.preventDefault()
          consult(id, question, values)
        }}
      >
        <MessageCircleQuestion size={16} />
        相談タブで一問ずつ進める
        <ChevronRight size={15} />
      </a>
    </div>
  )
}

const narrow = window.matchMedia('(max-width: 620px)')
function subscribe(fn: () => void) {
  narrow.addEventListener('change', fn)
  return () => narrow.removeEventListener('change', fn)
}
export function QuestionBox({
  useCandidate,
  consult,
}: {
  useCandidate: (id: string, facts: Facts) => void
  consult: Handoff
}) {
  const small = useSyncExternalStore(subscribe, () => narrow.matches)
  const [q, setQ] = useState('')
  const [answer, setAnswer] = useState<Routing>()
  const [expanded, setExpanded] = useState(false)
  const host = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function close() {
      setExpanded(false)
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape' && host.current?.contains(document.activeElement)) {
        event.preventDefault()
        close()
        input.current?.blur()
      }
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        event.preventDefault()
        window.scrollTo({ top: 0 })
        input.current?.focus()
        input.current?.select()
        setExpanded(true)
      }
    }
    function outside(event: PointerEvent) {
      if (!host.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('hashchange', close)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('hashchange', close)
    }
  }, [])
  function ask(text: string) {
    setQ(text)
    setAnswer(route(text))
    setExpanded(true)
  }
  return (
    <section
      ref={host}
      className={'question' + (expanded ? ' searching' : '')}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setExpanded(false)
      }}
      aria-label="日本語で論点を探す"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (q.trim()) ask(q)
          else setExpanded(true)
        }}
      >
        <Search size={18} aria-hidden />
        <input
          id="question-input"
          ref={input}
          type="search"
          autoComplete="off"
          aria-label="質問を入力してルールを検索"
          maxLength={300}
          onClick={() => setExpanded(true)}
          onFocus={() => setExpanded(true)}
          onChange={(event) => {
            setQ(event.target.value)
            setAnswer(undefined)
            setExpanded(true)
          }}
          placeholder={small ? '質問から探す' : '質問やキーワードからルールを探す'}
          value={q}
        />
        {!expanded && !q ? (
          <label htmlFor="question-input" className="shortcut-key" aria-hidden="true">
            <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
          </label>
        ) : (
          <button className="submit-query" type="submit" title="論点を探す" aria-label="論点を探す">
            <span>論点を探す</span>
            <CornerDownLeft size={17} />
          </button>
        )}
      </form>
      {expanded && (
        <div className="suggestion-box">
          {!answer ? (
            <>
              <div className="section-line">
                <span className="mini-title">
                  <MessageCircleQuestion size={16} />
                  質問例を選んで試す
                </span>
                <button className="plain" onClick={() => setExpanded(false)}>
                  閉じる
                </button>
              </div>
              <div className="question-examples">
                {[
                  '実働8時間1分、休憩45分で足りる？',
                  '課税所得700万円の所得税は？',
                  '2026年9月22日は祝日？',
                  '相続分と相続税を知りたい',
                ].map((x) => (
                  <button key={x} onClick={() => ask(x)}>
                    {x}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div aria-live="polite">
              <div className="section-line">
                <strong>
                  {answer.state === 'outside'
                    ? '対応するルールを特定できませんでした'
                    : answer.state === 'ambiguous'
                      ? 'どの論点を確認しますか？'
                      : '関連するルール'}
                </strong>
                <button className="plain" onClick={() => setExpanded(false)}>
                  閉じる
                </button>
              </div>
              {answer.matches.length === 0 ? (
                <p className="muted">
                  短いキーワードで試すか、<a href="#laws">法令索引</a>から原文を探してください。
                </p>
              ) : (
                <div className="topic-matches">
                  {answer.matches.map((x) => (
                    <Choice
                      key={x.id}
                      item={x}
                      question={q}
                      consult={(id, text, facts) => {
                        consult(id, text, facts)
                        setExpanded(false)
                        setAnswer(undefined)
                        setQ('')
                      }}
                      open={(facts) => {
                        useCandidate(x.id, facts)
                        setExpanded(false)
                        setAnswer(undefined)
                        setQ('')
                      }}
                    />
                  ))}
                </div>
              )}
              <p className="small muted">
                スコアは言葉の近さです。判定画面で数値と適用条件を確認してください。
                <External href={base + '/blob/' + __COMMIT__ + '/docs/classifier.md'}>分類方法</External>
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
