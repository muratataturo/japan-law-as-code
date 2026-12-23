// Only use the surrounding words to select the question. Amounts and dates
// are read separately, and only after their roles are known.
export const insolvencyIds = new Set([
  'fundcase',
  'fundsize',
  'fundend',
  'fundwhen',
  'funditem',
  'fundsum',
  'paylate',
  'fundtax',
])
const failed =
  /倒産|破産|廃業|夜逃げ|社長.{0,4}行方不明|特別清算|更生手続|民事再生|(?:会社|勤務先|職場|店|バイト先|工場|勤め先)(?:が|は|の)?(?:閉鎖|つぶれ|潰れ|なくなっ)/
const wage =
  /賃金|給与|給料|給金|月給|お給料|バイト代|アルバイト代|退職金|退職手当|給料日|残業代|賞与|ボーナス|労働者|パート(?:も|タイマー|従業員)/
const pay = /立(?:て)?替(?:え)?(?:払[い]?|金|えて|え[るた]|え|の対象|の条件|の制度|の額|制度|額|限度)/
const names =
  /未払[い]?賃金(?:の)?立|立替払額|未払[い]?給与の立|賃金確保法|労働者健康安全機構|事実上の倒産|監督署長の倒産認定/
const financing =
  /立[て]?替[え]?払[い]?の?(?:申請期限|請求期限|対象賃金|対象になる退職|認定申請|給料日|支払期日|資本金|従業員数|年齢別)|立替払金(?:の税金|は(?:給与|退職|何)所得)|倒産.{0,6}認定.{0,9}立て?替|立て?替え?払[い]?.{0,5}中小企業/
const time =
  /いつまで|何年以内|何か月以内|期限|時効|何日以内|何カ月以内|請求期間|申請期間|いつまでに|何年まで|何ヶ月以内/
const timeOff =
  /退職時期|退職日(?:の範囲|の条件|はいつから)|(?:前に|前の|以前に|より先に|以前の|前でも|までに|前から|前だが|前ですが)(?:会社を)?(?:自己都合で)?(?:退職|辞め|やめ|離職)|退職した(?:後|あと).{0,14}(?:破産|倒産)|(?:退職|辞め).{0,14}(?:から|後に|後の).{0,10}(?:申立|倒産)|何[かヶカ]月前の退職|倒産前.{0,12}(?:退職|辞め)/
const breakdown =
  /賞与|ボーナス|解雇予告手当|退職金も|退職(?:金|手当).{1,25}立て?替え?る対象|(?:退職金|退職手当|給与|給料|通勤手当|交通費|残業代|手当|遅延利息|延滞利息|出張費|立替経費).{0,8}(?:含|入れ|対象|入[るり]|含ま|含む)|含める賃金|対象(?:となる|になる|の)?(?:賃金|給料|未払)|支払[い]?期日|給料日|何月分|何か月分|いつの給料|どの賃金/
const sum = /何円|いくら|限度|何割|何%|何パーセント|計算|金額|立替払額|立て替え額|立替額|最大|上限/
const sumInput = /[0-9](?:万)?円/
const tax =
  /所得区分|何所得|給与所得ですか|退職所得|源泉(?:徴収)?|天引き|所得税|税金|税率|課税|非課税|受給申告書|支給額から.{0,4}引|申告書なし|税務/
const retirePay = /退職(?:手当|金|所得の受給|時の一時金|したときの一時金)|解雇予告手当/
const interest = /遅延損害金|遅延利息|延滞利息|遅延金|遅延の利息|年14\.6%|利息|利率|年率/
const excluded =
  /海外勤務|海外の会社|外国の法律|外国法|国家公務員|地方公務員|給与前払いサービス|立替経費だけ|経費の立替|出張費の立替|クレジットカードの立|未払いの医療|労災(?:保険)?(?:の)?立替|高額療養費|下請け?(?:の)?(?:工事)?代金|(?:顧客|取引先|元請け?|納品先|発注元|得意先|顧問先)(?:の)?(?:会社|企業)?(?:が|の|は)?(?:倒産|破産|廃業|閉鎖|潰れ)|外注費|工事代金|家賃の立て?替|立て?替.{0,7}(?:家賃|交通費の経費)|(?:退職金|退職手当).{0,5}見込額証明|倒産防止共済|個人の自己破産|私が自己破産|自分の自己破産|賃金ではない/
export const companyOperating = (s: string) =>
  !pay.test(s) &&
  !names.test(s) &&
  /(?:倒産|破産|廃業)(?:は|を|も)?(?:して(?:い)?な|しておらず|していませ|しておりませ|ではな|じゃな|しなかった)/.test(
    s,
  )
export function unrelatedFund(s: string) {
  return excluded.test(s) || companyOperating(s)
}
export const onlyResidentTax = (s: string) =>
  /立て?替え?(?:払[い]?金?)?(?:えて|てもらった分|もらった分|の場合|金)?(?:から|で|に|も|は|には|と)?(?:の)?(?:個人)?(?:住民税|市民税|県民税)|立て?替え?.{0,11}(?:住民税|市民税|県民税)(?:も|が|は|を)?(?:かか|引|課税|天引)/.test(
    s,
  ) &&
  !/住民税の一括徴収|窓口|相談|退職後の住民税/.test(s) &&
  pay.test(s) &&
  wage.test(s) &&
  !/立て?替え?払[い]?.{0,8}(?:いくら|金額|何割|上限|条件|期限|対象)|所得税|所得区分|受給申告書|利用でき|請求期限|税金の内訳/.test(
    s,
  )
// Anticipating a closure is not a court decision or a confirmed unpaid balance.
export function fundPrecaution(s: string) {
  return (
    !excluded.test(s) &&
    !pay.test(s) &&
    !names.test(s) &&
    wage.test(s) &&
    /(?:倒産|破産|廃業)(?:しそう|するかも|の恐れ|のおそれ|の可能性|が心配|しないか|のうわさ|の噂|の危機|に備え|寸前|目前)/.test(
      s,
    ) &&
    !/退職した|退職済|未払い?がある|払われていない|決定済|申立済/.test(s)
  )
}
export function insolvencyRequests(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  const m = new Map<string, string>()
  const add = (id: string, pattern: RegExp) => {
    const found = s.match(pattern)?.[0]
    if (found) m.set(id, found)
  }
  if (unrelatedFund(s) || fundPrecaution(s) || onlyResidentTax(s)) return m
  const context =
    names.test(s) ||
    financing.test(s) ||
    (failed.test(s) && wage.test(s)) ||
    (pay.test(s) && (wage.test(s) || /未払|退職|認定申請|解雇予告手当/.test(s)))
  const mentionTax =
    tax.test(s) &&
    !/手形|分割払|死亡退職|源泉徴収票|納期|納付期限|源泉徴収はいつ|徴収の時期|住民税の特別徴収|非居住者|退職所得控除の計算|退職所得控除は|短期退職|退職所得の確定申告/.test(
      s,
    ) &&
    ((context && pay.test(s) && !/年収.{0,14}税金|給与年収|消費税|相続税|不動産/.test(s)) ||
      (retirePay.test(s) &&
        /所得区分|解雇予告手当.{0,12}(?:所得|税金|課税)|受給申告書|源泉|退職所得の受給|申告書なし|退職所得扱い/.test(
          s,
        )) ||
      /会社(?:から|が).{0,14}未払[い]?(?:給与|給料).{0,18}退職所得/.test(s))
  if (mentionTax) add('fundtax', tax)
  const delay =
    interest.test(s) &&
    (/賃金確保法/.test(s) ||
      (wage.test(s) &&
        /(?:賃金|給与|給料)の?遅延利息|未払|退職|退社|辞め|支払遅延|離職|給料日|給与の支払/.test(s))) &&
    !/消費者契約|ローン|貸付|融資|クレジット|家賃|社内預金|売掛金/.test(s)
  if (
    delay &&
    (!pay.test(s) ||
      s
        .split(/[。!?;]/)
        .some(
          (c) => !pay.test(c) && /遅延利息|延滞利息|遅延損害金/.test(c) && /退職|退社|給与|給料|賃金/.test(c),
        ) ||
      /遅延(?:利息|損害金).{0,9}(?:何日|何%|何割|何円|年率|計算|いくら|いつから|別に|も請求)|退職後の利息/.test(
        s,
      ))
  )
    add('paylate', interest)
  if (!context || (!pay.test(s) && m.has('paylate') && !failed.test(s))) return m
  if (
    !pay.test(s) &&
    /住民税|離職票|失業手当|雇用保険|自分が破産|自己破産|給料の?差押|給与の?差押|退職所得控除|ハローワーク|退職金の積立|労災保険の給付|確定申告/.test(
      s,
    )
  )
    return m
  if (
    /(?:中小企業|企業規模|従業員|何人|資本金|出資|規模要件|サービス業|小売業|卸売業)/.test(s) &&
    /中小企業|人数|何人|何円まで|定義|規模|資本金|出資|条件|上限|範囲/.test(s)
  )
    add('fundsize', /中小企業|企業規模|従業員|何人|資本金|出資|規模|サービス業|小売業|卸売業/)
  if (timeOff.test(s)) add('fundend', timeOff)
  const dated = /(?:認定申請|請求|申請|提出|認定|申込|書類|破産決定|手続)/.test(s)
  if (
    time.test(s) &&
    (!/時効/.test(s) || pay.test(s)) &&
    (dated || pay.test(s)) &&
    (!/給料日|支払期日/.test(s) || /請求期限|申請期限/.test(s)) &&
    (!m.has('fundend') || /請求期限|いつまでに請求/.test(s))
  )
    add('fundwhen', time)
  if (
    breakdown.test(s) &&
    (!m.has('fundend') || /いつの|給料日|支払期日|賞与|退職金|含ま|含む|どの賃金/.test(s)) &&
    (pay.test(s) || /未払|含め|対象/.test(s)) &&
    (!mentionTax || /含め|含ま|対象|も入|支払期日/.test(s))
  ) {
    const separate = s.split(/[。!?;]/).find((c) => pay.test(c) && breakdown.test(c))
    m.set('funditem', (separate ?? s).match(breakdown)![0])
  }
  if (
    (sum.test(s) || sumInput.test(s)) &&
    (!m.has('fundsize') || /立(?:て)?替(?:え)?払[い]?.{0,7}(?:上限|いくら|何割|計算)/.test(s)) &&
    (!mentionTax || /立替払額|いくら.{0,7}立て?替|立て?替え?払い?.{0,6}いくら/.test(s)) &&
    (!m.has('fundwhen') || /いくら|何割|計算|支給額|何円/.test(s))
  )
    add('fundsum', sum.test(s) ? sum : sumInput)
  if (
    !m.size ||
    /退職と事業|使える.{0,7}いくら|対象(?:者|ですか|かどうか).{0,9}(?:いくら|上限|金額)|利用できる|支給要件|事業の条件|労災保険の適用|立替払制度の要件/.test(
      s,
    )
  ) {
    if (!/退職所得控除|事業主から.{0,7}返還|立替払金.{0,12}(?:振込|何日かか|入金)|詐欺|不正受給/.test(s)) {
      add('fundcase', names)
      if (!m.has('fundcase')) add('fundcase', failed)
      if (!m.has('fundcase')) add('fundcase', pay)
    }
  }
  return m
}
export function fundConflict(s: string, id: string, wanted: Map<string, string>) {
  if (
    id === 'postpartum' &&
    /[倒破生財資量]産後/.test(s) &&
    !/(?<![倒破生財資量])産後|産休|復職|労基法65条|出産/.test(s)
  )
    return true
  if (!wanted.size) return false
  if (
    (id === 'notice' || id === 'fireamount') &&
    (wanted.has('funditem') || wanted.has('fundtax')) &&
    /解雇予告手当/.test(s) &&
    !/予告期間|何日前|予告手当(?:は|の|も|を)?(?:いくら|何日|何円|計算)|予告なし|即日解雇/.test(s)
  )
    return true
  if (wanted.has('paylate') && id === 'finalpay' && !/返還|7日|いつまで|何日以内|いつもらえ/.test(s))
    return true
  return (
    (wanted.has('paylate') || wanted.has('funditem')) &&
    ['interest', 'consumer-delay', 'damages'].includes(id) &&
    !/消費者契約|ローン|貸付|融資|契約違反|損害賠償額/.test(s)
  )
}
export function preferFund(s: string, topics: Map<string, string>, remove: (id: string) => void) {
  const wanted = insolvencyRequests(s)
  if (fundConflict(s, 'postpartum', wanted)) remove('postpartum')
  if (unrelatedFund(s) || fundPrecaution(s) || onlyResidentTax(s)) {
    for (const id of insolvencyIds) if (!wanted.has(id)) remove(id)
    return
  }
  if (wanted.size === 0) return
  for (const [id, term] of wanted) topics.set(id, term)
  if (wanted.has('fundend') && !/休業|休ませ|自宅待機|26条/.test(s)) remove('suspension')
  if (
    wanted.has('fundend') &&
    !wanted.has('fundcase') &&
    !/支給要件|利用でき|労災|条件|給料がもらえ|労働者/.test(s)
  )
    remove('fundcase')
  // The second sentence may only say "does the scheme cover it?" Refer to
  // the item named earlier, but keep an independent eligibility question.
  if (
    topics.has('fundcase') &&
    !wanted.has('fundcase') &&
    wanted.has('funditem') &&
    !/もらえ|未払[い]?(?:です|で困|のまま)|パート|外国人|労災|申請|事業主|要件|会社が倒産|相談|どこ|手続/.test(
      s,
    )
  )
    remove('fundcase')
  if (/(?:退職後|退職時)の金品(?:の)?返還/.test(s)) topics.set('finalpay', '金品')
  // A benefit listed as a possible component is not a request to calculate that benefit.
  if (!/予告期間|何日前|予告手当(?:は|の|も|を)?(?:いくら|何日|何円|計算)|予告なし|即日解雇/.test(s)) {
    remove('notice')
    remove('fireamount')
  }
  if (
    !/金品返還|金品の返還|退職後.{0,8}いつまでに払|7日以内|給料.{0,8}いつまで|最終給与|最後の給料.{0,8}期限/.test(
      s,
    )
  )
    remove('finalpay')
  if (
    (wanted.has('paylate') || wanted.has('funditem')) &&
    !/消費者契約|ローン|貸付|融資|契約違反|損害賠償額/.test(s)
  ) {
    remove('interest')
    remove('consumer-delay')
    remove('damages')
  }
  if (
    wanted.has('fundtax') &&
    !/課税所得|所得税額を計算|総合課税|所得税の速算表|給与年収|年収.{0,12}税金|税金の内訳/.test(s)
  )
    remove('income')
  if (wanted.has('fundsum') && !/最低賃金|時給換算|時給に換算/.test(s)) remove('wage-conversion')
}
