import { lightingRequests, lightingIds } from '../../router/lighting.ts'
import { laneRequests, laneIds } from '../../router/lanes.ts'
import { termRequests, termIds, uncertainTerm } from '../../router/term.ts'
import { phoneDispute, saleToVisitor, solicitedGoods } from '../../router/sales-story.ts'
import { internationalIds, internationalRequest } from '../../router/international.ts'
import { basicRequest } from '../../router/basic-benefit.ts'
import { rejobRequest, alsoBenefitDays, rejobTax } from '../../router/reemployment.ts'
import { jobRequest } from '../../router/job-benefits.ts'
import { workTimeRequest } from '../../router/work-time.ts'
import { staffRequests } from '../../router/staff.ts'
import { mynaIntent } from '../../router/myna.ts'
import { debtSupport, shopIssue } from '../../router/consumer-safety.ts'
import {
  lectureIds,
  lectureRequests,
  lectureContext,
  transferOnly,
  certificateOnly,
} from '../../router/lecture.ts'
import {
  asksLicenceOffice,
  licenceIds,
  licenceRequests,
  mergerOnly,
  otherDocument,
} from '../../router/licence.ts'
import { licenceContext, renewalIds, renewalRequests } from '../../router/renewal.ts'
import { incidentStatement, incidentNotice, certificateInquiryOnly, proofIds } from '../../router/incident.ts'
import { serviceScope } from '../../router/services.ts'
import { accidentScope } from './accident.ts'
import { filingScope } from './filing.ts'
import { inheritanceTaxTopics } from './inheritance-tax.ts'
import { successionTopics } from './succession.ts'
import { medicalTopics } from './medical.ts'
import { enrollmentStops, requestedCoverage } from '../../router/enrollment.ts'
import { pensionQuestions } from './pension-context.ts'
import { distinguishGoals } from './context-goals.ts'
import { insuranceTopics } from './insurance.ts'
import { parentingTopics } from './parenting.ts'
import { partialPremium } from './work-questions.ts'
import { employmentScope } from './employment-context.ts'
import { preferFund, insolvencyRequests } from '../../router/insolvency.ts'
import { workTopics } from './workplace.ts'
import { reviewContext } from './review-context.ts'
import { taxMentionOnly } from './tax-questions.ts'
import { roadTopics } from './road.ts'
import { outsidePurpose } from './bounds.ts'
import { grantLanguage } from './shared.ts'
import { calendarTopics } from './calendar.ts'
import { loanLanguage, membership, spokenTopics } from './spoken.ts'
import { rules, getRule } from '../../registry.ts'
import { route } from '../../router/index.ts'
import { taxList } from '../../router/tax-list.ts'
import { collectionIds } from '../../router/collection.ts'
import { garageIds, garageRequests } from '../../router/garage.ts'
import { creditIds, creditRequests, creditContext } from '../../router/credits.ts'
import { offenceIds, offenceRequests, offenceContext } from '../../router/offences.ts'
import { licenceFineRequest } from '../../router/lic-fine.ts'
import { phoneRequest } from '../../router/phone-fine.ts'
import { velocityRequest, speedContext } from '../../router/velocity.ts'
import { spacingIds, spacingRequests, spacingContext } from '../../router/spacing.ts'
import { passingIds, passingRequests } from '../../router/passing.ts'
import { manoeuvreIds, manoeuvreRequests, parkingTurn } from '../../router/manoeuvres.ts'
import { roadsideIds, roadsideRequests } from '../../router/roadside.ts'
import { cargoIds, cargoRequests } from '../../router/cargo.ts'
import { copiesIds, copiesRequests } from '../../router/copies.ts'
import { employerIds, employerRequests, employerGuides } from '../../router/employer.ts'
import { occupationIds, occupationRequests } from '../../router/occupation.ts'
import { salaryExpenseCaution } from './expense-comparison.ts'
import { expenseRequest, expenseIds } from '../../router/health-expenses.ts'
import { wardenIds, wardenRequests } from '../../router/warden.ts'
import { ticketIds, ticketRequests } from '../../router/ticket.ts'
import { parkingIds, parkingRequests } from '../../router/parking.ts'
import { pensionReliefIds } from '../../router/pension-relief.ts'
import { billingIds } from '../../router/billing.ts'
import { householdIds } from '../../router/households.ts'
import { tradeRequests } from '../../router/trade.ts'
import { lifeRequests } from '../../router/life.ts'
import { residentCases } from '../../router/resident-cases.ts'
import { compareLocalRate } from '../../router/resident-context.ts'
import { salary } from '../salary/model.ts'
import { salaryIntent, salaryWarnings } from './salary-input.ts'

export const topicRule = (id: string) => (id === 'salary' ? salary : getRule(id))
export type Topic = { id: string; trigger: string }
export type Intake = { topics: Topic[]; notices: string[]; withheld?: string[] }

const supplements: Record<string, RegExp> = {
  break: /休憩(?!所|室|場|スペース)/,
  wage: /時給(?=(?:の?(?:最低|下限)|(?:や|と|も|・|、)(?:有給|有休|年休|休憩|休けい)))|(?:有休|有給|年休|有給休暇|休憩|休憩時間)(?:と|や|・|、)時給(?!計算|換算)/,
  designation:
    /年(?:間)?(?:に)?(?:5|五)日(?:の)?(?:有給|有休|取得|消化|義務)|(?:5|五)日(?:取得|消化)(?:の)?義務/,
  adult: /(?<!未)成人(?!の日|式)|(?<!未)成年(?:になる|と|や|、|・|は|って|いつ)/,
  marriage: /婚姻(?!届|費用)/,
  election: /選挙(?:は|や|と|に|で|も|の投票|、|・|$)/,
  appeal: /不服申し?立て/,
  suit: /行政訴訟/,
  inheritance: /取り分|遺産の分け|相続の分け|法定の相続割合/,
  allowance: /基礎控除|非課税枠/,
  estate: /相続税|遺産にかかる税/,
  interest: /利息|借入(?:れ)?(?:の)?金利|貸付(?:け)?(?:の)?利率|通常(?:の)?(?:金利|利率|年率)/,
  damages: /遅延(?:利息|利率|損害金)|延滞利息/,
  cancellation: /解約(?:時の)?違約金|キャンセル(?:時の)?違約金/,
  'mail-return': /通信販売|ネット(?:通販|ショッピング)/,
  minor: /未成年(?:者)?(?:の|が|でも)?(?:契約|購入|同意)|親(?:の)?同意/,
  quorum: /定足数/,
  repass: /再可決|再議決/,
  amendment: /改憲/,
}
const benefitNotice =
  '基本手当の個別の日額・総額や、実際の入金日、給付制限の最終日は確定できません。受給資格者証などで確認してください。'
const severanceNotice = '退職金や離職票の手続は対象外です。'
const overtimeNotice =
  '残業代・割増賃金の金額は一般の月給制で試算できます。賃金の形態が異なる場合は勤務の区分から法定の割増率を確認してください。'
const noticePatterns: [RegExp, string][] = [
  [/残業(?:代|手当)(?!の?割増率|は何[%割倍])|割増賃金(?!率|の率|は何[%割倍])|休日出勤手当/, overtimeNotice],
  [
    /売上.{0,24}所得税|所得税.{0,24}売上/,
    '事業の売上から課税所得への換算はできません。事業の経費や所得控除などを反映済みの課税所得が必要です。',
  ],
  [/(?<!死亡)退職金|離職票/, severanceNotice],
  [
    /(?:失業(?:保険|手当|給付)|基本手当).{0,7}(?:日額|いくら|総額|金額|振り?込|給付制限)|給付制限期間/,
    benefitNotice,
  ],
  [/不当解雇|解雇の(?:有効|正当)|解雇(?:できる|していい)/, '解雇自体の有効性は判定できません。'],
  [/雇止め|雇い止め/, '雇止めの可否は判定できません。無期転換の申込要件とは別に確認してください。'],
  [/遺言(?:の効力|書の書き方)/, '遺言の効力や書き方は対象外です。'],
  [
    /消費税|固定資産税|自動車税|法人税|事業税|印紙税/,
    '消費税や資産・事業に関する税はこの試算に含まれません。',
  ],
  [
    /^(?=.*(?:相続|贈与))(?=.*(?:土地|不動産|マンション|自宅))(?=.*(?:税|価額|評価|いくら|金額|得[?。]|得です))/,
    '不動産の評価額や特例の適用は判断できません。税務上の価額を確認してから入力してください。',
  ],
  [/天気|天候|明日の気温/, '天気や気温は確認できません。'],
]

// A list of complete menu titles is an explicit selection, even if one of
// those titles also contains another topic's keyword or a conjunction.
const titles = [...rules, salary].sort((a, b) => b.name.length - a.name.length)
function namedTopics(text: string): Topic[] | undefined {
  let s = text
  const explicit = new Map<string, string>()
  while (s) {
    const next = titles.find((r) => s.startsWith(r.name))
    if (!next) return
    explicit.set(next.id, next.name)
    s = s.slice(next.name.length)
    if (
      /^(?:について|のこと|を|は)?(?:それぞれ|まとめて|両方|全部)?(?:教えて(?:ください)?|知りたい|確認したい|お願い(?:します)?)?[。!?]*$/.test(
        s,
      )
    ) {
      return Array.from(explicit, ([id, trigger]) => ({ id, trigger }))
    }
    const separator = /^(?:と|や|、|,|・|及び|とそれから|それと|そして|それから|\/|\+)+/.exec(s)
    if (!separator) return
    s = s.slice(separator[0].length)
  }
}

// Independent requested topics are different from alternative meanings of the same phrase.
// Keep the default top-three search unchanged for the regular picker and for ambiguous queries.
export function topicsFor(question: string): Intake {
  if (!question.trim() || question.length > 300) return { topics: [], notices: [] }
  const s = question.normalize('NFKC').replace(/\s/g, '')
  const named = namedTopics(s)
  if (named) return { topics: named, notices: [] }
  const hasSalary = salaryIntent(question)
  const list = taxList(s)
  const skipSalary = hasSalary && !list && taxMentionOnly(s, 'salary')
  const pay = hasSalary && !skipSalary
  const topics = new Map<string, string>()
  const notices = noticePatterns.filter(([pattern]) => pattern.test(s)).map(([, n]) => n)
  function add(id: string, trigger: string) {
    if (id === 'cooling' && trigger === 'クーリングオフ')
      trigger = s.match(/クーリング・?オフ/)?.[0] ?? trigger
    const current = topics.get(id)
    if (
      !current ||
      (s.indexOf(trigger) >= 0 && (s.indexOf(current) < 0 || s.indexOf(trigger) < s.indexOf(current)))
    )
      topics.set(id, trigger)
  }
  // Search the whole question and independent sentences. This also prevents a negative
  // keyword in a different sentence from suppressing a clearly requested topic.
  for (const line of new Set([s, ...s.split(/[。！？!?\n；;]/).filter(Boolean)])) {
    for (const m of route(line, true, rules.length).matches) if (m.direct) add(m.id, m.terms[0])
  }
  // A duration in the background is weaker than an explicit request
  // later on, especially when ordering two related tests.
  if (topics.has('licagain')) {
    const goal = s.match(/本免|再取得|取り直|取りなお/)
    if (goal) topics.set('licagain', goal[0])
    else if (
      ['lictemp', 'licproof', 'licfound', 'licerasure'].some((k) => topics.has(k)) &&
      !licenceRequests(s).has('licagain')
    )
      topics.delete('licagain')
  }
  // A first sentence reporting a lapse is often followed by a more
  // specific question. Do not ask about renewal history unless relevant.
  if (
    ['licagain', 'lictemp', 'licproof', 'licfound', 'licerasure'].some((k) => topics.has(k)) &&
    !/運転でき|まだ有効|乗れ(?:る|ます)|運転(?:し|可能)|免許は有効|失効(?:する|します|になる|ですか)/.test(s)
  )
    topics.delete('renewexpire')
  if (/無試験取得/.test(s) && !/運転でき|運転して|まだ有効/.test(s)) topics.delete('renewexpire')
  if (otherDocument(s)) {
    const explicit = s
      .split(/[。！？!?\n；;]/)
      .filter(
        (t) =>
          !otherDocument(t) &&
          /(?:免許|運転経歴)/.test(t) &&
          /必要|義務|紛失|なくし|再取得|条件|変更|どうする|代用/.test(t),
      )
    for (const id of licenceIds) if (!explicit.some((q) => licenceRequests(q).has(id))) topics.delete(id)
  }
  // A lost digital card mentioned in the first sentence is background
  // when the actual request is about driving before it is replaced.
  if (mynaIntent(s).today && !/再交付や|再交付と|再交付でき|申請でき/.test(s)) topics.delete('licreissue')
  if (mergerOnly(s)) topics.delete('licaddress')
  if (asksLicenceOffice(s)) {
    for (const id of licenceIds) topics.delete(id)
    topics.delete('renewexpire')
  }
  for (const [id, re] of Object.entries(supplements)) {
    const hit = s.match(re)
    if (!hit) continue
    if (id === 'allowance' && !/(?:遺産|相続|亡くな)/.test(s)) continue
    if (id === 'inheritance' && !/遺産|亡くな|相続|法定の/.test(s)) continue
    if (id === 'break' && /休憩は(?:いい|結構)|休憩(?:所|室|場|スペース)/.test(s)) continue
    if (id === 'wage' && /希望時給|求人|時給(?:換算|計算)|時給の希望|平均時給/.test(s)) continue
    if (id === 'marriage' && /離婚|婚姻届|結婚式/.test(s)) continue
    if (id === 'election' && /人気投票|投票所|投票用紙/.test(s)) continue
    add(id, hit[0])
  }
  spokenTopics(s, topics, add, notices)
  calendarTopics(s, topics, add, notices)
  // The licence has its own holiday and expiry rules. Only keep a
  // separate civil-law period when the question also asks about it.
  if ((licenceContext(s) || licenceRequests(s).size) && !/民法|民事|契約期間|初日不算入|期間計算/.test(s))
    topics.delete('period')
  if (/相続|遺産|亡くな/.test(s)) {
    const split = s.match(/取り分|分け方|分ければ|相続の割合|どう分け/)
    if (split) add('inheritance', split[0])
    const tax = s.match(/(?:相続|遺産).{0,18}?(?:税金|税額)/)
    if (tax && !/課税所得|給与|年収|贈与税/.test(tax[0])) add('estate', tax[0])
  }
  if (!pay && s.split(/[。!?;]/).some(compareLocalRate)) add('income', '所得税')
  if (pay) {
    if (
      !/(?<!非)(?:課税所得|課税総所得|所得控除後)(?:金額)?(?:が|は|:)?(?:別に)?[0-9千百十万一二三四五六七八九]/.test(
        s,
      )
    )
      topics.delete('income')
    add(
      'salary',
      s.match(/年収|年俸/)?.[0] ?? s.match(/給与|住民税|税金|手取り|森林環境税/)?.[0] ?? '給与の税金',
    )
  }
  if (
    !pay &&
    /復興特別所得税/.test(s) &&
    !/源泉徴収|予定納税|確定申告書|還付|計算書|非居住者|法人税/.test(s)
  ) {
    add('income', s.includes('課税所得') ? '課税所得' : '復興特別所得税')
  }
  // A tax or calculation named inside another title is not itself an extra request.
  if (
    topics.has('allowance') &&
    !/課税遺産|相続税の?総額|控除した後の(?:税額|税金)|相続税(?!の?(?:基礎)?控除|法15条)|(?:相続|遺産)[^給収贈]{0,20}(?:税額|税金)/.test(
      s,
    )
  )
    topics.delete('estate')
  if (topics.has('allowance') && /相続税の計算で養子/.test(s) && !/総額|税額/.test(s)) topics.delete('estate')
  if (
    topics.has('designation') &&
    !grantLanguage.test(s) &&
    !/付与|(?:有給|年休|有休)(?:休暇)?(?:が|の)?(?:付く|つく|もらえる)?日数|何日(?:もら|取れ|つく|[?。])|(?:有給|有休|年休)(?:休暇)?[とや・、]|(?:取得|義務)(?:と|や|・|、)(?:有給|有休|年休)/.test(
      s,
    )
  )
    topics.delete('leave')
  if (
    (topics.has('wage-conversion') || topics.has('wage-commission')) &&
    !/地域別|都道府県|かつ時給|時給[がは]?\d/.test(s)
  )
    topics.delete('wage')
  if (topics.has('stock') && !/国会|衆議院|参議院|議院|再可決|再議決/.test(s)) topics.delete('quorum')
  if (topics.has('damages') || topics.has('consumer-delay')) {
    const loan = loanLanguage(s) || /利息制限/.test(s) || (!membership.test(s) && /利息の上限|利息と/.test(s))
    const retail =
      /消費者契約|購入代金|商品代金|買い物|消費者の遅延|通販代金|サービス料金/.test(s) ||
      (!loan && membership.test(s))
    if (/消費者(?:契約)?の遅延損害金/.test(s) && !/(?:貸付|貸金|借入|ローン)(?:の)?遅延損害金/.test(s))
      topics.delete('damages')
    if (loan && !retail && !s.includes('消費者の遅延')) topics.delete('consumer-delay')
    else if (retail && !loan) topics.delete('damages')
    else if (!loan && !retail && topics.size === 2 && topics.has('damages') && topics.has('consumer-delay'))
      return { topics: [], notices }
    if (
      !/通常|借入(?:れ)?金利|利息制限法1条|利息の上限|年利(?!息)|金利|(?<!遅延|延滞)(?:利息|利子)(?!制限法(?:第)?[47]条)/.test(
        s,
      )
    )
      topics.delete('interest')
  }
  if (
    /(?:相続|遺産).*(?:贈与税|生前贈与)/.test(s) &&
    !/(?:遺産の取り分|法定相続分|相続割合|どう分け|分割)/.test(s) &&
    topics.get('inheritance') === '法定相続'
  )
    topics.delete('inheritance')
  for (const rule of [...rules, salary]) {
    const i = s.indexOf(rule.name)
    if (i >= 0 && lectureIds.has(rule.id) && !lectureRequests(s).has(rule.id)) continue
    if (i >= 0 && internationalIds.has(rule.id) && !internationalRequest(s).rules.has(rule.id)) continue
    if (i >= 0 && licenceIds.has(rule.id) && !licenceRequests(s).has(rule.id)) continue
    if (i >= 0 && renewalIds.has(rule.id) && !renewalRequests(s).has(rule.id)) continue
    if (i >= 0 && (!i || /[。、?・「やと:]/.test(s[i - 1]))) add(rule.id, rule.name)
  }
  const withheld: string[] = skipSalary ? ['salary'] : []
  if (lectureContext(s)) {
    if (transferOnly(s)) topics.delete('licaddress')
    if (certificateOnly(s)) for (const id of ['renewexpire', 'licagain']) topics.delete(id)
    if (
      topics.has('lessonskip') &&
      !/何歳|[0-9]歳|対象年齢|高齢者講習(?:も|を|は|が)?(?:受ける必要|必要|受けなければ)/.test(s)
    )
      topics.delete('renewsenior')
  }
  // A delivery that has not happened supplies no receipt date. Damage or
  // a different product is not automatically a change-of-mind return.
  if (shopIssue(s)) {
    topics.delete('mail-return')
    withheld.push('mail-return')
    if (!/訪問販売|電話勧誘販売|継続的役務|連鎖販売|訪問購入|業務提供誘引/.test(s)) {
      topics.delete('cooling')
      withheld.push('cooling')
    }
  }
  if (
    /(?:年金(?:からの?)?(?:天引き|特別徴収)|特別徴収の話)(?:の話|の質問)?(?:は|が|を)?(?:無関係|ではな|じゃな|不要|いらな)/.test(
      s,
    )
  ) {
    for (const id of [...collectionIds, 'respension']) {
      if (id === 'resmatch') continue
      if (topics.delete(id)) withheld.push(id)
    }
  }
  for (const id of residentCases(s).stop) {
    topics.delete(id)
    if (!withheld.includes(id)) withheld.push(id)
  }
  if (topics.has('income') && taxMentionOnly(s, 'income')) {
    topics.delete('income')
    withheld.push('income')
  }
  if (
    !insolvencyRequests(s).has('fundtax') &&
    /退職金|退職手当|退職所得/.test(s) &&
    /所得税|税額|税金/.test(s)
  )
    notices.push(
      '退職所得に関する税額は対象外です。退職金の総額を給与収入や課税所得として計算しないでください。',
    )
  roadTopics(s, topics, notices, withheld)
  workTopics(s, topics, withheld, notices)
  parentingTopics(s, topics, notices, withheld)
  employmentScope(s, topics, withheld, notices)
  preferFund(s, topics, (id) => {
    if (topics.delete(id)) withheld.push(id)
  })
  if (
    !/離職票/.test(s) &&
    notices.includes(severanceNotice) &&
    (topics.has('finalpay') ||
      topics.has('fundtax') ||
      topics.has('fundcase') ||
      topics.has('fundsum') ||
      topics.has('funditem') ||
      /所得税|税額|税金/.test(s))
  )
    notices.splice(notices.indexOf(severanceNotice), 1)
  if (topics.has('finalpay') && /退職金|退職手当/.test(s))
    notices.push(
      '通常の賃金について、請求後の支払期限を確認します。退職金の支給条件と支払日は退職金規程や雇用契約で別に確認してください。',
    )
  if (topics.has('careleave') && /記録|保存|保管/.test(s) && /義務|何年|期間/.test(s))
    notices.push(
      'ここで判定するのは介護休業を取れる日数と回数です。記録の保存義務は案内で確認し、個々の書類の保存期間は別に確認してください。',
    )
  if (topics.has('premium') && partialPremium(s) && notices.includes(overtimeNotice))
    notices.splice(notices.indexOf(overtimeNotice), 1)
  if (topics.has('premium') && partialPremium(s))
    notices.push(
      '時間帯と休日の種類から法定の割増率を確認します。未払額の確定には勤務記録と給与明細も必要です。',
    )
  insuranceTopics(s, topics, notices, withheld)
  const garage = garageRequests(s)
  if (
    garage.size &&
    !/駐(?:停)?車禁止|駐めて|駐車(?:し|でき|する|中)|出入口|消火栓|火災報知|工事区域|防火水槽|車庫の?前/.test(
      s,
    )
  )
    topics.delete('nopark')
  for (const id of garageIds) {
    const hit = garage.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const credits = creditRequests(s)
  for (const id of creditIds) {
    const hit = credits.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const charges = offenceRequests(s)
  for (const id of offenceIds) {
    const hit = charges.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const licenceFine = licenceFineRequest(s)
  if (licenceFine) {
    topics.set('licfine', licenceFine.word)
    if (!licenceFine.carry && topics.delete('liccarry')) withheld.push('liccarry')
  } else if (topics.delete('licfine')) withheld.push('licfine')
  const phone = phoneRequest(s)
  if (phone) topics.set('phonefine', phone.word)
  else if (topics.delete('phonefine')) withheld.push('phonefine')
  const charge = velocityRequest(s)
  if (charge) topics.set('speedfine', charge)
  else if (topics.delete('speedfine')) withheld.push('speedfine')
  const spacing = spacingRequests(s)
  for (const id of spacingIds) {
    const hit = spacing.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const pass = passingRequests(s)
  for (const id of passingIds) {
    const hit = pass.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const movements = manoeuvreRequests(s)
  if (pass.has('passzone')) {
    const cross = s.match(/横断歩道|自転車横断帯/)?.[0]
    if (
      cross &&
      /交差点|踏切|踏み切り|十字路/.test(s) &&
      !/駐車|停車|(?<!一般原動機付)自転車を|軽車両を|(?<!一般)原付を|横断歩道を過ぎた|横断歩道の先|横断歩道のない|横断歩道はない|自転車横断帯はない/.test(
        s,
      ) &&
      !topics.has('crosspass')
    )
      topics.set('crosspass', cross)
    if (
      /(?:車線|進路)変更と追い?越|追い?越しと(?:車線|進路)変更/.test(s) &&
      /それぞれ|違い|禁止|規制|できる/.test(s)
    )
      movements.set('lanechange', s.match(/(?:車線|進路)変更/)![0])
  }
  if (
    movements.has('laneassist') &&
    topics.has('hardbrake') &&
    !/急(?:停止|ブレーキ|減速).{0,15}(?:して|禁止|例外|違反|やむを得|かけ(?:た|ても|る)|踏|許)/.test(s)
  ) {
    topics.delete('hardbrake')
    withheld.push('hardbrake')
  }
  for (const id of manoeuvreIds) {
    const hit = movements.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  if (
    movements.size &&
    parkingTurn.test(s) &&
    !/駐車と停車|駐停車|駐車禁止|駐車(でき|したい|して|になる|にあた)|停車|乗り降り|荷物を|荷下ろし/.test(s)
  ) {
    for (const id of ['nopark', 'stoptype']) if (topics.delete(id)) withheld.push(id)
  }
  if (
    /車庫法/.test(s) &&
    !/消火栓|車庫(?!法)|駐車場の?(?:出入口|入口|出口)|火災報知機|工事区域|防火水槽|駐車禁止/.test(s) &&
    topics.delete('nopark')
  )
    withheld.push('nopark')
  const roadside = roadsideRequests(s)
  for (const id of roadsideIds) {
    const hit = roadside.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const cargo = cargoRequests(s)
  for (const id of cargoIds) {
    const hit = cargo.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const copies = copiesRequests(s)
  for (const id of copiesIds) {
    const hit = copies.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const employer = employerRequests(s)
  for (const id of employerIds) {
    const hit = employer.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const employerInfo = employerGuides(s)
  if (employer.size || employerInfo.size) {
    for (let i = notices.length - 1; i >= 0; i--) {
      if (
        notices[i] === severanceNotice &&
        (employer.has('jobletter') ||
          employerInfo.has('notice-arrival') ||
          employerInfo.has('notice-distinction'))
      ) {
        if (/退職金/.test(s)) notices[i] = '退職金の手続は別に確認してください。'
        else notices.splice(i, 1)
      } else if (
        notices[i].startsWith('雇用保険は所定時間') &&
        ([...employer.keys()].some((k) => k.startsWith('job')) || employerInfo.has('notice-job'))
      )
        notices.splice(i, 1)
    }
  }
  const occupation = occupationRequests(s)
  for (const id of occupationIds) {
    const hit = occupation.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  // A room is not a duration. Keep the two issues when both are asked for.
  if (/(?:休憩|休けい)(?:用)?(?:の)?(?:できる)?(?:室|所|場所|場|部屋|設備|スペース|施設)/.test(s)) {
    if (/休憩時間|休けい時間|休憩は何分|何分(?:の)?休憩|何分(?:間)?休め|休憩の長さ/.test(s))
      topics.set('break', '休憩時間')
    else topics.delete('break')
  }
  if (
    occupation.has('exampart') &&
    /無期(?:雇用|契約)/.test(s) &&
    !/転換|切り?替|申込|更新拒否|無期に|無期にな/.test(s)
  )
    topics.delete('conversion')
  if (
    /(?:健康診断|健診).{0,12}(?:受診時間|受診中|受ける時間).{0,6}有給扱い/.test(s) &&
    !/有給休暇|年休|付与/.test(s)
  )
    topics.delete('leave')
  const expenses = expenseRequest(s).rules
  if (
    expenses.has('medcost') &&
    topics.has('income') &&
    /課税所得/.test(s) &&
    !/所得税|税率|復興税|税額|所得割|国税/.test(s)
  ) {
    topics.delete('income')
    withheld.push('income')
  }
  if (
    topics.has('salary') &&
    ((/医療費控除/.test(s) &&
      /住民税/.test(s) &&
      !/年収|年俸|給与|手取り|給料|税金の内訳|復興特別所得税/.test(s)) ||
      (expenses.has('medcost') &&
        /課税所得/.test(s) &&
        !/税金|所得税|復興税|税率|税額|国税|住民税|市民税|特別区民税|手取り|手元|各税|諸税/.test(s)))
  ) {
    topics.delete('salary')
    withheld.push('salary')
  }
  for (const id of expenseIds) {
    const hit = expenses.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const wardens = wardenRequests(s)
  for (const id of wardenIds) {
    const hit = wardens.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const tickets = ticketRequests(s)
  for (const id of ticketIds) {
    const hit = tickets.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  if (
    tickets.size &&
    !/(?:何歳|何才|対象年齢|年齢条件|年齢の条件|年齢も)/.test(s) &&
    topics.delete('blueticket')
  )
    withheld.push('blueticket')
  const parking = parkingRequests(s)
  for (const id of parkingIds) {
    const hit = parking.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const life = lifeRequests(s)
  medicalTopics(s, topics, notices, withheld, life)
  if (
    (life.hints.has('nhiloss') || life.hints.has('nhispan') || life.hints.has('nhiincome')) &&
    !/更新|適法|違法|不当|予告|無期|正当|有効|無効|可否|許され|撤回|解雇でき|雇い?止め(?:は|が|を)/.test(s)
  ) {
    const notice = notices.findIndex((text) => text.startsWith('雇止めの可否'))
    if (notice >= 0) notices.splice(notice, 1)
  }
  for (const [id, label] of life.hints)
    if ((billingIds.has(id) || pensionReliefIds.has(id)) && !withheld.includes(id)) topics.set(id, label)
  // An employer's filing after a resignation does not by itself ask about the
  // departing employee's options. Preserve either route when expressly asked.
  if (
    employer.has('jobletter') ||
    employer.has('jobexit') ||
    employer.has('hireout') ||
    employerInfo.has('notice-social-end') ||
    employerInfo.has('notice-job')
  ) {
    if (!/国保|国民健康保険|退職後の健康保険|本人の健康保険/.test(s)) life.stop.add('nhi')
    if (!/任意継続|任継|退職後の健康保険|本人の健康保険/.test(s)) life.stop.add('voluntary')
  }
  successionTopics(s, topics, notices, withheld)
  // Per-sentence matches cannot lose the scope of an earlier sentence.
  // For example, a work injury followed by an insurance question is not a
  // request to calculate the final day of coverage after changing jobs.
  for (const id of householdIds) if (!life.hints.has(id) && topics.has(id)) life.stop.add(id)
  for (const id of life.stop) {
    topics.delete(id)
    if (!withheld.includes(id)) withheld.push(id)
  }
  if (
    /財産(?:の)?分与/.test(s) &&
    (!topics.has('assetlimit') || /財産(?:の)?分与(?:の|は|を)?(?:何割|割合|いくら|金額|対象|税金)/.test(s))
  )
    notices.push('財産分与は家裁への申立期間を確認できます。分ける額・割合や個々の財産の扱いは判断しません。')
  if (
    /年金の?分割|[3三]号分割|合意分割/.test(s) &&
    (!topics.has('splitlimit') || /分割(?:の|は|を)?(?:割合|対象|金額|いくら|何割)/.test(s))
  )
    notices.push(
      '離婚時の年金分割は、通常の請求期間を確認できます。対象期間、分割額・割合や受給資格は別の問題です。',
    )
  if (/養育費/.test(s) && !topics.has('legalcare') && !topics.has('carepriority'))
    notices.push(
      '通常の養育費は事情により異なります。取決め前の法定養育費の月額と、取決め後の先取特権の上限は別々に確認できます。',
    )
  if (/親権/.test(s) && !topics.has('jointcare') && !/養子縁組|個人情報|開示請求/.test(s))
    notices.push('既に父母双方が親権者の場合の行使方法を確認できます。どちらを親権者とするかは判定しません。')
  inheritanceTaxTopics(s, topics, notices, withheld)
  pensionQuestions(s, topics, notices, withheld)
  reviewContext(s, topics, notices, withheld)
  distinguishGoals(s, topics, withheld, notices)
  filingScope(s, topics, withheld, notices)
  accidentScope(s, topics, withheld, notices)
  serviceScope(s, topics, withheld)
  for (const id of enrollmentStops(s)) {
    topics.delete(id)
    if (!withheld.includes(id)) withheld.push(id)
  }
  const coverageRequests = requestedCoverage(s)
  for (const [id, term] of coverageRequests) {
    const idx = withheld.indexOf(id)
    if (idx !== -1) withheld.splice(idx, 1)
    if (!topics.has(id)) topics.set(id, term)
  }
  if (
    debtSupport(s) &&
    !/利息制限|利息(?:の)?上限|制限利率|(?:利率|金利|利子).{0,9}(?:計算|高すぎ|違法|上限|超過|何[%パ]|年利|適法)|年利[0-9]|元本.{0,7}円|遅延損害金/.test(
      s,
    )
  ) {
    for (const id of ['interest', 'damages']) if (topics.delete(id)) withheld.push(id)
  }
  const trade = tradeRequests(s)
  for (const id of trade.stop) {
    topics.delete(id)
    if (!withheld.includes(id)) withheld.push(id)
  }
  for (const [id, word] of trade.hints) if (!topics.has(id) && !withheld.includes(id)) topics.set(id, word)
  if (topics.has('cooling') && phoneDispute(s))
    notices.push(
      '断るために返した書類が申込みや契約になるかは、勧誘の内容と書類を確認する必要があります。ここで確認するのは、制度が適用される場合の期間だけです。',
    )
  if (topics.has('cooling') && saleToVisitor(s))
    notices.push(
      '買い取られた品を取り戻せるかは、引渡しや第三者への譲渡などの事情にもよります。訪問購入の期間の確認だけでは決まりません。',
    )
  if (topics.has('visitkind') && solicitedGoods(s))
    notices.push(
      'まず、商品をどこで申し込み、どう誘われたかを確認します。勧誘を理由に契約を取り消せるかや、返金・景品の扱いはここでは決まりません。',
    )
  const incidentLimit = incidentNotice(s)
  if (incidentLimit) notices.push(incidentLimit)
  if (certificateInquiryOnly(s)) for (const id of proofIds) if (topics.delete(id)) withheld.push(id)
  if (incidentStatement(s)) {
    for (const id of ['crashreport', 'crashaid']) if (topics.delete(id)) withheld.push(id)
  }
  const overseas = internationalRequest(s)
  const international = overseas.rules
  if (international.size || overseas.guides.size) {
    // A lapse or an additional licence may be a fact about the Japanese permit,
    // not a second request to restore the licence or to analyse a traffic offence.
    if (
      !/国内で(?:も|の)?運転|失効後.{0,8}(?:手続|再取得|更新)|期限切れ.{0,8}更新|更新をし忘れ|更新を忘れ|取り直|再取得|更新期限|再交付/.test(
        s,
      )
    )
      topics.delete('renewexpire')
    if (
      international.has('visituse') ||
      overseas.guides.has('visitor-carry') ||
      !/携帯|持参|持ち歩|不携帯|忘れ/.test(s)
    )
      topics.delete('liccarry')
  }
  if (
    (international.size || overseas.guides.size) &&
    /(?:日本|国内)(?:の)?(?:運転)?免許証?.{0,14}(期間前更新|特例更新|前倒し更新|更新期間前|早めに更新)/.test(
      s,
    )
  ) {
    topics.set('renewearly', s.match(/期間前更新|特例更新|前倒し更新|更新期間前|早めに更新/)![0])
  }
  for (const id of internationalIds) {
    const hit = international.get(id)
    if (hit) topics.set(id, hit)
    else if (topics.delete(id)) withheld.push(id)
  }
  const staff = staffRequests(s)
  for (const id of staff.omit) if (topics.delete(id)) withheld.push(id)
  for (const [id, word] of staff.rules) if (!staff.omit.has(id)) topics.set(id, word)
  if (staff.guides.has('retire-terms') && !s.includes('離職票')) {
    const i = notices.indexOf(severanceNotice)
    if (i >= 0) notices.splice(i, 1)
  }
  const basic = basicRequest(s)
  if (basic) {
    topics.set('jobdaily', basic)
    if (
      !/時給に|時間額に|時給換算|最低賃金|最賃|1時間あたり|換算時給|時給はいくら/.test(s) &&
      topics.delete('wage-conversion')
    )
      withheld.push('wage-conversion')
    const pos = notices.indexOf(benefitNotice)
    if (pos >= 0) notices.splice(pos, 1)
    if (/月額|月にいくら|毎月|総額|全部で|合計|振り?込|入金|給付制限/.test(s))
      notices.push(
        'ここで試算する基本手当は1日分です。実際に認定される日数や就労の状況で支給額が変わります。振込日や給付制限の最終日は受給資格者証やハローワークで確認してください。',
      )
    if (
      !/受給資格(?!者証)|加入期間|被保険者期間|受給要件|受給条件|(?:基本手当|失業(?:手当|給付|保険))の?条件|何か月必要|もらえるか(?:どうか)?と|対象に|休業手当/.test(
        s,
      ) &&
      topics.delete('jobqual')
    )
      withheld.push('jobqual')
  } else if (topics.delete('jobdaily')) withheld.push('jobdaily')
  const rejob = rejobRequest(s)
  if (rejob) {
    topics.set('rejob', rejob)
    const i = notices.indexOf(benefitNotice)
    if (
      i >= 0 &&
      !/振り?込|給付制限|総額|基本手当(?:の?日額)?(?:が|は|って|を|の)?(?:いくら|何円|計算|知りたい|教えて|金額)/.test(
        s,
      )
    )
      notices.splice(i, 1)
    if (!alsoBenefitDays(s) && topics.delete('jobdays')) withheld.push('jobdays')
    if (
      !/受給資格(?!者証)|加入期間|被保険者期間|(?:基本手当|失業(?:保険|手当|給付)|雇用保険)の?受給(?:要件|条件)/.test(
        s,
      ) &&
      topics.delete('jobqual')
    )
      withheld.push('jobqual')
  } else if (/再就職手当/.test(s) && topics.delete('rejob')) withheld.push('rejob')
  if (rejobTax(s) && !/年収|払う税|給与|退職金|課税所得|年末調整|副業|事業所得|贈与税/.test(s))
    for (const id of ['payfile', 'income', 'townfile']) if (topics.delete(id)) withheld.push(id)
  const benefits = jobRequest(s)
  if (
    (benefits.guides.has('job-card-pay') || benefits.guides.has('job-daily-limits')) &&
    notices.includes(benefitNotice) &&
    !/振り?込|制限/.test(s)
  )
    notices.splice(notices.indexOf(benefitNotice), 1)
  for (const id of benefits.remove) if (topics.delete(id)) withheld.push(id)
  if (phone?.conduct && !topics.has('drivephone')) topics.set('drivephone', phone.action)
  if (phone && !phone.conduct && topics.delete('drivephone')) withheld.push('drivephone')
  for (const id of creditContext(s, credits)) if (topics.delete(id)) withheld.push(id)
  for (const id of offenceContext(s, charges)) if (topics.delete(id)) withheld.push(id)
  for (const id of speedContext(s)) if (topics.delete(id)) withheld.push(id)
  for (const id of spacingContext(s, spacing)) if (topics.delete(id)) withheld.push(id)
  const time = workTimeRequest(s)
  for (const id of time.remove) if (topics.delete(id)) withheld.push(id)
  for (const [id, word] of time.rules) if (!topics.has(id)) topics.set(id, word)
  if (
    (topics.has('weekextra') ||
      topics.has('paymonth') ||
      [...time.guides].some((k) => k !== 'shift-leave')) &&
    notices.includes(overtimeNotice)
  )
    notices.splice(notices.indexOf(overtimeNotice), 1)
  const lamps = lightingRequests(s)
  for (const id of lightingIds) {
    const word = lamps.get(id)
    if (word) topics.set(id, word)
    else if (topics.delete(id)) withheld.push(id)
  }
  const lanes = laneRequests(s)
  for (const id of laneIds) {
    const word = lanes.get(id)
    if (word) topics.set(id, word)
    else if (topics.delete(id)) withheld.push(id)
  }
  if (
    lanes.has('arrowlane') &&
    !/位置取り|どこに寄|どの位置|右折方法|左折方法|中央に寄|右端か|左端か|一方通行|側端|寄せ方|小回り(?:で|を)する|駐車場/.test(
      s,
    ) &&
    topics.delete('turnpath')
  )
    withheld.push('turnpath')
  if (
    ['arrowrate', 'priorityrate', 'towrate'].some((id) => charges.has(id)) &&
    !/何歳|何才|未満|年齢|青切符|制度|いつから|対象年齢|[0-9]+歳/.test(s) &&
    topics.delete('blueticket')
  )
    withheld.push('blueticket')
  if (
    lanes.has('arrowlane') &&
    /緊急自動車に(?:進路|道)を譲るため/.test(s) &&
    !/どこに|どちらに|どう譲|どのように|寄るべき|左に寄|一時停止|緊急自動車への対応/.test(s) &&
    topics.delete('emergency')
  )
    withheld.push('emergency')
  const fixedTerms = termRequests(s)
  for (const id of termIds) {
    const label = fixedTerms.get(id)
    if (label) topics.set(id, label)
    else if (topics.delete(id)) withheld.push(id)
  }
  if (
    fixedTerms.size &&
    /(?:契約)?満了日|雇い?止め/.test(s) &&
    !/初日不算入|期間計算|民法|から(?:の)?\d+(?:日|年|週間|か月)(?:後|間の満了)|契約期間の計算/.test(s) &&
    topics.delete('period')
  )
    withheld.push('period')
  if (fixedTerms.size || uncertainTerm(s)) {
    const idx = notices.findIndex((n) => n.startsWith('雇止めの可否'))
    if (idx >= 0) notices.splice(idx, 1)
    if (!/無期(?:転換|雇用|契約|に)|5年|五年/.test(s) && topics.delete('conversion'))
      withheld.push('conversion')
    if (!/解雇|予告手当/.test(s) && topics.delete('notice')) withheld.push('notice')
  }
  if (pay && topics.has('salary')) notices.push(...salaryWarnings(s))
  // A quote for a different tax year must not silently reuse the 2026 rates.
  for (const id of ['income', 'salary']) {
    if (!topics.has(id)) continue
    const different =
      (id === 'income' || /復興特別所得税/.test(s)) &&
      s
        .split(/[。;?!]/)
        .some(
          (clause) =>
            /課税所得|所得税|所得控除後/.test(clause) &&
            /(?:19\d\d|20(?!26)\d\d)年(?!度)|令和(?!0?8年|八年)(?:[元0-9一二三四五六七八九十]+)年(?!度)|平成\d+年|(?:来年|去年|昨年)(?:分|の所得税|の復興)/.test(
              clause,
            ),
        )
    if (different || /防衛特別所得税/.test(s)) {
      topics.delete(id)
      withheld.push(id)
      notices.push(
        '所得税と復興特別所得税の試算は2026年分です。別の年や防衛特別所得税の計算には対応していません。',
      )
    }
  }
  for (const [id, label] of topics) {
    const listedSalary =
      id === 'salary' &&
      list &&
      (topics.has('resplace') || topics.has('payfile') || topics.has('townfile') || topics.has('yearadjust'))
    const reason = listedSalary || coverageRequests.has(id) ? undefined : outsidePurpose(s, id, topics)
    if (reason) {
      if (!notices.includes(reason.message)) notices.push(reason.message)
      if (reason.remove) {
        withheld.push(id)
        topics.delete(id)
        continue
      }
    }
    const end = s.indexOf(label)
    if (
      end >= 0 &&
      // Declining a certificate can itself be the fact being assessed.
      !(
        id === 'jobletter' &&
        /(?:社員|退職者|本人|従業員|離職者|と言|と答|と明|と言わ|と申|場合|離職証明書|添付|何歳|歳以|省略)/.test(
          s,
        )
      ) &&
      // Asking whether a procedure is unnecessary still requests an answer.
      !(
        garageIds.has(id) &&
        /^(?:は|が)?(?:不要|いらない)(?:です|なんです|なのでしょう|でしょう|の|って本当|んです)?(?:か|[?？])/.test(
          s.slice(end + label.length),
        )
      ) &&
      !(
        (id === 'pedaluse' || ['payfile', 'pensionfile', 'townfile', 'yearadjust'].includes(id)) &&
        (label === '免許' || /申告|調整/.test(label)) &&
        /^(?:は)?(?:不要|いらない)(?:です|なんです|なのでしょう|でしょう|の)?(?:か|[?？])/.test(
          s.slice(end + label.length),
        )
      ) &&
      /^(?:の?こと)?(?:は|を|に)?(?:不要|いいです|結構|以外|除いて|除く|抜き|聞いていない|関係ない|いらない|ではなく|じゃなく)/.test(
        s.slice(end + label.length),
      )
    ) {
      withheld.push(id)
      topics.delete(id)
    }
  }
  if (topics.has('resplace') && topics.has('salary'))
    notices.push(
      '給与の試算は2026年分の所得税と2027年度の住民税です。転居後の納付先は、通知書にある年度の1月1日を基準に別に確認します。',
    )
  // Retain the effect the user requested. Both pension periods often
  // share just one "年金" and both city questions share one move date.
  if (topics.has('resprior') && topics.has('respension') && /本徴収/.test(s)) {
    topics.set('respension', '本徴収')
    if (/仮徴収/.test(s)) topics.set('resprior', '仮徴収')
  }
  if (topics.has('resmove') && topics.has('resplace')) {
    const pension = s.match(/年金/)
    if (pension) topics.set('resmove', pension[0])
  }
  const at = (label: string) => (s.includes(label) ? s.indexOf(label) : s.length)
  const ordered = [...topics]
    .map(([id, trigger]) => ({ id, trigger }))
    .sort((a, b) => at(a.trigger) - at(b.trigger))
  // Ask for the reimbursement calculation first so its verified total can
  // be offered to the ordinary deduction. Keep unrelated topics stable.
  const net = ordered.findIndex((t) => t.id === 'mednet')
  const cost = ordered.findIndex((t) => t.id === 'medcost')
  if (cost >= 0 && net > cost) ordered.splice(cost, 0, ...ordered.splice(net, 1))
  if (topics.has('salary') && (topics.has('medcost') || topics.has('medotc')))
    notices.push(salaryExpenseCaution)
  return {
    ...(withheld.length ? { withheld } : {}),
    topics: ordered,
    notices,
  }
}
