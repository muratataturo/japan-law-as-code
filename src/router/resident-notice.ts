// A move, its date, the fiscal year printed on the bill and a salary for
// another year are independent facts. A city name is never an address fact.
export const localTaxName = /住民税|[市区町村][・、]?[都道府県]民税|[市区町村都道府県]民税/
export const moveEvent =
  /引[っき]?越|ひっこ[しす]|転出|転入|転居|住所(?:変更|を移|が変わ)|市外に移|他の?市(?:区町村)?に移/
export const taxNotice = /納税通知(?:書)?|納付書|(?:住民税|[市区町村都道府県]民税).{0,16}(?:通知|請求)/
const different =
  /(?:別件|ところで|別の質問|もう[一1]件|話は変わ|他の人|他人|別の人|[他別]の相談|ちなみに別|それはさておき|別の年度|[一1]つ目|[二2]つ目|次の質問)/
const person =
  /(?:妻|夫|親|父|母|家族|子ども|子供|祖父|祖母|友人|同僚|兄弟|姉妹|息子|娘|配偶者|従業員|社員|親戚)(?:は|が|の|も|に届|あて|宛)/
const otherTax =
  /固定資産|償却資産|自動車税|車両税|国民健康保険|国保|介護保険|保険料|法人(?:税|住民税|市民税)|退職所得|退職金|相続税|贈与税|年金保険|事業所税/
const otherPurpose =
  /証明書|発行日|発送日|紛失|再発行|いつ届|届かない|来ない|届きません|送られてこない|送付先を|宛先変更|口座振替|督促|延滞|納税管理人|税務署|源泉徴収票|出国|入国|海外|国外|外国|家屋敷|単身赴任|住民票だけ|詐欺|偽の|不審|ATM/i
const double =
  /二重|[2二]つの(?:市|区|自治体|町|村)|旧市と新市|新旧.{0,8}市|重複|(?:両方|複数|別々|それぞれ)(?:の市|の自治体|の役所)?から|[2二]通/
const subjectBreak =
  /^(?:なお|そして|また|今度は|それと|ちなみに)?[、,]?(?:会社の|勤め先|勤務先|相続|固定資産税|保険|医療費|別の|家族|介護|[私僕]の(?:親|父|母|妻|夫|息子|娘))/
const changeOfAddress = /転入届|転出届|転居届|住民票を(?:取|請求)|住所変更(?:届|の手続)|住民票の(?:異動|写し)/
export function anotherTaxpayer(q: string) {
  return person.test(q) || different.test(q)
}

// At most the event, the notice and the short request after it. Never join
// two explicitly separate requests. A generic bill gets a clarification.
export function moveInquiry(input: string) {
  if (!moveEvent.test(input) || different.test(input) || input.length > 300) return
  const parts = input.split(/[。!?;]+/).filter(Boolean)
  for (const [i, part] of parts.entries()) {
    if (!moveEvent.test(part) || person.test(part) || changeOfAddress.test(part)) continue
    const lines = parts.slice(i, i + 3)
    if (
      i > 0 &&
      localTaxName.test(parts[i - 1]) &&
      parts[i - 1].length <= 60 &&
      !otherTax.test(parts[i - 1]) &&
      !/申告|控除|年収|給付金|非課税/.test(parts[i - 1])
    )
      lines.unshift(parts[i - 1])
    let group = ''
    for (const line of lines) {
      if (
        otherTax.test(line) ||
        person.test(line) ||
        otherPurpose.test(line) ||
        changeOfAddress.test(line) ||
        subjectBreak.test(line)
      )
        break
      group += line + '。'
    }
    const cue = group.match(moveEvent)?.[0]
    if (!cue) continue
    const named = localTaxName.test(group)
    const notice = taxNotice.test(group)
    const where =
      /(?:どこ|どちら|どっち|どの(?:市|区|自治体)|引っ?越し前|旧住所|前の(?:市|区|自治体)|新住所|元の(?:市|区|自治体)).{0,18}(?:支払|払|納め|課税|請求|納付)|(?:課税先|納付先|納税先|課税地|納税地|どちらの自治体|どちらの市|どちらで課税|いつの住所|どこに住民税)|(?:払う|納める|納付する)(?:市|区|町|自治体|市区町村)(?:は|が)?(?:どこ|どちら|どっち)/.test(
        group,
      )
    const arrived =
      notice &&
      /届(?:い|き)|来た|きた|送(?:付|られ)|郵送され|受け取|前の(?:市|区|住所|町)|旧居|転居前|引っ?越し前|転出前|もとの(?:市|町)/.test(
        group,
      )
    if (!arrived && !where && !(notice && double.test(group))) continue
    if (!named && notice && !localTaxName.test(input) && !otherTax.test(input) && !person.test(input))
      return { kind: 'ask', cue } as const
    if (!named) continue
    if (double.test(group)) return { kind: 'duplicates', cue } as const
    if (
      !/非課税|法人|配当|徴収猶予|申告先|税額を(?:変更|修正)|未納|確定申告(?:を|の)(?:す|手続|必要書類)|督促|課税の?証明/.test(
        group,
      )
    )
      return { kind: 'location', cue } as const
  }
}

export function leavingPayroll(q: string) {
  if (!localTaxName.test(q) || different.test(q) || otherTax.test(q) || person.test(q)) return false
  if (!/退職(?!金|所得|手当|一時金|給付)|会社を(?:辞|や)め|退社/.test(q)) return false
  if (
    /申告|督促|延滞|申請|書類|証明|引き落とし口座|猶予|再就職|減免|免除|滞納|非課税|納められない|払えない|昨年|去年|翌年|年金|公務員の異動|税率|還付/.test(
      q,
    )
  )
    return false
  return /(?:どのように|どう(?:やって|して)?|どんな方法で|どこで)(?:納め|納付|払|支払)|(?:納付|支払[い]?|徴収)(?:の)?方法|残(?:りの?|っている)(?:住民税|市民税|徴収額)(?:を|は|の)?(?:どう|いつ)/.test(
    q,
  )
}
