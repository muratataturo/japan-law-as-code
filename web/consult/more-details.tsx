import { useId, useRef, useState } from 'react'
import { recordSubjects } from '../../src/router/enrollment.ts'
import type { suppliedSubject } from '../../src/consult/subject-details.ts'
import { CopyButton } from '../ui.tsx'
import {
  ArrowRight,
  Check,
  Plus,
  Pencil,
  NotebookPen,
  Landmark,
  BriefcaseBusiness,
  Building2,
  Circle,
  CircleCheck,
} from 'lucide-react'
import { checkDetail, detailQuestion, type DetailPrompt } from '../../src/consult/missing-details.ts'
import './more-details.css'

const schemeIcons = new Map([
  [recordSubjects.employee, Landmark],
  [recordSubjects.job, BriefcaseBusiness],
  [recordSubjects.office, Building2],
] as [string, typeof Landmark][])
export function MoreDetails({ prompt, send }: { prompt: DetailPrompt; send: (s: string) => void }) {
  const [text, setText] = useState('')
  const [compact, collapse] = useState(false)
  const submit = useRef<HTMLButtonElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const id = useId()
  const question = detailQuestion(prompt, text)
  const error = checkDetail(prompt, text)
  const valid = !!question && !error
  const retained = prompt.retain
  const topic = retained?.kind === 'subject'
  const scheme = retained?.topic === 'recordScheme'
  function suggest(value: string) {
    setText(value)
    collapse(topic && !!value)
    if (!value || !topic) return
    requestAnimationFrame(() => {
      const el = submit.current
      if (!el) return
      const bottom = el.getBoundingClientRect().bottom
      if (bottom > innerHeight - 88) window.scrollBy(0, bottom - innerHeight + 88)
    })
  }
  function commit() {
    if (valid) send(question)
  }
  return (
    <form
      className={'ev-details' + (topic ? ' with-subject' : '') + (scheme ? ' record-choices' : '')}
      onSubmit={(e) => {
        e.preventDefault()
        commit()
      }}
    >
      {!!retained?.choices.length && (
        <div className="detail-choices" role="group" aria-label="補足の候補">
          {retained.choices.map(({ detail, label, hint }) => {
            const selected = text === detail
            const Icon = (scheme && schemeIcons.get(detail)) || (selected ? Check : Plus)
            const State = selected ? CircleCheck : Circle
            return (
              <button
                key={label}
                className={hint ? 'detail-explained' : undefined}
                type="button"
                aria-pressed={selected}
                onClick={() => suggest(selected ? '' : detail)}
              >
                <Icon size={scheme ? 19 : 15} aria-hidden="true" />
                <span>
                  {label}
                  {hint && <small>{hint}</small>}
                </span>
                {scheme && <State className="record-state" size={18} aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      )}
      {!compact && (
        <>
          <label htmlFor={id}>{prompt.label}</label>
          <textarea
            id={id}
            value={text}
            ref={box}
            rows={retained ? 2 : 3}
            aria-invalid={!!error}
            aria-describedby={id + '-help'}
            placeholder={'例　' + prompt.example}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                commit()
              }
            }}
          />
          <span role="status" id={id + '-help'}>
            {error}
          </span>
        </>
      )}
      {retained && valid && (
        <div className="detail-preview">
          <div className="detail-line">
            <strong>補足した質問</strong>
            {compact && (
              <button
                className="plain"
                type="button"
                onClick={() => {
                  collapse(false)
                  requestAnimationFrame(() => box.current?.focus())
                }}
              >
                <Pencil size={13} aria-hidden />
                補足を編集
              </button>
            )}
          </div>
          <p>{question}</p>
        </div>
      )}
      <div className="ev-box-bottom">
        {retained ? (
          <span className={question.length > 300 ? 'too-long' : ''}>
            {question.length || retained.question.length} / 300字
          </span>
        ) : (
          <button
            type="button"
            className="plain"
            onClick={() => {
              setText(prompt.example)
              box.current?.focus()
            }}
          >
            例文を入れる
          </button>
        )}
        <button ref={submit} className="button primary" type="submit" disabled={!valid}>
          {retained ? '補足して続ける' : '続ける'}
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}

export function SubjectCheck({
  followup,
  edit,
}: {
  followup: NonNullable<ReturnType<typeof suppliedSubject>>
  edit: () => void
}) {
  return (
    <section className="detail-next" aria-label="追加で確認すること">
      <h3>
        <NotebookPen size={18} aria-hidden />
        問い合わせの前に
      </h3>
      <p>{followup.check}</p>
      <div>
        <button type="button" onClick={edit} className="plain">
          <Pencil aria-hidden size={15} />
          質問に書き足す
        </button>
        <CopyButton label="相談文をコピー" value={followup.detail + 'について、' + followup.original} />
      </div>
    </section>
  )
}
