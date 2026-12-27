import { plainCrossing } from './road-duty-inputs.ts'
import { replaceFact } from './fields.ts'
import { assess, fieldError, type Facts, type Rule, type Scalar } from '../engine.ts'
import { getRule } from '../registry.ts'
import { route } from '../router/index.ts'
import { proposals } from './extract.ts'

export { proposals } from './extract.ts'

export type Dialog = {
  rule: Rule
  question: string
  otherTopics?: string[]
  facts: Facts
  proposed: string[]
  skipped: string[]
  editing?: string
  last?: string
}

export function start(rule: Rule, question = '', previous?: Facts): Dialog {
  const facts = previous ? { ...previous } : proposals(rule, question)
  return { rule, question, facts, proposed: previous ? [] : Object.keys(facts), skipped: [] }
}

export function ask(question: string) {
  const text = question.trim()
  const { state, matches } = route(text)
  if (state === 'candidate') return { kind: 'dialog' as const, session: start(getRule(matches[0].id)!, text) }
  return { kind: 'choose' as const, question: text, matches }
}

// Each explicitly matched topic starts from the original question. Never carry over answers,
// especially fields with the same key but a different meaning in another rule.
export function selectTopic(id: string, question: string, topics: string[] = []): Dialog {
  const rule = getRule(id)
  if (!rule) throw Error('Unknown topic')
  const session = start(rule, question)
  if (!topics.includes(id)) return session
  const remaining = [...new Set(topics)].filter((key) => key !== id && getRule(key))
  return remaining.length ? { ...session, otherTopics: remaining } : session
}

// Ask for the unit before the amount. A documented early hold must not solicit more personal data.
const priority: Record<string, string[]> = {
  payfile: ['filingCase'],
  yearadjust: ['adjustSituation'],
  benefitqual: ['applicability'],
  benefitend: ['applicability', 'stage'],
  benefitdays: ['applicability'],
  childwork: ['applicability'],
  birthwork: ['applicability'],
  carework: ['applicability'],
  leavepay: ['applicability'],
  birthpay: ['applicability'],
  supportpay: ['applicability'],
  carepay: ['applicability'],
  shortpay: ['applicability'],
  benefitfree: ['applicability'],
  leavefile: ['applicability'],
  carefile: ['applicability'],
  leavepremium: ['applicability'],
  leavebonus: ['applicability'],
  motherpremium: ['applicability'],
  carepension: ['applicability'],
  parententry: ['applicability'],
  parentparts: ['applicability'],
  parentend: ['stage', 'applicability'],
  parentplus: ['applicability'],
  parentnotice: ['kind', 'applicability'],
  shortshift: ['applicability'],
  flexwork: ['applicability'],
  flexremote: ['applicability'],
  flexdays: ['applicability'],
  familyexempt: ['support', 'applicability'],
  familyhours: ['support', 'applicability'],
  familynight: ['support', 'applicability'],
  careoptions: ['applicability'],
  estateprice: ['applicability'],
  lifeallowance: ['applicability'],
  deathpay: ['applicability'],
  minorcredit: ['applicability'],
  disabilitycredit: ['applicability'],
  spousecap: ['applicability'],
  surcharge: ['applicability'],
  funeral: ['applicability'],
  ritualasset: ['applicability'],
  giftperiod: ['applicability'],
  giftadd: ['applicability'],
  standardpay: ['applicability'],
  sick: ['applicability'],
  maternity: ['applicability'],
  baby: ['applicability'],
  benefitlimit: ['applicability'],
  voluntary: ['applicability'],
  nhi: ['applicability'],
  copay: ['applicability'],
  seniorcover: ['applicability'],
  seniorrate: ['applicability'],
  carecover: ['applicability'],
  childamount: ['applicability'],
  careturn: ['applicability'],
  nhistart: ['applicability'],
  nhiexit: ['applicability'],
  volend: ['applicability'],
  childmore: ['applicability'],
  childrank: ['applicability'],
  childdrop: ['applicability'],
  childage: ['applicability'],
  childrequest: ['applicability'],
  childmonth: ['applicability'],
  national: ['applicability'],
  kosei: ['applicability'],
  pensionbase: ['applicability'],
  pensionwork: ['applicability'],
  pensionstart: ['applicability'],
  pensionpay: ['applicability'],
  pensiondue: ['applicability'],
  pensionfee: ['applicability'],
  jobcover: ['applicability'],
  jobmonth: ['applicability'],
  jobqual: ['applicability'],
  pointcarry: ['creditGoal', 'creditScope', 'creditAfter', 'creditOld', 'creditBefore'],
  pointnotice: ['creditNotice', 'creditHistory'],
  licfine: ['licenceCase', 'licenceIssue'],
  phonefine: ['mobileUse', 'mobileKind'],
  speedfine: ['paceUse', 'paceMode', 'paceOver', 'paceActual', 'paceLimit', 'paceRoad'],
  highgap: ['gapSpeed', 'gapSurface'],
  tramstop: ['tramStop', 'tramZone', 'tramPeople'],
  busstart: ['busPosition', 'busSignal'],
  passcut: ['queueCause', 'queueState'],
  passgain: ['rearMaximum'],
  yieldpass: ['yieldBands', 'yieldRoom', 'rearMaximum'],
  passzone: ['passPlace', 'passTarget', 'passDistance'],
  passcentre: ['centreMark', 'leftWidth', 'passView'],
  passkeep: ['passBands', 'bandAction'],
  lanechange: ['lanePurpose', 'laneDanger', 'laneLine'],
  turnpath: ['turnPlace', 'turnArrows'],
  laneassist: ['followMove', 'followSign'],
  penrelief: ['reliefClass', 'reliefAge', 'reliefFamily'],
  penwindow: ['reliefScheme'],
  penyear: ['reliefScheme'],
  nhiloss: ['lossPaper', 'lossAge', 'lossCode'],
  nhiincome: ['lossBasis'],
  taitofee: ['feePeriod', 'feeUnit', 'feeBasis', 'feeHeadBand', 'feeMateBand', 'feeEarners'],
  taitopay: ['payScope'],
  nhimonths: ['chargeTown', 'chargeReason'],
  nhibill: ['noticeFor', 'filedExit'],
  nhibalance: ['balanceScope', 'adjustedFee', 'receivedFee'],
  swapstay: ['swapPermit', 'swapClass', 'stayBasis'],
  swapcheck: ['swapIssuer'],
  swapmarks: ['swapPart', 'swapCorrect'],
  visitdocs: ['visitorPaper', 'visitorState'],
  visitperiod: ['landingKind', 'continuousAway', 'priorLanding', 'termPaper'],
  visituse: ['drivePurpose', 'markScope', 'accessBan'],
  idpissue: ['domesticClass', 'domesticState'],
  idpreturn: ['permitEvent', 'atEvent'],
  jobdaily: ['basis', 'basicAge'],
  jobdays: ['applicability'],
  jobsenior: ['applicability'],
  regulations: ['applicability'],
  protection: ['reason', 'applicability'],
  hours: ['applicability'],
  workload: ['applicability'],
  suspension: ['applicability'],
  finalpay: ['applicability'],
  retirement: ['applicability'],
  feeding: ['applicability'],
  childcare: ['applicability'],
  carebreak: ['applicability'],
  careleave: ['applicability'],
  papaleave: ['applicability'],
  period: ['event', 'start', 'unit'],
  'mail-return': ['terms'],
  cooling: ['method', 'applicability'],
  cancellation: ['applicability'],
  'consumer-delay': ['applicability'],
}
export function confirmCrossing(session: Dialog) {
  return (
    session.rule.id === 'crossyield' && session.proposed.includes('state') && !plainCrossing(session.question)
  )
}
export function progress(session: Dialog) {
  const { rule, facts, skipped, editing } = session
  // Text can state the pedestrian's intent without establishing that
  // the crossing is uncontrolled. Require an explicit in-scope choice.
  const checkSignal = confirmCrossing(session)
  const decision = assess(rule, checkSignal ? {} : facts)
  const fields = decision.fieldsToCheck ?? []
  const pending = fields.filter((k) => !skipped.includes(k))
  const preferred = priority[rule.id]?.find((k) => pending.includes(k))
  const key = editing ?? (decision.status === 'invalid' ? fields[0] : (preferred ?? pending[0]))
  const stage = key
    ? 'question'
    : decision.status === 'missing'
      ? 'paused'
      : decision.status === 'review'
        ? 'review'
        : 'ready'
  return { key, stage, decision }
}

// Skipping removes a proposed/old value. It never means zero, false or ordinary applicability.
export function answer(session: Dialog, key: string, value?: Scalar): Dialog {
  const { rule } = session
  if (!Object.hasOwn(rule.fields, key)) throw Error('Unknown field')
  if (value !== undefined && fieldError(rule.fields[key], value)) throw Error('Invalid answer')
  const { facts, reset, cleared } = replaceFact(rule, session.facts, key, value)
  const discard = new Set([key, reset, ...cleared])
  const skipped = session.skipped.filter((k) => !discard.has(k))
  if (value === undefined) skipped.push(key)
  return {
    ...session,
    facts,
    proposed: session.proposed.filter((k) => !discard.has(k)),
    skipped,
    editing: undefined,
    last: key,
  }
}
