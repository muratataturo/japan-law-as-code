import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  ChevronRight,
  ChevronDown,
  ListFilter,
  MessageCirclePlus,
  Pencil,
  Scale,
} from 'lucide-react'
import { rules, getRule } from '../../src/registry.ts'
import type { Facts, Scalar } from '../../src/engine.ts'
import { answer, ask, progress, selectTopic, start, type Dialog } from '../../src/consult/dialog.ts'
import { duration, Article, RulePicker, StatusBadge, statusTone } from '../ui.tsx'
import { Welcome } from './welcome.tsx'
import { Response } from './response.tsx'
import { Summary, Readback } from './summary.tsx'
import { References } from './references.tsx'
import './consult.css'

type Screen =
  | { kind: 'entry'; text: string }
  | Extract<ReturnType<typeof ask>, { kind: 'choose' }>
  | { kind: 'dialog'; session: Dialog; shown?: boolean }
export type Conversation = { current: Screen; past: Screen[] }
export const fresh: Conversation = { current: { kind: 'entry', text: '' }, past: [] }

// Only the current tab owns this state. Raw question text is not part of a draft or a receipt.
export function fromFields(id: string, facts: Facts, question = '', proposed: string[] = []): Conversation {
  const session = start(getRule(id)!, question, facts)
  return { current: { kind: 'dialog', session: { ...session, proposed } }, past: [] }
}

function QuestionQuote({ text, edit }: { text: string; edit: () => void }) {
  return (
    <div className="ask-quote">
      <p>{text}</p>
      <button
        className="icon-button"
        type="button"
        title="質問を書き直す"
        aria-label="質問を書き直す"
        onClick={edit}
      >
        <Pencil size={15} />
      </button>
    </div>
  )
}
function Nameplate() {
  return (
    <div className="ask-name">
      <img src="./mark.svg" width="23" height="23" alt="" />
      条文ラボ
    </div>
  )
}

function Closing({
  session,
  shown,
  show,
  edit,
  details,
  open,
  change,
}: {
  session: Dialog
  shown: boolean
  show: () => void
  edit: (key: string) => void
  details: () => void
  open: (key: string) => void
  change: (id: string) => void
}) {
  const { decision, stage } = progress(session)
  const { rule } = session
  if (stage === 'paused')
    return (
      <>
        <h2 data-ask-focus tabIndex={-1}>
          未回答の項目が{decision.fieldsToCheck?.length}つあります
        </h2>
        <p className="ask-explain">不明な項目は空欄のままです。わかるものから回答を再開できます。</p>
        <div className="ask-options picker-answers">
          {decision.fieldsToCheck?.map((k) => (
            <button key={k} onClick={() => edit(k)}>
              {rule.fields[k].label}
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
        <button className="plain ask-follow" onClick={details}>
          未入力のまま判定画面で確認
          <ArrowRight size={15} />
        </button>
      </>
    )
  if (!shown && stage === 'ready')
    return (
      <>
        <h2 tabIndex={-1} data-ask-focus>
          この条件でよろしいですか？
        </h2>
        <p className="ask-explain">
          {session.proposed.length ? '「質問から」の値は仮入力です。' : ''}項目を選ぶと、回答を変更できます。
        </p>
        <div className="ask-submit-block">
          <button className="button primary" onClick={show}>
            <Scale size={18} />
            この条件で判定する
            <ArrowRight size={17} />
          </button>
          <span>判定条件は自動保存されません。</span>
        </div>
      </>
    )
  return (
    <>
      <div className={'ask-result tone-' + statusTone(decision.status)}>
        <StatusBadge value={decision.status} />
        <h2 tabIndex={-1} data-ask-focus>
          {decision.headline}
        </h2>
        <p>
          {rule.id === 'break' &&
          (decision.status === 'met' || decision.status === 'unmet') &&
          typeof session.facts.work === 'number'
            ? '実働' +
              duration(session.facts.work) +
              'の場合、必要な休憩は' +
              decision.values.required +
              '分です。自由に使えたのは' +
              session.facts.rest +
              '分です。'
            : decision.detail}
        </p>
      </div>
      <References ids={decision.refs} mode={stage === 'review' ? 'review' : 'result'} open={open} />
      {rule.id === 'cooling' && session.facts.method === 'online' && (
        <button className="button soft ask-follow" onClick={() => change('mail-return')}>
          通信販売の返品を確認する
          <ArrowRight size={16} />
        </button>
      )}
      <div className="ask-submit-block">
        <button className="button primary" onClick={details}>
          判定の詳細・ログを見る
          <ArrowRight size={17} />
        </button>
        <span>計算手順を確認し、記録を保存できます。</span>
      </div>
    </>
  )
}

export function Consult({
  conversation,
  set,
  openDetails,
}: {
  conversation: Conversation
  set: (c: Conversation) => void
  openDetails: (id: string, facts: Facts) => void
}) {
  const { current, past } = conversation
  const session = current.kind === 'dialog' ? current.session : undefined
  const [picker, setPicker] = useState(false)
  const [article, setArticle] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const { kind } = current
  const text =
    current.kind === 'entry'
      ? current.text
      : current.kind === 'choose'
        ? current.question
        : current.session.question
  function go(next: Screen) {
    set({ current: next, past: [...past.slice(-23), current] })
  }
  function back() {
    if (past.length) set({ current: past[past.length - 1], past: past.slice(0, -1) })
    else set(fresh)
  }
  function choose(id: string) {
    if (session?.rule.id === id) return
    const topics =
      current.kind === 'choose'
        ? current.matches.filter((m) => m.direct).map((m) => m.id)
        : session?.otherTopics
    go({ kind: 'dialog', session: selectTopic(id, text, topics) })
  }
  function rewrite() {
    go({ kind: 'entry', text })
  }
  function change(next: Dialog) {
    go({ kind: 'dialog', session: next })
  }
  function edit(key: string) {
    if (!session) return
    if (session.editing)
      set({ ...conversation, current: { kind: 'dialog', session: { ...session, editing: key } } })
    else change({ ...session, editing: key })
  }
  function reply(value?: Scalar) {
    if (!session || !step?.key) return
    const updated = answer(session, step.key, value)
    if (session.editing) set({ current: { kind: 'dialog', session: updated }, past })
    else change(updated)
  }
  const step = session && progress(session)
  const shown = current.kind === 'dialog' && !!current.shown
  const title = session?.rule.name
  const previous = past.at(-1)
  const fromResult =
    previous?.kind === 'dialog' && previous.shown && previous.session.rule.id !== session?.rule.id
  const otherTopics =
    shown || step?.stage === 'review'
      ? session?.otherTopics?.filter(
          (id) =>
            !(session.rule.id === 'cooling' && session.facts.method === 'online' && id === 'mail-return'),
        )
      : undefined
  const last = session?.last
  const recent =
    last && !session?.editing && step?.stage === 'question' && last !== step.key ? last : undefined
  const navKey = kind === 'entry' ? undefined : current
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const main = root.current
    if (!main) return
    const target = main.querySelector<HTMLElement>(kind === 'entry' ? '#consult-input' : '[data-ask-focus]')
    target?.focus({ preventScroll: true })
    if (kind === 'entry') {
      window.scrollTo(0, 0)
      return
    }
    const nextTopic = main.querySelector('.ask-next button')
    if (window.matchMedia('(max-width: 760px)').matches || nextTopic) {
      const nav = document.querySelector('.rail')?.getBoundingClientRect()
      const room = (nav?.top || innerHeight) - 8
      const review = main.querySelector<HTMLElement>('.stage-ready:not(.result-visible) .ask-facts')
      if (review) {
        // A long form starts at the first condition, even if the submit button is below the fold.
        const submit = main.querySelector('.ask-submit-block .button')
        if (submit && submit.getBoundingClientRect().bottom + scrollY > room) {
          review.scrollIntoView({ block: 'start' })
          review.focus({ preventScroll: true })
        } else window.scrollTo(0, 0)
        return
      }
      const end = nextTopic ?? main.querySelector('.stage-question .ask-body')
      if (end && target) {
        // Prefer a whole block over cutting through the quote or clipping a control
        // behind the bottom menu. The question/result takes priority on short screens.
        const need = end.getBoundingClientRect().bottom + scrollY - room
        const blocks = [
          main.querySelector('.ask-top'),
          main.querySelector('.ask-quote'),
          main.querySelector('.ask-body'),
          nextTopic ? main.querySelector('.ask-result') : target,
        ]
        const starts = blocks.flatMap((el) => (el ? [el.getBoundingClientRect().top + scrollY - 8] : []))
        const offset = need <= 0 ? 0 : (starts.find((y) => y >= need) ?? starts.at(-1) ?? 0)
        window.scrollTo(0, Math.max(0, offset))
        return
      }
    }
    const heading = main.querySelector<HTMLElement>('.ask-body')
    const top = (heading ?? main).getBoundingClientRect().top
    const tooLong = target && target.getBoundingClientRect().bottom > innerHeight - 135
    if (top < 0 || tooLong || (shown && window.scrollY > 0)) {
      if (tooLong) target.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }
  }, [kind, navKey, shown])
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        const node = root.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
          '#consult-input,#consult-reply',
        )
        if (node) {
          node.focus()
          node.select()
        } else setPicker(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return (
    <div className="ask" ref={root}>
      {current.kind === 'entry' ? (
        <>
          {!!past.length && (
            <button className="plain ask-return" onClick={back}>
              <ArrowLeft size={15} />
              前の相談に戻る
            </button>
          )}
          <Welcome
            question={current.text}
            edit={(text) => set({ ...conversation, current: { kind: 'entry', text } })}
            submit={(s) => go(ask(s))}
            pick={() => setPicker(true)}
          />
        </>
      ) : (
        <>
          <div className="ask-top">
            {title ? (
              <h1>
                <button
                  className="ask-topic"
                  type="button"
                  onClick={() => setPicker(true)}
                  aria-label={title + '・テーマを変更'}
                >
                  {title}
                  <ChevronDown size={20} />
                </button>
              </h1>
            ) : (
              <h1>テーマの確認</h1>
            )}
            <button className="button outline ask-new" onClick={() => set(fresh)}>
              <MessageCirclePlus size={17} />
              新しい相談
            </button>
          </div>
          {current.kind === 'choose' ? (
            <div className="ask-topic-list">
              <QuestionQuote text={current.question} edit={rewrite} />
              <div className="ask-body">
                <Nameplate />
                <h2 tabIndex={-1} data-ask-focus>
                  {current.matches.length
                    ? 'どのテーマから確認しますか？'
                    : '対応するテーマを特定できませんでした'}
                </h2>
                <p className="ask-explain">
                  {current.matches.length
                    ? '一つ選ぶと、そのテーマで必要なことだけをお聞きします。'
                    : '言葉を変えて質問するか、収録済みのテーマを選んでください。'}
                </p>
                <div className="ask-options picker-answers">
                  {current.matches.map((m) => {
                    const rule = getRule(m.id)!
                    return (
                      <button key={m.id} onClick={() => choose(m.id)}>
                        <span>
                          <strong>{rule.name}</strong>
                          <small>{rule.question}</small>
                        </span>
                        <ChevronRight size={17} />
                      </button>
                    )
                  })}
                </div>
                <div className="ask-footer-links">
                  <button className="plain" onClick={() => setPicker(true)}>
                    <ListFilter size={16} />
                    {rules.length}のテーマから選ぶ
                  </button>
                  {!current.matches.length && (
                    <a className="plain" href="#laws">
                      法令索引を見る
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
              </div>
              <button className="plain ask-back" onClick={rewrite}>
                <ArrowLeft size={15} />
                質問を書き直す
              </button>
            </div>
          ) : (
            session &&
            step && (
              <div className={'ask-split stage-' + step.stage + (shown ? ' result-visible' : '')}>
                <div className="ask-thread">
                  {session.question && <QuestionQuote text={session.question} edit={rewrite} />}
                  <div className="ask-body">
                    <div className="ask-byline">
                      <Nameplate />
                      {step.stage === 'question' && (
                        <span>
                          {session.editing
                            ? '回答を変更'
                            : step.decision.status === 'invalid'
                              ? '入力の確認'
                              : '残り' + step.decision.fieldsToCheck?.length + '項目'}
                        </span>
                      )}
                    </div>
                    {step.stage === 'question' && !session.editing && (
                      <Readback session={session} recent={recent} edit={edit} />
                    )}
                    {step.stage === 'question' ? (
                      <Response
                        key={session.rule.id + '-' + step.key + '-' + past.length + '-' + session.editing}
                        session={session}
                        id={step.key}
                        references={step.decision.refs}
                        open={setArticle}
                        reply={reply}
                        edit={edit}
                        cancel={back}
                        problem={
                          step.decision.status === 'invalid'
                            ? { detail: step.decision.detail, keys: step.decision.fieldsToCheck ?? [] }
                            : undefined
                        }
                      />
                    ) : (
                      <Closing
                        session={session}
                        shown={shown}
                        edit={edit}
                        open={setArticle}
                        show={() => go({ kind: 'dialog', session, shown: true })}
                        change={(id) => go({ kind: 'dialog', session: start(getRule(id)!) })}
                        details={() => openDetails(session.rule.id, session.facts)}
                      />
                    )}
                  </div>
                  {!!otherTopics?.length && (
                    <section className="ask-next" aria-labelledby="ask-next-title">
                      <h3 id="ask-next-title">同じ質問で続ける</h3>
                      <div className="ask-options picker-answers">
                        {otherTopics.map((id) => (
                          <button type="button" key={id} onClick={() => choose(id)}>
                            <span>{getRule(id)!.name}</span>
                            <ArrowRight size={17} />
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                  <div className="ask-thread-tools">
                    {!session.editing && (
                      <button type="button" className="plain" onClick={back}>
                        <ArrowLeft size={15} />
                        {fromResult ? '前の判定に戻る' : past.length > 1 ? '一つ戻る' : '最初に戻る'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="plain ask-jump"
                      onClick={() => {
                        const list = root.current?.querySelector<HTMLElement>('.ask-facts')
                        list?.scrollIntoView({ block: 'start' })
                        list?.focus({ preventScroll: true })
                      }}
                    >
                      条件を見直す
                      <ArrowDown size={15} />
                    </button>
                  </div>
                </div>
                <Summary session={session} active={step.key} edit={edit} held={step.stage === 'review'} />
              </div>
            )
          )}
        </>
      )}
      {picker && <RulePicker close={() => setPicker(false)} select={choose} />}
      {article && <Article id={article} close={() => setArticle('')} />}
    </div>
  )
}
