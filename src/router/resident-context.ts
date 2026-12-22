// Recognize requests about documents and tax procedures without treating
// those documents as evidence of an annual salary or of a tax liability.
const personal = /住民税|[市区町村][・、]?[都道府県]民税|[市区町村都道府県]民税/
const excluded =
  /法人(?:の)?(?:市|都|道|府|県|住)民税|法人税|法人課税|均等割のみの法人|国保|国民健康保険|介護保険|保険料|事業所税|軽自動車税|固定資産税|自動車税|配当割|利子割|株式(?:等)?譲渡所得割|過失|詐欺|フィッシング|翻訳|英訳|英語|統計/
const explanation =
  /(?<!こ)とは|というのは|って(?:何|なに|どんな|どういう|どうゆう|どういった|$)|意味|定義|概要|仕組み|しくみ|どんな(?:税|もの|制度)|どういう(?:税|もの|制度)|どのような(?:税|もの|制度)|解説/
export const difference =
  /違(?:い|う|います)|どう違|異な|同じ(?:もの|税金)|比べ|比較|区別|別物|違(?:って|った)/
const splitName =
  /(?:市|区|町|村)民税(?:と|・|、|や|も)(?:都|道|府|県)民税|[都道府県]民税(?:と|・|、|や|も)[市区町村]民税|(?:市|区|町|村)[・、]?(?:都|道|府|県)民税/
const severance = /退職(?:金|手当|所得)/
const benefit = /退職(?:した|する|の|時|後|で|に|なら|の場合)|会社を辞め/
const bill = /(?:納税|税額|課税|決定|変更)?通知(?:書)?|納付書/
const wage = /給料|給与|勤務先|勤め先|会社から|会社の|会社で|会社が|職場/
const withholding = /特別徴収|天引き|差し引|差引|引き去|から引かれ/
const taxDue = /納税|払|納め|課(?:税|され)|税.{0,6}かか|課す|掛かる/
const changed =
  /安くな|高くな|上がっ|下がっ|上がり|下がり|増え|増額|減額|減っ|低くな|多くな|少なくな|下がる|上がる|変わっ/
const side = /副業|副収入|兼業|ダブルワーク|ダブル・ワーク|本業以外|[wW]ワーク|副職/
export const sidePay =
  /^(?!.*(?:副業|兼業|副職|副収入)(?:で?はな|ではありませ|じゃな|でない|はしていな|はありません|以外))(?=.*(?:副業|副収入|ダブルワーク|[wW]ワーク|兼業|本業以外|副職))(?=.*(?:普通徴収|自分で(?:支払|納|払)|自分での納付|本人納付|天引き(?:され|を)?たくない|給与から引かれたくない))/
const interview = /住民税|個人(?:市|区)民税|税の手続|申告|税金|確定申告|20万|200,?000円|二十万/
const retiredPay = /(?:老人|老齢|公的)?年金/
const medical = /医療費控除|医療費.{0,12}(?:支払|払|還付|戻|医療費を)/

// Carry a side-income subject into the immediately following question only.
// An unrelated question or a new tax must supply its own context.
export function residentPhrases(lines: string[]) {
  return lines.map((s, i) => {
    const before = lines[i - 1]
    if (
      before &&
      side.test(before) &&
      !excluded.test(before) &&
      !/贈与税|相続税|消費税|不動産|投資/.test(before + s) &&
      /^(?:この場合|それでも|その分も?|では|これも)?[、,]?(?:(?:医療費控除|還付|住民税|所得税|確定申告|申告|税金|普通徴収|自分で|手続き|納付)|(?:20万|200,?000円|二十万))/.test(
        s,
      ) &&
      !/法定調書|相続|親族|年金|住宅ローン|源泉徴収票/.test(s)
    )
      return before + '、' + s
    return s
  })
}

export function compareLocalRate(q: string) {
  return (
    personal.test(q) &&
    /所得税/.test(q) &&
    /税率|計算(?:方法|の仕方|の流れ)|算出(?:方法|の仕方)/.test(q) &&
    difference.test(q) &&
    !/所得控除|源泉徴収|年末調整|住宅ローン|申告|年収|給与収入|退職|配当|上場株式|給与所得控除|国外|外国|手取り/.test(
      q,
    )
  )
}
export function payrollCorrection(s: string) {
  return (
    personal.test(s) &&
    /ミス|過大|間違|誤[りっ]|引きすぎ|多く引かれ|誤徴収/.test(s) &&
    (withholding.test(s) || /給与明細/.test(s)) &&
    !/保険料|年金|確定申告|給与支払報告|源泉徴収票/.test(s)
  )
}
export function comparePension(q: string) {
  return (
    personal.test(q) &&
    /年金/.test(q) &&
    /10月|12月|翌2月/.test(q) &&
    withholding.test(q) &&
    changed.test(q) &&
    !/積立|国保|保険料|停止|中止|年金分割|障害年金|遺族年金/.test(q)
  )
}
export function residentContext(s: string) {
  const answers = new Set<string>()
  const avoid = new Set<string>()
  const add = (...ids: string[]) => ids.forEach((id) => answers.add(id))
  const skip = (...ids: string[]) => ids.forEach((id) => avoid.add(id))
  if (excluded.test(s)) {
    if (/株式(?:等)?譲渡所得割/.test(s)) skip('resident-parts')
    return { answers, avoid }
  }
  const named = personal.test(s)
  const notice = bill.test(s)
  const pay = wage.test(s)
  const withheld = withholding.test(s)
  const compare = difference.test(s)
  const part = /均等割|所得割/.test(s)
  const income = /所得税/.test(s)
  const taxReturn = /申告/.test(s)
  const pension = retiredPay.test(s)
  const sideWork = side.test(s)
  const variable = changed.test(s)
  const end = /退職|離職|失業|仕事を辞め/.test(s)
  const taxShift =
    /退職金|不動産所得|譲渡所得|分離課税|年末調整|固定資産|税額控除|住宅ローン|生命保険|配当|相続税/.test(s)
  const purpose = explanation.test(s)
  const compareTaxes =
    named &&
    income &&
    compare &&
    !taxShift &&
    !/控除|申告|手続|年金|通知|源泉徴収|非課税|課税され|証明/.test(s)
  if (named) {
    if (
      /(?:住民税|[市区町村都道府県]民税)(?:を|の|は)?(?:支払い?方|払い方|はらい方|どう払|支払う方法|支払先|納付先|どこで納め)/.test(
        s,
      ) &&
      !/年金|退職|控除|証明|滞納|還付|スマホ|コンビニ|電子|キャッシュ|決済/.test(s)
    )
      add('resident-direct')
    if (
      (notice || /民税.{0,3}(?:届|送られ|来た|きた)/.test(s)) &&
      (end || /仕事.{0,5}辞め|無職|無収入|収入.{0,4}(?:ない|無い|0円)|働いていない/.test(s)) &&
      /届い[てた]|届き|送られてき|来た|きた|受け取|なぜ|どうして/.test(s) &&
      !/退職金|書き方|支払期限|通知書の見方|届かない|二重/.test(s)
    )
      add('tax-year-local')
    const what =
      purpose &&
      /(?:住民税|[市区町村都道府県]民税)(?:とは|について|って|は|の)?(?:何|なに|どんな税|どういう税|どのような税|仕組み|しくみ|意味|定義|概要)|(?:住民税|[市区町村都道府県]民税)とは$/.test(
        s,
      ) &&
      !/どんな人|どういう人|どのような人/.test(s) &&
      !part &&
      !/天引き|差引|証明|年金|徴収|源泉|控除|届|通知|年税額|退職|申告|給与|非課税|事業|手続|制度改正|定額減税|森林環境/.test(
        s,
      )
    const owed =
      /課税基準.{0,7}(?:どこ|どの|何市)|(?:どの|どこ|どちら|どっち|何市).{0,8}(?:市区町村|市町村|自治体|区市町村|市|区).{0,10}(?:課税|納税|納め|払)/.test(
        s,
      ) && !/転居|転出|転入|引っ?越|単身赴任/.test(s)
    const due =
      /課税(?:時点|基準日)|いつ.{0,15}(?:課税され|課され|課税する)|いつ(?:が|を)基準に|いつの住所で(?:課税|決ま)/.test(
        s,
      )
    const household = /個人(?:ごと|毎|単位|別)|世帯(?:ごと|毎|単位|主に)|所帯単位|家族(?:ごと|全員)/.test(s)
    const partTime =
      /(?:アルバイト|パート|学生|バイト代).{0,28}(?:課税され|税.{0,5}かか|払う必要|納める必要)/.test(s) &&
      !/いくら|何万|学生|控除|年収|非課税/.test(s)
    if (
      (what && !compare) ||
      owed ||
      household ||
      partTime ||
      due ||
      (/扶養|配偶者/.test(s) && notice && /理由|どうして|なぜ/.test(s))
    )
      add('resident-liability')
    if (
      what ||
      (compareTaxes && !end) ||
      (splitName.test(s) &&
        (compare || /[二2]つに|分かれ|なぜ別/.test(s)) &&
        !income &&
        !taxShift &&
        !notice &&
        !/課税(?!主体)|非課税|控除|申告|金額|額が|税率|年度|他(?:の|市)/.test(s)) ||
      /[都道府県]民税.{0,10}(?:市|区|町|村)(?:の|にも|に)(?:納め|入|収入)|[都道府県]民税.{0,14}どこに入/.test(
        s,
      )
    )
      add('resident-parts')
    if (due || (compareTaxes && !end && !/税率/.test(s))) add('tax-year-local')
    if (/課税の流れ|課税から納付|課税と納税の流れ|決定から納付|納税までの流れ/.test(s))
      add('tax-year-local', 'resident-direct', 'resident-salary')
    if (
      /証明書/.test(s) &&
      /取りたい|ほしい|欲しい|もら|どこで|取得|受け取|入手|発行して/.test(s) &&
      !/納税証明|非課税|無収入|無所得|交付開始|何年度|どの市|どこの市|転居|引っ?越|コンビニ|郵送|必要書類/.test(
        s,
      )
    )
      add('resident-certificate')
    if (notice && !/異議|不服|期限|証明|再発行|紛失|いつ|発送|何月|何日|変更通知/.test(s)) {
      if (
        /届かない|届きません|送られてこない|来ない|こない|受け取っていない|見当たらない/.test(s) &&
        !/年金|納付書/.test(s)
      )
        add('local-tax-post', 'local-tax-salary')
      if (
        pay &&
        withheld &&
        /自宅|家にも|家に|別に|二重|両方|納付書も|[二2]通/.test(s) &&
        !/届かない|届きません|来ない/.test(s)
      ) {
        add('resident-enquiry')
        skip('resident-salary', 'resident-direct')
      }
    }
    if (payrollCorrection(s)) add('resident-enquiry')
    if (pension && !/源泉徴収票|遺族年金|障害年金|介護|国保/.test(s)) {
      if (comparePension(s)) add('local-tax-pension')
      else if (
        variable &&
        !withheld &&
        /年金(?:の?額)?(?:は|が)?(?:変わっていない|同じ|変わらない|一定)/.test(s)
      )
        add('resident-enquiry')
    }
    if (
      variable &&
      /急に|突然|今年|昨年と|去年と|前(?:年度?|の年)より/.test(s) &&
      !pension &&
      !pay &&
      !withheld &&
      !/徴収|6月|手取り|控除|税率|所得割|均等割|計算|改正/.test(s)
    )
      add('tax-year-local', 'resident-enquiry')
    if (
      /社員|従業員|従業者|スタッフ|使用人/.test(s) &&
      /事業所|勤務先|事業主|会社|経営|雇用主|雇い主|天引き/.test(s) &&
      (taxDue.test(s) || withheld) &&
      !end &&
      !taxReturn &&
      !/給与支払報告|異動届|住所変更|滞納/.test(s)
    )
      add('resident-salary')
    if (
      /普通徴収(?:に|へ)(?:変え|したい|変更)|特別徴収(?:から|を).{0,8}普通徴収/.test(s) &&
      !/退職|年金|副業|転職|手続書|届出書/.test(s)
    )
      add('resident-salary', 'resident-direct')
    if (sidePay.test(s)) {
      add('resident-direct')
      skip('resident-salary')
    }
    if (taxReturn && income && compare && !/分離|株式|配当|譲渡|更正|選択|還付/.test(s))
      add('resident-filing')
    if (benefit.test(s) && income && compare && !severance.test(s))
      add('resident-retirement', 'resident-retirement-pay')
    if (severance.test(s) && !/死亡|年金|分割|相続/.test(s)) {
      add('resident-retirement-pay')
      if (!benefit.test(s)) skip('resident-retirement')
    }
  }
  // Only explain a bare term when it names the concept. Especially do not
  // infer resident tax from a notice, municipality or a numeric amount alone.
  if (
    part &&
    !taxShift &&
    !severance.test(s) &&
    (purpose || compare) &&
    !/非課税|軽減|扶養|免除|いくら/.test(s)
  )
    add('resident-parts')
  if (severance.test(s) && /所得割/.test(s)) {
    add('resident-retirement-pay')
    skip('resident-parts')
  }
  if (/家屋敷(?:課税|税|の課税)/.test(s) && (purpose || /かかる|対象/.test(s))) add('resident-enquiry')
  if (
    (/森林環境税/.test(s) && purpose && !/証明|台帳|徴収|非課税|免除|通知|控除|還付/.test(s)) ||
    /(?:使い道|使途|用途|使いみち).{0,10}(?:決ま|定め|限定).{0,8}税金|目的税.{0,4}例/.test(s)
  )
    add('forest-purpose')
  if (
    /普通徴収/.test(s) &&
    (purpose || /どこで|どこに|納付場所|全期|一括で|まとめて|すべて|全部/.test(s)) &&
    !/給与へ|特別徴収に変更|退職|切り?替|滞納|退職金|保険|固定資産|クレジット|海外/.test(s)
  )
    add('resident-direct')
  if (
    withheld &&
    /特別徴収/.test(s) &&
    purpose &&
    !/切り?替|退職|届出|証明|変更|中止|通知|対象外|源泉徴収/.test(s)
  ) {
    if (pay) add('resident-salary')
    if (pension && !/停止|中止|変わ|増え|減っ/.test(s)) add('resident-pension')
  }
  if (
    pension &&
    /年金(?:等)?(?:の)?源泉徴収票/.test(s) &&
    /届か|送られてこな|届いていな|来ない|再交付|なくし|未着/.test(s)
  )
    add('pension-slip-office')
  if (
    taxReturn &&
    /市役所|区役所|役場|市区町村/.test(s) &&
    /税務署/.test(s) &&
    !/相続|消費税|贈与|土地|家屋/.test(s) &&
    (compare || /どちら|どっち|どこに/.test(s))
  )
    add('resident-filing', 'resident-return', 'tax-return-desk')
  if (
    sideWork &&
    interview.test(s) &&
    /20万|200,?000円|二十万/.test(s) &&
    /必要|手続き?|しな(?:い|く)|不要|いらない|どうすれば|申告に含め|申告する|申告すべき|申告しなく|大丈夫|書く|載せ|含め|省略/.test(
      s,
    ) &&
    !/相続税|贈与税|上場株式|分離課税|ふるさと納税|確定申告書の書き方/.test(s)
  )
    add('resident-filing')
  if (
    !sideWork &&
    medical.test(s) &&
    (purpose || /(?:医療費|病院代).{0,30}(?:還付|戻っ|戻り|返って)/.test(s)) &&
    !/セルフメディ|住宅|対象にな|対象です|医療費の給付|高額療養|保険証|扶養|診断書|出産|交通費/.test(s)
  )
    add('resident-medical')
  if (!named && !income && notice && /納税通知/.test(s) && /理由|なぜ|どうして|おかし|届い|来た/.test(s)) {
    if (
      /今年|今は|現在|今月|今の/.test(s) &&
      /失業|無職|無収入|仕事が(?:な|無)|収入.{0,5}(?:ない|無い|ゼロ|0円)/.test(s)
    )
      add('tax-year-local')
    if (/扶養/.test(s)) add('resident-liability')
  }
  return { answers, avoid }
}
