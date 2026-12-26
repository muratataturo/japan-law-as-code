import {
  CalendarClock,
  CheckCircle2,
  ShieldAlert,
  FileCode2,
  Printer,
  MailCheck,
  MonitorCheck,
} from 'lucide-react'
import { guideLinks, type Guide } from '../../src/consult/guides.ts'
import { External } from '../ui.tsx'
import './portal.css'

export function hasServiceUpdate(topic: Guide) {
  return topic.sources.includes('digitalStatus') || ('portal' in topic && topic.id.endsWith('-application'))
}

export function ServiceEvidence({ topic }: { topic: Guide }) {
  const expense = topic.id === 'portal-expense'
  const first = expense ? 'XMLを添付して送信' : '送信した後に確認'
  const second = expense ? '画面・PDFを印刷' : '送信直後に確認'
  const A = expense ? FileCode2 : MailCheck
  const B = expense ? Printer : MonitorCheck
  const [a, b] = topic.answer.split('\n')
  return (
    <dl className="service-proof">
      <div>
        <dt>
          <A size={18} aria-hidden />
          {first}
        </dt>
        <dd>{a}</dd>
      </div>
      <div>
        <dt>
          <B size={18} aria-hidden />
          {second}
        </dt>
        <dd>{b}</dd>
      </div>
    </dl>
  )
}

export function ServiceUpdate({ topic }: { topic: Guide }) {
  const [current, more] = topic.answer.split('\n')
  const local = topic.id.endsWith('-application')
  const source = guideLinks[local || topic.id === 'portal-insurance' ? topic.sources[0] : 'digitalStatus']
  const available = topic.id === 'portal-info' || topic.id === 'portal-insurance'
  const contact = topic.id === 'portal-contact'
  const Icon = available ? CheckCircle2 : contact ? ShieldAlert : CalendarClock
  return (
    <div className="service-details">
      <aside
        className={'service-update' + (available ? ' is-available' : '')}
        aria-label={'公表時点の案内　' + topic.title}
      >
        <div>
          <Icon size={17} aria-hidden />
          <strong>{available ? '利用できる機能' : contact ? '不審な連絡に注意' : '臨時の受付情報'}</strong>
        </div>
        <p>{current}</p>
        <External href={source.url}>{local ? '自治体の案内を確認' : 'デジタル庁の発表を確認'}</External>
      </aside>
      {more && <p className="service-follow">{more}</p>}
    </div>
  )
}
