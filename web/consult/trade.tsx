import type { ReactNode } from 'react'
import { jobTiming, type JobTiming } from '../../src/consult/job-timing.ts'
import { CalendarClock, BookOpenText, ChevronDown, FileText, Info, ListChecks } from 'lucide-react'
import type { Notes } from '../../src/consult/step-guidance.ts'
import { tradeSteps, showNotice, noticeExample, exampleLabel } from '../../src/consult/trade-guides.ts'
import type { Guide } from '../../src/consult/guides.ts'
import { CopyButton } from '../ui.tsx'
import './trade.css'

function Example() {
  return (
    <details className="trade-notice">
      <summary>
        <FileText size={17} aria-hidden />
        <span>通知の記入例を見る</span>
        <ChevronDown size={16} aria-hidden />
      </summary>
      <div>
        <small>{exampleLabel}</small>
        <pre>{noticeExample}</pre>
        <CopyButton value={noticeExample} label="空欄のままコピー" />
        <small>宛先や契約内容は、ご自身の端末で記入してください。ここから通知は送られません。</small>
      </div>
    </details>
  )
}
type WithSteps = Extract<Guide, { trade: true }> | (Guide & Notes)
export function hasSteps(topic: Guide): topic is WithSteps {
  return 'trade' in topic || hasPoints(topic)
}
export function hasPoints(topic: Guide): topic is Guide & Notes {
  return 'steps' in topic && Array.isArray(topic.steps) && topic.steps.length >= 2
}
function steps(topic: WithSteps) {
  return 'trade' in topic ? tradeSteps[topic.id] : topic.steps
}
function Lines({ topic, offset = 0 }: { topic: WithSteps; offset?: number }) {
  return (
    <dl className="trade-lines">
      {steps(topic)
        .slice(offset)
        .map(([label, body]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{body}</dd>
          </div>
        ))}
    </dl>
  )
}
function Timing({ date: [purpose, period, start, caution] }: { date: JobTiming }) {
  return (
    <div role="group" aria-label={purpose} className="job-timing">
      <div>
        <CalendarClock size={17} aria-hidden />
        {purpose}
      </div>
      <strong>{period}</strong>
      <span>{start}</span>
      {caution && <small>{caution}</small>}
    </div>
  )
}
export function StepsBody({ topic }: { topic: WithSteps }) {
  const date = jobTiming(topic.id)
  return (
    <>
      {date && <Timing date={date} />}
      <Lines topic={topic} />
      {'trade' in topic && showNotice(topic.id) && <Example />}
    </>
  )
}
export function StepsAnswer({
  topic,
  children,
  headed,
  compact,
}: {
  topic: WithSteps
  children: ReactNode
  headed: boolean
  compact: boolean
}) {
  const id = topic.id
  const date = jobTiming(id)
  const [[first, lead], ...rest] = steps(topic)
  const more = (
    <>
      <Lines topic={topic} offset={date ? 0 : 1} />
      {'trade' in topic && showNotice(topic.id) && <Example />}
    </>
  )
  return (
    <article
      aria-label={topic.title}
      className={
        'trade-answer' +
        ('street' in topic ? ' street-answer' : 'employment' in topic ? ' record-answer' : '') +
        (compact ? ' trade-quick' : '')
      }
      data-guide={id}
    >
      {!headed && <h2>{topic.title}</h2>}
      {date ? (
        <Timing date={date} />
      ) : (
        <div className="trade-lead">
          <strong>{first}</strong>
          <span>{lead}</span>
        </div>
      )}
      {compact ? (
        <details className="trade-more">
          <summary>
            <ListChecks size={18} aria-hidden />
            <span>{date ? '条件と手続きの詳細' : rest.map(([t]) => t).join('・')}</span>
            <ChevronDown size={16} aria-hidden />
          </summary>
          {more}
        </details>
      ) : (
        more
      )}
      <div className="trade-limit">
        <Info size={15} aria-hidden />
        <span>{topic.limit}</span>
      </div>
      <details className="trade-evidence">
        <summary>
          <BookOpenText size={16} aria-hidden />
          <span>根拠を読む・保存する</span>
          <small>
            条文{topic.refs.length}項と資料{topic.sources.length}件
          </small>
          <ChevronDown size={16} aria-hidden />
        </summary>
        {children}
      </details>
    </article>
  )
}
