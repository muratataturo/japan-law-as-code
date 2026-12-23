import { recordTaxQuestion, enrollmentGuides } from '../../src/router/enrollment.ts'
import { SourceReview } from './source-review.tsx'
import { ArrowRight, ChevronDown, Calculator, Info, Pencil, Scale } from 'lucide-react'
import { salaryBreakdown } from '../../src/consult/salary/model.ts'
import { sources, type SourceKey } from '../../src/consult/salary/sources.ts'
import { estimate, type Estimate } from '../../src/consult/salary/tax.ts'
import { yen } from '../../src/rules/tax.ts'
import { decide } from '../../src/registry.ts'
import type { Dialog } from '../../src/consult/dialog.ts'
import { External, github, number } from '../ui.tsx'
import { comparePay } from '../../src/consult/plan/pay-comparison.ts'
import { ProposePair, CompareForm, PayPanel, type PairControl, type PairOffer } from './pay-comparison.tsx'
import { References } from './references.tsx'

function SourceList({ ids }: { ids: SourceKey[] }) {
  return (
    <div className="tax-sources">
      {ids.map((id) => (
        <External key={id} href={sources[id].url}>
          {sources[id].title}
        </External>
      ))}
    </div>
  )
}

export function SalaryHelp({ field }: { field: string }) {
  const ids: SourceKey[] =
    field === 'locality'
      ? ['local', 'credits', 'table']
      : field === 'insurance'
        ? ['insurance']
        : ['pay', 'basic', 'exception', 'income']
  return <SourceList ids={ids} />
}

export function SalaryStart({
  session,
  preview,
  offer,
}: {
  offer?: PairOffer
  session: Dialog
  preview?: () => void
}) {
  const { insurance } = session.facts
  const linked =
    typeof insurance !== 'number' &&
    recordTaxQuestion(session.question.normalize('NFKC').replace(/\s/g, '')) &&
    enrollmentGuides(session.question).size > 0
  return (
    <div className="salary-start">
      <p>所得税と復興特別所得税は2026年分、住民税と森林環境税は翌年度分を試算します。</p>
      {offer && (
        <>
          <ProposePair offer={offer} />
          <p className="pay-alternate">1つの年収で試す場合</p>
        </>
      )}
      {linked && (
        <p className="salary-premium-note">
          加入記録だけから控除額は分かりません。この年に実際に支払った額や、給与から差し引かれた額を確認してください。重複して数えないようにします。
        </p>
      )}
      {preview && !linked && (
        <div className="salary-fast">
          <div>
            <strong>
              <Calculator size={17} /> すぐに内訳を見る
            </strong>
            <p>
              給与のみ・扶養なし・東京都台東区の例。
              {typeof insurance === 'number'
                ? '社会保険料控除は' + yen(insurance) + 'です。'
                : '社会保険料控除を0円と仮定します。'}
            </p>
          </div>
          <button type="button" className="button primary" onClick={preview}>
            この例で試算する
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

function totalRate(n: number, gross: number) {
  return gross ? ((100 * n) / gross).toFixed(1) + '%' : '—'
}

function TaxShare({ t }: { t: Estimate }) {
  if (!t.local || !t.gross || t.remainder < 0) return null
  const parts = [
    ['税金', t.total],
    ['社会保険料', t.insurance],
    ['差引額', t.remainder],
  ] as const
  return (
    <div className="tax-share">
      <div aria-hidden className="tax-line">
        {parts.map(([name, n]) => (
          <i key={name} style={{ width: (n * 100) / t.gross + '%' }} />
        ))}
      </div>
      <div className="tax-keys">
        {parts.map(([name, n]) => (
          <span key={name}>
            {name} {totalRate(n, t.gross)}
          </span>
        ))}
      </div>
    </div>
  )
}

function Line({ name, amount, info }: { name: string; amount?: number; info: string }) {
  return (
    <div className="tax-entry">
      <dt>{name}</dt>
      <dd>{amount === undefined ? <span>保留</span> : yen(amount)}</dd>
      <dd>{info}</dd>
    </div>
  )
}

function InsuranceTable({ t }: { t: Estimate }) {
  if (!t.local || t.gross === 0) return null
  const values = [
    ...new Set([
      t.insurance,
      0,
      ...(t.gross < 8_000_000 ? [300000, 500000, 750000] : [1000000, 1500000, 2000000]),
    ]),
  ]
    .filter((n) => n <= t.gross)
    .sort((a, b) => a - b)
  if (values.length < 2) return null
  return (
    <details className="tax-fold">
      <summary>
        社会保険料を変えて比べる
        <ChevronDown size={17} />
      </summary>
      <p>年収と他の条件を固定した場合の例です。保険料の額自体は推計していません。</p>
      <table aria-label="社会保険料控除による税額の違い">
        <thead>
          <tr>
            <th>保険料控除</th>
            <th>4税の合計</th>
          </tr>
        </thead>
        <tbody>
          {values.map((amount) => {
            const other = estimate(t.gross, amount, 'taito')
            return (
              <tr key={amount} className={amount === t.insurance ? 'current' : ''}>
                <th scope="row">
                  {amount === t.insurance && <small>今回</small>}
                  {yen(amount)}
                </th>
                <td>{other.total === undefined ? '地域分は保留' : yen(other.total)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </details>
  )
}

export function SalaryResult({
  session,
  edit,
  open,
  national,
  comparison,
}: {
  comparison?: PairControl
  session: Dialog
  edit: (key: string) => void
  open: (key: string) => void
  national: (amount: number) => void
}) {
  const t = salaryBreakdown(session.facts)
  if (!t) return null
  const data = comparison?.gross === undefined ? undefined : comparePay(session.facts, comparison.gross)
  const local = t.local
  const decision = decide('income', { taxable: t.taxable, applicability: 'standard' })
  return (
    <div className="salary-result">
      {data && <PayPanel data={data} control={comparison} edit={edit} />}
      {comparison && data && <CompareForm facts={session.facts} control={comparison} />}
      {data && <h3 className="pay-original">最初の年収の内訳</h3>}
      <div className="tax-total">
        <div className="tax-kicker">
          <span>
            {session.facts.profile === 'example' ? '試算例' : '試算'}　
            {local ? '4税の合計' : '所得税と復興特別所得税の小計'}
          </span>
          <small>給与年収 {yen(t.gross)}</small>
        </div>
        <h2 tabIndex={-1} data-ask-focus={!data || undefined}>
          <span className="sr-only">{local ? '4税の合計' : '2税の小計'}</span>
          {number(t.total ?? t.national)}
          <span> 円</span>
        </h2>
        <TaxShare t={t} />
      </div>
      <div className="tax-assumptions">
        <span>
          給与のみ・扶養なし{local ? '・台東区の例' : ''}。社会保険料控除{yen(t.insurance)}
          {t.insurance ? 'です。' : 'の仮定です。'}
        </span>
        <div>
          <button className="plain" onClick={() => edit('gross')}>
            <Pencil size={13} />
            年収を変更
          </button>
          <button className="plain" onClick={() => edit('insurance')}>
            <Pencil size={13} />
            控除額を変更
          </button>
        </div>
      </div>
      <section className="tax-series" aria-label="税金の内訳">
        <h3>
          2026年分<span>給与にかかる国税</span>
        </h3>
        <dl>
          <Line name="所得税" amount={t.income} info={'課税所得' + yen(t.base) + 'に累進税率を適用'} />
          <Line name="復興特別所得税" amount={t.surtax} info="所得税額の2.1%" />
        </dl>
        <h3>
          2027年度分<span>{local ? '東京都台東区の例' : '地域の税額は保留'}</span>
        </h3>
        <dl>
          <Line
            name="住民税"
            amount={local?.residence}
            info={
              local
                ? '特別区民税' + yen(local.ward) + ' ＋ 都民税' + yen(local.metro)
                : '自治体によって金額が変わります'
            }
          />
          <Line name="森林環境税" amount={local?.forest} info="住民税と一緒に徴収する国税" />
        </dl>
        {!local && <div className="tax-alert">{t.pending}4税の合計は表示していません。</div>}
        <button type="button" className="plain" onClick={() => edit('locality')}>
          <Pencil size={13} />
          地域の条件を変更
        </button>
      </section>
      {t.local && (
        <div className="tax-balance">
          <div>
            <b>年間の差引額の例</b>
            <strong>{yen(t.remainder)}</strong>
          </div>
          <p>
            給与年収 − 4税 − 社会保険料{yen(t.insurance)}
            。2026年の給与に対応する税を引いた参考額です。実際の天引き時期とはずれます。
          </p>
        </div>
      )}
      <p className="tax-notice">
        <Info size={16} />
        <span>
          源泉徴収との精算前の試算です。社会保険料は入力額を使い、保険料自体は計算していません。
          {t.filingThreshold && (
            <>
              年間の給与収入が2,000万円を超える場合は
              <External href={sources.filing.url}>確定申告の対象</External>です。
            </>
          )}
        </span>
      </p>
      {comparison && !data && <CompareForm facts={session.facts} control={comparison} />}
      <InsuranceTable t={t} />
      <details className="tax-fold">
        <summary>
          計算手順と根拠を確認
          <ChevronDown size={17} />
        </summary>
        <ol className="tax-flow">
          {t.steps.map((s, i) => (
            <li key={s.label}>
              <span>{i + 1}</span>
              <div>
                <h4>{s.label}</h4>
                <p>{s.detail}</p>
                <SourceList ids={s.sources} />
              </div>
            </li>
          ))}
        </ol>
        {t.local && <SourceReview />}
        <References ids={decision.refs} mode="result" open={open} />
        <button type="button" className="button soft" onClick={() => national(t.taxable)}>
          <Scale size={16} />
          所得税の税率別計算とログ
          <ArrowRight size={15} />
        </button>
        <div className="actions">
          <a className="text-link" href="#results/proofs/salary">
            給与の計算をLeanで確認 <ArrowRight size={14} />
          </a>
          <External href={github('docs/salary.md')}>給与試算の範囲と再現手順</External>
        </div>
      </details>
    </div>
  )
}
