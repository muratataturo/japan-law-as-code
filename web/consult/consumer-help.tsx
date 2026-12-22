import { useState } from 'react'
import { ShieldAlert } from 'lucide-react'
import { consumerHelp, type ConsumerKey } from '../../src/consult/consumer-guides.ts'
import './consumer-help.css'

export function StopPayment({ id }: { id: string }) {
  const heading =
    id === 'fraud-card'
      ? 'カード会社へすぐ連絡を'
      : id === 'fraud-account'
        ? '入力後の被害を防ぐには'
        : id === 'fraud-transfer' || id === 'fraud-wallet'
          ? '送金後はすぐに連絡を'
          : id === 'fraud-message'
            ? 'リンクを開かず確認を'
            : 'いったん操作を止めてください'
  return (
    <span className="payment-heading">
      <ShieldAlert aria-hidden="true" size={24} />
      {heading}
    </span>
  )
}
function StepsText({ body }: { body: string }) {
  return <>{body.split(/(#9110|110番|188)/).map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t))}</>
}
export function ConsumerHelp({ id }: { id: ConsumerKey }) {
  const { actions } = consumerHelp[id]
  const [active, setActive] = useState(0)
  // Payment method is only a presentation filter. No inferred fact is
  // added and the downloadable record always contains both alternatives.
  const filter = id === 'consumer-delivery'
  const labels = ['すべて', '銀行振込', 'カード等']
  return (
    <>
      {filter && (
        <fieldset className="shop-methods">
          <legend>支払い方法で絞り込む</legend>
          <div>
            {labels.map((label, i) => (
              <button key={label} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <ol className="consumer-help" aria-label="確認する順番">
        {actions
          .filter((_, i) => !filter || !active || !i || i === active || i === actions.length - 1)
          .map(([label, body], i) => (
            <li key={label}>
              <span aria-hidden="true">{i + 1}</span>
              <div>
                <b>{label}</b>
                <p>
                  <StepsText body={body} />
                </p>
              </div>
            </li>
          ))}
      </ol>
    </>
  )
}
