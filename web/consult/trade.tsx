import { PermitPicture } from './international.tsx'
import { dailyLimits, dailyMinimum, previousLimitHeading } from '../../src/consult/job-guides.ts'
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
function Lines({ rows }: { rows: Notes['steps'] }) {
  return (
    <dl className="trade-lines">
      {rows.map(([label, body]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{body}</dd>
        </div>
      ))}
    </dl>
  )
}
function DailyLimits() {
  return (
    <div className="daily-rates">
      <table>
        <caption>離職時の年齢別に見る上限と共通の下限</caption>
        <thead>
          <tr>
            <th scope="col">離職時</th>
            <th scope="col">改定前</th>
            <th scope="col">改定後</th>
          </tr>
        </thead>
        <tbody>
          {dailyLimits.map(([age, old, now]) => (
            <tr key={age}>
              <th scope="row">{age}</th>
              <td>{old}</td>
              <td>{now}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">共通下限</th>
            {dailyMinimum.map((value) => (
              <td key={value}>{value}</td>
            ))}
          </tr>
        </tfoot>
      </table>
      <p>
        給付の対象日が<strong>2026年8月1日以降</strong>なら、改定後の額を見ます。
      </p>
    </div>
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
      <Lines rows={steps(topic)} />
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
  const rates = id === 'job-daily-limits'
  const [[first, lead], ...rest] = steps(topic)
  // The age table already covers the previous rates and the switch date.
  const details = rates ? rest.filter(([title]) => title !== previousLimitHeading) : rest
  const more = (
    <>
      <Lines rows={date ? steps(topic) : details} />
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
      {id === 'idp-picture' && <PermitPicture />}
      {rates ? (
        <DailyLimits />
      ) : date ? (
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
            <span>{date ? '条件と手続きの詳細' : details.map(([t]) => t).join('・')}</span>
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
