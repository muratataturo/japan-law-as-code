import { termRequests, uncertainTerm } from '../router/term.ts'
import { withoutCreditDays } from '../router/credits.ts'
import { cite, supplement } from '../source.ts'
import { internationalRequest } from '../router/international.ts'
import { internationalGuides, type InternationalGuide } from './international-guides.ts'
import { jobRequest } from '../router/job-benefits.ts'
import { jobGuides, type JobGuide } from './job-guides.ts'
import { consumerGuides, type ConsumerKey } from './consumer-guides.ts'
import { debtSupport, shopIssue } from '../router/consumer-safety.ts'
import { injuryGuides, injurySick } from './injury-guides.ts'
import { emergency } from './immediate.ts'
import { mobilityAnswers, separateMotor } from '../router/mobility.ts'
import { textOnlyRoadGuides } from '../router/road-scenes.ts'
import { needsPicture } from './missing-details.ts'
import { needsSubjectBeforeRouting, suppliedSubject } from './subject-details.ts'
import { bicycleOnFoot } from '../router/road-duties.ts'
import locations from '../../data/guide-locations.json' with { type: 'json' }
import links from '../../data/guide-links.lock.json' with { type: 'json' }
import { enrollmentGuides, recordTaxQuestion } from '../router/enrollment.ts'
import { employmentAdvice, employmentAnswers, type EmploymentKey } from './employment-guides.ts'
import { unlimitedWork } from './plan/work-questions.ts'
import { caseContinuation, caseGuides, privacyGuides } from './case-guides.ts'
import { pensionPeriod } from '../router/collection.ts'
import { residentCases } from '../router/resident-cases.ts'
import { residentCaseView } from './resident-case-views.ts'
import { initialIssue } from './street-requests.ts'
import { initialOffice } from './road-infrastructure.ts'
import { roadAdvice, roadAnswers, type RoadGuideKey } from './road-guides.ts'
import { workTimeRequest, type TimeGuide } from '../router/work-time.ts'
import { timeGuides } from './time-guides.ts'
import { portalGuides, portalRequest, transferUpdate, type PortalKey } from './portal-guides.ts'
import { volumes } from './articles.ts'
import { ownForeignStatus, relativeAbroad } from './plan/context-goals.ts'
import { contextGuides } from './context-guides.ts'
import { selectRoadView } from './road-views.ts'
import { residentDetail, workerDetail, useGuideView, type GuideView } from './guide-views.ts'
import { staffRequests } from '../router/staff.ts'
import { workplaceHelp } from './plan/workplace-help.ts'
import { residentContext, residentPhrases } from '../router/resident-context.ts'
import { employerGuides, type EmployerGuide } from '../router/employer.ts'
import { occupationGuides, type OccupationGuide } from '../router/occupation.ts'
import { copiesGuides, type CopiesGuide } from '../router/copies.ts'
import { employerAdvice } from './employer-guides.ts'
import { occupationAdvice } from './occupation-guides.ts'
import { copiesAdvice } from './copies-guides.ts'
import { lifeRequests, remoteMove, type LifeGuide } from '../router/life.ts'
import { tradeRequests, type TradeGuide } from '../router/trade.ts'
import { streetRequests, type StreetGuide } from '../router/street.ts'
import { streetGuides, streetPoints } from './street-guides.ts'
import { tradeGuides } from './trade-guides.ts'
import { lifeGuides } from './life-guides.ts'
import { paymentGuides } from './payment-guides.ts'
import { paymentRequests, type NoticeTopic } from '../router/payment.ts'
import { expenseRequest, type ExpenseAdvice } from '../router/health-expenses.ts'
import { expenseGuides } from './expense-guides.ts'
import { residentGuides } from './resident-guides.ts'
import { taxGuides } from './tax-guides.ts'
import { procedureGuides, reviewContinuation } from './procedure-guides.ts'
import { provisionGuides } from './provision-guides.ts'
import { pensionGuides } from './pension-guides.ts'
import { pensionContext, type PensionGuideKey } from './plan/pension-context.ts'

// A short, cited explanation can help even when there is no decision procedure.
// These responses never collect facts or count as an automatic calculation.
export type SourceKey = keyof typeof links | keyof typeof locations
export type Guidance = {
  title: string
  answer: string
  limit: string
  refs: string[]
  sources: SourceKey[]
}
export type Guide = Guidance & {
  initialOffice?: number
  initialIssue?: number
  view?: 'on-foot' | GuideView
} & (
    | { id: string; topic: RegExp; goal: RegExp; exclude?: RegExp; excludeClause?: RegExp }
    | { id: 'resident-post' | 'resident-common-life' | 'resident-income-words'; explanation: true }
    | { id: InternationalGuide; international: true }
    | { id: JobGuide; job: true }
    | { id: TimeGuide; time: true }
    | { id: PortalKey; portal: true }
    | { id: ExpenseAdvice; expense: true }
    | { id: PensionGuideKey; pension: true }
    | { id: RoadGuideKey; road: true }
    | { id: EmploymentKey; employment: true }
    | { id: NoticeTopic; payment: true }
    | { id: TradeGuide; trade: true }
    | { id: StreetGuide; street: true }
    | { id: EmployerGuide; employer: true }
    | { id: OccupationGuide; occupation: true }
    | { id: CopiesGuide; copies: true }
    | { id: LifeGuide; life: true }
    | { id: ConsumerKey; consumer: true }
  )
const domestic = /国外|外国|海外|在外|大使館|領事館|在留資格|帰化|国籍|米国|アメリカ/
const place =
  /どこ(?:へ|に|で)|どちら(?:へ|に|で)|場所|窓口|提出先|届出先|何時|夜間|時間外|休日|土日|祝日|受け?付け?時間/
const form =
  /必要(?:な|とする)(?:物|もの|書類|用紙)|添付|書類|持ち物|そろえ|揃え|何を持|証明書を?なく|証明書がない/
const person =
  /誰|だれ|届出(?:義務)?人|届出義務者|届け?出る人|親以外|祖父母|父親|母親|届け?出られる人|代わりに/
const birth = /出生(?:の)?届/
const death = /死亡(?:の)?届/
const visit = '受付時間、夜間・休日の預かりや後日の確認方法は、提出先の自治体に確認してください。'
const paid = /年次有給休暇|有給休暇|年休|有休|有給(?!の?扱い)/
const move = /転出届|転入届|転居届|引っ?越し|転[入出居].{0,10}手続/
export const guides: Guide[] = [
  ...consumerGuides,
  ...timeGuides,
  ...internationalGuides,
  ...jobGuides,
  ...portalGuides,
  {
    id: 'emergency-119',
    topic: /救急車|119/,
    goal: /呼びたい|通報/,
    title: '救急車を呼ぶときの伝え方',
    answer:
      '安全な場所から電話で「救急です」と伝え、指令員の質問に沿って、場所、何が起きたか、けが人の様子を知らせてください。住所が分からなければ近くの建物や交差点が目印になります。',
    limit:
      'この画面からは通報できません。電話がつながらないときは、周りの人や近くの店に119番通報を頼むか、公衆電話を使ってください。',
    refs: [],
    sources: ['ambulance'],
  },
  ...Object.entries(employmentAdvice).map(([id, g]) => ({
    ...g,
    id: id as EmploymentKey,
    employment: true as const,
  })),
  ...Object.entries(roadAdvice).map(([id, g]) => ({ ...g, id: id as RoadGuideKey, road: true as const })),
  ...injuryGuides,
  ...procedureGuides,
  ...provisionGuides,
  ...taxGuides,
  ...expenseGuides,
  ...residentGuides,
  ...Object.entries(streetGuides).map(([id, g]) => ({ id: id as StreetGuide, street: true as const, ...g })),
  ...Object.entries(tradeGuides).map(([id, g]) => ({ id: id as TradeGuide, trade: true as const, ...g })),
  ...Object.entries(employerAdvice).map(([id, g]) => ({
    id: id as EmployerGuide,
    employer: true as const,
    ...g,
  })),
  ...Object.entries(occupationAdvice).map(([id, g]) => ({
    id: id as OccupationGuide,
    occupation: true as const,
    ...g,
  })),
  ...Object.entries(copiesAdvice).map(([id, g]) => ({ id: id as CopiesGuide, copies: true as const, ...g })),
  ...Object.entries(lifeGuides).map(([id, g]) => ({ id: id as LifeGuide, life: true as const, ...g })),
  ...Object.entries(paymentGuides).map(([id, g]) => ({
    id: id as NoticeTopic,
    payment: true as const,
    ...g,
  })),
  ...contextGuides,
  ...caseGuides,
  ...privacyGuides,
  ...Object.entries(pensionGuides).map(([id, g]) => ({
    ...g,
    pension: true as const,
    id: id as PensionGuideKey,
  })),
  {
    id: 'maternity-credit',
    topic: /出産手当金|出産育児一時金/,
    goal: /医療費控除|医療費を?補[填て]|医療費から差し?引/,
    title: '医療費控除で出産手当金を引く必要はありません',
    answer:
      '健康保険の出産手当金は休業中の収入を補う給付で、医療費控除の計算で医療費から差し引きません。出産育児一時金は、その給付の対象になった出産費用から差し引きます。',
    limit: '明細で給付名と対象の費用を確認してください。医療費控除の額や個別の申告内容は計算していません。',
    refs: ['income.73.1', 'health.102.1', 'health.101'],
    sources: ['maternityCredit'],
  },
  {
    id: 'sick-pay-change',
    topic: /傷病手当金/,
    goal: /(?:再雇用|転職|給与|給料|賃金).{0,40}(?:減額|変わ[るり]|下が|影響|再計算)/,
    title: '傷病手当金の基準と、休業中に受ける給与',
    answer:
      '日額は原則、支給開始日の月までの直近12か月の標準報酬月額の平均から求めます。休業日に対応する報酬を受けられる場合は、その額と手当金の日額を比べ、報酬が少なければ差額が支給されます。',
    limit:
      '再雇用時の給与だけでは決まりません。支給開始日、被保険者期間、資格の継続、休業中の給与の内訳を加入先で確認してください。加入が12か月未満の場合は計算が異なります。',
    refs: ['health.99.2', 'health.108.1'],
    sources: ['sickAmount'],
  },
  {
    id: 'birth-office',
    topic: birth,
    goal: place,
    exclude: domestic,
    title: '出生届を出せる場所',
    answer: '国内の通常の届出では、子の出生地、本籍地、届出人の所在地のいずれかの市区町村に提出できます。',
    limit: visit,
    refs: ['registry.25.1', 'registry.51.1'],
    sources: ['birth'],
  },
  {
    id: 'birth-reporter',
    topic: birth,
    goal: person,
    exclude: domestic,
    title: '出生届の届出人',
    answer:
      '戸籍法52条の「嫡出子」は父または母が届け出ます。出生前に父母が離婚した場合と「嫡出でない子」の場合は母が届け出ます。届出義務者が届け出られないときには、同居者や出産の立会人などに関する別の定めがあります。',
    limit: '届出人と窓口に書類を持参する人は区別してください。代理での持参は提出先へ確認してください。',
    refs: ['registry.52'],
    sources: ['birth'],
  },
  {
    id: 'birth-papers',
    topic: birth,
    goal: form,
    exclude: domestic,
    title: '出生届の書類',
    answer:
      '医師や助産師などが出産に立ち会ったときは、原則として出生証明書を添えます。法務省の届書用紙は出生証明書と一体です。',
    limit: 'やむを得ない事情がある場合や当日の持ち物は、提出先の自治体に確認してください。',
    refs: ['registry.49.3'],
    sources: ['birth'],
  },
  {
    id: 'death-office',
    topic: death,
    goal: place,
    exclude: domestic,
    title: '死亡届を出せる場所',
    answer:
      '国内の通常の届出では、亡くなった方の死亡地、本籍地、届出人の所在地のいずれかの市区町村に提出できます。',
    limit: visit,
    refs: ['registry.25.1', 'registry.88.1'],
    sources: ['death'],
  },
  {
    id: 'death-reporter',
    topic: death,
    goal: person,
    exclude: domestic,
    title: '死亡届を出す人',
    answer:
      '届出義務は同居の親族、その他の同居者、家主・地主や家屋・土地の管理人の順ですが、届出自体は順番にかかわらずできます。同居していない親族や後見人等も届け出られます。',
    limit: '実際に届出できる資格や証明書類については提出先で確認してください。',
    refs: ['registry.87'],
    sources: ['death'],
  },
  {
    id: 'death-papers',
    topic: death,
    goal: form,
    exclude: domestic,
    title: '死亡届に添える書類',
    answer:
      '原則として死亡診断書か死体検案書を添えます。やむを得ず取得できない場合は、死亡の事実を示す別の書面と、取得できない理由の記載に関する定めがあります。',
    limit: '具体的にどの書類で受け付けられるかは提出先に確認してください。',
    refs: ['registry.86'],
    sources: ['death'],
  },
  {
    id: 'leave-hours',
    topic: paid,
    goal: /時間単位|時間休|1時間ずつ|時間ごと|半日|半休/,
    title: '年休を時間単位・半日単位で取るには',
    answer:
      '時間単位の年休は、書面で労使協定を結んだ事業場で対象となる労働者が請求する仕組みです。上限は年5日分です。半日単位は、本人が希望し会社が同意して、1日単位の取得を妨げない場合に認められます。',
    limit: '労使協定の対象、使える時間数や申請手順は勤務先で確認してください。',
    refs: ['labor.39.4'],
    sources: ['leaf', 'leave'],
  },
  {
    id: 'leave-bonus',
    topic: paid,
    goal: /皆勤手当|精勤手当|賞与|ボーナス|昇給|評価を下げ|マイナス評価|査定|不利益な?扱い/,
    title: '年休取得と皆勤手当・賞与・昇給の査定',
    answer:
      '厚生労働省は、年休を取ったことで金額や支給基準に差をつけ、取得を事実上抑える不利益な取扱いをしないよう説明しています。',
    limit:
      '年休を取ると皆勤手当を支払わないという扱いにも注意が必要です。具体的な査定や規程の効力は個別の確認が必要です。年休の付与基準は下記の条文、査定の考え方は厚生労働省の案内で確認できます。',
    refs: ['labor.39.1'],
    sources: ['intent', 'paidAttendance', 'paidSafeguard'],
  },
  {
    id: 'work-rules',
    topic: /就業規則/,
    goal: /作成手続|意見書|労働者代表|過半数代表|意見聴取|誰の意見|どのような手続|どんな手続|届出の方法|提出先|作成.{0,12}(?:留意|注意|気をつけ|気を付け)/,
    title: '就業規則を作る・変更するときの意見聴取',
    answer:
      '事業場で労働者の過半数を組織する労働組合があればその組合、なければ過半数代表者に意見を聴きます。届出の際には意見を記した書面を添え、所轄の労働基準監督署長に届け出ます。',
    limit: '個別の変更の有効性や、特定の雇用形態について追加で必要な手続までは判定しません。',
    refs: ['labor.89', 'labor.90'],
    sources: ['reg2'],
  },
  {
    id: 'dismissal-exception',
    topic: /解雇予告|即時解雇/,
    goal: /除外|しなくて|不要|必要ない|支払わず|払わない|認定|なしで/,
    title: '解雇予告の例外を確認するとき',
    answer:
      'やむを得ない事由で事業を続けられなくなった場合や、労働者の責めに帰すべき事由を理由とする場合には、監督署の除外認定が関わります。雇用の形態・期間による適用除外は労働基準法21条に別の定めがあります。',
    limit: '解雇自体の有効性と予告義務は別です。個別の認定については所轄の労働基準監督署で確認してください。',
    refs: ['labor.20', 'labor.21'],
    sources: ['exempt'],
  },
  {
    id: 'overtime-form',
    topic: /36協定|三六協定|時間外労働.{0,8}協定届/,
    goal: /記載例|チェック欄|チェックボックス|チェックが必要|様式の記入/,
    title: '36協定届の確認欄',
    answer:
      '厚生労働省の一般的な記載例では、時間外労働と休日労働の合計が単月100時間未満で、2〜6か月の各平均で月80時間以内となることを確認し、チェックを入れます。',
    limit: '対象業務の特例、協定の内容や他のチェック欄は該当する届出様式で確認してください。',
    refs: ['labor.36.6'],
    sources: ['ot'],
  },
  {
    id: 'move-online',
    topic: move,
    goal: /オンライン|マイナポータル|ネットで|電子申請|来庁|窓口に行か|役所に行か|手続き?について/,
    exclude: domestic,
    title: '引越しの電子申請と、窓口で必要な手続',
    answer:
      transferUpdate +
      '\n通常、マイナポータルの引越し手続では、転出届の提出と、転入届・転居届のための来庁予定の連絡ができます。来庁予定の連絡だけでは転入届や転居届の提出は完了しません。',
    limit:
      '転出元に行けない場合は郵送で転出届を受け付ける自治体もあります。既に引っ越した場合や期限が近い場合は、使える方法や必要書類を早めに旧住所の役所に確認してください。',
    refs: ['resident.22.1', 'resident.23.1', 'resident.24', 'resident.24_2.1'],
    sources: ['moving', 'mailMove', 'digitalStatus'],
  },
  {
    id: 'child-delay',
    topic: /児童手当/,
    goal: /(?:申請|請求|手続).{0,9}(?:忘れ|失念|遅れ|間に合わ|していな|そびれ)/,
    title: '児童手当の申請が遅れたら',
    answer:
      '原則は申請した月の翌月分からで、遅れた月分を受け取れないことがあります。月末近くの出生や転入では15日以内の特例が関わるため、早めに申請先へ確認してください。',
    limit: '出生・転入の時期、受理日や、やむを得ない事情の有無によって扱いが変わります。',
    refs: ['childPay.8.2', 'childPay.8.3'],
    sources: ['late'],
  },
  {
    id: 'child-deposit',
    topic: /児童手当/,
    goal: /振り?込まれ(?:て)?(?:い?な|いませ|ませ|ず)|未入金|未支給|支給され(?:て)?(?:い?な|いませ|ませ|ず)|入金(?:されていない|がない)|振込がな/,
    title: '児童手当の入金が確認できないとき',
    answer:
      '対象月と支払月を確認してください。通常は偶数月に前月までの分が支払われます。予定を過ぎても確認できない場合は、認定・届出の状況を申請先の市区町村や勤務先に照会してください。',
    limit: '口座や個別の受給状況をここで照会することはできません。口座番号を入力しないでください。',
    refs: ['childPay.8.4'],
    sources: ['late'],
  },
  {
    id: 'inheritance-pending',
    topic: /相続登記/,
    goal: /未登記|放置|まだ|せずに|していない|しておりません|していません|忘れ|申告登記|失念/,
    exclude: domestic,
    title: '相続した不動産が未登記の場合',
    answer:
      '原則として、自分のために相続が始まったことと所有権を得たことの両方を知った日から3年以内に申請します。義務化前からの未登記も対象になり得ます。遺産分割がまとまらないときは相続人申告登記という手続もあります。',
    limit:
      '申告登記で所有権の移転登記が完了するわけではありません。既に過ぎた期限や分割後の手続は法務局で確認してください。',
    refs: ['property.76_2.1', 'property.76_3'],
    sources: ['land'],
  },
  {
    id: 'postnatal-care',
    topic: /産後|出産後/,
    goal: /サービス|サポート|手伝って|相談先|育児支援|ケアを受け|産後のこと/,
    exclude: /医療費控除|税金|課税/,
    title: '産後に相談できる支援',
    answer:
      '乳児家庭全戸訪問事業（こんにちは赤ちゃん事業）では、保健師などに育児の不安や必要な支援について相談できます。厚生労働省の案内から産後ケア事業の施設も探せます。',
    limit: '家事・育児の援助の有無や利用条件はお住まいの市区町村で確認してください。',
    refs: [],
    sources: ['post'],
  },
]
export const guideLinks = { ...links, ...locations }
// Exported views are fixed, named variants. The record never contains the question.
export function onFootGuide(g: Guide): Guide {
  if (g.id !== 'bike-stop') throw Error('この案内に押し歩きの説明はありません。')
  return {
    ...g,
    view: 'on-foot',
    title: '降りて押して歩くときは原則として歩行者です',
    answer: g.limit,
    limit: g.answer,
  }
}
export function guidesFor(text: string) {
  if (!text.trim() || text.length > 300) return []
  const alert = emergency(text)
  if (alert) return guides.filter((g) => g.id === alert)
  if (needsSubjectBeforeRouting(text)) return []
  // A caption can name a legal concept without identifying a picture.
  // Explain the named concept, never start a decision from the image.
  if (needsPicture(text)) {
    const q = text.normalize('NFKC').replace(/\s/g, '')
    const allowed = separateMotor(q) ? new Set<string>() : textOnlyRoadGuides(text)
    for (const id of mobilityAnswers(q)) allowed.add(id)
    return guides.filter((g) => allowed.has(g.id))
  }
  const q = text.normalize('NFKC').replace(/\s/g, '')
  // An inline definition such as （以下「対象」という。） stays attached
  // to the remainder of the sentence. Do not turn it into a new request.
  const lines = q
    .replace(/\([^()]{1,100}\)/g, (part) => part.replace(/[。!?;]+/g, ' '))
    .split(/[。!?;]+/)
    .filter(Boolean)
  const continuesReview = lines.map((line, i) => i > 0 && reviewContinuation(line, lines[i - 1]))
  const pension = pensionContext(q).tags
  const staff = staffRequests(q)
  if (staff.pension) pension['pension-workplace'] = true
  const phrases = residentPhrases(lines)
  const resident = phrases.map(residentContext)
  const expenses = expenseRequest(q)
  const cases = residentCases(q)
  const shop = shopIssue(q)
  const employer = employerGuides(q)
  const occupation = occupationGuides(q)
  const copies = copiesGuides(q)
  const life = lifeRequests(q)
  const scope = suppliedSubject(text)
  const street = streetRequests(q, scope)
  const trade = tradeRequests(q)
  const payment = paymentRequests(q)
  const road = roadAnswers(q)
  const work = workplaceHelp(q)
  if (staff.harassment) work.actualHarm = true
  const employment = employmentAnswers(q, work, staff.guides)
  const records = enrollmentGuides(q)
  const schedule = pensionPeriod(q)
  const international = internationalRequest(q).guides
  const jobAdvice = jobRequest(q).guides
  const portal = portalRequest(q)
  const times = workTimeRequest(q).guides
  const lossContext =
    [...life.hints.keys()].some((id) => id === 'nhiloss' || id === 'nhispan' || id === 'nhiincome') ||
    [...life.guides].some((id) => id.startsWith('nhi-loss-'))
  const fixedTerm = termRequests(q)
  const uncertain = uncertainTerm(q)
  const matched = guides.filter((g) => {
    if (
      g.id === 'renewal-notice' &&
      (uncertain ||
        fixedTerm.has('termnotice') ||
        (fixedTerm.has('termletter') && !/何日前|予告の期限/.test(q)))
    )
      return false
    if (g.id === 'work-renewal' && (uncertain || (fixedTerm.size && !/無期|反復更新.{0,10}5年/.test(q))))
      return false
    if (
      lossContext &&
      g.id === 'work-renewal' &&
      !/更新|無期|予告|雇い?止め(?:は|が|を|の理由)|雇い?止め.{0,14}(?:不当|有効|無効|違法|断|撤回)|相談したい/.test(
        q,
      )
    )
      return false
    if ('international' in g) return international.has(g.id)
    if (
      g.id === 'renew-picture' &&
      international.has('swap-photo') &&
      !/免許(?:証)?の?更新.{0,10}写真/.test(q)
    )
      return false
    // The income-tax and resident-tax guides already cover exempt benefits.
    // Keep the separate filing procedure and re-employment questions.
    if (g.id === 'job-tax' && cases.add.has('untaxed-income') && !/確定申告|再就職手当/.test(q)) return false
    if ('job' in g) return jobAdvice.has(g.id)
    if (
      g.id === 'notice-arrival' &&
      jobAdvice.has('apply-job') &&
      !/届かない|届いていない|まだ届|未着/.test(q)
    )
      return false
    if ('time' in g) return times.has(g.id)
    if (g.id === 'leave-timing' && times.has('shift-leave') && !/退職|時季変更/.test(q)) return false
    if ('portal' in g) return portal.has(g.id)
    if ('expense' in g) return expenses.guides.has(g.id)
    if (
      g.id === 'resident-medical' &&
      (expenses.rules.size || expenses.guides.size || portal.has('portal-expense')) &&
      !/住民税(?:への|の|に).{0,8}医療費|ワンストップ/.test(q)
    )
      return false
    if (schedule && g.id === 'resident-pension') return false
    // An address in a course question may identify where it was taken.
    // Expiry can refer to a digital certificate, not to the licence.
    if (
      scope?.key === 'course' &&
      /^(?:lic-address|renew-papers|renew-expired|renew-picture|move-online)$/.test(g.id)
    )
      return false
    if (
      scope?.key === 'premium' &&
      g.id === 'pension-slip' &&
      !/入社|加入|就職|厚生年金|転職/.test(scope.original)
    )
      return false
    if (
      g.id === 'move-online' &&
      /講習/.test(q) &&
      !/転入届|転出届|転居届|引っ?越し?(?:の)?手続|役所への届/.test(q)
    )
      return false
    if (g.id === 'emergency-119') return false
    if (g.id === 'injury-sick') return injurySick(q)
    if ('street' in g) return street.has(g.id)
    if (
      g.id === 'road-payment' &&
      withoutCreditDays(q) !== q &&
      !/納付|支払|払う|納め|期限|いつまで|何日|手渡し|出頭|署名|指印/.test(withoutCreditDays(q))
    )
      return false
    if (g.id === 'road-payment' && street.has('driver-notice') && !/その場|手渡|現場|署名|押印|指印/.test(q))
      return false
    if ('trade' in g) return trade.guides.has(g.id)
    if (g.id === 'rent-restore' && trade.restore) return true
    if ('employer' in g) return employer.has(g.id)
    if ('occupation' in g) return occupation.has(g.id)
    if ('copies' in g) return copies.has(g.id)
    if ('life' in g) return life.guides.has(g.id)
    if (
      g.id === 'move-online' &&
      life.guides.has('moving-mail') &&
      !/オンライン|マイナポータル|ネットで|電子申請/.test(q)
    )
      return false
    if (g.id === 'move-online' && remoteMove(q)) return true
    if ('payment' in g) return payment.has(g.id) && !shop?.startsWith('fraud-')
    if (g.id === 'consumer-debt') return debtSupport(q)
    if ('consumer' in g) return shop === g.id
    if (
      g.id === 'resident-enquiry' &&
      (payment.has('resident-hardship') || payment.has('resident-late') || payment.has('resident-credit')) &&
      !/税額の根拠|計算の根拠|市が違う|二重課税|誤り|不服|誤りを訂正|間違い/.test(q)
    )
      return false
    if ('employment' in g) return employment.has(g.id)
    if ('road' in g) return road.has(g.id)
    if ('pension' in g) return !!pension[g.id]
    if ('explanation' in g) return cases.add.has(g.id) && !cases.skip.has(g.id)
    if (g.id === 'income-nonresident' && !lines.some(ownForeignStatus)) return false
    if (
      g.id === 'tax-visitor' &&
      (lines.some(ownForeignStatus) ||
        relativeAbroad.test(q) ||
        /非居住者(?:ではな|じゃな|でない)/.test(q)) &&
      !/外国人|留学|租税条約/.test(q)
    )
      return false
    if (g.id === 'hours-limits' && unlimitedWork(q)) return true
    if (g.id === 'leave-hours' && employment.has('leave-count')) return false
    if (g.exclude?.test(q)) return false
    if (g.id === 'premium-credit' && records.size && recordTaxQuestion(q)) return true
    if (cases.skip.has(g.id)) return false
    if (cases.add.has(g.id)) return true
    return lines.some((line, i) => {
      if (resident[i].avoid.has(g.id)) return false
      if (resident[i].answers.has(g.id)) return true
      const prev = lines[i - 1]
      if (
        continuesReview[i] &&
        (g.id.startsWith('appeal-') ||
          g.id === 'pension-appeal' ||
          g.id === 'tax-appeal' ||
          g.id === 'patent-exam' ||
          g.id === 'public-hospital-data')
      ) {
        if (g.id.startsWith('appeal-')) return false
        if (g.topic.test(prev) && g.goal.test(line) && !g.excludeClause?.test(prev + line)) return true
      }
      if (
        i > 0 &&
        (caseContinuation(g.id, line) ||
          (g.id.startsWith('injury-') && g.goal.test(line) && !/[別他]件|一方で|別の人/.test(line))) &&
        g.topic.test(prev) &&
        g.goal.test(prev + line) &&
        !g.excludeClause?.test(prev + line)
      )
        return true
      if (!g.goal.test(line) || g.excludeClause?.test(line)) return false
      if (
        i > 0 &&
        (g.id.startsWith('surcharge-') || g.id === 'birth-income' || g.id === 'income-nonresident') &&
        g.topic.test(prev) &&
        !g.excludeClause?.test(prev) &&
        (/^(?:この場合|その場合|このとき|それなら|この時|これ|その分)/.test(line) ||
          (g.id === 'birth-income' && /^(?:年末調整|配偶者|非課税|所得|合計所得金額)/.test(line)) ||
          (g.id === 'income-nonresident' && /^(?:年収|給与|課税所得|所得税|手取り)/.test(line)))
      )
        return true
      if (g.topic.test(line)) return true
      // Elliptical follow-up ("必要な書類は？") only when the preceding subject
      // is explicit. Do not assign a different payment's missed deposit to it.
      return (
        i > 0 &&
        g.topic.test(lines[i - 1]) &&
        !g.excludeClause?.test(lines[i - 1]) &&
        ((g.id === 'hours-limits' && /^(?:単月|平均|何時間|上限|違反例)/.test(line)) ||
          /^(?:(?:また|それと|あと|それで|その際|ちなみに)[:,、]?)?(?:どこ|必要|何を|いつ|半日|誰|だれ|届出人|持ち物|添付|書類|窓口|夜間|休日|土日|振り?込まれ|入金され|オンライン|時間単位)/.test(
            line,
          ))
      )
    })
  })
  // Keep the reader's order for compound traffic questions. Other
  // guides, especially emergency actions, retain their existing slots.
  if (records.size > 1) {
    const ordered = [...records].flatMap((id) => matched.filter((g) => g.id === id))
    let next = 0
    for (const [i, item] of matched.entries()) if (ordered.includes(item)) matched[i] = ordered[next++]
  }
  if (street.size > 1) {
    const ordered = [...street].flatMap((id) => matched.filter((g) => 'street' in g && g.id === id))
    let next = 0
    for (const [i, item] of matched.entries()) if ('street' in item) matched[i] = ordered[next++]
  }
  // In a comparison start with the definition, before the vehicle examples.
  // Keep any emergency notices ahead of both.
  const concept = matched.findIndex((g) => g.id === 'bike-vehicle')
  const model = matched.findIndex(
    (g) => g.id === 'electric-check' || g.id === 'kick-check' || g.id === 'pedal-drive',
  )
  if (model >= 0 && concept > model && selectRoadView('bike-vehicle', q) === 'bicycle-definition') {
    matched.splice(model, 0, ...matched.splice(concept, 1))
  }
  return matched.flatMap<Guide>((g) => {
    // One office can answer two independent questions. Keep distinct receipts.
    if (g.id === 'labor-desk' && work.actualHarm && work.pressure)
      return [useGuideView(g, 'work-incident'), useGuideView(g, 'work-resign')]
    if ('street' in g) return { ...g, steps: streetPoints(g.id, q) }
    if ('employment' in g) return workerDetail(g, work)
    if (g.id === 'road-office')
      return { ...g, initialOffice: initialOffice(q), initialIssue: initialIssue(q) }
    if (g.id === 'bike-stop' && bicycleOnFoot(q).push) return onFootGuide(g)
    if ('road' in g) {
      const view = selectRoadView(g.id, q)
      if (view) return useGuideView(g, view)
    }
    const letter = cases.letters.get(g.id)
    if (letter) return letter === 'standard' ? g : useGuideView(g, letter)
    const selected = residentCaseView(g.id, cases.add, q)
    if (selected) return useGuideView(g, selected)
    if (!g.id.startsWith('resident-') || !('topic' in g)) return g
    return residentDetail(
      g,
      phrases.filter(
        (line, i) =>
          !resident[i].avoid.has(g.id) &&
          (resident[i].answers.has(g.id) ||
            (g.topic.test(line) && g.goal.test(line) && !g.excludeClause?.test(line))),
      ),
    )
  })
}
export function resolveRef(ref: string) {
  const [key, num, n] = ref.split('.')
  const volume = volumes.find((v) => v.key === key)
  if (!volume) throw Error('案内の法令が見つかりません。')
  const paragraph = n ? Number(n) : undefined
  const appendix = !!supplement(num)
  const [article, ...branches] = num.split('_')
  const location = appendix
    ? cite(ref).location
    : '第' + article + '条' + branches.map((x) => 'の' + x).join('') + (n ? '第' + n + '項' : '')
  const href = appendix
    ? '#laws/article/' + ref
    : '#laws/text/' + volume.key + '/' + num + (paragraph ? '/' + paragraph : '')
  return { volume, num, paragraph, title: volume.title + ' ' + location, appendix, href }
}

export function otherNotices(notices: string[], items: Guide[]) {
  if (!items.length) return notices
  const has = (prefix: string) => items.some((g) => g.id.startsWith(prefix))
  return notices.filter((text) => {
    if (
      has('income-nonresident') &&
      /^(?:給与以外の所得|国内の居住者を前提として|日本に居住|同じ給与に対応|給与の試算では)/.test(text)
    )
      return false
    if (has('job-rest') && text.startsWith('一般の民間事業主が定年')) return false
    if (has('support-') && text.startsWith('通常の養育費')) return false
    if ((has('parent-') || has('joint-disclosure')) && text.startsWith('既に父母双方が親権者')) return false
    if ((has('pension-division') || has('pension-deadline')) && text.startsWith('離婚時の年金分割'))
      return false
    if (has('surcharge-deferred') && text.startsWith('税務手続・財産')) return false
    if (has('practice-expense') && text.startsWith('消費者契約の解約料と')) return false
    if ((has('road-payment') || has('bike-points')) && text.startsWith('自転車の青切符は対象年齢'))
      return false
    if ((has('birth-') || has('death-')) && /^(?:届出の期限のみ|書類や申請手続の判断)/.test(text))
      return false
    if (has('leave-') && text.startsWith('年休の付与日数を確認')) return false
    if (has('child-deposit') && text.startsWith('児童手当の書類')) return false
    if (has('inheritance-pending') && text.startsWith('相続登記の期限を確認')) return false
    if (has('postnatal-care') && text.startsWith('休める日数や期間')) return false
    if (has('overtime-form') && /^(?:通常の時間外|一般の36協定の)/.test(text)) return false
    return true
  })
}
