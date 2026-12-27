import { localTaxName } from './resident-notice.ts'
const fiscal = /所得税|国税|税務署|e-?tax/i
const personal = /国民年金(?:の)?(?:保険料|未納|督促状|延滞金)|(?:日本年金機構|年金事務所).{0,14}国民年金/
const city = /市区町村の税|市役所からの税|自治体の税/
const taxDeadline =
  /(?:納付|支払|納税|納める)?(?:の)?(?:納期|納付期|支払期|期限|締切)(?:限|日|まで)?(?:が|は|に|を)?(?:もう|既に)?(?:過ぎ|超え|切れ|遅れ|すぎ|守れ|間に合わ|間にあわ)/
const difficulty =
  /猶予|納税相談|分納|分割(?:払|して|で|納)|(?:収入|売上).{0,9}(?:減っ|なく).{0,9}(?:納付|納税)|納付.{0,8}(?:でき(?:な|ません)|出来(?:な|ません)|難|困難)|(?:支払|納税|払う|納める|納付する).{0,10}(?:難し|困難|厳し|無理|困っ)|(?:支)?払え(?:てい)?な|払えません|払いきれ|支払えそうに|納められ|納めきれな/
const notice =
  /(?:支払い?|納付|納税)に間に合わなかった|督促(?:状|書)?|催告書|催促状|未納(?:の|に|で|が|です|のまま)|滞納|遅延した|延滞金|(?:支)?払わない|納めない|納めず|払い忘れ|納め忘れ|納付しない|納付せず|納付が遅/
const refundWords =
  /還付(?:(?=(?:は|が)?いつ)|金|の振込|される|の通知|通知|充当|請求書|の時期|の入金)|過誤納|二重(?:で|に)?納(?:付|め)|二度払った|(?:払い|納め|納付し|支払い)(?:過ぎ|すぎ)|多く(?:納めた|払った)|充当通知書/
const refundIntent =
  /振り?込|入金|未入|受け取|いつ|時期|届|口座|返[しっす]|返金|返還|手続|状況|進捗|確認|通知|受取|どうし|どうす|問合|問い合わせ|連絡先|まだ/
const reject =
  /年末調整の還付|給付金の返還|ペイペイ|ATM|暗証番号|送金|詐欺|還付金を装|仮想通貨|クレジット|金融機関向け|収納連絡|工事代金|未払い給与|売掛金|配偶者に(?:は)?住民税の滞納|他人の滞納|相続人|滞納者名簿|法人税|法人市民税|差押禁止|損害賠償|延滞税の計算|延滞金.{0,8}(?:計算|いくら|金額)|延滞金の割合|納期内に支払い済|(?:滞納|未納)(?:して)?(?:は|が)?(?:いま|ありま)せん|(?:滞納|未納)(?:して)?(?:は|が)?い?な(?:い|く)|滞納せず|納め忘れがな/i
export function unnamedRefund(s: string) {
  return (
    s.length <= 70 &&
    (refundWords.test(s) || /還付.{0,6}(?:いつ|どこ)/.test(s)) &&
    !fiscal.test(s) &&
    !localTaxName.test(s) &&
    !city.test(s) &&
    !reject.test(s) &&
    !/年金|保険|国保|年末調整|給料|会社|給与|銀行を名乗|電話が|医療|ふるさと|自動車|消費税|相続|贈与|家賃|賃金|通販|商品|契約|返済|年収|年俸|確定申告|還付申告|何円|いくら|金額を計算|支払先|税額控除|クーリング|家族|口座番号|税務|役所の人から|間違い電話/.test(
      s,
    ) &&
    (refundIntent.test(s) || /税|過誤納/.test(s))
  )
}
// Resolve statements independently at an explicit change of subject. Keep
// lists such as「住民税と所得税を滞納」together.
function statements(s: string) {
  return s
    .replace(
      /(払った|支払った|払いました|納めた|納めました|納付済み?|払えない|滞納中|滞納して(?:いません|いない|いる|います)|督促状が届いた)(?:です)?(?:が|けど|、一方で|一方)[、,]?(?=(?:国税|所得税|税務署|住民税|[市区町村都道府県](?:・?[都道府県])?民税|国民年金))/g,
      '$1。',
    )
    .split(/[。!?;]/)
    .filter(Boolean)
}
export function paymentTopic(s: string) {
  return (
    (localTaxName.test(s) || fiscal.test(s)) &&
    /督促|納税猶予|納付期限|納付(?:は|が)?でき|滞納|未納|払え(?:な|ません)|分割納付|納付済|還付金|払い過ぎ|納税相談/.test(
      s,
    )
  )
}
// Detect who issued the letter and what the user wants to do. A salary
// estimate or a separate remittance in another sentence is left alone.
function afterDeath(s: string) {
  return (
    /亡くな|故人|他界|死んだ|死去|死亡/.test(s) &&
    /納税通知|納付書|税(?:の)?(?:通知|請求|納付|督促)/.test(s) &&
    !/死亡保険|死亡退職|還付|歩行者|被害者|事故|保険料|非課税証明|納税管理人|相続放棄の期限|給付金|詐欺|督促を装い/.test(
      s,
    )
  )
}
export function unnamedEstate(s: string) {
  return (
    s.length <= 88 &&
    afterDeath(s) &&
    !localTaxName.test(s) &&
    /納税通知/.test(s) &&
    !/固定資産|都市計画|償却資産|自動車|原付|車検|バイク|相続税|贈与税|国税|不動産取得税|健康保険|国保|納税猶予|相続登記|住居|準確定申告|所得税|税務署|年収|家屋|消費税|法人|遺産の分け方|税率|税額計算/.test(
      s,
    )
  )
}
export type NoticeTopic =
  | 'estate-property'
  | 'estate-auto'
  | 'estate-light'
  | 'resident-late'
  | 'resident-hardship'
  | 'national-late'
  | 'pension-late'
  | 'resident-credit'
  | 'tax-credit-status'
export function paymentRequests(s: string) {
  const answers = new Set<NoticeTopic>()
  const q = s.normalize('NFKC').replace(/\s/g, '')
  const parts = statements(q)
  for (const [i, t] of parts.entries()) {
    const prev = parts[i - 1] ?? ''
    const prior =
      prev.length <= 48 &&
      !/別件|ところで|別の|家族|他の人|親の|友人|[夫父母妻]は|次に/.test(prev + t) &&
      (localTaxName.test(prev) || fiscal.test(prev) || personal.test(prev)) &&
      !/家賃|家のローン|ローン返済|カードの|養育費|賃料|罰金|保険料|保険税|携帯代|水道|光熱費|賃金/.test(t) &&
      !fiscal.test(t) &&
      !localTaxName.test(t) &&
      !personal.test(t) &&
      /^(?:その|税金|これ|今|どう|督促|納付|納め|滞納|還付金|いつ|支払|期限|納期限|払え|年内|分納|分割|失業|退職後|病気|入院|災害|資金繰り|生活が|収入が|一括で|一度に)/.test(
        t,
      )
    const x = prior ? prev + '、' + t : t
    if (afterDeath(x)) {
      if (/固定資産税/.test(x) && !/償却資産/.test(x)) answers.add('estate-property')
      if (/(?<!軽)自動車税/.test(x)) answers.add('estate-auto')
      if (/軽自動車税/.test(x)) answers.add('estate-light')
    }
    if (reject.test(x)) continue
    const r = localTaxName.test(x) || city.test(x)
    const n = fiscal.test(x) || /確定申告(?:を)?(?:し|の).{0,10}還付/.test(x)
    const p = personal.test(x)
    const late = notice.test(x) || taxDeadline.test(x)
    const hard =
      difficulty.test(
        x.replace(
          /(?:分割納付|分納|納税猶予|猶予)(?:の話|は|を)?(?:では(?:ありません|ない)|希望していな|希望しません|したくな)/g,
          '',
        ),
      ) &&
      !/4回|4期|12回|何回|各期|納められ(?:ますか|るか)|どこで|コンビニ|口座振替|ネット銀行|クレカ|スマホ決済|切替|口座変更/.test(
        x,
      )
    if (r && late) answers.add('resident-late')
    if (r && hard) answers.add('resident-hardship')
    if (n && (hard || late) && !/申告期限|申告書.{0,10}(?:出し|提出)|年末調整|相続税|贈与税|法人の/.test(x))
      answers.add('national-late')
    if (
      p &&
      late &&
      !/免除申請の期限|納付猶予の期限|追納|任意加入|学生納付特例の申請|受給資格|受給額/.test(x)
    )
      answers.add('pension-late')
    if (
      refundWords.test(x) &&
      !/申告期限|還付申告の期限|控除を受け|申告書の書き方|税額計算|還付金はいくら|支払調書|二重課税|二重徴収|年金から|給与から|天引き|電話がかか/.test(
        x,
      )
    ) {
      if (r && (refundIntent.test(x) || /過誤納|すぎ|過ぎ|二重(?:で|に)?納付した/.test(x)))
        answers.add('resident-credit')
      if (n && (refundIntent.test(x) || /過誤納|すぎ|過ぎ|二重(?:で|に)?納付した/.test(x)))
        answers.add('tax-credit-status')
    }
  }
  return answers
}
