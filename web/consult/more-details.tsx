import { useId, useRef, useState } from 'react'
import { ArrowRight, Check, Plus } from 'lucide-react'
import { checkDetail, detailQuestion, type DetailPrompt } from '../../src/consult/missing-details.ts'
import './more-details.css'

export function MoreDetails({ prompt, send }: { prompt: DetailPrompt; send: (s: string) => void }) {
  const [text, setText] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  const id = useId()
  const question = detailQuestion(prompt, text)
  const error = checkDetail(prompt, text)
  const valid = !!question && !error
  const retained = prompt.retain
  function commit() {
    if (valid) send(question)
  }
  return (
    <form
      className="ev-details"
      onSubmit={(e) => {
        e.preventDefault()
        commit()
      }}
    >
      {!!retained?.choices.length && (
        <div className="detail-choices" role="group" aria-label="補足の候補">
          {retained.choices.map(({ detail, label }) => {
            const selected = text === detail
            const Icon = selected ? Check : Plus
            return (
              <button
                key={label}
                type="button"
                aria-pressed={selected}
                onClick={() => setText(selected ? '' : detail)}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      )}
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
      {retained && valid && (
        <div className="detail-preview">
          <strong>補足した質問</strong>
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
        <button className="button primary" type="submit" disabled={!valid}>
          {retained ? '補足して続ける' : '続ける'}
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
