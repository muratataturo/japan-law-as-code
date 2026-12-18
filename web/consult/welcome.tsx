import {
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Landmark,
  ListFilter,
  LockKeyhole,
  Wallet,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { rules } from '../../src/registry.ts'
import { ConversationArt } from './art.tsx'

const samples = [
  { title: '休憩時間', text: '実働8時間1分。休憩は足りる？', icon: Clock3, tone: 'pine' },
  { title: '最低賃金', text: '東京で時給1,200円。最低賃金を満たす？', icon: Wallet, tone: 'umber' },
  { title: '所得税', text: '課税所得が500万円。所得税はいくら？', icon: Landmark, tone: 'blue' },
  {
    title: 'クーリング・オフ',
    text: '訪問販売でクーリングオフできる？',
    icon: CalendarDays,
    tone: 'berry',
  },
]
export function Welcome({
  question,
  edit,
  submit,
  pick,
}: {
  question: string
  edit: (s: string) => void
  submit: (s: string) => void
  pick: () => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [error, setError] = useState(false)
  const ready = question.trim().length > 0 && question.length <= 300
  function send() {
    if (!ready) {
      setError(true)
      ref.current?.focus()
      return
    }
    submit(question.trim())
  }
  return (
    <div className="ask-home">
      <ConversationArt />
      <h1>
        どんなことが<span>気になりますか？</span>
      </h1>
      <p className="ask-welcome">
        わかる範囲で書いてください。<span>足りない条件は一つずつお聞きします。</span>
      </p>
      <form
        className="ask-compose"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <textarea
          id="consult-input"
          rows={2}
          ref={ref}
          value={question}
          autoComplete="off"
          spellCheck={false}
          aria-label="相談したいこと"
          aria-invalid={error || undefined}
          aria-describedby="ask-privacy"
          placeholder="例　8時間働いて休憩45分。足りる？"
          onChange={(e) => {
            setError(false)
            edit(e.target.value)
          }}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing &&
              e.nativeEvent.keyCode !== 229
            ) {
              e.preventDefault()
              send()
            }
          }}
        />
        <div className="ask-compose-bottom">
          {error ? (
            <span id="ask-privacy" role="alert" className="ask-warning">
              {question.length > 300 ? '質問は300文字以内にしてください。' : '質問を入力してください。'}
            </span>
          ) : (
            <span id="ask-privacy">
              <LockKeyhole size={14} />
              個人情報は入力しないでください
            </span>
          )}
          <div>
            {question.length >= 240 && <small>{question.length}/300</small>}
            <button className="button primary" type="submit">
              質問する
              <ArrowUp size={17} />
            </button>
          </div>
        </div>
      </form>
      <div className="ask-sample-title">
        <h2>質問例から試す</h2>
        <button
          type="button"
          className="plain"
          onClick={() => {
            if (question.length > 300) send()
            else pick()
          }}
        >
          <ListFilter size={16} />
          {rules.length}のテーマから選ぶ
        </button>
      </div>
      <div className="ask-samples">
        {samples.map(({ icon: Icon, title, text, tone }) => (
          <button key={title} onClick={() => submit(text)} className={'sample-' + tone}>
            <i>
              <Icon size={19} />
            </i>
            <span>
              <b>{title}</b>
              {text}
            </span>
            <ArrowUpRight size={17} />
          </button>
        ))}
      </div>
      <p className="ask-local">
        入力はこのブラウザで処理します。相談文は保存されません。{' '}
        <a className="text-link" href="#results/consult">
          相談の検査記録
          <ArrowUpRight size={14} />
        </a>
      </p>
    </div>
  )
}
