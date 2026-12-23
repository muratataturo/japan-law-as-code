import type { ReactNode } from 'react'
import { BookOpenText, ChevronDown, FileText, Info, ListChecks } from 'lucide-react'
import type { TradeGuide } from '../../src/router/trade.ts'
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
function Lines({ id, offset = 0 }: { id: TradeGuide; offset?: number }) {
  return (
    <dl className="trade-lines">
      {tradeSteps[id].slice(offset).map(([label, body]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{body}</dd>
        </div>
      ))}
    </dl>
  )
}
export function TradeBody({ id }: { id: TradeGuide }) {
  return (
    <>
      <Lines id={id} />
      {showNotice(id) && <Example />}
    </>
  )
}
export function TradeAnswer({
  topic,
  children,
  headed,
  compact,
}: {
  topic: Extract<Guide, { trade: true }>
  children: ReactNode
  headed: boolean
  compact: boolean
}) {
  const id = topic.id
  const [[first, lead], ...rest] = tradeSteps[id]
  const more = (
    <>
      <Lines id={id} offset={1} />
      {showNotice(id) && <Example />}
    </>
  )
  return (
    <article
      aria-label={topic.title}
      className={'trade-answer' + (compact ? ' trade-quick' : '')}
      data-guide={id}
    >
      {!headed && <h2>{topic.title}</h2>}
      <div className="trade-lead">
        <strong>{first}</strong>
        <span>{lead}</span>
      </div>
      {compact ? (
        <details className="trade-more">
          <summary>
            <ListChecks size={18} aria-hidden />
            <span>{rest.map(([t]) => t).join('・')}</span>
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
