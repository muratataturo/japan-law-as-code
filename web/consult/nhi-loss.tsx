import { ArrowRight, CalendarRange, FileCheck2, Wallet, Info, CheckCircle2 } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { lossIds } from '../../src/router/nhi-loss.ts'
import { isComplete, type Plan } from '../../src/consult/plan/index.ts'
import { progress } from '../../src/consult/dialog.ts'
import { getRule } from '../../src/registry.ts'
import { lossIncomeText } from '../../src/rules/nhi-loss.ts'
import { yen } from '../../src/rules/tax.ts'
import { dayAfter, displayDate, ym } from '../../src/rules/dates.ts'
import { metricValue } from '../measurements.ts'
import './nhi-loss.css'

type Props = { decision: Decision; facts: Facts }
const choices = [
  ['nhiloss', '軽減対象', FileCheck2],
  ['nhispan', '期間', CalendarRange],
  ['nhiincome', '所得', Wallet],
] as const

export function LossNext({ choose, ask }: { choose: (id: string) => void; ask: (q: string) => void }) {
  return (
    <section className="visit-box visit-next nl" aria-label="離職軽減を条件から確認">
      <div className="visit-kicker">離職後の国保料を調べる</div>
      <div className="visit-trio">
        {choices.map(([id, label, Icon]) => (
          <button key={id} type="button" onClick={() => choose(id)}>
            <Icon aria-hidden size={18} />
            <strong>{label}</strong>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="visit-all"
        onClick={() =>
          ask('国保料について、退職による軽減対象か、対象期間、読み替え後の給与所得をまとめて確認したい。')
        }
      >
        3項目をまとめて確認
        <ArrowRight aria-hidden size={17} />
      </button>
      <span className="nl-note">「12. 離職理由」の2桁が手がかりです。個人番号や書類の画像は不要です。</span>
    </section>
  )
}

export function LossNotice({ plan }: { plan: Plan }) {
  const items = plan.items.filter((p) => lossIds.has(p.session.rule.id))
  if (items.length < 2) return null
  const check = items.find((p) => p.session.rule.id === 'nhiloss')
  const s = check && isComplete(check) ? progress(check.session).decision.status : undefined
  if (!items.some(isComplete)) return null
  const denied = s === 'unmet',
    pending = s !== 'met'
  const Icon = pending ? Info : CheckCircle2
  return (
    <aside className={'nl-alert' + (denied ? ' nl-exception' : '')} aria-label="離職による軽減の見方">
      <Icon size={19} aria-hidden />
      <div>
        <strong>
          {denied
            ? 'この条件では離職軽減の対象外です'
            : s === 'review'
              ? '離職軽減の適用には個別確認が必要です'
              : pending
                ? '離職軽減の適用は未確認です'
                : '離職理由と加入先の条件に該当します'}
        </strong>
        <p>
          {pending
            ? '期間と給与所得の試算は、要件を満たすと仮定した参考値です。実際の減額を示すものではありません。'
            : '実際の適用には届出が必要です。期間のうち、国保に加入した月分が対象です。'}
        </p>
      </div>
    </aside>
  )
}
function Paper({ decision: d, facts: f }: Props) {
  const fields = getRule('nhiloss')!.fields
  const active = getRule('nhiloss')!.inactive?.(f) ?? []
  const names: Record<string, string> = {
    lossPaper: '書類',
    lossAge: '離職時',
    lossCode: '離職理由',
    lossCover: '加入先',
  }
  return (
    <section className="visit-box nl" aria-label="国保の軽減条件の照合">
      <div className="visit-kicker">
        <FileCheck2 size={18} aria-hidden />
        離職理由の確認
      </div>
      <dl className="nl-data">
        {Object.keys(names)
          .filter((k) => Object.hasOwn(f, k) && !active.includes(k))
          .map((k) => {
            const field = fields[k]
            const value = field.type === 'choice' ? field.choices[f[k]] : k === 'lossAge' ? f[k] + '歳' : f[k]
            return (
              <div key={k}>
                <dt>{names[k]}</dt>
                <dd>{k === 'lossCode' ? <span className="nl-code">{value}</span> : value}</dd>
              </div>
            )
          })}
      </dl>
      <div className="nl-rule">
        {d.status === 'review'
          ? '市区町村・ハローワークに確認'
          : metricValue(d.rule, 'group', d.values.group)}
      </div>
      <details>
        <summary>対象となる離職理由の一覧</summary>
        <div className="nl-reasons">
          <p>
            特定受給資格者 <b>11・12・21・22・31・32</b>
          </p>
          <p>
            特定理由離職者 <b>23・33・34</b>
          </p>
        </div>
        <p className="nl-note">
          数字は受給資格者証か通知の「12.
          離職理由」にあります。欄番号の12と、そこに記載された理由を区別してください。「特」は特例受給資格者の表示です。
        </p>
      </details>
    </section>
  )
}
function LossYear({ year, count }: { year: number; count: number }) {
  return (
    <div className="nl-year">
      <div>
        <b>{year}年度</b>
        <span>{count}か月分</span>
      </div>
      <ol aria-label={year + '年度の対象月'}>
        {Array.from({ length: 12 }, (_, i) => {
          const month = ((i + 3) % 12) + 1,
            enabled = i >= 12 - count
          return (
            <li
              key={month}
              className={enabled ? 'nl-on' : ''}
              aria-label={month + '月 ' + (enabled ? '期間内' : '開始前')}
            >
              {month}
              <span>月</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
function Span({ decision: d, facts: f }: Props) {
  const day = String(f.lossDay),
    next = dayAfter(day),
    year = Number(String(d.values.until).slice(0, 4)) - 2
  return (
    <section className="visit-box nl" aria-label="離職日の翌日と2年度の対象月">
      <div className="visit-kicker">
        <CalendarRange aria-hidden size={18} />
        軽減の要件を満たす場合
      </div>
      <div className="nl-period">
        <div>
          <span>離職日</span>
          <strong>{displayDate(day)}</strong>
        </div>
        <ArrowRight size={17} aria-hidden />
        <div>
          <span>翌日</span>
          <strong>{displayDate(next)}</strong>
        </div>
      </div>
      <LossYear year={year} count={Number(d.values.months) - 12} />
      <LossYear year={year + 1} count={12} />
      <div className="nl-rule">
        <span>
          {ym(String(d.values.from))} 〜 {ym(String(d.values.until))}
        </span>
        <b>最長{d.values.months}か月</b>
      </div>
      <p className="nl-note">
        濃い色は軽減を受けられる可能性のある月です。最長期間のうち、国保に加入した月分だけを確認します。
      </p>
    </section>
  )
}
function Base({ decision: d, facts: f }: Props) {
  const salary = Number(d.values.salary)
  return (
    <section className="visit-box nl" aria-label="対象者本人の給与所得の読み替え">
      <div className="visit-kicker">
        <Wallet size={18} aria-hidden />
        軽減の要件を満たす場合
      </div>
      <dl className="nl-data">
        {f.lossBasis === 'gross' && (
          <div>
            <dt>2025年の給与収入</dt>
            <dd>{yen(Number(f.lossWage))}</dd>
          </div>
        )}
        <div>
          <dt>前年の給与所得</dt>
          <dd>{yen(salary)}</dd>
        </div>
      </dl>
      {salary > 0 && (
        <div className="nl-comparison">
          <span aria-hidden />
          <div>
            <b>30% 分</b>
            <span>読み替えで除く70%分</span>
          </div>
        </div>
      )}
      <div className="nl-rule">
        <span>給与所得 × 30%</span>
        <b>{lossIncomeText(salary)}</b>
      </div>
      <p className="nl-note">
        このうち30%として扱うのは本人の給与所得だけです。保険料の年額や還付額は市区町村の通知で確認してください。
      </p>
    </section>
  )
}
export function LossResult(p: Props) {
  if (p.decision.rule === 'nhiloss') return <Paper {...p} />
  if (p.decision.status !== 'calculated') return null
  return p.decision.rule === 'nhispan' ? <Span {...p} /> : <Base {...p} />
}
