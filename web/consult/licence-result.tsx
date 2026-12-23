import { Check, Clock3, CreditCard, ArrowDown, ArrowRight, ListChecks, TriangleAlert } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { decide, getRule } from '../../src/registry.ts'
import { guideLinks } from '../../src/consult/guides.ts'
import { External } from '../ui.tsx'
import './licence-result.css'

type Props = { id: string; facts: Facts; decision: Decision; change: (id: string) => void }

const periods = [
  ['short', '6か月以内', '本免許', '再取得の試験免除を確認'],
  ['middle', '6か月超～1年以内', '本免許・仮免許', '事情による特例と、仮免許の試験免除を別々に確認'],
  ['long', '1年超～3年以内', '本免許', 'やむを得ない理由があり、その理由がやんでから1か月以内かを確認'],
  ['old', '3年を超えた', '窓口で確認', '古くから続く事情や経過措置も含めて相談'],
] as const
function AfterLapse({ id, facts, change }: Props) {
  const temp = id === 'lictemp'
  const gap = facts.gap
  const dates = temp
    ? [...periods.slice(0, 2), ['later', '1年を超えた', '期間外', '失効による仮免許の試験免除は1年以内です']]
    : periods
  return (
    <section className="lic-flow" aria-label="失効後の期間と試験免除">
      <h3>
        <Clock3 size={18} aria-hidden="true" />
        失効した日から、試験を受ける日まで
      </h3>
      <ol className="lic-track">
        {dates.map(([code, label, kind, detail]) => (
          <li key={code} aria-current={gap === code ? 'step' : undefined}>
            <div className="lic-period">
              <strong>{label}</strong>
              {gap === code && <span className="lic-now">今回</span>}
            </div>
            <div className="lic-detail">
              {temp && code === 'short' ? (
                'この仮免許の試験免除はまだ対象外です。再取得の条件を確認してください。'
              ) : temp && code === 'middle' ? (
                '仮免許の学科・技能が免除される場合も、適性試験は必要です。'
              ) : (
                <>
                  <b>{kind}</b>
                  {detail}
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="lic-warning">
        <TriangleAlert size={16} aria-hidden="true" />
        免除の対象は試験の一部です。失効した免許では運転できません。
      </p>
      <div className="lic-related">
        {(temp || gap === 'middle') && (
          <button type="button" className="button soft" onClick={() => change(temp ? 'licagain' : 'lictemp')}>
            {temp ? '本免許の再取得' : '仮免許の試験免除'}を確認
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
        <External href={guideLinks.renewOffice.url}>住所地の警察を探す</External>
      </div>
    </section>
  )
}

function Partial({ facts, decision }: Props) {
  const rule = getRule('licpartial')!
  const { former, ask } = rule.fields
  if (
    former.type !== 'choice' ||
    ask.type !== 'choice' ||
    typeof facts.former !== 'string' ||
    decision.values.listed === undefined
  )
    return null
  // Enumerate the same rule instead of keeping a second statutory table in the UI.
  const options = Object.entries(ask.choices).filter(
    ([k]) => decide(rule.id, { former: facts.former, ask: k }).values.listed === 1,
  )
  if (!options.length) return null
  return (
    <section className="lic-flow" aria-label="一部取消しの組み合わせ">
      <h3>
        <ListChecks size={19} aria-hidden="true" />
        代わりに申し出られる免許
      </h3>
      <div className="lic-source">
        <span>取り消す免許</span>
        <strong>{former.choices[facts.former]}</strong>
      </div>
      <div className="lic-next">
        <ArrowDown size={16} aria-hidden="true" />
        施行令の表にある組み合わせ
      </div>
      <ul className="lic-list">
        {options.map(([key, value]) => (
          <li key={key} className={key === facts.ask ? 'chosen' : ''}>
            {value}
            {key === facts.ask && (
              <span>
                <Check size={15} aria-hidden="true" />
                今回の希望
              </span>
            )}
          </li>
        ))}
      </ul>
      {decision.values.listed === 0 && typeof facts.ask === 'string' && (
        <p className="lic-warning">
          <TriangleAlert size={16} aria-hidden="true" />
          希望した「{ask.choices[facts.ask]}」はこの行にありません。
        </p>
      )}
      <div className="lic-related">
        <External href={guideLinks.licPartial.url}>警察庁の一部取消しの案内</External>
      </div>
    </section>
  )
}

export function LicenceResult(props: Props) {
  const { id, facts, decision } = props
  if (decision.status === 'invalid' || decision.status === 'missing') return null
  if (id === 'licagain' || id === 'lictemp') return <AfterLapse {...props} />
  if (id === 'licpartial') return <Partial {...props} />
  if (id === 'licreissue' && facts.form === 'my')
    return (
      <section className="lic-flow" aria-label="マイナ免許証を紛失した場合">
        <h3>
          <CreditCard size={19} aria-hidden="true" />
          カードの再交付と、免許情報の再記録
        </h3>
        <ol className="lic-steps">
          <li>
            <strong>市区町村</strong>マイナンバーカードの再交付を受けます。
          </li>
          <li>
            <strong>運転免許試験場</strong>受け取ったカードに、免許情報を再記録してもらいます。
          </li>
        </ol>
        <p className="lic-warning">
          <TriangleAlert size={16} aria-hidden="true" />
          再記録前に運転が必要なら、先に従来の免許証の交付を受けてください。
        </p>
        <div className="lic-related">
          <External href={guideLinks.licOverview.url}>警察庁の紛失時の案内</External>
        </div>
      </section>
    )
  return null
}

const viaChanges = [
  ['retainMy', '2枚からマイナ免許証だけにする'],
  ['retainPaper', '2枚から従来の免許証だけにする'],
  ['addCard', '1枚から2枚持ちにする'],
  ['relink', '紛失で再交付されたカードに記録する'],
] as const

// A comparison of procedures under the same stated assumptions. Keep it
// separate from the applicant's actual, possibly incomplete, inputs.
export function ViaReference({
  facts,
  question,
  open,
}: {
  facts: Facts
  question: string
  open: (key: string) => void
}) {
  const one = viaChanges.find(([id]) => id === facts.operation)
  const comparing = !!one || /2枚|２枚|二枚|マイナ|同時|合わせて|変更|保有|持ち方/.test(question)
  const rule = getRule('renewaway')!
  const example = (operation: string) =>
    decide(rule.id, { notice: 'ordinary', limit: 'none', operation }).status === 'met'
  const summary = one
    ? example(one[0])
      ? 'ほかの条件を満たせば、同時に手続できます'
      : 'この変更は住所地で手続します'
    : facts.operation === 'alter'
      ? '2枚から1枚へ変更するなら、残す免許証で手続が変わります'
      : '免許の更新を住所地以外の都道府県で申請する方法です'
  return (
    <section className="via-note" aria-label="経由申請の要点">
      <strong>{summary}</strong>
      {!one && <p>優良・一般運転者が対象です。通知書の区分、免許の条件、一緒に行う手続を確認します。</p>}
      <details open={(comparing && !one) || undefined}>
        <summary>
          <CreditCard size={16} aria-hidden="true" />
          持ち方を変える場合の早見表
        </summary>
        <p>一般運転者で経由申請に制限がない場合の例です。</p>
        <ul>
          {viaChanges.map(([id, label]) => (
            <li key={id} aria-current={one?.[0] === id ? 'true' : undefined}>
              <span>{label}</span>
              <b>{example(id) ? '経由可' : '住所地で'}</b>
            </li>
          ))}
        </ul>
        <p>
          別の都道府県を通じて申し込めるのは、住所変更を伴わない更新です。受付日や窓口は申請先で確認してください。
        </p>
      </details>
      <div>
        <button className="text-link" onClick={() => open(rule.primary)}>
          道路交通法101条の2の2
        </button>
        <External href={guideLinks.renewRoute.url}>警察庁の案内</External>
      </div>
    </section>
  )
}
