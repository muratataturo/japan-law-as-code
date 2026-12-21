import { distinguishCases } from './case-context.ts'
import { increaseTax } from '../provision-questions.ts'

// Background facts can name an otherwise supported procedure. Keep an
// independent request for it, but never start a form just for the premise.
export const deferredGift = /(?:相続時)?精算課税(?!なし|は?使[わえ]ない|は?利用しない|の?適用なし|ではなく)/
export const waiver = /相続(?:を|の)?放棄|放棄(?:し|をし|した)(?:た)?代襲相続人/
export const maternity = /出産(?:育児)?一時金|出産手当金/
export const dependentIncome =
  /控除対象配偶者|配偶者(?:特別)?控除|合計所得金額|扶養控除|所得税の扶養|(?:配偶者|妻|夫)の?(?:所得|年収)(?:に|を|へ)(?:含|算入|入|加え)|非課税|(?<!住民)税金がかか|課税され|所得税(?:は|が|の対象|を払)|所得に(?:入|算入|含)/
export const foreignStatus =
  /非居住者(?!(?:では|じゃ)(?:な|ありませ)|でない|から居住者)|(?:海外|国外)(?:に?(?:居住|住んで|住所があ|移住して|在住|勤務|赴任|転勤))/
export const relativeAbroad =
  /(?:父|母|両親|妻|夫|親|子供|子ども|息子|娘|配偶者)(?:が|は|も|だけ|を|の方は)?(?:非居住者|(?:国外|海外)(?:在住|居住|に))|(?:非居住者|(?:海外|国外)(?:在住|居住|勤務|赴任))の(?:父|母|妻|夫|子|親|配偶者|兄|姉|弟|妹)/
export function salarySubject(s: string) {
  // Keep the amount available when the nonresident fact clearly belongs
  // to someone else. Never strip a relative's own wage or a second amount.
  return s
    .split(/([。!?;])/)
    .map((part) => {
      if (relativeAbroad.test(part) && !/給与|年収|年俸|\d+万|課税所得|自分|私|本人/.test(part))
        return part.replace(/非居住者|海外居住/g, '国外の家族')
      return part.replace(/非居住者(?=(?:では|じゃ)(?:な|ありませ)|でない)/g, '国外居住者')
    })
    .join('')
}
export function ownForeignStatus(s: string) {
  return (
    foreignStatus.test(s) &&
    (!relativeAbroad.test(s) || /(?:自分|私|本人)(?:が|は|も)非居住者/.test(s)) &&
    !/以前は|過去に|帰国後|帰国して|今は(?:日本|国内|居住者)|国内に戻|海外居住歴|保育利用料|児童手当|脱退一時金/.test(
      s,
    ) &&
    (!/贈与税|相続税|国民年金/.test(s) || /給与|年収|所得税|住民税|手取り/.test(s))
  )
}
export const taxResidence =
  /納税義務者(?:の?区分|の?判定|に当た)|非居住者|居住者(?:の?区分|の?判定|に当た|とな|ですか)/
export const station = /出国|海外(?:勤務|赴任|転勤|支店|移住)|駐在|帰国|国外勤務/
export const payout = /役員退職慰労金|退職(?:慰労金|手当|給与|所得)|役員の?退職金|打[ち]?切[り]?支給/
export const housingPay = /社宅|役員.{0,8}賃貸料|通常の賃貸料|現物給与/
export const completion = /未完成|完成前|建築完了前|建築中|建設中|竣工前|工事完了前|建築(?:が|の)完了する前/
export const acquisition = /取得(?:の?日|時期|年月日|時点)|いつ.{0,8}取得/
export const seller =
  /酒(?:類)?販(?:売|店)|酒屋|売る側|酒類(?:の)?(?:小売|販売|陳列)|酒を売|酒の?販売|お酒を売|酒の?売り場|酒の自販機/
export const disclosure = /開示(?:の?請求|手続|決定)|保有個人情報|個人情報(?:の|を)?開示/
export const young =
  /未成年|子ども|子供|こども|児童|小学生|中学生|高校生|親権者|(?<!\d)(?:1[0-7]|\d)[歳才](?!以[上下])|何歳/
export const information =
  /個人(?:情報|データ)|プライバシー|個人に関する情報|本人の?同意.{0,12}(?:判断|能力)|同意.{0,18}(?:結果|意味).{0,13}(?:判断|理解)/
export const historical =
  /歴史|起源|発祥|最初に.{0,9}導入|(?:初めて|創設|導入).{0,8}(?:いつ|どの国|国は|国が|何年)|(?:どの国|いつ|何年).{0,13}(?:始ま|創設|導入)/
const incomeCalc =
  /課税所得|(?:給与|所得)税の?(?:計算|税率|速算表|いくら)|所得税(?:は|が|を)(?:計算|何円|いくら)|復興特別所得税/
const stockGoal = /可決|成立(?:す|し|要件)|何票|何人|定足数|賛成(?:が|は|の|票)|普通決議(?:の)?要件/
const ordinaryContract =
  /契約(?:は|を|の|に)?(?:取り?消|取消|成立|有効|無効)|契約.{0,8}(?:同意|承諾|一人|ひとり)|未成年者?取消|法律行為/
const pureAge =
  /飲酒年齢|飲酒は何歳|何歳から(?:お?酒|アルコール|飲め|飲酒)|(?:お?酒|アルコール)(?:を|は|って)?(?:自分で)?飲(?:める|んで|むのは)/
const consumerCost =
  /平均的な損害|解約料の?(?:上限|有効|無効)|キャンセル料(?:が|は|の|に).{0,8}(?:上限|無効|高すぎ|有効)/
const lease = /普通借家|普通建物賃貸借|(?:賃貸借|借家)(?:契約)?の?期間|1年未満の(?:賃貸借|借家)/
const employeeCover =
  /雇用保険(?:に|へ|は|の|にも)?(?:加入(?:条件|対象|義務|しな|でき|する必要)|適用(?:条件|対象)|入れ[るま]|入る必要|何時間)|週.{0,3}時間.{0,13}雇用保険に入/
const salaryCalc =
  /(?:給与年収|年収|年俸|給与収入|給与所得)(?:は|が|の|を|で|額面|金額)?.{0,19}(?:手取り|税額|税金|所得税|住民税)|住民税(?:を|は|が)?(?:計算|いくら|何円)/
const wageBenefit = /(?:日額|いくら|何円|支給額|金額|給付額)/
const estateRelief =
  /配偶者の?税額軽減|相続税.{0,9}配偶者(?:の)?(?:控除|軽減)|配偶者.{0,8}相続税(?:の|は|を)?.{0,5}(?:控除|軽減)|1億6[千0]/

function hasBoth(text: string, a: RegExp, b: RegExp) {
  return a.test(text) && b.test(text)
}

export function distinguishGoals(
  q: string,
  topics: Map<string, string>,
  withheld: string[],
  notices: string[],
) {
  if (!topics.size) return
  const lines = q
    .split(/[。!?;]|(?:それとは)?別件(?:で)?[、,]?|それから|それと|、(?:また|一方|ついでに)/)
    .filter(Boolean)
  function contextual(id: string, outside: (s: string) => boolean, request: RegExp, message?: string) {
    if (!topics.has(id) || !outside(q) || lines.some((s) => request.test(s))) return
    topics.delete(id)
    if (!withheld.includes(id)) withheld.push(id)
    if (message && !notices.includes(message)) notices.push(message)
  }
  distinguishCases(contextual)
  // A first-person nonresident statement is a scope condition, even
  // when the amount of the salary is supplied in the next sentence.
  const foreign = lines.some(ownForeignStatus)
  const domestic = lines.some(
    (s) =>
      /(?:日本|国内)(?:に住|居住|の居住者|在住)|居住者として|居住者の場合/.test(s) &&
      !foreignStatus.test(s) &&
      /給与|年収|課税所得|所得税/.test(s),
  )
  if (foreign && !domestic) {
    for (const id of ['income', 'salary']) {
      if (topics.delete(id) && !withheld.includes(id)) withheld.push(id)
    }
    if (/給与|課税所得|年収|年俸|手取り|税額|所得税|住民税/.test(q))
      notices.push(
        '国内の居住者を前提とする試算は使えません。居住地・勤務場所・所得の源泉や租税条約を税務署等に確認してください。',
      )
  }
  contextual(
    'stock',
    (s) => payout.test(s) || /退職所得|給与所得|費用の?計上|役員報酬の?税/.test(s),
    stockGoal,
  )
  contextual('income', (s) => taxResidence.test(s) || hasBoth(s, historical, /所得税/), incomeCalc)
  contextual(
    'spousecap',
    (s) =>
      dependentIncome.test(s) &&
      /扶養親族|扶養控除|控除対象配偶者|準確定申告|所得税|合計所得金額|死亡|亡くな/.test(s) &&
      !/遺産|相続税|遺贈|相続人/.test(s),
    estateRelief,
  )
  const subsidy = /(?:持続化|雇用調整|事業復活|休業支援|事業者向け)(?:助成金|給付金|補助金|支援金)/
  contextual(
    'salary',
    (s) => subsidy.test(s) && /対象|申請|給付要件|個人事業|フリーランス|雑所得/.test(s),
    salaryCalc,
    '事業者向けの給付・助成の要件や事業所得を含む申告は、給与だけの試算では判定できません。',
  )
  contextual(
    'jobcover',
    (s) => subsidy.test(s) && /未加入|加入していな|入っていな|入ってな|被保険者ではな|対象外/.test(s),
    employeeCover,
  )
  contextual(
    'minor',
    (s) =>
      /個人向け国債|個人向けの国債/.test(s) ||
      disclosure.test(s) ||
      (information.test(s) && /同意|代理人|親権/.test(s)),
    ordinaryContract,
  )
  contextual('alcohol', (s) => seller.test(s), pureAge)
  contextual('building', (s) => housingPay.test(s) || hasBoth(s, /売買|購入|分譲|引渡し/, acquisition), lease)
  contextual(
    'cancellation',
    (s) =>
      /必要経費|経費算入|損金|所得計算|賠償(?:の範囲|対象)|補償の範囲/.test(s) ||
      hasBoth(s, /不動産|土地|建物/, /手付金|解約手付/),
    consumerCost,
    '消費者契約の解約料と、事業に関する経費や事故の損害賠償は別です。ここでは賠償範囲の判定はできません。',
  )
  if (
    topics.has('surcharge') &&
    (deferredGift.test(q) || waiver.test(q)) &&
    !lines.some(
      (s) =>
        !deferredGift.test(s) &&
        !waiver.test(s) &&
        increaseTax.test(s) &&
        /通常の相続|別の相続|暦年課税|精算課税なし/.test(s),
    )
  ) {
    topics.delete('surcharge')
    if (!withheld.includes('surcharge')) withheld.push('surcharge')
  }
  // Bind the requested payment amount to the benefit. The 金額 in
  // 合計所得金額 is a tax concept, not a request to calculate benefits.
  if (maternity.test(q) && dependentIncome.test(q)) {
    for (const [id, benefit] of [
      ['baby', /出産(?:育児)?一時金/],
      ['maternity', /出産手当金/],
    ] as const) {
      if (!topics.has(id)) continue
      const asksValue = lines.some((s) => {
        const clean = s.replace(/(?:合計)?所得金額|所得の?金額|所得税額|控除額|扶養控除額/g, '')
        const pos = clean.search(benefit)
        if (pos < 0) return false
        const tail = clean.slice(pos).replace(benefit, '')
        return (
          wageBenefit.test(tail.split(/所得|配偶者|控除|税金/)[0]) ||
          /(?:いくら|日額|支給額).{0,6}$/.test(clean.slice(0, pos))
        )
      })
      const singleBenefit = maternity.test(q) && !(q.includes('出産手当金') && /出産(?:育児)?一時金/.test(q))
      const also =
        singleBenefit &&
        lines.some((s) =>
          /^(?:あと|それと|また|ちなみに)?(?:金額|日額|支給額|いくら)(?:[もはがを]|教え|知りたい|ですか|$)/.test(
            s,
          ),
        )
      if (!asksValue && !also) {
        topics.delete(id)
        if (!withheld.includes(id)) withheld.push(id)
      }
    }
  }
}
