import { compareLocalRate, difference, payrollCorrection, sidePay } from '../../router/resident-context.ts'
import { paymentTopic } from '../../router/payment.ts'
import { onlyResidentProcedure } from '../../router/resident.ts'

// A tax named on a document, a question about liability and a request for an
// estimate all contain the same noun. Bind calculation requests to a clause
// so a question about an office can coexist with an independent estimate.
export const residentTax = /住民税|市県民税|[市区町村都道府県]民税|市[・、]県民税|森林環境税/
const incomeTax = /所得税|(?<!非)課税所得|所得控除後|累進税率/
// Work type by itself never supplies an annual amount or dependent status.
export const partTimePay =
  /(?:(?<!ア)パート(?:タイマー)?|(?:アル)?バイト)(?:先)?(?:で稼いだ|で得た|の)?(?:お金|収入|年収|代|賃金|給料|給与)|(?<!ア)パート(?:タイマー)?の(?:所得税|住民税|税金)/
export function partTimeEstimate(s: string) {
  return (
    partTimePay.test(s) &&
    /(?:手取り|所得税|住民税|税金|税額|税負担)/.test(s) &&
    !/源泉徴収|還付|年末調整|控除|課税所得|申告|非課税|手続|いくらから|何万円?から|いつから|いくらまで|必要|対象か|課税され|何月|相談窓口/.test(
      s,
    )
  )
}
const pay = /年収|年俸|給与|給料|額面|手取り|手元に|税引き?後/
const contact =
  /問(?:い?合わ?せ|いあわせ)|連絡先|窓口|電話番号|どこに.{0,6}相談|担当(?:課|部|部署)|パンフ|冊子|手引|資料.{0,5}(?:配布|入手|欲し|ほし)/
const status =
  /課され|課す|課税され|非課税|納税義務|納税者|課税対象|課税方式|申告方式|(?:いくら|何万円?)(?:まで|から)|(?:いつ|何月|何年)から|徴収開始|どこ(?:の|に|で).{0,10}(?:払|納め|納付|申告|課税)|誰が|どんな人|どのような人|必要(?:です|があります)|かか(?:る(?:の|か)|り始)/
const paperwork =
  /(?<!確定)申告(?:期限|方法|先|は|が|に|を|って|する|時期)|手続|申請|証明|台帳|通知|納付書|支払[い]?方法|納め(?:方|る方法|れば)|普通徴収|特別徴収|不服|納税地|滞納|納付期限|課税地|転出|転入|引っ?越/
const relief = /配偶者(?:特別)?控除|扶養控除|障害者控除|医療費控除|住宅(?:ローン|借入金等)控除|軽減|減免|免除/
const structure =
  /均等割|所得割|制度|定義|仕組み|しくみ|どんな税|どのような税|税(?:って|とは)(?:何|なに|\?|$)/
const sales = /上場株式|配当所得|分離課税|株式等の?譲渡/
const quote =
  /税(?:額|金)?(?:の?合計|は|が|を|って|も|の|だと|なら)?(?:それぞれ|合計で|年間|年額|月額|だいたい|およそ)?(?:いくら(?!まで|から)|何円|何万円?(?!から|まで)|計算(?!用|方法|の|例)|試算|概算|見積|シミュレーション|どのくらい(?:払|納め|引かれ))|手取り|手元にいくら|税引き?後/
const base = /(?<!非)(?:課税所得|所得控除後)(?:金額)?(?:が|は|:)?(?:別に)?[0-9千百十万一二三四五六七八九]/
const incomeGoal =
  /所得税(?:額)?(?:の|を|は|が|って|も)?(?:いくら(?!まで|から)|何円|計算(?!用|方法|の|例)|試算|税率|概算)|累進税率|所得税法(?:第)?89条/
const inquiry = /自分で計算|何のため|使い道|使途|なぜ|どうして/
const bare = /^(?:個人)?(?:住民税|区民税|都民税|森林環境税)(?:は|も|って)?$/
const list = /(?:相続税|贈与税|所得税|復興税|各税|諸税|税金|森林環境税)/
const breakdown = /内訳|合計|総額|差額|まとめて|比較|試算|概算|計算したい|計算でき|計算して/

function otherGoal(line: string, local: boolean) {
  if (contact.test(line) || status.test(line) || sales.test(line)) return true
  return local && (paperwork.test(line) || relief.test(line) || structure.test(line) || inquiry.test(line))
}
function salaryRequest(s: string, whole: string) {
  const local = residentTax.test(s)
  const hasEarnings =
    /(?:年収|給与収入|年俸|額面|年給|年間の?給与)(?:が|は|:)?[0-9一二三四五六七八九十百千]/.test(whole)
  if (contact.test(s) || inquiry.test(s)) return false
  if (
    (local &&
      !hasEarnings &&
      difference.test(s) &&
      !/金額|年収|手取り|税額|何円|いくら|贈与|相続|試算|概算|内訳/.test(s)) ||
    (payrollCorrection(s) && !/年収|手取り|いくら|何円|計算/.test(s)) ||
    compareLocalRate(s) ||
    sidePay.test(s) ||
    /退職金|退職所得|退職手当|年金からの特別徴収|家屋敷課税/.test(s)
  )
    return false
  if (
    local &&
    !/年収|給与収入|手取り|税額|年額|いくら|何円/.test(s) &&
    /市民税.{0,10}県民税.{0,6}(?:は違う|違い)|いつ.{0,12}課税|従業員|社員|事業主|納める|世帯単位/.test(s)
  )
    return false
  if (
    local &&
    !/いくら|年収|試算|税額|内訳|手取り/.test(s) &&
    ((!hasEarnings && /かかる(?:の|か)?$/.test(s)) ||
      /(?:住民税|[市区町村都道府県]民税)(?:って|とは)(?:何|どう|どの)/.test(s) ||
      /(?:市|区|町|村)県民税.{0,4}(?:どんな|どういう)/.test(s))
  )
    return false
  if (partTimeEstimate(s)) return true
  if (
    local &&
    /(?:天引き|特別徴収|引かれ)(?:され)?(?:てい|し)?(?:ます|ました|る|た|ない)?[。!?]?$/.test(s) &&
    !/年収|年俸|所得税|税金|税額|手取り|計算|何円|いくら|内訳|月額/.test(s)
  )
    return false
  if (local && /税(?:額)?の?計算(?:の)?(?:例|方法|仕方)/.test(s) && !otherGoal(s, true)) return true
  if (local && bare.test(s)) {
    // A separate, short "住民税は？" can ask about a salary whose profile
    // requires review. Keep the scope warning, never assume standard relief.
    const hasGross = /(?:年収|年俸|給与収入|年間の?給与)(?:が|は|:)?[0-9一二三四五六七八九十百千万億]/.test(
      whole,
    )
    return (
      !otherGoal(whole, true) ||
      (hasGross &&
        relief.test(whole) &&
        !contact.test(whole) &&
        !status.test(whole) &&
        !paperwork.test(whole) &&
        !inquiry.test(whole))
    )
  }
  if (quote.test(s) && (local || pay.test(s) || (/税額|税金/.test(s) && residentTax.test(whole)))) return true
  if (local && breakdown.test(s) && (list.test(s) || pay.test(whole))) return true
  if (otherGoal(s, local)) return false
  if (pay.test(s) && (local || /税金|諸税|税額|所得税|各税/.test(s))) return true
  if (!local) return false
  if (/違い|違う/.test(s) && !/贈与税|相続税/.test(s)) return false
  return (
    (/給料|給与|年収|年俸|額面/.test(whole) &&
      /住民税(?:は|も|の額)?$|(?:合計|内訳|いくら|金額|総額|税額)/.test(s)) ||
    list.test(s.replace(residentTax, '')) ||
    /(?:住民税|区民税)(?:の|って)?(?:額|年額|金額|税率|月額|内訳)/.test(s)
  )
}
// A bare と links names too (所得税と住民税). Only split at a request
// boundary. Protect numeric groups and conditional forms such as 年収だと.
export function separateTaxRequests(text: string) {
  const boundary =
    /(?:方法|時期|手続き?|窓口|合[わ]?せ先|期限|連絡先|納付先|申告先|必要書類|証明書|課税方式|の計算|いくら|内訳|金額|試算|税額)$/
  return text.replace(/と[、,]?/g, (joint, start: number) => {
    const before = text.slice(0, start)
    if (
      /(?:だ|なら|する|なる|払う|引く|働く|変える|越す|課される)$/.test(before) &&
      !/[？?]|(?:いつ|何月)から/.test(before)
    )
      return joint
    // A gross-income estimate can precede an independent local procedure.
    // Keep lists of tax names and prices such as 税金と保険料の合計 intact.
    if (
      /(?:年収|年俸|給与収入|額面)(?:は|が)?[0-9,万千百億円]+(?:の|で|なら|の場合の?)?(?:それぞれの|各種の)?(?:税金|税額|手取り)$/.test(
        before,
      ) &&
      /^(?:住民税|退職後|転出|転入|引っ?越し|国保|子ども|児童手当|健康保険|介護保険).{0,15}(?:手続|申請|転出先|納付先|窓口|加入|脱退|届出|届を|どこ|天引き|支払先)/.test(
        text.slice(start + joint.length),
      )
    )
      return '。'
    if (joint.length > 1 || boundary.test(before)) return '。'
    return joint
  })
}
export function taxMentionOnly(text: string, kind: 'income' | 'salary') {
  if (kind === 'salary' && onlyResidentProcedure(text)) return true
  const local = residentTax.test(text)
  // Split coordinated goals, not the names in a list of taxes or a number.
  const clauses = text
    .replace(
      /((?:免除|軽減|特例|猶予)(?:の)?期間)[、,](?=(?:給与)?年収[はが]?[\d,万億円]+(?:の|で|なら)?(?:所得税|税金|手取り|住民税))/g,
      '$1。',
    )
    .split(/[。!?;]/)
    .map((s) => (compareLocalRate(s) ? s : separateTaxRequests(s)))
    .join('。')
    .split(
      /[。!?;]|それと|それから|[、,](?=(?:法定)?(?:時間外労働|休日労働|深夜労働|残業代|割増賃金)(?:の(?:定義|意味|額|金額|計算)|とは|について))|、(?:あと|また|一方|別に)|(?:別件|別の質問)(?:で)?[、,]?/,
    )
    .filter(Boolean)
  if (
    clauses.some(paymentTopic) &&
    !clauses.some(
      (s) =>
        base.test(s) ||
        /年収|年俸|手取り|所得税額|所得税(?:の|は)?(?:計算|試算|いくら|税率)|(?:税|税額|税金)(?:の|を|も|が|は)?(?:内訳|計算|試算|知りたい|いくら)/.test(
          s,
        ) ||
        (!paymentTopic(s) && (incomeTax.test(s) || residentTax.test(s))),
    )
  )
    return true
  // A gross severance payment is not the taxable base for the general
  // rate schedule. Keep separate requests with their own base.
  const severance = /退職金|退職手当|退職所得/
  if (
    kind === 'income' &&
    severance.test(text) &&
    !clauses.some((s) => !severance.test(s) && (base.test(s) || incomeTax.test(s)))
  )
    return true
  if (kind === 'income' && clauses.some(compareLocalRate)) return false
  if (
    kind === 'income' &&
    !clauses.some((s) => base.test(s) || incomeGoal.test(s)) &&
    /総合課税|副業|申告と所得税の申告|税務署|所得税.{0,12}(?:申告|控除)|退職した場合/.test(text)
  )
    return true
  if (!local && (!incomeTax.test(text) || !otherGoal(text, false))) return false
  if (kind === 'income') {
    return !clauses.some(
      (s) =>
        !contact.test(s) &&
        (base.test(s) ||
          incomeGoal.test(s) ||
          (!residentTax.test(s) && incomeTax.test(s) && !otherGoal(s, false))),
    )
  }
  return !clauses.some((s) => salaryRequest(s, text))
}
