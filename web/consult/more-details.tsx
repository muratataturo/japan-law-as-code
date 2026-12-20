import { useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { missingDetails } from '../../src/consult/missing-details.ts'

type Prompt = NonNullable<ReturnType<typeof missingDetails>>
export function MoreDetails({ prompt, send }: { prompt: Prompt; send: (s: string) => void }) {
  const [text, setText] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  const valid = !!text.trim() && text.length <= 300 && !missingDetails(text)
  function commit() {
    if (valid) send(text.trim())
  }
  return (
    <form
      className="ev-details"
      onSubmit={(e) => {
        e.preventDefault()
        commit()
      }}
    >
      <label>
        {prompt.label}
        <textarea
          value={text}
          ref={box}
          rows={3}
          aria-invalid={text.length > 300}
          placeholder={'例　' + prompt.example}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              commit()
            }
          }}
        />
      </label>
      <div className="ev-box-bottom">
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
        <button className="button primary" type="submit" disabled={!valid}>
          続ける
          <ArrowRight size={15} />
        </button>
      </div>
      <span role="status">
        {text.length > 300
          ? '300文字以内で入力してください。'
          : text.trim() && !valid
            ? '具体的な条件や行為を補ってください。'
            : ''}
      </span>
    </form>
  )
}
