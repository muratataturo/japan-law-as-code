import { localTaxName } from './resident-notice.ts'

// Keep a single sentence's amount attached to its own task. An annual
// salary elsewhere in a compound question can still have its own tax estimate.
const payroll = /給与|給料|会社の天引|勤め先|勤務先/
const pension = /年金/
const debit = /天引|特別徴収|引き?落|引かれ|引いて|差し?引|徴収され/
const both = /両方|二重|2重|二か所|2か所|どちらも|別々|二つから|それぞれ|からも|[と・、,]|も.{1,13}も/
const separately = /普通徴収|納付書|払込[み]?票|自分で納付|自分で納め/
const bill =
  /届い|届き|来た|来ました|きた|きました|送られ|送付|郵送|払う|支払|二重|2重|なぜ|どうして|両方|重複/
const notLocal =
  /法人|所得税の源泉|固定資産税|自動車税|相続税|贈与税|国民健康保険|介護保険料|国保料|労働保険|海外|非居住者|死亡退職金|遺族年金|障害年金/
const documentName = /所得(?:金額)?証明|(?:非)?課税証明|課税台帳記載事項証明/

const transfer =
  /転職|再就職|転勤(?:先|した)|新し(?:い|くなった)(?:勤務先|会社|職場|勤め先)|(?:会社|勤務先|職場|勤め先|仕事)(?:を|が)(?:変更|変え|かえ|変わ|かわ)/
const localForm = /(?:住民税|[市区町村都道府県]民税)(?:の)?申告/
const taxReturn = /(?:所得税の?)?確定申告|所得税(?:の)?申告/
const difference = /違い|違う|ちがい|ちがう|何が異な|どう異な|同じ|別々|両方|二つとも|どちら|どっち/
const dependent =
  /(?:パート|アルバイト|バイト|短時間勤務).{0,10}(?:収入|年収|給料|代|賃金|給与)|扶養内(?:パート|のパート)/
const family = /扶養(?:の|の範囲|内|に入|だと|なら|され|と|や|・)|税金の扶養|控除対象配偶者/
const taxes = /(?:住民|所得|[市区町村都道府県]民)税|税金|非課税/
const transferTerms =
  /異動届|引き?継|続[くきけ]|引き?続|継続|必要|納付|手続|徴収|支払|変更|天引|どうな|どうす|方法|届出|どうしたら|どこへ/
export type AnswerView =
  | 'tax-compare'
  | 'resident-groups'
  | 'tax-employer'
  | 'tax-switch'
  | 'tax-pension-income'
  | 'resident-medical-overview'
  | 'no-income-filing'
  | LetterView
export type LetterView =
  | 'tax-job-change'
  | 'tax-annuity-share'
  | 'tax-payroll-share'
  | 'tax-bill-share'
  | 'tax-return-office'
  | 'tax-free-proof'
  | 'tax-proxy-proof'
  | 'tax-proof-request'
  | 'tax-deceased'
  | 'dependent-bill'
  | 'standard'
export function residentLetters(s: string) {
  const matched = new Map<string, AnswerView>()
  const prevent = new Set<string>()
  const lines = s.split(/[。!?;\n]/).filter(Boolean)
  for (const [i, line] of lines.entries()) {
    const prior = lines[i - 1] ?? ''
    const related =
      prior.length <= 60 &&
      !/別件|別の|ところで|[父母兄姉弟妹妻夫]|他人|私のほか|家族|親族|同僚|話は変わ|お客様/.test(
        prior + line,
      ) &&
      ((transfer.test(prior) && localTaxName.test(line) && transferTerms.test(line)) ||
        (pension.test(prior) &&
          debit.test(prior) &&
          localTaxName.test(prior) &&
          separately.test(line) &&
          bill.test(line)) ||
        (dependent.test(prior) && family.test(line) && taxes.test(line)))
    const q = related ? prior + '、' + line : line
    if (!q || notLocal.test(q)) continue
    const named = localTaxName.test(q)
    if (
      named &&
      transfer.test(q) &&
      transferTerms.test(q) &&
      !/住所|転出|一括徴収|還付|金額|退職金|源泉徴収票|翌年の|いくら|確定申告|税額の計算|転職ではな|就職していない/.test(
        q,
      )
    ) {
      matched.set('resident-retirement', 'tax-job-change')
      prevent.add('resident-salary')
    }
    if (
      named &&
      pension.test(q) &&
      debit.test(q) &&
      !/源泉徴収票|保険料|支給停止|申告|企業年金|確定拠出|生命保険|個人年金|月額|仮徴収|本徴収|切り替え|切りかえ|変えたい|会社からだけ/.test(
        q,
      )
    ) {
      const job = payroll.test(q) && both.test(q)
      const printed = separately.test(q) && bill.test(q)
      if (job || printed) {
        matched.set('resident-pension', 'tax-annuity-share')
        prevent.add('resident-enquiry')
        if (job) matched.set('resident-salary', 'tax-payroll-share')
        if (printed) matched.set('resident-direct', 'tax-bill-share')
        if (!/本徴収|10月|増えた|高くなった/.test(q)) prevent.add('local-tax-pension')
      }
    }
    if (
      localForm.test(q) &&
      taxReturn.test(q) &&
      difference.test(q) &&
      !/申告書の書き|申告期限|期限の|提出済|いつまで|修正|年金|副業|配当/.test(q)
    ) {
      matched.set('resident-filing', 'tax-return-office')
      prevent.add('resident-return')
    }
    if (
      documentName.test(q) &&
      /代理(?:人|で)|委任状|代わりに|代りに|本人以外|取得|とり方|取り方|取りたい|取り寄せ|取るには|入手|もらい方|もらうには|どこで(?:もら|取|交付)|取れますか|請求方法|申請方法|どうやって.{0,8}(?:発行|取|もら)/.test(
        q,
      ) &&
      !/いつ|何月|何年分|申請書|書き方|再発行|紛失|翻訳|発行時期|交付開始|有効期限|代用|法人|相続人|廃止|成年後見|亡くな|所得税の|委任状の書き方|手数料|取得した(?:のに|後)|紛失|会社が発行|どの証明|引っ?越|移した後|市外に転出|以前の住所/.test(
        q,
      )
    ) {
      matched.set(
        'resident-certificate-place',
        /代理(?:人|で)|委任状|代わりに|代りに|本人以外/.test(q)
          ? 'tax-proxy-proof'
          : /非課税証明/.test(q)
            ? 'tax-free-proof'
            : 'tax-proof-request',
      )
      if (!/とは|違い|内容/.test(q)) prevent.add('resident-certificate')
    }
    if (
      named &&
      /死亡|亡くな|故人|他界|死んだ|死去/.test(q) &&
      /納税通知書|(?:住民税|[市区町村都道府県]民税)(?:の)?(?:納付書|通知|請求)/.test(q) &&
      !/還付|死亡保険金|生命保険|納税管理人|証明書|相続放棄の期限/.test(q)
    ) {
      matched.set('resident-death', 'tax-deceased')
    }
    if (
      named &&
      /(?:非課税|かからない|かかりません|支払わなくていい)(?:になる|となる)?(?:の)?(?:範囲|限度額?|基準|上限|条件|ライン|最低限)|(?:いくら|何万円)まで非課税/.test(
        q,
      ) &&
      !/扶養|世帯|障害|学生|勤労|年金|給付|手当|ひとり親|未成年|子ども|控除|地区|生活保護|副業|金融|証明|保険|収入以外|事業所得|202[0-5]年|令和[1-7]年/.test(
        q,
      )
    ) {
      matched.set('resident-threshold', 'standard')
      if (!/台東区|内訳を比べ|地域差/.test(q)) prevent.add('taito-person')
    }
    if (
      dependent.test(q) &&
      family.test(q) &&
      taxes.test(q) &&
      !/健康保険|社会保険|扶養を外|年金|会社の扶養|勤務先の扶養|配偶者控除額|申告方法|住民税非課税世帯|夫婦|私と妻|妻と私|別の人/.test(
        q,
      )
    ) {
      matched.set('resident-threshold', 'dependent-bill')
      prevent.add('resident-liability')
    }
  }
  // Explicitly paired questions may request both an explanation and the
  // corresponding calculation. A positive request always wins over omission.
  for (const key of matched.keys()) prevent.delete(key)
  return { matched, prevent }
}
