import { useEffect, useRef, useState } from 'react'
import { LightingResult, LightingBadge, showLighting } from './lighting.tsx'
import { LaneResult, LaneBadge, showLane } from './lanes.tsx'
import { showsTerm, TermBadge, TermResult } from './term.tsx'
import { ContextChoices } from './context-choices.tsx'
import { RoadSources } from './road-sources.tsx'
import { manoeuvreIds } from '../../src/router/manoeuvres.ts'
import { LicenceFineBadge, showLicenceFine, LicenceFineResult, licenceSummary } from './lic-fine.tsx'
import { PhoneBadge, showPhone, PhoneResult, phoneSummary } from './phone-fine.tsx'
import { creditIds } from '../../src/router/credits.ts'
import { CreditBadge, CreditsResult, creditSummary, showCredits } from './credits.tsx'
import { offenceSummary, OffenceResult, showOffence, OffenceBadge } from './offences.tsx'
import { offenceIds } from '../../src/rules/offences.ts'
import { VelocityResult, showVelocity, VelocityBadge } from './velocity.tsx'
import { SpacingResult, showSpacing, strictSpacing, SpacingBadge } from './spacing.tsx'
import { spacingIds } from '../../src/router/spacing.ts'
import { PassingResult, passingView, showPassing, blocked, PassingBadge } from './passing.tsx'
import { MovementResult, MovementNext } from './manoeuvres.tsx'
import { ReliefNext, ReliefResult } from './pension-relief.tsx'
import { BillingResult, BillingNext } from './billing.tsx'
import { ExchangeResult, ExchangeNext } from './exchange.tsx'
import { VisitorNext, VisitorResult } from './visitors.tsx'
import { PermitResult } from './international.tsx'
import { BasicBenefitResult } from './basic-benefit.tsx'
import { RejobResult } from './reemployment.tsx'
import { WeekAnswer, WeekResult, type WeekEntries } from './week.tsx'
import { PayBreakdown, PayNext } from './month-pay.tsx'
import { StaffNext } from './staff.tsx'
import { CopiesNext, CopiesResult, CopyMarks } from './copies.tsx'
import { expenseIds } from '../../src/router/health-expenses.ts'
import { ExpenseNext, ExpenseResult } from './expenses.tsx'
import { WardenResult } from './warden.tsx'
import { TicketResult } from './ticket.tsx'
import { OccupationResult } from './occupation.tsx'
import { EmployerResult } from './employer.tsx'
import { CargoResult } from './cargo.tsx'
import { copiesIds } from '../../src/router/copies.ts'
import { cargoIds } from '../../src/router/cargo.ts'
import { RoadsideResult } from './roadside.tsx'
import { GarageSummary } from './garage.tsx'
import { ParkingComparison } from '../parking-table.tsx'
import { articleIntent } from '../../src/consult/articles.ts'
import { ArticleAnswer } from './read-article.tsx'
import { EvidenceSearch } from '../related-articles.tsx'
import { missingDetails, needsPicture, extendsQuestion } from '../../src/consult/missing-details.ts'
import { suppliedSubject } from '../../src/consult/subject-details.ts'
import { MoreDetails, SubjectCheck } from './more-details.tsx'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  ChevronRight,
  ChevronDown,
  ListFilter,
  MessageCirclePlus,
  Pencil,
  Scale,
} from 'lucide-react'
import { rules, getRule } from '../../src/registry.ts'
import type { Facts, Scalar } from '../../src/engine.ts'
import { answer, ask, progress, selectTopic, start, type Dialog } from '../../src/consult/dialog.ts'
import { clarify } from '../../src/consult/clarify.ts'
import { StopPayment } from './consumer-help.tsx'
import { emergency } from '../../src/consult/immediate.ts'
import { contextGuides } from '../../src/consult/context-guides.ts'
import { guidesFor, otherNotices } from '../../src/consult/guides.ts'
import { hasSteps } from './trade.tsx'
import { GuideList } from './guides.tsx'
import { ResidentResult, ResidentNext, matchesResidentGuide } from './resident.tsx'
import { planHeading } from './topic-navigation.tsx'
import { hasTaxAgenda } from './tax-agenda.tsx'
import { residentIds } from '../../src/router/resident.ts'
import { directoryFor } from '../../src/consult/directory.ts'
import { duration, Article, RulePicker, StatusBadge, statusTone, External } from '../ui.tsx'
import { RecordPanel } from './record.tsx'
import { FollowUp } from './followup.tsx'
import { carryDialog, questionsOf } from '../../src/consult/plan/followup.ts'
import { GiftSummary, GiftDialog } from './gift.tsx'
import { applyGift, clearGift, canGuideGift } from '../../src/consult/plan/gift.ts'
import { FamilyForm } from './family.tsx'
import { combineFamily, separateFamily, isFamily } from '../../src/consult/plan/family.ts'
import { Overview } from './overview.tsx'
import { TriangleAlert } from 'lucide-react'
import { accidentIds } from '../../src/router/accident.ts'
import { AccidentAnswer } from './accident-result.tsx'
import { FilingResult } from './filing-result.tsx'
import { VisitSchedule, WorkplaceChecklist } from './workplace-result.tsx'
import { householdIds } from '../../src/router/households.ts'
import { HouseholdHeadline, HouseholdResult, HouseholdSources } from './household-result.tsx'
import { FundResult } from './fund-result.tsx'
import { AverageResult } from './average-result.tsx'
import { LectureHeadline, LectureResult } from './lecture-result.tsx'
import { LicenceResult, ViaReference } from './licence-result.tsx'
import { RenewalHeadline, RenewalResult } from './renewal-result.tsx'
import { IncidentResult } from './incident-result.tsx'
import { ServiceResult } from './service-result.tsx'
import { CutComparison } from './cut-comparison.tsx'
import { AssistChart } from './assist-chart.tsx'
import { mobilityIds } from '../../src/router/mobility.ts'
import { cycleIds } from '../../src/router/cycle.ts'
import { dutyIds } from '../../src/router/road-duties.ts'
import { showPrinciple } from '../../src/consult/plan/overview.ts'
import { NoticeSource } from './notice-source.tsx'
import { Welcome } from './welcome.tsx'
import { Response } from './response.tsx'
import { Summary, Readback } from './summary.tsx'
import { References } from './references.tsx'
import {
  acknowledgeReview,
  begin,
  canPreviewSalary,
  confirm,
  createPlan,
  contractWarnings,
  editFact,
  focusTopic,
  includeTopic,
  offers,
  isComplete,
  itemFor,
  previewSalary,
  proposedComparison,
  startComparison,
  setComparison,
  removeTopic,
  respond,
  reuse,
  type Plan,
} from '../../src/consult/plan/index.ts'
import { topicRule } from '../../src/consult/plan/topics.ts'
import { salary } from '../../src/consult/salary/model.ts'
import { PlanBoard, PlanLink, Links, Notices } from './plan.tsx'
import { PairNote, type PairControl } from './pay-comparison.tsx'
import { SalaryResult, SalaryHelp } from './salary.tsx'
import { trafficLookup } from '../../src/consult/traffic-lookup.ts'
import { TrafficPanel } from './traffic-lookup.tsx'
import './consult.css'
import './compound.css'
import { GroupView, addIndependent, openQuestions, type Group } from './requests.tsx'

type SingleScreen =
  | { kind: 'entry'; text: string }
  | { kind: 'plan'; plan: Plan; familyEdit?: boolean }
  | (Extract<ReturnType<typeof ask>, { kind: 'choose' }> & { notices?: string[] })
  | { kind: 'dialog'; session: Dialog; shown?: boolean; fromGuide?: boolean }
export type Screen = SingleScreen | Group
export type Conversation = { current: Screen; past: Screen[] }
export const fresh: Conversation = { current: { kind: 'entry', text: '' }, past: [] }

// Only the current tab owns this state. Raw question text is not part of a draft or a receipt.
export function fromFields(id: string, facts: Facts, question = '', proposed: string[] = []): Conversation {
  const session = start(getRule(id)!, question, facts)
  return { current: { kind: 'dialog', session: { ...session, proposed } }, past: [] }
}

function QuestionQuote({ text, edit }: { text: string; edit: () => void }) {
  return (
    <div className="ask-quote">
      <p>{text}</p>
      <button
        className="icon-button"
        type="button"
        title="質問を書き直す"
        aria-label="質問を書き直す"
        onClick={edit}
      >
        <Pencil size={15} />
      </button>
    </div>
  )
}
function Directory({ text }: { text: string }) {
  const destinations = directoryFor(text)
  if (!destinations.length) return null
  return (
    <div className="ask-directory">
      <h3>関連する公的機関の案内</h3>
      {destinations.map((r) => (
        <External key={r.id} href={r.url} className="ask-destination">
          <span>
            <small>{r.owner}</small>
            {r.title}
          </span>
        </External>
      ))}
      <p>外部サイトに質問文や入力した条件は送りません。</p>
    </div>
  )
}
function Nameplate() {
  return (
    <div className="ask-name">
      <img src="./mark.svg" width="23" height="23" alt="" />
      条文ラボ
    </div>
  )
}

function Closing({
  session,
  shown,
  show,
  edit,
  details,
  compareFacts,
  open,
  change,
  national,
  comparison,
}: {
  comparison?: PairControl
  session: Dialog
  shown: boolean
  show: () => void
  edit: (key: string) => void
  details: () => void
  compareFacts: (facts: Facts) => void
  open: (key: string) => void
  change: (id: string) => void
  national: (amount: number) => void
}) {
  const { decision, stage } = progress(session)
  const { rule } = session
  if (stage === 'paused')
    return (
      <>
        <h2 data-ask-focus tabIndex={-1}>
          未回答の項目が{decision.fieldsToCheck?.length}つあります
        </h2>
        <p className="ask-explain">不明な項目は空欄のままです。わかるものから回答を再開できます。</p>
        <div className="ask-options picker-answers">
          {decision.fieldsToCheck?.map((k) => (
            <button key={k} onClick={() => edit(k)}>
              {rule.fields[k].label}
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
        {rule.id !== 'salary' && (
          <button className="plain ask-follow" onClick={details}>
            未入力のまま判定画面で確認
            <ArrowRight size={15} />
          </button>
        )}
      </>
    )
  if (!shown && stage === 'ready')
    return (
      <>
        <h2 tabIndex={-1} data-ask-focus>
          この条件でよろしいですか？
        </h2>
        <p className="ask-explain">
          {session.proposed.length ? '「質問から」の値は仮入力です。' : ''}項目を選ぶと、回答を変更できます。
        </p>
        <div className="ask-submit-block">
          <button className="button primary" onClick={show}>
            <Scale size={18} />
            {rule.id === 'salary' ? 'この条件で試算する' : 'この条件で判定する'}
            <ArrowRight size={17} />
          </button>
          <span>判定条件は自動保存されません。</span>
        </div>
      </>
    )
  if (rule.id === 'salary') {
    if (stage === 'review')
      return (
        <>
          <div className="ask-result tone-amber">
            <StatusBadge value="review" />
            <h2 data-ask-focus tabIndex={-1}>
              条件の個別確認が必要です
            </h2>
            <p>{decision.detail}</p>
          </div>
          <SalaryHelp field="profile" />
          <button
            type="button"
            className="button soft ask-follow"
            onClick={() =>
              edit(
                typeof session.facts.gross === 'number' && session.facts.gross > 330000000
                  ? 'gross'
                  : 'profile',
              )
            }
          >
            前提を変更する
            <Pencil size={14} />
          </button>
        </>
      )
    return (
      <SalaryResult comparison={comparison} session={session} edit={edit} open={open} national={national} />
    )
  }
  const documentCheck = copiesIds.has(rule.id)
  const copyLabel = documentCheck
    ? decision.status === 'unmet'
      ? 'この手続では対象外'
      : decision.values.byPetition || decision.values.additionalReview
        ? '市区町村の審査が必要'
        : decision.status === 'calculated'
          ? '申請する人と必要書類'
          : decision.status === 'met'
            ? '基本条件を満たす'
            : null
    : null
  const copyTone =
    decision.status === 'unmet'
      ? 'outside'
      : decision.values.byPetition || decision.values.additionalReview
        ? 'amber'
        : 'blue'
  const loadOver = cargoIds.has(rule.id) && decision.status === 'unmet'
  const banCheck = rule.id === 'roadtime' && (decision.status === 'met' || decision.status === 'unmet')
  const banApplies = banCheck && decision.status === 'met'
  const districtResult = rule.id === 'garagearea' && decision.status === 'calculated'
  const relevant =
    decision.values.applies === 0
      ? 'storage.root_body.3'
      : decision.values.storage === 1
        ? 'storage.11.1'
        : 'storage.11.2'
  const references = banCheck
    ? [...decision.refs].sort((a, b) => Number(b === relevant) - Number(a === relevant))
    : decision.refs
  const garageProcedure =
    (rule.id === 'garageproof' || rule.id === 'garagekei') &&
    (decision.status === 'met' || decision.status === 'unmet')
  const expired = rule.id === 'renewexpire' && decision.values.lapsed === 1
  const notCarried = rule.id === 'liccarry' && decision.values.carried === 0
  const failedCondition =
    decision.status === 'calculated' &&
    mobilityIds.has(rule.id) &&
    ['eligible', 'qualifies', 'within', 'permitted'].some((key) => decision.values[key] === 0)
  return (
    <>
      <div
        className={
          'ask-result tone-' +
          (showsTerm(decision) ||
          showLicenceFine(decision) ||
          showPhone(decision) ||
          showVelocity(decision) ||
          showOffence(decision) ||
          showCredits(decision)
            ? 'blue'
            : showSpacing(decision)
              ? strictSpacing(decision)
                ? 'outside'
                : 'blue'
              : showPassing(decision)
                ? blocked(decision)
                  ? 'outside'
                  : 'blue'
                : copyLabel
                  ? copyTone
                  : banCheck
                    ? decision.status === 'met'
                      ? 'outside'
                      : 'blue'
                    : garageProcedure
                      ? 'blue'
                      : loadOver || failedCondition || expired || notCarried
                        ? 'outside'
                        : statusTone(decision.status))
        }
      >
        {showLighting(decision) ? (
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
        ) : rule.id === 'jobletter' && decision.status === 'calculated' ? (
          <span className="badge">
            <Scale size={16} />
            {decision.values.attach === undefined ? '後日の交付請求' : '離職証明書の添付条件'}
          </span>
        ) : (rule.id === 'hirein' || rule.id === 'hireout') && decision.status === 'calculated' ? (
          <span className="badge">
            <TriangleAlert size={16} />
            暦日の比較 ・ 期限は要確認
          </span>
        ) : copyLabel ? (
          <span className="badge">
            {copyTone === 'blue' ? <Scale size={16} /> : <TriangleAlert size={16} />}
            {copyLabel}
          </span>
        ) : banCheck || districtResult ? (
          <span className="badge">
            {banApplies ? <TriangleAlert size={16} /> : <Scale size={16} />}
            {districtResult ? '適用地域の照合' : banApplies ? '保管場所法11条の禁止' : '保管場所法11条の確認'}
          </span>
        ) : loadOver || failedCondition || expired || notCarried ? (
          <span className="badge">
            <TriangleAlert size={16} />
            {loadOver
              ? '積載制限を超過'
              : expired
                ? '期限までに未更新'
                : notCarried
                  ? '免許証の現物なし'
                  : '計算結果 ・ 条件を満たしません'}
          </span>
        ) : (
          <StatusBadge
            value={decision.status}
            label={
              rule.id === 'idpreturn' && decision.status === 'calculated'
                ? '証書の手続'
                : rule.id === 'idpphoto' && decision.status === 'unmet'
                  ? '写真の要件を確認'
                  : garageProcedure
                    ? '保管場所の手続'
                    : rule.id === 'renewexpire' && decision.status === 'unmet'
                      ? '未更新による失効に該当せず'
                      : (rule.id === 'powercheck' || rule.id === 'customercheck') &&
                          decision.status === 'calculated'
                        ? '3要素の確認結果'
                        : rule.id === 'wagecut'
                          ? decision.status === 'unmet'
                            ? '上限を超過'
                            : decision.status === 'met'
                              ? '両方とも上限内'
                              : undefined
                          : undefined
            }
          />
        )}
        <h2 tabIndex={-1} data-ask-focus>
          {householdIds.has(rule.id) ? (
            <HouseholdHeadline title={decision.headline} />
          ) : rule.id === 'pointdoc' && decision.values.pointCertificate === 'both' ? (
            <>
              {decision.headline.split(' と ')[0]} と{' '}
              <span style={{ display: 'inline-block' }}>{decision.headline.split(' と ')[1]}</span>
            </>
          ) : rule.id === 'renewwindow' ? (
            <RenewalHeadline decision={decision} />
          ) : rule.id === 'lessonfee' ? (
            <LectureHeadline decision={decision} />
          ) : (
            decision.headline
          )}
        </h2>
        <p>
          {rule.id === 'break' &&
          (decision.status === 'met' || decision.status === 'unmet') &&
          typeof session.facts.work === 'number'
            ? '実働' +
              duration(session.facts.work) +
              'の場合、必要な休憩は' +
              decision.values.required +
              '分です。自由に使えたのは' +
              session.facts.rest +
              '分です。'
            : showLicenceFine(decision)
              ? licenceSummary(decision)
              : showPhone(decision)
                ? phoneSummary(decision)
                : showCredits(decision)
                  ? creditSummary(decision)
                  : showOffence(decision)
                    ? offenceSummary(decision, session.facts)
                    : decision.detail}
        </p>
      </div>
      <CopiesResult rule={rule} d={decision} facts={session.facts} />
      {rule.id === 'copyentry' && stage === 'ready' && (
        <CopyMarks rule={rule} facts={session.facts} inspect={compareFacts} />
      )}
      {stage === 'ready' && <OccupationResult d={decision} f={session.facts} inspect={compareFacts} />}
      <ExpenseResult d={decision} f={session.facts} open={open} />
      <WardenResult d={decision} f={session.facts} open={open} inspect={compareFacts} />
      <TicketResult d={decision} f={session.facts} open={open} inspect={compareFacts} />
      <EmployerResult d={decision} f={session.facts} />
      <CargoResult d={decision} facts={session.facts} />
      <RoadsideResult d={decision} facts={session.facts} />
      <GarageSummary decision={decision} facts={session.facts} />
      {rule.id === 'parkamount' && decision.status === 'calculated' && (
        <ParkingComparison vehicle={session.facts.vehicle} amount={decision.values.yen} />
      )}
      <FilingResult facts={session.facts} decision={decision} />
      {(rule.id === 'assistlimit' || rule.id === 'assistcheck') && decision.status === 'calculated' && (
        <AssistChart
          key={String(session.facts.assistSpeed) + String(session.facts.assistKind)}
          facts={session.facts}
        />
      )}
      {rule.id === 'visitweeks' && decision.status === 'calculated' && (
        <VisitSchedule week={session.facts.gestation} />
      )}
      {(rule.id === 'powercheck' || rule.id === 'customercheck') &&
        (decision.status === 'calculated' || decision.status === 'review') && (
          <WorkplaceChecklist rule={rule} facts={session.facts} />
        )}
      {rule.id === 'wagecut' && (decision.status === 'met' || decision.status === 'unmet') && (
        <CutComparison facts={session.facts} values={decision.values} />
      )}
      {householdIds.has(rule.id) && <HouseholdResult facts={session.facts} decision={decision} />}
      <FundResult decision={decision} facts={session.facts} />
      <CreditsResult decision={decision} facts={session.facts} edit={edit} />
      <LightingResult d={decision} f={session.facts} />
      <LaneResult d={decision} f={session.facts} />
      <TermResult d={decision} f={session.facts} />
      <LicenceFineResult decision={decision} facts={session.facts} />
      <PhoneResult decision={decision} facts={session.facts} />
      <OffenceResult decision={decision} facts={session.facts} />
      <VelocityResult decision={decision} facts={session.facts} />
      <SpacingResult decision={decision} facts={session.facts} />
      <PassingResult decision={decision} facts={session.facts} />
      <MovementResult facts={session.facts} decision={decision} />
      <ReliefResult facts={session.facts} decision={decision} />
      <BillingResult facts={session.facts} decision={decision} />
      <ExchangeResult facts={session.facts} decision={decision} />
      <VisitorResult facts={session.facts} decision={decision} />
      <PermitResult facts={session.facts} decision={decision} />
      <BasicBenefitResult facts={session.facts} decision={decision} />
      <RejobResult facts={session.facts} decision={decision} />
      <WeekResult facts={session.facts} decision={decision} />
      <PayBreakdown facts={session.facts} decision={decision} />
      <AverageResult facts={session.facts} decision={decision} change={change} />
      <LectureResult facts={session.facts} decision={decision} change={change} />
      <LicenceResult id={rule.id} facts={session.facts} decision={decision} change={change} />
      <RenewalResult id={rule.id} facts={session.facts} decision={decision} change={change} />
      <IncidentResult id={rule.id} facts={session.facts} decision={decision} change={change} />
      <ServiceResult id={rule.id} facts={session.facts} decision={decision} change={change} />
      <ResidentResult decision={decision} facts={session.facts} />
      {(creditIds.has(rule.id) ||
        offenceIds.has(rule.id) ||
        rule.id === 'licfine' ||
        rule.id === 'phonefine' ||
        rule.id === 'speedfine' ||
        spacingIds.has(rule.id) ||
        manoeuvreIds.has(rule.id) ||
        passingView(rule.id)) &&
      decision.refs.length ? (
        <RoadSources decision={decision} rule={rule} open={open} />
      ) : householdIds.has(rule.id) && stage !== 'review' && decision.refs.length ? (
        <HouseholdSources rule={rule} decision={decision} open={open} />
      ) : accidentIds.has(rule.id) ? (
        <AccidentAnswer key={rule.id} rule={rule} facts={session.facts} decision={decision} open={open} />
      ) : (
        <References ids={references} mode={stage === 'review' ? 'review' : 'result'} open={open} />
      )}
      {rule.id === 'cooling' && session.facts.method === 'online' && (
        <button className="button soft ask-follow" onClick={() => change('mail-return')}>
          通信販売の返品を確認する
          <ArrowRight size={16} />
        </button>
      )}
      <div className="ask-submit-block">
        <button className="button primary" onClick={details}>
          判定の詳細・ログを見る
          <ArrowRight size={17} />
        </button>
        <span>計算手順を確認し、記録を保存できます。</span>
      </div>
    </>
  )
}

type ConsultProps = {
  conversation: Conversation
  set: (c: Conversation) => void
  openDetails: (id: string, facts: Facts) => void
}
export function Consult({ conversation, set, openDetails }: ConsultProps) {
  const { current, past } = conversation
  if (current.kind === 'requests')
    return (
      <GroupView group={current} past={past} set={set}>
        {(part, update) => <Consult conversation={part} set={update} openDetails={openDetails} />}
      </GroupView>
    )
  return <Single conversation={{ current, past }} set={set} openDetails={openDetails} />
}
function Single({
  conversation,
  set,
  openDetails,
}: Omit<ConsultProps, 'conversation'> & { conversation: { current: SingleScreen; past: Screen[] } }) {
  const { current, past } = conversation
  const plan = current.kind === 'plan' ? current.plan : undefined
  const part = plan?.active ? itemFor(plan) : undefined
  const session = current.kind === 'dialog' ? current.session : part?.session
  const [picker, setPicker] = useState(false)
  const [article, setArticle] = useState('')
  const [giftOpen, setGiftOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const { kind } = current
  const text =
    current.kind === 'entry'
      ? current.text
      : current.kind === 'choose'
        ? current.question
        : current.kind === 'plan'
          ? (part?.session.question ?? current.plan.question)
          : current.session.question
  const urgent = current.kind === 'choose' && emergency(text)
  const safety = urgent && urgent.startsWith('fraud-')
  const lookup = current.kind === 'entry' || urgent ? undefined : articleIntent(text)
  const guides = current.kind === 'entry' || lookup?.lookup ? [] : guidesFor(text)
  const table =
    current.kind === 'entry' ||
    urgent ||
    (part && (plan?.items.length ?? 0) > 1) ||
    lookup?.lookup ||
    emergency(text)
      ? undefined
      : trafficLookup(text, plan?.items.map((x) => x.session.rule.id) ?? (session ? [session.rule.id] : []))
  const relatedTable = table && <TrafficPanel key={text} owner={current} source={table} />
  const context =
    current.kind === 'choose' &&
    !lookup?.lookup &&
    (!guides.length || guides.some((g) => g.id === 'shift-change'))
      ? clarify(text)
      : undefined
  const weatherOnly = /天気|天候|明日の気温/.test(text) && !/法|規定|規制|条文|責任|手当|義務/.test(text)
  const canSearch =
    current.kind === 'choose' &&
    !context &&
    !lookup &&
    !current.matches.length &&
    !guides.length &&
    !weatherOnly
  const missing =
    canSearch || (!urgent && current.kind === 'choose' && !lookup && !!guides.length && needsPicture(text))
      ? missingDetails(text)
      : undefined
  const followup = canSearch && !missing ? suppliedSubject(text) : undefined
  const helpNotices = otherNotices(current.kind === 'choose' ? (current.notices ?? []) : [], guides).filter(
    (n) => context?.subject !== 'support' || !n.startsWith('通常の養育費'),
  )
  const linkedText = lookup && !lookup.lookup && (
    <details className="linked-article" key={text}>
      <summary>質問で指定した条文を読む　{lookup.requests.length}件</summary>
      <ArticleAnswer intent={lookup} choose={choose} open={setArticle} />
    </details>
  )
  const additional = plan ? questionsOf(plan).filter((q) => q !== plan.question) : []
  function go(next: Screen) {
    set({ current: next, past: [...past.slice(-23), current] })
  }
  function back() {
    if (past.length) set({ current: past[past.length - 1], past: past.slice(0, -1) })
    else set(fresh)
  }
  function update(plan: Plan, replace = false) {
    const next = { kind: 'plan' as const, plan }
    if (replace) set({ current: next, past })
    else go(next)
  }
  function choose(id: string) {
    if (plan) {
      if (id !== plan.active) update(includeTopic(plan, id))
      return
    }
    if (id === 'salary') {
      const selected = begin(text)
      if (selected.kind === 'plan' && selected.plan.items.some((x) => x.session.rule.id === 'salary'))
        update(focusTopic(selected.plan, id))
      else update(createPlan(text, [id]))
      return
    }
    if (session?.rule.id === id) return
    if (lookup?.lookup) {
      go({ kind: 'dialog', session: start(getRule(id)!) })
      return
    }
    const topics =
      current.kind === 'choose'
        ? current.matches.filter((m) => m.direct).map((m) => m.id)
        : session?.otherTopics
    go({ kind: 'dialog', session: selectTopic(id, text, topics) })
  }
  function rewrite() {
    go({ kind: 'entry', text })
  }
  function change(next: Dialog) {
    go({ kind: 'dialog', session: next })
  }
  function showFamily() {
    if (plan) go({ kind: 'plan', plan: focusTopic(plan), familyEdit: true })
  }
  function edit(key: string) {
    if (!session) return
    if (plan?.gift && session.rule.id === 'gift') {
      setGiftOpen(true)
      return
    }
    if (plan?.family && isFamily(session.rule.id)) {
      showFamily()
      return
    }
    if (plan) {
      update(editFact(plan, key), !!session.editing)
      return
    }
    if (session.editing)
      set({ ...conversation, current: { kind: 'dialog', session: { ...session, editing: key } } })
    else change({ ...session, editing: key })
  }
  function replyWeek(entries: WeekEntries) {
    if (!session || session.rule.id !== 'weekextra' || !entries.length) return
    if (plan) {
      update(
        entries.reduce((current, [key, value]) => respond(current, key, value), plan),
        !!session.editing,
      )
    } else {
      const next = entries.reduce((current, [key, value]) => answer(current, key, value), session)
      if (session.editing) set({ current: { kind: 'dialog', session: next }, past })
      else change(next)
    }
  }
  function reply(value?: Scalar) {
    if (!session || !step?.key) return
    if (plan) {
      update(respond(plan, step.key, value), !!session.editing)
      return
    }
    const updated = answer(session, step.key, value)
    if (session.editing) set({ current: { kind: 'dialog', session: updated }, past })
    else change(updated)
  }
  const step = session && progress(session)
  const pair = plan && proposedComparison(plan)
  const giftCandidate =
    session?.rule.id === 'gift' &&
    step?.key === 'general' &&
    !session.editing &&
    !session.skipped.length &&
    !Object.keys(session.facts).length &&
    canGuideGift(text)
  const shown = current.kind === 'dialog' ? !!current.shown : !!part?.confirmed && !session?.editing
  const title = session?.rule.name
  const localPlan = plan?.items.length && plan.items.every((item) => residentIds.has(item.session.rule.id))
  const expenseTopic =
    plan?.items?.every((p) => expenseIds.has(p.session.rule.id)) ||
    (!plan && guides.length > 0 && guides.every((g) => 'expense' in g))
  const boardTitle =
    plan && (table || !(localPlan || expenseTopic || hasTaxAgenda(plan) || lookup?.lookup))
      ? planHeading(plan, !!table)
      : undefined
  const sectionTitle =
    boardTitle ??
    (safety
      ? 'お金と情報を守る'
      : urgent
        ? '緊急時の案内'
        : expenseTopic
          ? '医療費控除の相談'
          : plan && hasTaxAgenda(plan)
            ? '税金の相談'
            : localPlan
              ? plan?.items.some((t) => t.session.rule.id === 'resbill') &&
                plan.items.some((t) => t.session.rule.id === 'respay')
                ? '住民税の払い方を比較'
                : '住民税の相談'
              : lookup?.lookup
                ? '条文の確認'
                : context?.subject === 'renewal'
                  ? '更新の相談'
                  : context?.subject === 'road' || (guides.length && guides.every((g) => 'road' in g))
                    ? '道路・交通の相談'
                    : guides.length &&
                        guides.every(
                          (g) =>
                            'employment' in g ||
                            [
                              'hours-limits',
                              'leave-bonus',
                              'dismissal-exception',
                              'leave-hours',
                              'overtime-form',
                              'work-rules',
                            ].includes(g.id),
                        )
                      ? '仕事と賃金の相談'
                      : guides.length
                        ? '手続と制度の案内'
                        : missing?.retain?.topic === 'workEnd'
                          ? '出勤の指示を確認'
                          : missing?.retain?.topic === 'people'
                            ? '相談する場面を確認'
                            : 'テーマの確認')
  const previous = past.at(-1)
  const canReselect =
    previous?.kind === 'choose' &&
    (clarify(previous.question)?.options.some((option) => option.question === text) ||
      extendsQuestion(previous.question, text))
  const fromResult =
    (previous?.kind === 'dialog' && previous.shown && previous.session.rule.id !== session?.rule.id) ||
    (previous?.kind === 'plan' &&
      previous.plan.active &&
      previous.plan.active !== session?.rule.id &&
      isComplete(itemFor(previous.plan)))
  const otherTopics =
    shown || step?.stage === 'review'
      ? plan
        ? plan.items
            .filter(
              (p) =>
                p !== part &&
                !isComplete(p) &&
                !(
                  session?.rule.id === 'cooling' &&
                  session.facts.method === 'online' &&
                  p.session.rule.id === 'mail-return'
                ),
            )
            .map((p) => p.session.rule.id)
        : session?.otherTopics?.filter(
            (id) =>
              !(session.rule.id === 'cooling' && session.facts.method === 'online' && id === 'mail-return'),
          )
      : undefined
  // When the guide and the rule address the same provision, show one
  // answer. Keep the source links and downloadable guide in its evidence.
  const duty =
    session &&
    (dutyIds.has(session.rule.id) || cycleIds.has(session.rule.id) || mobilityIds.has(session.rule.id))
  const principle =
    session &&
    (!plan || plan.items.length === 1) &&
    step?.stage === 'question' &&
    !session.last &&
    !session.editing &&
    showPrinciple(session.question, session.rule.id)
  const related = !principle
    ? []
    : duty
      ? guides.filter((g) => 'road' in g && g.refs.includes(session.rule.primary))
      : guides.filter((g) => matchesResidentGuide(g.id, session.rule.id))
  // In a mixed consultation the board already shows every guide. Don't present
  // another topic's explanation as part of the decision currently being edited.
  // Later questions can have different guides, so leave those intact.
  const separate = guides.filter((g) => {
    if (related.includes(g)) return false
    if (!plan || !part || plan.items.length < 2 || text !== plan.question) return true
    if (g.id === 'road-accident' || g.id === 'road-damage' || emergency(text)) return true
    const here = part.session.rule
    if (g.refs.includes(here.primary)) return true
    return !plan.items.some(
      ({ session: { rule } }) => (rule.area !== here.area || 'road' in g) && g.refs.includes(rule.primary),
    )
  })
  const last = session?.last
  const recent =
    last && !session?.editing && step?.stage === 'question' && last !== step.key ? last : undefined
  const navKey = kind === 'entry' ? undefined : current
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const main = root.current
    if (!main) return
    const target = main.querySelector<HTMLElement>(kind === 'entry' ? '#consult-input' : '[data-ask-focus]')
    target?.focus({ preventScroll: true })
    if (kind === 'entry') {
      window.scrollTo(0, 0)
      return
    }
    if (!last && main.querySelector('.guide[open], .guide-overview')) {
      window.scrollTo(0, 0)
      return
    }
    const advice = main.querySelector(
      '.via-note,.trade-answer,.guide-brief[data-guide="lic-address"],.guide-brief[data-guide="lic-mylost"]',
    )
    if (!last && advice) {
      const card = advice.closest('.ask-body') ?? advice
      // Do not scroll past the answer to the first optional eligibility question.
      const top = card.getBoundingClientRect().top + scrollY
      window.scrollTo(0, top > Math.min(210, innerHeight / 3) ? Math.max(0, top - 12) : 0)
      return
    }
    const tax = main.querySelector('.salary-result')
    if (tax) {
      window.scrollTo(0, 0)
      if (target && target.getBoundingClientRect().bottom > innerHeight - 140)
        tax.scrollIntoView({ block: 'start' })
      return
    }
    if (main.querySelector('.plan-board,.salary-start,.plan-offer')) {
      window.scrollTo(0, 0)
      const action = main.querySelector('.salary-fast button, .plan-offer button')
      const room = (document.querySelector('.rail')?.getBoundingClientRect().top || innerHeight) - 12
      if (target && action && action.getBoundingClientRect().bottom > room) {
        const start = main.querySelector('.ask-body')!.getBoundingClientRect().top - 8
        window.scrollTo(0, Math.max(0, Math.min(start, action.getBoundingClientRect().bottom - room + 16)))
      } else if (target && target.getBoundingClientRect().top > innerHeight - 190)
        target.scrollIntoView({ block: 'center' })
      return
    }
    const nextTopic = main.querySelector('.ask-next button')
    if (window.matchMedia('(max-width: 760px)').matches || nextTopic) {
      const nav = document.querySelector('.rail')?.getBoundingClientRect()
      const room = (nav?.top || innerHeight) - 8
      const review = main.querySelector<HTMLElement>('.stage-ready:not(.result-visible) .ask-facts')
      if (review) {
        // A long form starts at the first condition, even if the submit button is below the fold.
        const submit = main.querySelector('.ask-submit-block .button')
        if (submit && submit.getBoundingClientRect().bottom + scrollY > room) {
          review.scrollIntoView({ block: 'start' })
          review.focus({ preventScroll: true })
        } else window.scrollTo(0, 0)
        return
      }
      const end = nextTopic ?? main.querySelector('.stage-question .ask-body')
      if (end && target) {
        // Prefer a whole block over cutting through the quote or clipping a control
        // behind the bottom menu. The question/result takes priority on short screens.
        const need = end.getBoundingClientRect().bottom + scrollY - room
        const blocks = [
          main.querySelector('.ask-top'),
          main.querySelector('.ask-quote'),
          main.querySelector('.ask-body'),
          nextTopic
            ? main.querySelector('.ask-result')
            : (main.querySelector('.topic-overview[open]') ?? target),
        ]
        const starts = blocks.flatMap((el) => (el ? [el.getBoundingClientRect().top + scrollY - 8] : []))
        const offset = need <= 0 ? 0 : (starts.find((y) => y >= need) ?? starts.at(-1) ?? 0)
        window.scrollTo(0, Math.max(0, offset))
        return
      }
    }
    const heading = main.querySelector<HTMLElement>('.ask-body')
    const top = (heading ?? main).getBoundingClientRect().top
    const tooLong = target && target.getBoundingClientRect().bottom > innerHeight - 135
    if (top < 0 || tooLong || (shown && window.scrollY > 0)) {
      if (tooLong) target.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }
  }, [kind, navKey, shown])
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        const node = root.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
          '#consult-input,#consult-reply',
        )
        if (node) {
          node.focus()
          node.select()
        } else setPicker(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return (
    <div className="ask" ref={root}>
      {current.kind === 'entry' ? (
        <>
          {!!past.length && (
            <button className="plain ask-return" onClick={back}>
              <ArrowLeft size={15} />
              前の相談に戻る
            </button>
          )}
          <Welcome
            question={current.text}
            edit={(text) => set({ ...conversation, current: { kind: 'entry', text } })}
            submit={(s) => go(openQuestions(s))}
            pick={() => setPicker(true)}
          />
        </>
      ) : (
        <>
          <div className="ask-top">
            {title ? (
              <h1>
                <button
                  className="ask-topic"
                  type="button"
                  onClick={() => setPicker(true)}
                  aria-label={title + '・テーマを変更'}
                >
                  <span>{title}</span>
                  <ChevronDown size={20} />
                </button>
              </h1>
            ) : (
              <h1>{sectionTitle}</h1>
            )}
            <button className="button outline ask-new" onClick={() => set(fresh)}>
              <MessageCirclePlus size={17} />
              新しい相談
            </button>
          </div>
          {plan && !part ? (
            <div className="ask-topic-list">
              {text && <QuestionQuote text={text} edit={rewrite} />}
              {linkedText}
              {relatedTable}
              <GuideList
                items={guides}
                preview
                expanded={
                  guides.length === 1 && ['road-accident', 'lic-mylost', 'myna-found'].includes(guides[0].id)
                }
              />
              {additional.length > 0 && (
                <div className="follow-questions">
                  <b>追加した質問</b>
                  {additional.map((q) => (
                    <p key={q}>{q}</p>
                  ))}
                </div>
              )}
              {current.kind === 'plan' && current.familyEdit ? (
                <FamilyForm
                  initial={plan.family}
                  save={(values) => update(combineFamily(plan, values), true)}
                  close={back}
                  reset={() => update(separateFamily(plan), true)}
                />
              ) : (
                <>
                  <PlanBoard
                    plan={plan}
                    update={update}
                    family={showFamily}
                    open={setArticle}
                    choose={choose}
                    drop={(id) => update(removeTopic(plan, id))}
                    add={() => setPicker(true)}
                  />
                  <FollowUp
                    independent={(text) => go(addIndependent(conversation, text))}
                    plan={plan}
                    update={update}
                  />
                  <RecordPanel plan={plan} />
                  <div className="ask-thread-tools">
                    <button type="button" className="plain" onClick={back}>
                      <ArrowLeft size={15} />
                      一つ戻る
                    </button>
                    {text && (
                      <button type="button" className="plain" onClick={rewrite}>
                        質問を書き直す
                        <Pencil size={14} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : lookup?.lookup ? (
            <div className="ask-topic-list">
              <QuestionQuote text={text} edit={rewrite} />
              <ArticleAnswer key={text} intent={lookup} choose={choose} open={setArticle} />
              <button className="plain article-edit" onClick={rewrite}>
                <ArrowLeft size={16} />
                質問を書き直す
              </button>
            </div>
          ) : current.kind === 'choose' && table && !current.matches.length && !lookup ? (
            <div className="ask-topic-list">
              <QuestionQuote text={current.question} edit={rewrite} />
              <TrafficPanel key={text} owner={current} source={table} primary />
              {!!guides.length && <GuideList items={guides} preview expanded={false} headed />}
              <div className="ask-footer-links">
                <button type="button" className="plain" onClick={rewrite}>
                  <ArrowLeft size={15} />
                  質問を書き直す
                </button>
                <button type="button" className="plain" onClick={() => setPicker(true)}>
                  <ListFilter size={16} />
                  ほかのテーマを選ぶ
                </button>
              </div>
            </div>
          ) : current.kind === 'choose' ? (
            <div className="ask-topic-list">
              {safety ? (
                <details className="protection-question">
                  <summary>質問文を確認・編集</summary>
                  <QuestionQuote text={current.question} edit={rewrite} />
                </details>
              ) : (
                <QuestionQuote text={current.question} edit={rewrite} />
              )}
              {linkedText}
              {relatedTable}
              <div className="ask-body">
                {!safety && <Nameplate />}
                <h2 tabIndex={-1} data-ask-focus>
                  {safety ? (
                    <StopPayment id={urgent} />
                  ) : urgent ? (
                    urgent === 'tail-danger' ? (
                      '安全な場所に避難し、車外に出ず110番へ'
                    ) : urgent === 'emergency-119' ? (
                      '救急の通報は119番です'
                    ) : (
                      <>
                        けが人の救急は119番
                        <br />
                        交通事故の通報は110番
                      </>
                    )
                  ) : (
                    (missing?.title ??
                    context?.prompt ??
                    (current.matches.length
                      ? 'どのテーマから確認しますか？'
                      : guides.length
                        ? guides.length === 1 && hasSteps(guides[0])
                          ? guides[0].title
                          : '公的資料で確認できること'
                        : current.notices?.length && directoryFor(current.question).length
                          ? 'この質問は個別の確認が必要です'
                          : canSearch && /条文|条項|法律|法令|規定|根拠/.test(text)
                            ? '質問文から条文を探せます'
                            : canSearch
                              ? 'この質問はまだ自動で判定できません'
                              : '対応するテーマを特定できませんでした'))
                  )}
                </h2>
                {context && (
                  <>
                    <p className="ask-explain">{context.detail}</p>
                    <ContextChoices
                      options={context.options}
                      pick={(q) => go(openQuestions(q))}
                      edit={rewrite}
                    />
                  </>
                )}
                <GuideList
                  items={guides}
                  preview={guides.some((g) => 'time' in g)}
                  expanded={!context}
                  headed={!missing && !context && !current.matches.length}
                />
                {!context && !missing && !current.matches.length && (
                  <CopiesNext guides={guides} choose={choose} />
                )}
                {!context && !missing && (
                  <>
                    <ExpenseNext guides={guides} choose={choose} ask={(q) => go(openQuestions(q))} />
                    <MovementNext guides={guides} choose={choose} ask={(q) => go(openQuestions(q))} />
                    <ReliefNext guides={guides} choose={choose} ask={(q) => go(openQuestions(q))} />
                    <BillingNext guides={guides} choose={choose} ask={(q) => go(openQuestions(q))} />
                    <ExchangeNext guides={guides} choose={choose} ask={(q) => go(openQuestions(q))} />
                    <VisitorNext guides={guides} choose={choose} ask={(q) => go(openQuestions(q))} />
                  </>
                )}
                {!context &&
                  !missing &&
                  guides.some(
                    (g) => g.id === 'pay-month' || g.id === 'pay-items' || g.id === 'pay-rounding',
                  ) && <PayNext choose={choose} />}
                {!context && !missing && <ResidentNext guides={guides} choose={choose} />}
                {!!helpNotices.length && (
                  <div className="plan-notices">
                    {helpNotices.map((text) => (
                      <p key={text}>
                        {text}
                        <NoticeSource text={text} />
                      </p>
                    ))}
                  </div>
                )}
                {!context && (
                  <p className="ask-explain">
                    {missing?.help ??
                      (current.matches.length
                        ? '一つ選ぶと、そのテーマで必要なことだけをお聞きします。'
                        : guides.length
                          ? '一般的な案内です。個別の事情を入力して判定した結果ではありません。'
                          : current.notices?.length
                            ? '確認したいことがほかにもある場合は、質問を書き直すかテーマを選んでください。'
                            : canSearch
                              ? '近い表現がある条文を最大5件、出典と一緒に表示します。'
                              : '言葉を変えて質問するか、収録済みのテーマを選んでください。')}
                  </p>
                )}
                {followup && <SubjectCheck followup={followup} edit={rewrite} />}
                {!urgent && !context && !missing && !current.matches.length && (
                  <StaffNext
                    guides={guides}
                    open={(id, label) =>
                      go({
                        kind: 'dialog',
                        session: start(getRule(id)!, label, {}),
                        fromGuide: true,
                      })
                    }
                  />
                )}
                {missing ? (
                  <MoreDetails key={text} prompt={missing} send={(value) => go(openQuestions(value))} />
                ) : canSearch ? (
                  <EvidenceSearch
                    key={text}
                    question={text}
                    choose={(id) => go({ kind: 'dialog', session: start(getRule(id)!) })}
                    open={setArticle}
                  />
                ) : null}
                {!urgent && !context && !missing && !current.matches.length && (
                  <Directory text={current.question} />
                )}
                {!context && current.matches.length > 0 && (
                  <div className="ask-options picker-answers">
                    {current.matches.map((m) => {
                      const rule = getRule(m.id)!
                      return (
                        <button key={m.id} onClick={() => choose(m.id)}>
                          <span>
                            <strong>{rule.name}</strong>
                            <small>{rule.question}</small>
                          </span>
                          <ChevronRight size={17} />
                        </button>
                      )
                    })}
                  </div>
                )}
                <div className="ask-footer-links">
                  <button className="plain" onClick={() => setPicker(true)}>
                    <ListFilter size={16} />
                    {rules.length + 1}のテーマから選ぶ
                  </button>
                  {!current.matches.length && (
                    <a className="plain" href="#laws">
                      法令索引を見る
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
              </div>
              <button className="plain ask-back" onClick={canReselect ? back : rewrite}>
                <ArrowLeft size={15} />
                {canReselect ? '前提を選び直す' : '質問を書き直す'}
              </button>
            </div>
          ) : (
            session &&
            step && (
              <div className={'ask-split stage-' + step.stage + (shown ? ' result-visible' : '')}>
                <div className="ask-thread">
                  {plan && <PlanLink plan={plan} board={() => update(focusTopic(plan))} />}
                  {session.question && <QuestionQuote text={session.question} edit={rewrite} />}
                  {linkedText}
                  {relatedTable}
                  {plan &&
                    contractWarnings(plan, session.rule.id).map((text) => (
                      <div key={text} className="plan-notices" role="note">
                        <p>{text}</p>
                      </div>
                    ))}
                  <div className="ask-body">
                    <div className="ask-byline">
                      <Nameplate />
                      {step.stage === 'question' && (
                        <span>
                          {session.editing
                            ? '回答を変更'
                            : step.decision.status === 'invalid'
                              ? '入力の確認'
                              : session.rule.id === 'paymonth' &&
                                  (!session.facts['basis'] || !session.facts['work'])
                                ? '計算方法の確認'
                                : '残り' + step.decision.fieldsToCheck?.length + '項目'}
                        </span>
                      )}
                    </div>
                    <GuideList
                      items={separate}
                      preview={
                        session.rule.id === 'salary' ||
                        separate.some(
                          (g) =>
                            hasSteps(g) ||
                            'time' in g ||
                            'pension' in g ||
                            g.view?.startsWith('work-') ||
                            g.id === 'shift-swap' ||
                            g.view?.startsWith('myna-') ||
                            g.id === 'lic-mylost' ||
                            (session.rule.id.startsWith('crash') && g.id === 'road-accident') ||
                            contextGuides.includes(g),
                        )
                      }
                      expanded={
                        !last &&
                        !shown &&
                        !session.editing &&
                        !residentIds.has(session.rule.id) &&
                        session.rule.id !== 'paymonth' &&
                        !(duty && separate.length === 1 && separate[0].refs.includes(session.rule.primary))
                      }
                    />
                    {!last &&
                      !session.editing &&
                      session.rule.id === 'premium' &&
                      separate.some((g) => g.id === 'pay-month') &&
                      !plan?.items.some((i) => i.session.rule.id === 'paymonth') && (
                        <PayNext choose={choose} />
                      )}
                    {session.rule.id === 'renewaway' &&
                      !session.last &&
                      !session.editing &&
                      step.stage === 'question' &&
                      (!plan || plan.items.length === 1) && (
                        <ViaReference facts={session.facts} question={session.question} open={setArticle} />
                      )}
                    {principle && session.rule.id !== 'renewaway' && (
                      <Overview
                        ids={[session.rule.id]}
                        question={session.question}
                        expanded={!separate.some((g) => g.view?.startsWith('work-') || g.id === 'pay-month')}
                        open={setArticle}
                        related={related.length ? <GuideList items={related} /> : undefined}
                      />
                    )}
                    {(step.stage === 'question' || (step.stage === 'review' && !session.last)) &&
                      !session.editing && <Readback session={session} recent={recent} edit={edit} />}
                    {plan && step.stage === 'question' && (
                      <Links plan={plan} apply={(id) => update(reuse(plan, id))} />
                    )}
                    {plan &&
                      plan.items.length === 1 &&
                      (session.rule.id !== 'salary' ||
                        ((step.key === 'profile' || step.key === 'gross') && !session.editing)) && (
                        <Notices plan={plan} />
                      )}
                    {plan &&
                      plan.items.length > 1 &&
                      session.rule.id === 'gift' &&
                      step.key === 'general' && <Notices plan={plan} giftOnly />}
                    {plan?.family && isFamily(session.rule.id) && (
                      <button type="button" className="plain family-back" onClick={showFamily}>
                        <Pencil size={14} />
                        相続の3テーマをまとめて変更
                      </button>
                    )}
                    {plan?.gift && session.rule.id === 'gift' && (
                      <GiftSummary input={plan.gift} edit={() => setGiftOpen(true)} />
                    )}
                    {plan?.active === 'salary' && plan.compareGross !== undefined && !shown && (
                      <PairNote gross={plan.compareGross} />
                    )}
                    {step.stage === 'question' ? (
                      <WeekAnswer
                        key={[session.rule.id, step.key, past.length, session.editing].join('-')}
                        session={session}
                        id={step.key}
                        apply={replyWeek}
                      >
                        <Response
                          key={session.rule.id + '-' + step.key + '-' + past.length + '-' + session.editing}
                          session={session}
                          giftGuide={giftCandidate ? () => setGiftOpen(true) : undefined}
                          offer={
                            plan && pair
                              ? { amounts: pair, start: (mode) => update(startComparison(plan, mode)) }
                              : undefined
                          }
                          preview={
                            plan && canPreviewSalary(plan) ? () => update(previewSalary(plan)) : undefined
                          }
                          id={step.key}
                          references={step.decision.refs}
                          open={setArticle}
                          reply={reply}
                          edit={edit}
                          cancel={back}
                          problem={
                            step.decision.status === 'invalid'
                              ? { detail: step.decision.detail, keys: step.decision.fieldsToCheck ?? [] }
                              : undefined
                          }
                        />
                      </WeekAnswer>
                    ) : (
                      <Closing
                        comparison={
                          plan?.active === 'salary'
                            ? { gross: plan.compareGross, set: (gross) => update(setComparison(plan, gross)) }
                            : undefined
                        }
                        session={session}
                        shown={shown}
                        edit={edit}
                        open={setArticle}
                        show={() =>
                          plan ? update(confirm(plan)) : go({ kind: 'dialog', session, shown: true })
                        }
                        national={(amount) =>
                          openDetails('income', { taxable: amount, applicability: 'standard' })
                        }
                        change={(id) => {
                          if (id === 'lessonready' && session.rule.id === 'lessonfee') {
                            // Explicitly reuse only the matching notice category. A
                            // completed or edited topic already in the plan wins.
                            const source = plan ?? {
                              ...createPlan(text, ['lessonfee']),
                              items: [{ session, confirmed: true, origins: {} }],
                            }
                            const target = includeTopic(source, id)
                            if (
                              !source.items.some((x) => x.session.rule.id === id) &&
                              offers(target).some((o) => o.from === 'lessonfee')
                            )
                              update(reuse(target, 'lessonfee'))
                            else update(target)
                          } else if (plan) choose(id)
                          else go({ kind: 'dialog', session: start(getRule(id)!) })
                        }}
                        details={() => openDetails(session.rule.id, session.facts)}
                        compareFacts={(facts) => openDetails(session.rule.id, facts)}
                      />
                    )}
                  </div>
                  {plan && step.stage === 'review' && !session.last && !!session.proposed.length && (
                    <button
                      type="button"
                      className="button soft plan-finish"
                      onClick={() => update(acknowledgeReview(plan))}
                    >
                      読み取った条件を確認しました
                    </button>
                  )}
                  {(shown || step.stage === 'review') && !session.editing && (
                    <FollowUp
                      independent={(text) => go(addIndependent(conversation, text))}
                      plan={plan ?? carryDialog(session, shown)}
                      update={update}
                    />
                  )}
                  {plan && plan.items.length === 1 && (shown || step.stage === 'review') && (
                    <RecordPanel plan={plan} />
                  )}
                  {!!otherTopics?.length && (
                    <section className="ask-next" aria-labelledby="ask-next-title">
                      <h3 id="ask-next-title">同じ質問で続ける</h3>
                      <div className="ask-options picker-answers">
                        {otherTopics.map((id) => (
                          <button type="button" key={id} onClick={() => choose(id)}>
                            <span>{topicRule(id)!.name}</span>
                            <ArrowRight size={17} />
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                  {plan &&
                    plan.items.length > 1 &&
                    (shown || step.stage === 'paused' || step.stage === 'review') && (
                      <button
                        type="button"
                        className="button soft plan-finish"
                        onClick={() => update(focusTopic(plan))}
                      >
                        相談のまとめを見る
                        <ArrowRight size={16} />
                      </button>
                    )}
                  <div className="ask-thread-tools">
                    {!session.editing && (
                      <button type="button" className="plain" onClick={back}>
                        <ArrowLeft size={15} />
                        {current.kind === 'dialog' && current.fromGuide && previous?.kind === 'choose'
                          ? '案内に戻る'
                          : canReselect
                            ? '前提を選び直す'
                            : fromResult
                              ? '前の判定に戻る'
                              : past.length > 1
                                ? '一つ戻る'
                                : '最初に戻る'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="plain ask-jump"
                      onClick={() => {
                        const list = root.current?.querySelector<HTMLElement>('.ask-facts')
                        list?.scrollIntoView({ block: 'start' })
                        list?.focus({ preventScroll: true })
                      }}
                    >
                      条件を見直す
                      <ArrowDown size={15} />
                    </button>
                  </div>
                </div>
                <Summary
                  origins={part?.origins}
                  session={session}
                  active={step.key}
                  edit={edit}
                  held={step.stage === 'review'}
                />
              </div>
            )
          )}
        </>
      )}
      {giftOpen && session?.rule.id === 'gift' && (
        <GiftDialog
          question={text}
          initial={plan?.gift}
          close={() => setGiftOpen(false)}
          save={(input) => {
            const source = plan ?? createPlan(text, ['gift'])
            update(applyGift(source, input))
            setGiftOpen(false)
          }}
          clear={() => {
            if (plan) update(clearGift(plan))
            setGiftOpen(false)
          }}
        />
      )}
      {picker && <RulePicker close={() => setPicker(false)} select={choose} extra={salary} />}
      {article && <Article id={article} close={() => setArticle('')} />}
    </div>
  )
}
