import { Check, CircleAlert, ArrowRight, ReceiptText, MonitorSmartphone } from 'lucide-react'
import type { Facts, Decision, Scalar } from '../../src/engine.ts'
import { guideLinks } from '../../src/consult/guides.ts'
import { External } from '../ui.tsx'
import './lecture-result.css'

const yen = (n: Scalar) => Number(n).toLocaleString('ja-JP') + '円'

export function LectureHeadline({ decision: d }: { decision: Decision }) {
  const { total, lectureFee, onlineFee, onlineTotal } = d.values
  if (d.rule !== 'lessonfee' || !onlineFee) return <>{d.headline}</>
  return (
    <span className="course-price-pair">
      <span>
        <small>会場</small>
        {yen(total ?? lectureFee)}
        <span className="course-sep">、</span>
      </span>
      <span>
        <small>オンライン</small>
        {yen(onlineTotal ?? onlineFee)}
      </span>
    </span>
  )
}

function Steps({ at, attention, labels }: { at: number; attention: boolean; labels: string[] }) {
  return (
    <ol className="course-checks">
      {labels.map((label, i) => (
        <li
          key={label}
          aria-current={i === at ? 'step' : undefined}
          data-stage={i < at ? 'done' : i === at && attention ? 'check' : 'later'}
        >
          <span>
            {i < at ? (
              <Check size={14} aria-label="確認済み" role="img" />
            ) : i === at && attention ? (
              <CircleAlert size={16} aria-label="要確認" role="img" />
            ) : (
              i + 1
            )}
          </span>
          {label}
        </li>
      ))}
    </ol>
  )
}

export function LectureResult({
  facts,
  decision: d,
  change,
}: {
  facts: Facts
  decision: Decision
  change: (id: string) => void
}) {
  const id = d.rule
  if (!['met', 'unmet', 'calculated', 'review'].includes(d.status)) return null
  if (id === 'lessonfee' && d.status === 'calculated') {
    const { lectureFee, renewalFee, total, onlineFee, onlineTotal, saving } = d.values
    const remote = facts.method === 'online'
    const parts = !!renewalFee
    const group = (
      { good: '優良', regular: '一般', first: '初回', violation: '違反' } as Record<string, string>
    )[facts.group]
    const holding = (
      { paper: '従来のみ', my: 'マイナのみ', both: '2枚持ち', only: '講習のみ' } as Record<string, string>
    )[facts.holding]
    return (
      <section className="course-result" aria-label="免許更新の料金内訳">
        <h3>
          <ReceiptText aria-hidden="true" size={18} />
          東京の通常更新
          <span>
            {group}・{holding}
          </span>
        </h3>
        {parts && (
          <table className="course-fees">
            <thead>
              <tr>
                <th scope="col">内訳</th>
                <th scope="col">{remote ? 'オンライン' : '会場'}</th>
                {!!onlineFee && <th scope="col">オンライン</th>}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">更新料</th>
                <td>{yen(renewalFee)}</td>
                {!!onlineFee && <td>{yen(renewalFee)}</td>}
              </tr>
              <tr>
                <th scope="row">講習料</th>
                <td>{yen(lectureFee)}</td>
                {!!onlineFee && <td>{yen(onlineFee)}</td>}
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">合計</th>
                <td>{yen(total)}</td>
                {!!onlineTotal && <td>{yen(onlineTotal)}</td>}
              </tr>
            </tfoot>
          </table>
        )}
        {!!saving && (
          <p className="course-difference">
            オンラインで<strong>{yen(saving)}</strong>安くなります。
          </p>
        )}
        {!parts && !saving && <p>講習料のみの表示です。更新料は含みません。</p>}
        <div className="course-more">
          <External href={guideLinks.tokyoFee.url}>警視庁の料金表</External>
          {!!saving && (
            <button onClick={() => change('lessonready')}>
              同じ区分で受講条件を確認
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </section>
    )
  }
  if (id === 'lessonready') {
    const met = d.status === 'met'
    const where = met ? 4 : Math.max(0, Math.min(3, d.steps.length - 1))
    return (
      <section className="course-result" aria-label="オンライン講習を受ける前の確認">
        <h3>
          <MonitorSmartphone size={18} aria-hidden="true" />
          受講までの準備
        </h3>
        <Steps at={where} attention={!met} labels={['対象区分', '更新時期', '事前連携', '証明書']} />
        {met && <p>スマートフォンか、ICカードリーダーとカメラのあるパソコンを用意してください。</p>}
        <div className="course-more">
          <External href={guideLinks.courseNpa.url}>警察庁の受講案内（PDF）</External>
        </div>
      </section>
    )
  }
  if (id === 'lessonafter' && d.status === 'met') {
    return (
      <section className="course-result" aria-label="受講から免許更新まで">
        <h3>次は窓口で手続</h3>
        <Steps at={1} attention={false} labels={['講習完了', '適性検査など', '免許更新']} />
        <div className="course-more">
          <External href={guideLinks.renewOffice.url}>住所地の警察を探す</External>
        </div>
      </section>
    )
  }
  return null
}
