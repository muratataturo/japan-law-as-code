import { useTopicIndex } from './topic-navigation.tsx'
import { Fragment, useState } from 'react'
import { LicenceFineBadge, showLicenceFine } from './lic-fine.tsx'
import { LightingBadge, showLighting } from './lighting.tsx'
import { LaneBadge, showLane, LaneNotice } from './lanes.tsx'
import { TermBadge, showsTerm } from './term.tsx'
import { PhoneBadge, showPhone } from './phone-fine.tsx'
import { CreditBadge, showCredits } from './credits.tsx'
import { OffenceBadge, OffenceNotice, showOffence } from './offences.tsx'
import { VelocityNotice, showVelocity, VelocityBadge } from './velocity.tsx'
import { SpacingNotice, SpacingBadge, showSpacing } from './spacing.tsx'
import { PassingNotice, PassingBadge, showPassing } from './passing.tsx'
import { MovementNotice } from './manoeuvres.tsx'
import { ReliefNotice } from './pension-relief.tsx'
import { LossNotice } from './nhi-loss.tsx'
import { InsurancePaths } from './life.tsx'
import { LeaveDates, TopUp } from './parent-benefits.tsx'
import { SchoolCalendar } from './school-calendar.tsx'
import { asOf } from '../../src/source.ts'
import { ArrowRight, ChevronsRight, Check, ChevronRight, Layers, Plus, X, Lightbulb } from 'lucide-react'
import { canConfirmBenefits } from '../../src/consult/plan/death-benefits.ts'
import { BenefitComparison } from './death-benefits.tsx'
import { Deadlines, deadlineIndex } from './deadlines.tsx'
import { VisitorPlan } from './visitors.tsx'
import { ExpensePlan } from './expenses.tsx'
import { ResidentComparison } from './resident.tsx'
import { TaxAgenda, hasTaxAgenda } from './tax-agenda.tsx'
import { TaxSumPanel } from './tax-sum.tsx'
import { Overview, TopicNote } from './overview.tsx'
import { comparison, wantsExplanation } from '../../src/consult/plan/overview.ts'
import { FamilyPanel } from './family.tsx'
import { comparePay } from '../../src/consult/plan/pay-comparison.ts'
import { yen } from '../../src/rules/tax.ts'
import { isFamily } from '../../src/consult/plan/family.ts'
import { progress } from '../../src/consult/dialog.ts'
import { canGuideGift, suggestedGift } from '../../src/consult/plan/gift.ts'
import { entryFields, entryField } from '../../src/consult/fields.ts'
import { formatValue } from '../../src/consult/options.ts'
import {
  isComplete,
  itemFor,
  offers,
  planNotices,
  type Part,
  type Plan,
} from '../../src/consult/plan/index.ts'
import { guidesFor, otherNotices } from '../../src/consult/guides.ts'
import { topicRule } from '../../src/consult/plan/topics.ts'
import { differentRecipientNotice } from '../../src/consult/plan/shared.ts'
import { ceremonialNotice, loanNotice } from '../../src/consult/plan/family-transfer.ts'
import { NoticeSource } from './notice-source.tsx'
import { StatusBadge } from '../ui.tsx'

function peek(item: Part, plan: Plan) {
  const { session } = item
  const other = plan.compareGross
  const { stage, decision } = progress(session)
  if (item.confirmed && session.rule.id === 'salary' && other !== undefined) {
    const { annual, tax } = comparePay(session.facts, other)
    const money = (n: number) => formatValue(session.rule.fields.gross, n)
    const result = tax.delta > 0 ? '＋' + yen(tax.delta) : yen(tax.delta)
    return {
      title: money(annual.before) + ' → ' + money(annual.after),
      text: tax.label + '　' + yen(tax.before) + ' → ' + yen(tax.after) + '（' + result + '）',
      action: '比較と根拠',
    }
  }
  if (item.confirmed && session.rule.id === 'gift' && plan.gift) {
    const { amount, donor, age } = plan.gift
    const scope =
      donor === 'other'
        ? '直系尊属以外・一般税率'
        : age === 'adult'
          ? '直系尊属・年初18歳以上・特例税率'
          : '直系尊属・年初18歳未満・一般税率'
    return {
      title: decision.headline,
      text: '贈与額' + formatValue(session.rule.fields.general, amount) + '。' + scope + '。',
      action: '結果と根拠',
    }
  }
  if (isComplete(item) && session.rule.id === 'nhispan' && decision.status === 'calculated')
    return { title: '適用時の上限　' + decision.headline, text: decision.detail, action: '結果と根拠' }
  if (isComplete(item)) return { title: decision.headline, text: decision.detail, action: '結果と根拠' }
  if (stage === 'review')
    return { title: '読み取りを確認', text: 'この条件では個別の確認が必要です。', action: '条件を見る' }
  if (stage === 'ready')
    return { title: '条件を確認', text: '内容を確認すると、結果を表示します。', action: '条件を見る' }
  if (decision.status === 'invalid') return { title: '入力の確認', text: decision.detail, action: '修正する' }
  const left = decision.fieldsToCheck ?? []
  const labels = left.slice(0, 2).map((key) => entryField(session.rule, key, session.facts).label)
  return {
    title:
      stage === 'paused' ? 'あとで回答' : session.rule.inactive ? '次の確認' : 'あと' + left.length + '項目',
    text:
      labels.join('、') + (left.length > 2 ? ' ほか' + (left.length - 2) + '項目' : '') + 'を確認します。',
    action: '続きを回答',
  }
}

export function Notices({ plan, giftOnly = false }: { plan: Plan; giftOnly?: boolean }) {
  const notices = otherNotices(planNotices(plan), guidesFor(plan.question)).filter(
    (s) => !giftOnly || s === ceremonialNotice || s === loanNotice || s === differentRecipientNotice,
  )
  if (!notices.length) return null
  return (
    <div className="plan-notices">
      {notices.map((text) => (
        <p key={text}>
          {text}
          <NoticeSource text={text} />
        </p>
      ))}
    </div>
  )
}

// Use only the question's unconfirmed candidates. Never copy an answer between topics here.
function ReadCandidates({ item }: { item: Part }) {
  const { rule, facts, proposed, question } = item.session
  const candidates = entryFields(rule, facts)
    .filter(([k]) => proposed.includes(k) && Object.hasOwn(facts, k))
    .map(([k, f]) => {
      if (
        k === 'coveredDay' &&
        typeof facts[k] === 'string' &&
        (rule.id === 'pensionpay' || rule.id === 'pensiondue' || rule.id === 'childmonth')
      ) {
        return { label: '対象月', value: facts[k].slice(0, 4) + '年' + Number(facts[k].slice(5, 7)) + '月' }
      }
      const value = formatValue(f, facts[k])
      return {
        label:
          rule.id === 'salary' && k === 'gross' && /国保|国民健康保険/.test(question)
            ? '2026年の給与年収'
            : f.label,
        value: f.type === 'date' ? value.replace(/^(\d{4})-0?(\d\d?)-0?(\d\d?)$/, '$1年$2月$3日') : value,
      }
    })
  if (rule.id === 'gift' && !Object.keys(facts).length && canGuideGift(question)) {
    const gift = suggestedGift(question)
    if (gift) candidates.push({ label: '贈与額', value: formatValue(rule.fields.general, gift) })
  }
  if (!candidates.length) return null
  return (
    <div className="plan-candidates">
      <span>質問からの候補</span>
      {candidates.map(({ label, value }, i) => (
        <b key={i}>
          <span>{label}</span> <span>{value}</span>
        </b>
      ))}
    </div>
  )
}

export function PlanBoard({
  plan,
  update,
  choose,
  drop,
  family,
  open,
  add,
}: {
  plan: Plan
  update: (plan: Plan) => void
  choose: (id: string) => void
  drop: (id: string) => void
  open: (key: string) => void
  family: () => void
  add: () => void
}) {
  const removable = plan.items.filter((p) => !plan.family || !isFamily(p.session.rule.id))
  const done = plan.items.filter(isComplete).length
  const first = plan.items.find((i) => !isComplete(i))
  const started = done > 0 || plan.items.some((p) => p.session.last || p.session.skipped.length)
  const total = plan.items.length
  const ids = plan.items.map((p) => p.session.rule.id)
  const allTraffic = plan.items.every((i) => i.session.rule.area === '道路交通')
  const explain = !started && wantsExplanation(plan.question)
  const [concise, setConcise] = useState(false)
  const focus = !started && !concise
  const difference = comparison(ids)
  const benefitPreview = focus && canConfirmBenefits(plan)
  const healthOptions = focus && ids.includes('voluntary') && ids.includes('nhi')
  const insuranceIndex = healthOptions ? ids.findIndex((id) => id === 'voluntary' || id === 'nhi') : -1
  const deadlines = focus ? deadlineIndex(plan) : undefined
  const nav = useTopicIndex(plan, focus && !hasTaxAgenda(plan) && !deadlines)
  return (
    <div className="ask-body plan-board">
      <div className="plan-kicker">
        <Layers size={18} />
        <h2 tabIndex={-1} data-ask-focus>
          {healthOptions && total === 2
            ? '退職後の健康保険'
            : started
              ? '相談のまとめ'
              : allTraffic
                ? '運転する場面ごとの確認'
                : concise
                  ? '確認するテーマ'
                  : benefitPreview
                    ? '2つの非課税枠'
                    : deadlines
                      ? '手続きと期限'
                      : explain && difference
                        ? '制度の違い'
                        : hasTaxAgenda(plan)
                          ? '確認する税金と手続き'
                          : 'テーマ別の要点'}
        </h2>
        <span>
          {done} / {total} 確認済み
        </span>
      </div>
      {(started || (explain && difference && !concise && !benefitPreview)) && (
        <p className="ask-explain">{started ? '各テーマを開くと、回答を見直せます。' : difference}</p>
      )}
      {nav.index}
      <LaneNotice plan={plan} choose={choose} />
      <OffenceNotice plan={plan} choose={choose} />
      <VelocityNotice plan={plan} />
      <SpacingNotice plan={plan} choose={choose} />
      <PassingNotice plan={plan} choose={choose} />
      <MovementNotice plan={plan} />
      <ReliefNotice plan={plan} />
      <LossNotice plan={plan} />
      <TaxAgenda plan={plan} choose={choose} />
      {deadlines && <Deadlines rows={deadlines} choose={choose} />}
      {(focus || started) && (
        <SchoolCalendar key={'school-' + plan.question} plan={plan} update={update} open={open} />
      )}
      {(focus || started) && (
        <BenefitComparison
          key={'death-' + plan.question}
          plan={plan}
          update={update}
          choose={choose}
          open={open}
        />
      )}
      {(focus || started) && (
        <LeaveDates key={'leave-' + plan.question} plan={plan} update={update} open={open} />
      )}
      {(focus || started) && <TopUp key={'topup-' + plan.question} plan={plan} update={update} open={open} />}
      <VisitorPlan plan={plan} choose={choose} />
      <ExpensePlan plan={plan} choose={choose} />
      <ResidentComparison plan={plan} choose={choose} />

      <TaxSumPanel plan={plan} update={update} />
      <Notices plan={plan} />
      {started && <Overview ids={ids} question={plan.question} open={open} expanded={false} />}
      <FamilyPanel plan={plan} edit={family} />
      {!started && (
        <div className="principle-mode">
          <span>{asOf.replaceAll('-', '.')} 時点の原則</span>
          <button
            type="button"
            className="plain"
            aria-expanded={focus}
            onClick={() => {
              nav.reset()
              setConcise(!concise)
            }}
          >
            {focus ? '要点を閉じる' : '要点を開く'} <ChevronRight size={15} />
          </button>
        </div>
      )}
      {focus ? (
        <div className="plan-answers">
          {plan.items.map((item, i) => {
            const { rule } = item.session
            const { title } = peek(item, plan)
            return (
              <Fragment key={rule.id}>
                {i === insuranceIndex && <InsurancePaths choose={choose} />}
                <TopicNote
                  id={rule.id}
                  question={item.session.question || plan.question}
                  index={i}
                  target={nav.target(i)}
                  open={open}
                >
                  {nav.controls(i)}
                  <ReadCandidates item={item} />
                  <button
                    type="button"
                    className="plan-open"
                    data-topic={rule.id}
                    onClick={() => choose(rule.id)}
                  >
                    <span>{title === '条件を確認' ? '回答の候補あり' : title}</span>
                    <strong>
                      条件を確認する
                      <span className="sr-only">（{rule.name}）</span>
                      <ChevronRight size={15} />
                    </strong>
                  </button>
                </TopicNote>
              </Fragment>
            )
          })}
        </div>
      ) : (
        <div className="ask-options plan-list">
          {plan.items.map((item, i) => {
            const { rule } = item.session
            const { title, text, action } = peek(item, plan)
            const complete = isComplete(item)
            const { decision } = progress(item.session)
            return (
              <div key={rule.id} className={'plan-row' + (complete ? ' checked' : '')}>
                <button
                  type="button"
                  className="plan-open"
                  onClick={() => choose(rule.id)}
                  data-topic={rule.id}
                >
                  <span aria-hidden className="plan-no">
                    {complete ? <Check size={16} /> : i + 1}
                  </span>
                  <span className="plan-copy">
                    <span className="plan-label">
                      <strong>{rule.name}</strong>
                      {complete ? (
                        showLighting(decision) ? (
                          <LightingBadge d={decision} />
                        ) : showLane(decision) ? (
                          <LaneBadge d={decision} />
                        ) : showsTerm(decision) ? (
                          <TermBadge d={decision} />
                        ) : showLicenceFine(decision) ? (
                          <LicenceFineBadge />
                        ) : showPhone(decision) ? (
                          <PhoneBadge />
                        ) : showCredits(decision) ? (
                          <CreditBadge d={decision} />
                        ) : showOffence(decision) ? (
                          <OffenceBadge />
                        ) : showVelocity(decision) ? (
                          <VelocityBadge d={decision} />
                        ) : showSpacing(decision) ? (
                          <SpacingBadge d={decision} />
                        ) : showPassing(decision) ? (
                          <PassingBadge d={decision} />
                        ) : (
                          <StatusBadge value={decision.status} />
                        )
                      ) : (
                        <small>{title}</small>
                      )}
                    </span>
                    {complete && <b>{title}</b>}
                    <span className="plan-desc">{complete || started ? text : rule.question}</span>
                  </span>
                  <span className="plan-arrow">
                    <span>{started ? action : '確認する'}</span>
                    <ChevronRight size={16} />
                  </span>
                </button>
              </div>
            )
          })}
        </div>
      )}
      {first && (
        <button
          type="button"
          className="button primary plan-start"
          onClick={() => choose(first.session.rule.id)}
        >
          {started ? '未確認のテーマに進む' : '上から順に確認する'}
          <ArrowRight size={17} />
        </button>
      )}
      <div className="plan-management">
        <button type="button" className="plain" onClick={add}>
          <Plus size={16} />
          テーマを追加
        </button>
        {total > 1 && removable.length > 0 && (
          <details>
            <summary>テーマを外す</summary>
            <p>操作を取り消すには「一つ戻る」を選んでください。</p>
            {removable.map(({ session: { rule } }) => (
              <button type="button" className="plain" key={rule.id} onClick={() => drop(rule.id)}>
                {rule.name}を外す
                <X size={15} />
              </button>
            ))}
          </details>
        )}
      </div>
    </div>
  )
}

export function PlanLink({ plan, board }: { plan: Plan; board: () => void }) {
  if (plan.items.length <= 1) return null
  const count = plan.items.filter(isComplete).length
  return (
    <button type="button" className="plan-switch" onClick={board}>
      <Layers size={16} />
      相談のまとめ
      <span>
        {count} / {plan.items.length} 確認済み
      </span>
      <ChevronRight size={15} />
    </button>
  )
}

export function Links({ plan, apply }: { plan: Plan; apply: (id: string) => void }) {
  const item = itemFor(plan)
  const prior = plan.items.find((p) => p.session.rule.id === 'period' && p.confirmed)
  const end =
    prior && plan.active === 'court-day' && progress(item.session).key === 'end'
      ? progress(prior.session).decision.values.end
      : undefined
  return (
    <>
      {typeof end === 'string' && (
        <div className="plan-offer before-holiday">
          <strong>
            <Lightbulb size={17} />
            民法の計算で休日を調整する前の末日
          </strong>
          <p>
            <b>{end}</b> でした。裁判の期間が同じかを確認し、対象となる末日を入力してください。
          </p>
        </div>
      )}
      {offers(plan).map((offer) => (
        <div key={offer.from} className="plan-offer">
          <strong>
            <Lightbulb size={17} />
            {topicRule(offer.from)!.name}の{offer.kind === 'result' ? '計算結果' : '回答'}を使えます
          </strong>
          <p>
            {offer.condition}
            {!offer.condition.endsWith('。') && 'に選んでください。'}
          </p>
          <ul>
            {Object.entries(offer.facts).map(([k, v]) => {
              const field = entryField(item.session.rule, k, item.session.facts)
              return (
                <li key={k}>
                  {field.label} <b>{formatValue(field, v)}</b>
                </li>
              )
            })}
          </ul>
          <button type="button" className="button soft" onClick={() => apply(offer.from)}>
            {offer.from === 'jobdaily'
              ? '資格者証と一致した日額を使う'
              : offer.from === 'mednet'
                ? '確認した年計を使う'
                : offer.from === 'resprior'
                  ? '明細と一致した額を使う'
                  : offer.from === 'volend'
                    ? '通知と一致する資格喪失日を使う'
                    : 'この' + Object.keys(offer.facts).length + '項目を使う'}
            <ChevronsRight size={17} />
          </button>
        </div>
      ))}
    </>
  )
}
