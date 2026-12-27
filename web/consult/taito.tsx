import { CalendarDays, ChevronDown, ChartNoAxesCombined, UsersRound } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { feeRates } from '../../src/rules/taito.ts'
import { yen } from '../../src/rules/tax.ts'
import './taito.css'

type Props = { facts: Facts; decision: Decision }
const paint = ['#007962', '#365987', '#96550c', '#814e87']
const payKeys = ['payMedical', 'paySenior', 'payCare', 'payChild']

function Distribution({ amounts }: { amounts: number[] }) {
  const sum = amounts.reduce((a, b) => a + b)
  return (
    <div className="tf-meter" aria-hidden>
      {amounts.map((amount, i) => (
        <span key={i} style={{ width: (100 * amount) / sum + '%', backgroundColor: paint[i] }} />
      ))}
    </div>
  )
}
function Charge({ i, v, amount }: { i: number; v: Facts; amount: number }) {
  const row = feeRates[i],
    care = row.id === 'care',
    support = row.id === 'child'
  const base = Number(v[care ? 'careBase' : 'base'])
  const people = care ? Number(v.careCount) : support ? Number(v.pop) - Number(v.kids) : Number(v.pop)
  const share = Number(v[row.id + 'Share'])
  const fixed = Number(v[row.id + 'Flat'])
  const capped = share + fixed >= row.cap
  return (
    <details className="tf-line">
      <summary>
        <span className="tf-label">
          <i aria-hidden style={{ backgroundColor: paint[i] }} />
          {row.label}
        </span>
        <span className="tf-part">
          {capped && <small>上限</small>}
          <b>{yen(amount)}</b>
          <ChevronDown size={16} aria-hidden />
        </span>
      </summary>
      <div className="tf-calc">
        <dl>
          <div>
            <dt>
              所得割{' '}
              <small>
                {yen(base)} × {(row.rate / 100).toFixed(2)}%
              </small>
            </dt>
            <dd>{yen(share)}</dd>
          </div>
          <div>
            <dt>
              均等割{' '}
              <small>
                {people}人分{fixed < row.flat * people ? '・軽減後' : ''}
              </small>
            </dt>
            <dd>{yen(fixed)}</dd>
          </div>
          {share + fixed > row.cap && (
            <div>
              <dt>上限超過分</dt>
              <dd>− {yen(share + fixed - row.cap)}</dd>
            </div>
          )}
          <div>
            <dt>
              年額 <small>上限 {yen(row.cap)}</small>
            </dt>
            <dd>{yen(amount)}</dd>
          </div>
        </dl>
        {care ? (
          <div>40～64歳の人が対象です。65歳以上の介護保険料は別に確認します。</div>
        ) : support ? (
          <div>子どもの均等割は全額軽減です。子どものいない世帯も大人の分はかかります。</div>
        ) : Number(v.small) > 0 ? (
          <div>未就学児{String(v.small)}人の均等割を、所得による軽減の適用後にさらに半額にしています。</div>
        ) : null}
      </div>
    </details>
  )
}
function Income({ v }: { v: Facts }) {
  return (
    <details className="tf-line tf-income">
      <summary>
        <span className="tf-label">
          <UsersRound size={17} aria-hidden />
          計算に使った所得
        </span>
        <span className="tf-part">
          <b>{yen(Number(v.base))}</b>
          <ChevronDown size={16} aria-hidden />
        </span>
      </summary>
      <div className="tf-calc">
        <dl>
          {['head', 'mate']
            .filter((k) => v[k + 'Income'] !== undefined)
            .map((k) => (
              <div key={k}>
                <dt>
                  {k === 'head' ? '世帯主' : 'もう1人'}
                  <small>前年所得 {yen(Number(v[k + 'Income']))}</small>
                </dt>
                <dd>{yen(Number(v[k + 'Base']))}</dd>
              </div>
            ))}
          <div>
            <dt>基礎控除後の合計</dt>
            <dd>{yen(Number(v.base))}</dd>
          </div>
        </dl>
        <div>2025年の所得から個人ごとに控除します。介護分に使うのは{yen(Number(v.careBase))}です。</div>
      </div>
    </details>
  )
}
export function TaitoResult({ decision: d, facts: f }: Props) {
  const v = d.values
  const full = d.rule === 'taitofee'
  const costs = feeRates.map(({ id }, i) => Number(full ? v[id] : f[payKeys[i]]))
  return (
    <section className="visit-box tf" aria-label="台東区の国保料の内訳">
      <div className="tf-top">
        <span className="visit-kicker">
          <ChartNoAxesCombined size={17} aria-hidden />
          2026年度の内訳
        </span>
        {full && <b>世帯 {String(v.pop)}人</b>}
      </div>
      <Distribution amounts={costs} />
      <div className="tf-parts">
        {feeRates.map((row, i) =>
          full ? (
            <Charge key={row.id} i={i} amount={costs[i]} v={v} />
          ) : (
            <div key={row.id} className="tf-static">
              <span className="tf-label">
                <i aria-hidden style={{ backgroundColor: paint[i] }} />
                {row.label}
              </span>
              <b>{yen(costs[i])}</b>
            </div>
          ),
        )}
        <div className="tf-total">
          <span>年額合計</span>
          <b>{yen(Number(v.annual))}</b>
        </div>
      </div>
      {full && (
        <>
          <div className="tf-note">
            {v.level ? '所得に応じて均等割を' + v.level + '割軽減' : '所得による均等割の軽減なし'}
            {v.small ? '・未就学児' + v.small + '人' : ''}
          </div>
          <Income v={v} />
        </>
      )}
      <div className="tf-period">
        <div className="tf-label">
          <CalendarDays size={17} aria-hidden />
          普通徴収で10回に分けると
        </div>
        <div className="tf-split">
          <span>
            初回<b>{yen(Number(v.first))}</b>
          </span>
          <span>
            2～10回目・各回<b>{yen(Number(v.later))}</b>
          </span>
        </div>
        <div className="tf-note">
          {v.first === v.later ? 'この例では全回同額です。' : '各区分の端数が初回に集まります。'}
          変更があれば納付書で確認してください。
        </div>
      </div>
    </section>
  )
}
