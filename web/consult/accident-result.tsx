import {
  BookOpenText,
  CalendarDays,
  CircleCheck,
  ChevronDown,
  ClipboardList,
  Coins,
  FileText,
  Landmark,
  Milestone,
} from 'lucide-react'
import type { Decision, Facts, Rule } from '../../src/engine.ts'
import { claimOptions } from '../../src/rules/accident.ts'
import { yen } from '../../src/rules/tax.ts'
import { DecisionSteps, External, baseline } from '../ui.tsx'
import './accident-result.css'

function BenefitMoney({ facts, values }: { facts: Facts; values: Facts }) {
  if (typeof values.perDay !== 'number' || values.perDay === 0) return null
  const paid = Number(values.paid)
  return (
    <div className="injury-money">
      <div className="injury-money-head">
        <span>休業給付基礎日額</span>
        <b>{yen(Number(facts.dailyBasis))}</b>
      </div>
      <div className="injury-rate" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      <dl>
        <div>
          <dt>
            保険給付 <span>60%</span>
          </dt>
          <dd>{yen(Number(values.benefit))}</dd>
        </div>
        <div>
          <dt>
            特別支給金 <span>20%</span>
          </dt>
          <dd>{yen(Number(values.addition))}</dd>
        </div>
        <div>
          <dt>1日当たり</dt>
          <dd>{yen(values.perDay)}</dd>
        </div>
      </dl>
      {typeof values.subtotal === 'number' && (
        <div className="injury-total">
          <span>
            {yen(values.perDay)} × {paid}日
          </span>
          <strong>{yen(values.subtotal)}</strong>
        </div>
      )}
      <p>
        1円未満はそれぞれ切り捨てます。
        {facts.incident === 'commute' ? '初回の一部負担金を差し引く前の額です。' : ''}
      </p>
    </div>
  )
}

function BenefitPeriod({ facts, values }: { facts: Facts; values: Facts }) {
  const paid = Number(values.paid),
    wait = Number(values.waiting)
  const n = paid + wait
  // The compressed tail explicitly says which days it represents.
  const cells = Array.from({ length: Math.min(6, n) }, (_, i) => i + 1)
  return (
    <figure className="injury-summary">
      <figcaption>
        <CalendarDays />
        休業{n}日間の内訳
      </figcaption>
      <ol className="injury-days" aria-label="初日からの給付区分">
        {cells.map((k) => (
          <li key={k} data-first={k <= wait}>
            <span>{n > 6 && k === 6 ? '6〜' + n : k}日目</span>
            <b>{k <= wait ? '待期' : '給付'}</b>
          </li>
        ))}
      </ol>
      <div className="injury-caption">
        <span>
          待期 <b>{wait}日</b>
        </span>
        <span>
          給付の対象 <b>{paid}日分</b>
        </span>
      </div>
      {values.company !== 0 && (
        <p>
          待期の{wait}日分は会社が平均賃金の60％を補償します。
          {values.subtotal ? '下の合計には含めません。' : ''}
        </p>
      )}
      {paid > 0 && (
        <div className="injury-form">
          <FileText />
          <span>
            休業分は<strong>様式{facts.incident === 'commute' ? '第16号の6' : '第8号'}</strong>で労基署に請求
          </span>
        </div>
      )}
      <BenefitMoney facts={facts} values={values} />
    </figure>
  )
}

function Summary({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  if (d.status !== 'calculated') return null
  const v = d.values
  if (d.rule === 'accdays') return <BenefitPeriod facts={facts} values={v} />
  if (d.rule === 'accpay' && v.perDay !== 0)
    return (
      <figure className="injury-summary">
        <figcaption>
          <Coins />
          1日分をどう計算したか
        </figcaption>
        <BenefitMoney values={v} facts={facts} />
      </figure>
    )
  if (d.rule === 'accbase')
    return (
      <figure className="injury-summary">
        <figcaption>
          <Coins />
          基礎日額を求める手順
        </figcaption>
        <div className="injury-money">
          <dl>
            <div>
              <dt>
                {Number(facts.injuryMonth) - 3}〜{Number(facts.injuryMonth) - 1}月の賃金
              </dt>
              <dd>{yen(Number(facts.priorWages))}</dd>
            </div>
            <div>
              <dt>暦日数で割る</dt>
              <dd>÷ {v.calendarDays}日</dd>
            </div>
            <div>
              <dt>円未満切り上げ</dt>
              <dd>{yen(Number(v.rounded))}</dd>
            </div>
          </dl>
          {v.rounded !== v.basis && (
            <div className="injury-total">
              <span>最低保障適用後</span>
              <strong>{yen(Number(v.basis))}</strong>
            </div>
          )}
        </div>
      </figure>
    )
  if (d.rule === 'accmed')
    return (
      <figure className="injury-summary">
        <figcaption>
          <ClipboardList />
          病院の治療費を請求する流れ
        </figcaption>
        <ol className="injury-path">
          <li>
            <FileText />
            <div>
              <small>請求書</small>
              <b>様式{v.form}</b>
            </div>
          </li>
          <li>
            <Milestone />
            <div>
              <small>{v.direct ? '提出先' : '添付するもの'}</small>
              <b>{v.direct ? '受診した病院・診療所' : '領収書・医師の証明など'}</b>
            </div>
          </li>
          <li>
            <Landmark />
            <div>
              <small>{v.direct ? '病院を経由して提出' : '本人から提出'}</small>
              <b>所轄の労働基準監督署長</b>
            </div>
          </li>
        </ol>
      </figure>
    )
  if (d.rule === 'accclaim' && v.years === undefined)
    return (
      <figure className="injury-summary">
        <figcaption>
          <CalendarDays />
          給付ごとの起算点と時効
        </figcaption>
        <dl className="injury-claims">
          {Object.entries(v).map(([kind, years]) => {
            const [name, from] = claimOptions[kind as keyof typeof claimOptions]
            return (
              <div key={kind}>
                <dt>
                  {name}
                  <small>{from}から</small>
                </dt>
                <dd>{years}年</dd>
              </div>
            )
          })}
        </dl>
      </figure>
    )
  if (d.rule === 'accclaim')
    return (
      <figure className="injury-summary">
        <figcaption>
          <CalendarDays />
          請求時効の数え方
        </figcaption>
        <div className="injury-line">
          <span>
            <small>起算点</small>
            <b>{v.from}</b>
          </span>
          <strong>原則 {v.years}年</strong>
        </div>
      </figure>
    )
  return null
}

// Trace through the very same steps and links as the signed-off decision.
export function AccidentAnswer({
  rule,
  decision,
  facts,
  open,
}: {
  rule: Rule
  decision: Decision
  facts: Facts
  open: (id: string) => void
}) {
  const review = decision.status === 'review'
  const steps = decision.steps.length
  return (
    <>
      <Summary decision={decision} facts={facts} />
      <section className="injury-evidence" aria-label="判定の根拠">
        <details>
          <summary>
            <BookOpenText />
            <span>
              <b>{review ? '個別確認の理由と参考条文' : '判定の手順と根拠条文'}</b>
              <small>
                {steps}段階 ・ {baseline} 時点
              </small>
            </span>
            <ChevronDown />
          </summary>
          <DecisionSteps data={decision} open={open} />
        </details>
        {!!rule.reading?.length && (
          <details>
            <summary>
              <CircleCheck />
              <span>
                <b>公的資料で確認する</b>
                <small>{rule.reading.length}件の資料 ・ 外部サイト</small>
              </span>
              <ChevronDown />
            </summary>
            <div className="injury-sources">
              {rule.reading.map(({ title, url }) => (
                <External key={url} href={url}>
                  <span>
                    {title}
                    {url.endsWith('.pdf') ? '（PDF）' : ''}
                  </span>
                </External>
              ))}
            </div>
          </details>
        )}
      </section>
    </>
  )
}
