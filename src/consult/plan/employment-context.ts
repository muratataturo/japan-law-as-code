import { workSituations } from './work-situations.ts'
import { workplaceHelp } from './workplace-help.ts'
import {
  requestedCarePeriods,
  careBenefitIntent,
  careIntent,
  careMoneyChoice,
  careCount,
  recordAndCount,
} from './care-context.ts'
// Separate eligibility and working conditions from requests for a count,
// rate or time limit. These predicates also select the short, cited reply.
export const fixedPay = (s: string) =>
  /雇用|契約(?:期間|社員)|有期|\d年契約/.test(s) &&
  /解雇|途中解約|クビ|中途解約/.test(s) &&
  /(?:残り|残存|満了まで|残った|期間分|途中|中途).{0,18}(?:給与|給料|賃金|補償|損害賠償)|損害賠償.{0,12}契約期間/.test(
    s,
  )
export const businessDismissal = (q: string) =>
  !fixedPay(q) &&
  (!/所得税|住民税|課税|損金|退職所得|相続税|法人税|確定申告/.test(q) ||
    /解雇(?:の|は|が)(?:有効|無効|正当)|解雇理由|整理解雇の(?:条件|要件)/.test(q)) &&
  /整理解雇|リストラ|(?:経営|業績|業務|売上).{0,10}(?:悪化|不振|苦し|低迷|悪い|落ち込|伸びない)|人員削減|経営上の理由|赤字経営/.test(
    q,
  ) &&
  (/解雇|クビ|辞めなければ|辞めさせ|退職しなければ/.test(q) ||
    /(?:辞め|退職し|退社し)てもら(?:う|います).{0,16}(?:言い渡|告げ|通告|命じ|通知|申し渡|一方的)/.test(q))
export const businessReasonOnly = (q: string) =>
  businessDismissal(q) &&
  /理由|具体的な説明|辞めなければ|解雇されても|人選|退職しか/.test(q) &&
  !/解雇予告|予告(?:なし|なく|手当|期間)|即日|明日から|何日前|何日分|今日付|通告|事前に|手当は/.test(q)
export const onTrial = (q: string) =>
  /試用期間|試用中|本採用/.test(q) &&
  /解雇|本採用.{0,5}(?:拒否|見送|ならず|不採用|断ら|見合わ)/.test(q) &&
  !/試用期間の長さ|証明書|離職票/.test(q)
export const forbiddenDismissal =
  /どのような解雇が禁止|どんな解雇(?:が|は)(?:制限|禁止)|禁止され(?:てい)?る解雇|法律で禁止.{0,6}解雇|解雇の禁止事由/
export const minEntitlement = /(?:時給|給与|給料|賃金)(?:の)?(?:法定)?最低(?:額|金額|限度|ライン)/
export const premiumEntitlement =
  /(?:賃金|時給|給料|給与)(?:の|が|を)割り?増し?(?:は|に|が|され|の|する|あります|される)|(?:残業|深夜|休日)(?:勤務|労働)?(?:の|に|は|を)?割り?増し?(?:は|が)?(?:ある|な[いし]|必要|ありま)/
export const premiumOverview = (s: string) =>
  /割り?増し?賃金|時間外手当|残業代/.test(s) &&
  /(?:時間外|残業|法定休日|休日|深夜).{0,50}(?:内容|決まり|考え方|ルール|どういう|制度|どのような)|(?:割り?増し?賃金|時間外手当|残業代)(?:が|は)支払われる(?:と聞|のはどんな|条件|のはいつから)/.test(
    s,
  ) &&
  !/計算|何円|いくら|金額|時効|未払|固定残業|支払日|支払方法|支払時期|請求/.test(s)
export const commonDeduction = (s: string) =>
  /共済(?:会)?(?:の)?(?:掛金|掛け金|費)|親睦会費|社員旅行(?:の)?積立金|組合費|社宅費|食事代/.test(s) &&
  /給料|給与|賃金|月給/.test(s) &&
  /差し?引|天引|控除/.test(s) &&
  !/所得控除|社会保険料控除|年末調整|確定申告|必要経費|委託契約書/.test(s)
const paid = /有給休暇|年休|有休|年次有給|有給(?!の?扱い)/
export const movingLeave = (s: string) =>
  paid.test(s) &&
  /時季変更|時期変更|希望日.{0,18}(?:重な|変更|ずら)|(?:他の|ほかの|同僚|先に|申請|届出).{0,18}(?:重複|重な|かぶ[るっ]|被[るっ])|早い者勝ち|先着順|繁忙期.{0,12}(?:却下|拒否|ずら|変更)/.test(
    s,
  )
export const returnLeave = (s: string) =>
  paid.test(s) &&
  /再雇用|再採用|定年後|定年退職.{0,24}嘱託/.test(s) &&
  /繰り?越|引[きい]?継|継続勤務|勤続年数|リセット|通算|残[っり]|新規採用/.test(s)
export const attendanceBonus = (s: string) => paid.test(s) && /皆勤手当|精勤手当/.test(s)
export const lostLeavePay = (s: string) =>
  paid.test(s) &&
  /休暇|年休|有給/.test(s) &&
  /賃金|給料|給与|日給|欠勤控除/.test(s) &&
  /休[んみ]|取(?:得|った)|休暇を請求|使った/.test(s) &&
  /引かれ|減らさ|減額|天引き|欠勤控除|支払われな|無給/.test(s) &&
  !/年休を買|休業手当|代休|振り?替え|育児休業|介護休業/.test(s)
export const telephoneDuty = (s: string) =>
  /休憩|昼休み|昼休憩|休み時間/.test(s) &&
  /電話(?:番|受付|応対|対応|当番|を取|に出|に備|が鳴)|来客(?:対応|待機)|店番|手待ち|電話.{0,10}待機/.test(
    s,
  ) &&
  !/休憩所|個人の携帯|私用|私物|運転中/.test(s)
export const serviceWork = (s: string) =>
  /業務委託|委託契約|請負契約|個人事業主|フリーランス/.test(s) &&
  /指揮命令|指揮監督|労働者性|労働者に当た|雇用契約の実態|辞めさせてもらえ|退職できな/.test(s)
export const partRules = (s: string) =>
  /パート(?:タイム)?(?!ナー)|短時間労働者|アルバイト/.test(s) &&
  /就業規則/.test(s) &&
  /適用する|適用しな|正社員用|パート(?:タイム)?(?:用|向け|専用)|別に作|別の就業規則|分けて|別々に/.test(s)
export const renewalEnd = (s: string) =>
  /雇[い]?止[めにな]|契約を?更新し?な[いく]|(?:契約|次).{0,9}更新(?:を)?(?:拒否|断|見送|されない)|次(?:は|回は)更新なし/.test(
    s,
  ) &&
  /有期|契約社員|契約期間|労働契約|雇用契約|会社|雇[い]?止め/.test(s) &&
  !/賃貸|家賃|携帯|保険の契約|派遣先の変更|不動産|労働保険料|離職票の記載|算定基礎/.test(s)
export const wantsNotice = (s: string) =>
  renewalEnd(s) &&
  /予告|何日前|事前(?:に|の)通知|通知の時期|知らせる期限/.test(
    s.replace(/解雇(?:の)?(?:予告(?:手当)?|通知)(?:は|を)?(?:何日前)?/g, ''),
  )
export const buyLeave = (s: string) =>
  paid.test(s) && /退職|定年|時効/.test(s) && /買[いっ]?(?:上|あげ|取|とり|て)|買取|現金化|換金/.test(s)
export const ownCall = (s: string) =>
  /休憩|昼休み/.test(s) &&
  /私用の?電話|私用で電話|自分のスマホ|個人の携帯/.test(s) &&
  !/運転中|休憩所|自動車|自転車/.test(s)
export const renewalAndConversion = (s: string) =>
  renewalEnd(s) &&
  /反復|更新.{0,6}(?:繰り?返|続け|何度|何回も|重ね)|複数回.{0,5}更新/.test(s) &&
  /(?:5|五|[6-9六七八九]|1\d|十)年(?:以上|間|を?(?:超|越|過ぎ|経過)|の通算)|通算(?:で)?[5-9]年/.test(s) &&
  !/通算(?:で)?(?:5|五)年未満|通算(?:で)?(?:5|五)年以下|更新はしていない/.test(s)
const refused =
  /(?:規定|制度|規則).{0,12}(?:な[いく]|ありませ|設けていな)|拒否|断ら|拒ま|取れないと言|認めてくれな|辞めるしか|退職するしか/
export const rejectedParent = (s: string) =>
  /育児休業(?!給付)|育休(?!給付)/.test(s) &&
  (refused.test(s) || /育(?:児休業|休)(?:の)?(?:規定|制度)?(?:が|は)ない/.test(s)) &&
  !/産後パパ育|出生時育児休業|介護休業.{0,16}(?:拒否|断ら)|公務員|給付金の申請|配偶者.{0,28}給付|給付.{0,28}配偶者/.test(
    s,
  )
export const careEntry = (s: string) =>
  /介護休業(?!給付)/.test(s) &&
  (refused.test(s) ||
    /介護休業(?:が|は|を)?(?:取れ|取得でき|とれ|取得する条件|取る条件|の対象|の要件)|介護休業の?対象者/.test(
      s,
    )) &&
  !/介護休業給付|介護保険|公務員/.test(s)

export function employmentScope(
  s: string,
  topics: Map<string, string>,
  withheld: string[],
  notices: string[] = [],
) {
  const add = (id: string, pattern: RegExp) => {
    const cue = s.match(pattern)?.[0]
    if (!cue || topics.has(id)) return
    topics.set(id, cue)
    if (withheld.includes(id)) withheld.splice(withheld.indexOf(id), 1)
  }
  const drop = (id: string) => {
    if (topics.delete(id) && !withheld.includes(id)) withheld.push(id)
  }
  if (
    /(?:毎|半|昨|今|来|一|[0-9])年休(?:まず|んで|みな[くし]|みなし)/.test(s) &&
    !/有給|有休|年次有給|年休(?:の|を|は|が|何)/.test(s)
  )
    drop('leave')
  const care = careIntent(s)
  const benefit = careBenefitIntent(s)
  if (benefit?.notThisUnit) drop('benefitdays')
  if (benefit?.amount) {
    add('carepay', /介護休業/)
    if (!careCount(s)) drop('careleave')
  }
  if (
    /(?:介護休業|介護休暇).{0,31}(?:書類をもら|書類が欲し|保存年限|交付してほし|証明書の発行)/.test(s) &&
    !careCount(s)
  ) {
    drop('careleave')
    drop('carebreak')
  }
  if (care) {
    if (care.transfer || care.unclear || careMoneyChoice(s) || (care.record && !recordAndCount(s)))
      drop('careleave')
    if (care.wages && /有給と無給|無給と有給|有給か無給/.test(s) && !/年休|年次有給|有給休暇/.test(s))
      drop('leave')
    if (
      care.relatedQuestion ||
      care.wages ||
      care.status ||
      care.purpose ||
      care.business ||
      care.balance ||
      care.shortEntry ||
      care.leaveEntry
    ) {
      const wanted = requestedCarePeriods(s)
      if (care.leave) {
        if (!wanted.careleave) drop('careleave')
        else if (!care.transfer && !care.unclear && (!care.record || recordAndCount(s)))
          add('careleave', /介護休業/)
      }
      if (care.short) {
        if (!wanted.carebreak) drop('carebreak')
        else add('carebreak', /介護休暇/)
      }
    }
    if (care.business && !/早期|40歳|40才|四十歳/.test(s)) drop('careinfo')
  }
  if (/社内預金|社内貯蓄/.test(s) && !/法定利率|民法(?:第)?404条/.test(s)) drop('interest')
  if (
    /介護休業/.test(s) &&
    /いつから.{0,15}(?:制度にな|始ま)|制度の由来|導入時期/.test(s) &&
    !/何日|何回|日数/.test(s)
  )
    drop('careleave')
  if (/海外勤務|海外の会社|外国の法律|国外での勤務/.test(s) && !/日本(?:で|の|国内)|帰国後/.test(s)) {
    drop('leave')
    drop('break')
  }
  if (buyLeave(s) && !/何日付与|年休の付与日数|有給休暇は何日|比例付与/.test(s)) drop('leave')
  if (ownCall(s) && !/何分|休憩の長さ|休憩時間の最低|足り(?:る|ます)/.test(s)) drop('break')
  if (
    /給(?:料|与).*天引|天引き.*給(?:料|与)/.test(s) &&
    /確定申告|年末調整/.test(s) &&
    !/給与年収|年収|手取り|住民税|税金の内訳|所得税の計算/.test(s)
  )
    drop('salary')
  if (businessReasonOnly(s)) drop('notice')
  if (
    premiumEntitlement.test(s) &&
    /残業|法定休日|深夜|時間外/.test(s) &&
    !/手取り|いくら|金額|固定残業|税務/.test(s)
  )
    add('premium', /残業|時間外|法定休日|深夜/)
  if (minEntitlement.test(s) && !/保険|年金|助成金|補償|統計|平均賃金|休業手当|最低額の計算方法/.test(s))
    add('wage', minEntitlement)
  if (renewalAndConversion(s)) add('conversion', /更新|有期契約/)
  if (rejectedParent(s)) {
    add('parententry', /育児休業|育休/)
    if (
      !/産後休業|産後休暇|産休|産後.{0,8}(?:働|就業|いつ|何週|復職)|出産後.{0,9}(?:働|何週|復職|就業)/.test(s)
    )
      drop('postpartum')
  }
  if (
    careEntry(s) &&
    !/何日|何回|通算|分割|日数|回数|いつまで|93日|何か月|どれくらい|介護休業の期間|介護休暇との違い/.test(s)
  )
    drop('careleave')
  if (
    (movingLeave(s) || returnLeave(s) || attendanceBonus(s) || serviceWork(s)) &&
    !/付与日数|比例付与|(?:年休|有給休暇|有休)(?:を|は|が)?何日|何日(?:付与|もらえ|取れ)|年次有給休暇の日数|年に何日/.test(
      s,
    )
  )
    drop('leave')
  if (
    telephoneDuty(s) &&
    // A direct statement of an assigned duty invites checking the actual
    // remaining break. A question about standby alone needs no time inputs.
    !(
      topics.size === 1 &&
      /(?:電話当番|電話番|来客当番|店番)(?:を|も)して(?:いる|います|おります)(?:[。!?]|$)/.test(s)
    ) &&
    !/最低何分|何分必要|何分の休憩|何分取|合計何分|足り(?:る|ます|な[いく])|休憩(?:時間)?(?:は|が|を|の)?何分|実働.{0,9}時間/.test(
      s,
    )
  )
    drop('break')
  const help = workplaceHelp(s)
  if (
    (help.trialExit || help.midTerm) &&
    !/民法|満了日は|いつまで|何日まで|何か月後|何日後|何ヶ月後|初日算入|期限を計算/.test(s)
  )
    drop('period')
  if (help.minimum && !/いくら|何円|時給(?:が|は)?[0-9]|計算|確認したい|最低額|違反ですか/.test(s))
    drop('wage')
  if (
    (help.saleLeave || help.requestedLeave || help.careWage) &&
    !/付与日数|比例付与|何日付与|何日(?:もらえ|取れ)|(?:年休|有給休暇|有休)(?:を|は|が|も)?何日/.test(s)
  )
    drop('leave')
  if (help.fixedHours && !/何人|人数|常時|人以上|作成義務/.test(s)) drop('regulations')
  if (
    help.parentPressure &&
    !/産後.{0,10}(?:何日|何週|いつ|仕事|復職|就業|働)|出産後.{0,9}(?:働|何週|復職|就業)/.test(s)
  )
    drop('postpartum')
  if (help.conversion) add('conversion', /無期/)
  if (help.overLimit) add('familyexempt', /残業|所定外労働/)
  if (help.mailed) add('notice', /解雇|クビ/)
  if (help.substitute) add('premium', /休日出勤手当|休日手当|割り?増|上乗せ/)
  if (help.sick) add('sick', /休職|会社を休|仕事を休|無給|休業|欠勤/)
  if (help.jobLoss) {
    add('jobqual', /失業(?:保険|手当|給付)|基本手当/)
    add('jobdays', /失業(?:保険|手当|給付)|基本手当/)
  }
  if (serviceWork(s) && !/年収|給与収入|手取り|給与の税|給与所得税を計算|住民税(?:は|を)?いくら/.test(s))
    drop('salary')
  if (partRules(s) && !/何人|人数|常時|人以上|従業員\d|労働者\d|事業場ごと|作成義務の基準/.test(s))
    drop('regulations')
  workSituations(s, add, drop, notices)
}
