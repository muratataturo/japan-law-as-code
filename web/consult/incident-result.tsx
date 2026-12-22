import {
  ArrowRight,
  Clock3,
  ClipboardList,
  MapPin,
  Phone,
  ShieldCheck,
  HeartPulse,
  Package,
  Cone,
  ChevronDown,
  FileCheck2,
  Users,
} from 'lucide-react'
import { useId } from 'react'
import type { Decision, Facts } from '../../src/engine.ts'
import { certificateLimits, firstActions, incidentSources, reportContents } from '../../src/rules/incident.ts'
import { External } from '../ui.tsx'
import './incident-result.css'

export function IncidentActions() {
  const icons = [ShieldCheck, HeartPulse, Phone]
  return (
    <ol className="aid-actions" aria-label="事故直後の対応">
      {firstActions.map(([label, note], index) => {
        const Icon = icons[index]
        return (
          <li key={label}>
            <Icon size={19} aria-hidden="true" />
            <div>
              <strong>{label}</strong>
              {note}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function ReportList({ expanded = false }: { expanded?: boolean }) {
  const icons = [MapPin, Users, Cone, Package, ShieldCheck]
  return (
    <details className="aid-paper" open={expanded || undefined}>
      <summary>
        <ClipboardList size={18} aria-hidden="true" />
        <span>警察に伝える5項目</span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <dl>
        {reportContents.map(([item, note], i) => {
          const Icon = icons[i]
          return (
            <div key={item}>
              <dt>
                <Icon size={16} aria-hidden="true" />
                {item}
              </dt>
              <dd>{note}</dd>
            </div>
          )
        })}
      </dl>
      <small>確認のために通報を遅らせないでください。ここに個人情報を入力する必要はありません。</small>
    </details>
  )
}

function Periods({ selected }: { selected: Facts['accidentType'] }) {
  const title = useId()
  const rows = [
    ['property', '物件事故'],
    ['injury', '人身事故'],
  ] as const
  const max = Math.max(...Object.values(certificateLimits))
  return (
    <figure className="proof-period" aria-labelledby={title}>
      <figcaption id={title}>
        <Clock3 size={17} aria-hidden="true" />
        事故証明書の交付期間
      </figcaption>
      <div className="proof-track">
        {rows.map(([key, label]) => (
          <div key={key} data-active={selected === key} className="proof-band">
            <span>
              {label}
              {selected === key && <small>選択中</small>}
            </span>
            <div aria-hidden="true">
              <i style={{ width: (100 * certificateLimits[key]) / max + '%' }} />
            </div>
            <strong>
              {certificateLimits[key]}
              <small>年</small>
            </strong>
          </div>
        ))}
      </div>
      <p>
        事故の発生からこの年数を過ぎると、原則として交付されません。境目は事故地のセンターに確認してください。
      </p>
      <div className="proof-note">交付機関の運用です。保険請求や損害賠償の時効とは別です。</div>
      <External href={incidentSources.certificate.url}>自動車安全運転センターの案内</External>
    </figure>
  )
}

export function IncidentResult({
  id,
  facts,
  decision,
  change,
}: {
  id: string
  facts: Facts
  decision: Decision
  change: (id: string) => void
}) {
  if (!id.startsWith('crash')) return null
  if (id === 'crashreport')
    return (
      <div className="aid-result">
        {decision.status === 'calculated' && (
          <div className="aid-route">
            <span>
              <small>報告する人</small>
              {decision.values.crew ? 'その他の乗務員' : '運転者'}
            </span>
            <ArrowRight size={17} aria-hidden="true" />
            <span>
              <small>報告先</small>
              {decision.values.scene ? '現場の警察官' : '最寄りの警察署等の警察官'}
            </span>
          </div>
        )}
        <ReportList expanded />
      </div>
    )
  if (['crashyears', 'crashcert', 'crashnet'].includes(id)) {
    const follow =
      id === 'crashyears'
        ? ['crashcert', '申請できる人と届出を確認する']
        : ['crashyears', '事故からの経過期間を確認する']
    return (
      <div className="aid-result">
        {id === 'crashyears' ? (
          <Periods selected={facts.accidentType} />
        ) : (
          <div className="proof-office">
            <FileCheck2 size={20} aria-hidden="true" />
            <div>
              <strong>{id === 'crashnet' ? 'インターネットの個人申請' : '交通事故証明書の申請'}</strong>
              <span>
                {id === 'crashnet'
                  ? '送付先の住所は手元で照合してください。'
                  : '申請に使う書類と交付の方法を確認できます。'}
              </span>
              <External href={(id === 'crashnet' ? incidentSources.online : incidentSources.certificate).url}>
                交付機関の案内を開く
              </External>
            </div>
          </div>
        )}
        <button type="button" className="button soft ask-follow" onClick={() => change(follow[0])}>
          {follow[1]}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    )
  }
  return (
    <div className="aid-result">
      <ReportList />
    </div>
  )
}
