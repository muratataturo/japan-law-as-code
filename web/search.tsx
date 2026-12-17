import { useState, useEffect, useRef, useSyncExternalStore } from 'react'
import { Search, ChevronRight, MessageCircleQuestion, CornerDownLeft } from 'lucide-react'
import { route, suggestions } from '../src/router/index.ts'
import type { Routing } from '../src/router/index.ts'
import type { Facts } from '../src/engine.ts'
import { getRule } from '../src/registry.ts'
import { base, External } from './ui.tsx'
const narrow = window.matchMedia('(max-width: 620px)')
function subscribe(fn: () => void) {
  narrow.addEventListener('change', fn)
  return () => narrow.removeEventListener('change', fn)
}
export function QuestionBox({ useCandidate }: { useCandidate: (id: string, facts: Facts) => void }) {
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
                      : '関連するルールを選んでください'}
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
                    <button
                      key={x.id}
                      onClick={() => {
                        useCandidate(x.id, suggestions(x.id, q))
                        setExpanded(false)
                        setAnswer(undefined)
                        setQ('')
                      }}
                    >
                      <div>
                        <span className="tag tag-public">{getRule(x.id)!.area}</span>
                        <strong>{getRule(x.id)!.name}</strong>
                        <p>
                          {x.direct ? '一致語' : '近い表現'}　{[...new Set(x.terms)].join('、')}
                        </p>
                      </div>
                      <span className="rank">
                        候補スコア {x.score}
                        <ChevronRight size={16} />
                      </span>
                    </button>
                  ))}
                </div>
              )}
              <p className="small muted">
                スコアは言葉の近さを表します。候補を選んだ後、数値と適用条件を確認してください。
                <External href={base + '/blob/' + __COMMIT__ + '/docs/classifier.md'}>分類方法</External>
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
