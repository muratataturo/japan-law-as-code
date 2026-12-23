import { ArrowRight, CalendarDays, ChevronDown, Clock3, ShieldAlert, Check, Milestone } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { decide } from '../../src/registry.ts'
import { displayDate, weekday } from '../../src/rules/dates.ts'
import { licencePeriod, renewalSources } from '../../src/rules/renewal.ts'
import { guideLinks } from '../../src/consult/guides.ts'
import { External } from '../ui.tsx'
import './renewal-result.css'

export function RenewalHeadline({ decision }: { decision: Decision }) {
  const { first, end } = decision.values
  if (typeof first !== 'string' || typeof end !== 'string') return <>{decision.headline}</>
  return (
    <>
      <span className="licence-day">{displayDate(first)}から</span>
      <wbr />
      <span className="licence-day">{displayDate(end)}まで</span>
    </>
  )
}
function OfficeLink() {
  return <External href={guideLinks.renewOffice.url}>住所地の警察を探す</External>
}
function Mark({ value, label }: { value: string; label: string }) {
  const [year, month, day] = value.split('-').map(Number)
  return (
    <li>
      <span>{label}</span>
      <time dateTime={value}>
        <small>{year}年</small>
        <b>
          {month}/{day}
        </b>
        <em>（{'日月火水木金土'[weekday(value)]}）</em>
      </time>
    </li>
  )
}

function Calendar({ facts, decision }: { facts: Facts; decision: Decision }) {
  const birthday = String(facts.anniversary),
    period = licencePeriod(birthday)
  const { first, end } = decision.values
  if (!period || typeof first !== 'string' || typeof end !== 'string') return null
  const paper = facts.channel === 'paper'
  return (
    <section className="renewal-card" aria-label="更新期間の日付">
      <h3>
        <CalendarDays size={18} aria-hidden="true" />
        {paper
          ? '経由申請の受付期間'
          : facts.channel === 'my'
            ? '経由地で書換えを申し出る場合'
            : '住所地での更新期間'}
      </h3>
      <ol className="renewal-days">
        <Mark value={first} label="開始日" />
        {!paper && <Mark value={birthday} label="誕生日" />}
        <Mark value={end} label={paper ? '誕生日・最終日' : '最終日'} />
      </ol>
      {paper ? (
        <p>誕生日が閉庁日なら、それより前に受け付ける日を確認してください。</p>
      ) : period.skipped.length > 0 ? (
        <details>
          <summary>
            <Clock3 size={16} aria-hidden="true" />
            <span>休日などで{period.skipped.length}日延長</span>
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <div>
            誕生日の1か月後から次の日を順に除きます。
            <ul>
              {period.skipped.map((day) => (
                <li key={day}>{day}</li>
              ))}
            </ul>
          </div>
        </details>
      ) : null}
      <div className="renewal-links">
        <OfficeLink />
      </div>
    </section>
  )
}
const ageGroups = [
  ['through70', '70歳まで'],
  ['at71', '71歳'],
  ['over71', '72歳以上'],
]
function Term({ facts }: { facts: Facts }) {
  return (
    <section className="renewal-card" aria-label="更新後の年数の比較">
      <h3>
        <Milestone size={18} aria-hidden="true" />
        今回の誕生日に達する年齢
      </h3>
      <p>{facts.category === 'other' ? '違反運転者等・初回更新者' : '優良運転者・一般運転者'}の通常更新</p>
      <ul className="renewal-term">
        {ageGroups.map(([age, label]) => {
          const selected = age === facts.renewAge && facts.category !== 'other'
          const years = decide('renewterm', { category: facts.category, renewal: 'usual', renewAge: age })
            .values.years
          return (
            <li key={age} aria-current={selected ? 'true' : undefined}>
              <span>{label}</span>
              <b>
                {years}
                <small>年</small>
              </b>
              {selected && (
                <em>
                  <Check size={12} aria-hidden="true" />
                  今回
                </em>
              )}
            </li>
          )
        })}
      </ul>
      <div className="renewal-links">
        <External href={renewalSources.age.url}>区分と年数の対応表を確認</External>
      </div>
    </section>
  )
}
const ageTopics: Record<string, string> = {
  renewsenior: '高齢者講習',
  renewmind: '認知機能検査',
  renewskill: '運転技能検査',
}
export function RenewalResult({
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
  if (!id.startsWith('renew')) return null
  if (id === 'renewwindow' && decision.status === 'calculated')
    return <Calendar facts={facts} decision={decision} />
  if (id === 'renewterm' && decision.status === 'calculated') return <Term facts={facts} />
  if (id === 'renewexpire' && decision.values.lapsed === 1)
    return (
      <div className="renewal-card renewal-warning">
        <h3>
          <ShieldAlert size={19} aria-hidden="true" />
          運転せずに相談を
        </h3>
        <p>有効期限と失効した理由を控えて、再取得の手続を確認してください。</p>
        <div className="renewal-links">
          <OfficeLink />
        </div>
      </div>
    )
  if (!ageTopics[id] || !['met', 'unmet'].includes(decision.status)) return null
  const age = facts.deadlineAge
  const others = Object.entries(ageTopics).filter(
    ([key]) => key !== id && (key === 'renewsenior' ? age === 'senior' || age === 'elder' : age === 'elder'),
  )
  if (!others.length) return null
  return (
    <div className="renewal-others">
      <h3>同じ満了日の年齢で確認する項目</h3>
      <p>講習と検査にはそれぞれ別の要件があります。</p>
      {others.map(([key, label]) => (
        <button className="button soft" type="button" key={key} onClick={() => change(key)}>
          {label}の条件
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
