import type { TopicTarget } from './topic-navigation.tsx'
import type { ReactNode } from 'react'
import { BookOpen, ChevronDown, Scale } from 'lucide-react'
import { NightHours } from './night-hours.tsx'
import { overview } from '../../src/consult/plan/overview.ts'
import { asOf } from '../../src/source.ts'
import { External } from '../ui.tsx'
import './overview.css'

// Emphasis only. Keep the exact words, comparators and units of the reviewed text.
const magnitude =
  /((?:[0-9][0-9,]*(?:\.[0-9]+)?(?:(?:億(?:[0-9,]+万)?|万)(?:[0-9][0-9,]*(?=円))?)?(?:円|日間?|か月|箇月|時間|労働日|週間|週|年(?!度)|分の[0-9]+|分|歳|割|人|倍|回|%|％|m|cm)(?:以上|以下|以内|未満|超|まで)?|翌月末日|努力義務))/g
function Principle({ text }: { text: string }) {
  return <p>{text.split(magnitude).map((part, n) => (n % 2 ? <strong key={n}>{part}</strong> : part))}</p>
}
type Open = (key: string) => void

export function TopicNote({
  id,
  open,
  index,
  target,
  children,
  related,
  question,
}: {
  id: string
  open: Open
  index?: number
  target?: TopicTarget
  children?: ReactNode
  related?: ReactNode
  question?: string
}) {
  const info = overview(id)
  const Heading = index === undefined ? 'h2' : 'h3'
  return (
    <div
      data-overview={id}
      className="topic-note"
      id={target?.id}
      data-tone={target?.tone}
      data-destination={target?.selected || undefined}
      tabIndex={target ? -1 : undefined}
      role={target ? 'group' : undefined}
      aria-label={target ? info.name + 'の要点' : undefined}
    >
      <Heading>
        {index !== undefined && (
          <span aria-hidden className="plan-no">
            {index + 1}
          </span>
        )}
        {info.name}
      </Heading>
      {id === 'premium' && question && <NightHours question={question} />}
      <Principle text={info.summary} />
      <details className="note-sources">
        <summary aria-label={info.name + 'の根拠'}>
          根拠
          <ChevronDown size={13} />
        </summary>
        <div className="topic-links">
          {info.refs.map((c) => (
            <button
              className="plain"
              type="button"
              key={c.key}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true })
                open(c.key)
              }}
            >
              <Scale size={13} />
              {c.label}
            </button>
          ))}
          {info.guides.map((s) => (
            <External key={s.url} href={s.url}>
              {s.title}
            </External>
          ))}
        </div>
        {related}
      </details>
      {children}
    </div>
  )
}

export function Overview({
  ids,
  expanded,
  open,
  related,
  question,
}: {
  ids: string[]
  expanded: boolean
  open: Open
  related?: ReactNode
  question?: string
}) {
  return (
    <details className="topic-overview" open={expanded}>
      <summary>
        <span>
          <BookOpen size={16} />
          {ids.length === 1 ? '制度の要点と根拠' : 'テーマごとの要点と根拠'}
        </span>
        <ChevronDown size={16} />
      </summary>
      <div className="topic-notes">
        {ids.map((id) => (
          <TopicNote
            key={id}
            id={id}
            question={question}
            open={open}
            related={ids.length === 1 ? related : undefined}
          />
        ))}
        <p className="topic-date">
          {asOf.replaceAll('-', '.')} 時点の原則です。
          {ids.length === 1
            ? '続けて回答すると、個別の条件を確認できます。'
            : '個別の条件や例外は各テーマを開いて確認してください。'}
        </p>
      </div>
    </details>
  )
}
