import { updateMyna } from './myna.ts'
import { cardExpiry, foreignDriving, notExpired, otherLicence, pastDeadline } from './renewal.ts'

export const licenceIds = new Set([
  'liccarry',
  'licshow',
  'licreissue',
  'licfound',
  'licaddress',
  'licquit',
  'licpartial',
  'licproof',
  'licagain',
  'lictemp',
  'licerasure',
])
export const licenceProof =
  /運転経歴証明(?:書)?|マイナ経歴証明書|(?:自主返納|免許(?:証)?を?返納).{0,12}(?:経歴証(?:明)?|代わりの身分証)/
export const licencePin = /暗証番号|暗証コード|PIN|パスワード/i
export const notice = /はがき|ハガキ|葉書|通知書|更新連絡|更新通知/
export const serviceDesk =
  /持ち物|必要書類|書類|何を持|何を用意|いくら|費用|代金|料金|手数料|受付|窓口|予約|場所|どこ(?:で|へ|に)|いつ開|何時|平日|日曜|代理|郵送|所要時間|何分|受け取り|持参|申請先/
const asksRule = /義務|でき(?:ますか|る)|条件|対象|要件|必須|不要|もらえる|何年以内|該当/
const individual =
  /有効な免許|運転(?:して|でき|する|可能)|車に乗|乗って|条件|義務|携帯|免除|必要(?:ですか|があり|か|なの)|申請でき|申請は可能|要件/
const different =
  /保険証|旅券|パスポート|在留カード|クレジットカード|会員証|学生証|社員証|資格証|診断書|登記|賃貸|車検証|住民票|契約|更新通知|(?:免許証|免許)を(?:本人確認|身分証)/
const substitute = /(?:写真|画像|アプリ|画面|コピー).{0,14}代用/
const penalty = /違反点数|点数|何点|いくら|罰則|罰金|刑罰|反則金|前科|反則切符|青切符|刑事罰/
// A driver's licence may merely be an ID for an unrelated application.
// Reject the unrelated predicate, not a separately requested licence procedure.
export function otherDocument(q: string) {
  if (
    /(?:免許証(?:は|を|で)|免許は).{0,4}(?:本人確認|身分証)/.test(q) &&
    /銀行|口座|パスポート|クレジット|旅券|証券|在留カード/.test(q) &&
    !/免許(?:証)?(?:の|を|も|自体).{0,6}(?:住所変更|変更届|失効|更新する|紛失)/.test(q)
  )
    return true
  if (/(?:再交付|再発行|本人確認)(?:のため)?に(?:は)?(?:運転)?免許証(?:が|は|を)/.test(q)) return true
  if (
    /免許(?:証)?(?:の|は|を)?(?:住所変更|氏名変更|再発行|再交付|提示|携帯|返納)(?:ではな|でなく|じゃな|を?する必要はありませ|のことではな|については不要)|警察官(?:自身)?の(?:身分証|手帳)|警察手帳|身分証の提示義務/.test(
      q,
    )
  )
    return true
  const another =
    /防犯登録|車庫証明|保険(?:証|契約|を|の|が)|車検(?:証)?|旅券|パスポート|カード会社|会員証|定期券|資格証|学生証|在留カード|登記|社員証|クレジットカード|(?:マイナンバー|個人番号)カード(?:自体|の|を|が|だけ)(?:の|を)?(?:なく|失く|紛失|再交付|再発行|住所|氏名)/.test(
      q,
    )
  if (!another) return false
  return !/免許(?:証)?(?:が|の|を|は|も)?(?:同時に|一緒に|も)?(?:住所変更|氏名変更|再発行|再交付|携帯義務|返納|紛失|失くし|なくし|落とし|も見つか|破損|失効|期限切れ|更新を忘れ)/.test(
    q,
  )
}
export function drivingCredential(q: string) {
  if (
    otherDocument(q) ||
    (/(?:死亡|死去|亡くな|亡き|他界|遺族)/.test(q) &&
      /免許(?:証)?.{0,12}返[納却送]|返納.*免許|免許.*代理.*返納/.test(q))
  )
    return false
  if (
    penalty.test(q) &&
    !substitute.test(q) &&
    !/(?:手数料|費用|料金|価格|必要な金額|義務|対象|運転できる|条件)|(?:提示|携帯|変更届出|変更届)し?なければ/.test(
      q,
    )
  )
    return false
  if (
    otherLicence.test(q) ||
    foreignDriving.test(q) ||
    /(?:飲食|古物|販売|営業|無線局|資格|営業所|危険物|税理士|薬剤師|猟銃|美容|理容|事業者|車両整備)免許|教員の免許|自動車運転代行業の認定/.test(
      q,
    )
  )
    return false
  if (
    /仮免/.test(q) &&
    (!pastDeadline.test(q) || /仮免(?:許)?(?:証)?(?:の|は|が)?(?:期限|有効|失効|更新|満了)/.test(q))
  )
    return false
  return /免許|運転経歴証明|マイナ経歴証明|うっかり失効/.test(q)
}
const partial =
  /一部(?:の免許|だけ|を)?(?:取り?消|返納|返上)|部分(?:的)?に返納|免許.{0,15}だけを?残|(?:残せ|残し|残す|残る).{0,14}(?:免許|返納)|免許の種類を減ら|代わりに受ける(?:免許|種類)|(?:普通|大型|準中型|中型|原付|二輪).{0,18}(?:だけに|に格下げ|に落とす)/
const returned =
  /自主(?:返納|返上)|免許(?:証)?(?:の|を|って|は|も)?(?:自分で|任意で|全部|全て|すべて|もう|そろそろ|いつでも)?(?:返納|返上|返したい|返せ)|免許(?:証)?の申請による取消|申請による免許の取消/
const oldCard =
  /再交付(?:を受けた|した|の)?後.{0,20}(?:見つ|発見|出て|みつ|返)|(?:紛失し|なくし|失くし|再発行し)た.{0,16}(?:見つ|発見|出てき|みつか)|(?:前の|古い|旧|以前の)(?:運転)?免許証|(?:失効|期限切れ|更新後|取り?消し?(?:処分)?後).{0,14}(?:返納義務|返却|返す|返さ)|免許証の返納義務/
const erased = /抹消|消去|削除|消す|消し(?:てもら|に行)|消さな|消さず/
// A renumbered address after a municipal merger is not evidence of a move.
export function mergerOnly(q: string) {
  return (
    /(?:市町村|市区町村|自治体|町村|[市町村]と.{1,9}[市町村])(?:の)?合併/.test(q) &&
    /住所|本籍/.test(q) &&
    drivingCredential(q) &&
    !/合併(?:ではな|じゃな|とは関係な|でなく)|免許証以外|経歴証|免許状|仮免|船舶|宅建|医師|無関係|勤務先|会社の合併/.test(
      q,
    ) &&
    !/転居|引[っき]?越|転入|転出|改姓|結婚|離婚|転籍/.test(
      q.replace(/(?:転居|引[っき]?越し?)(?:は|を)?(?:してい?ない|なし|せず|はない)/g, ''),
    )
  )
}
const change =
  /住所(?:地)?(?:の|が|を)?(?:変|か[えわ])|記載事項|氏名(?:の|が|を)?(?:変|か[えわ])|本籍|改姓|名字|苗字|名義変更|引[っき]?越|転居|ワンストップ|名前(?:の|が|を)?変/
const present = /提示|見せ(?:る|て|ろ|な|ず|た|なく)|見せなけれ|出せと|出す必要/
const official = /警察|警官|警ら|お巡り|検問|取り締まり|取締り|交通取締/
const carried =
  /不携帯|携帯(?:について|[。?、]|$|義務|する|しな|して|は|が|の|を|すべき|が必要)|持ち歩|持って(?:い)?(?:なく|なきゃ|ない|いな|なくて|なくても|こな|出る|いく|行く)|持た(?:ず|ない|なけれ)|持参しなければ|持つ必要|家に(?:置|忘)|忘れ(?:た|て|ました|ちゃ)|(?:コピー|複写|写真|スマホ|画像|スクショ|アプリ).{0,8}(?:代用|代わり|運転|だけで|でもいい|でいい|で大丈夫)|(?:免許証|免許)(?:なし|無し|がない|が無い)で運転/
const lost =
  /再交付|再発行|作り直|再取得ではなく|紛失|盗まれ|盗難|(?:無|失|な)くし|なくな|落とし|落とす|破損|汚損|破れ|割れ|汚れ|壊れ|IC.{0,5}(?:不良|故障|破壊)|写真(?:を|の)?(?:変|替|変更|かえ)/
const lapse =
  /再取得|取り直|取りなお|取り戻|試験|免除|復活|講習だけ|救済|復旧|再度取得|何か月以内|何ヶ月以内|やむを得ない|やむをえない|うっかり失効.{0,8}(?:半年|\d)|(?:失効|期限切れ).{0,10}(?:半年|\d+(?:年|か月|ヶ月))/
export function asksLicenceOffice(q: string) {
  // Mentions of loss or expiry in a preamble describe the visit. Only
  // run an individual check if the user also asks about an entitlement or duty.
  return (
    drivingCredential(q) &&
    serviceDesk.test(q) &&
    /再交付|再発行|紛失|なくし|落とし|免許.{0,18}失効|失効.{0,18}免許|再取得|自主返納|免許.{0,10}返納|住所変更|経歴証明|記載事項/.test(
      q,
    ) &&
    !/運転でき|運転し|乗って|しなけれ|持ち歩|携帯義務|返す義務|期限は|いつまで|可能か|申請でき|免除(?:され|を受け|の対象)|必要ですか|何年以内|該当|要件|条件|対象|義務|返納でき|取り直せ|同時にでき/.test(
      q,
    )
  )
}
export function licenceRequests(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const found = new Map<string, string>()
  if (!drivingCredential(q) || asksLicenceOffice(q)) return updateMyna(q, found)
  const add = (id: string, p: RegExp) => {
    const m = p.exec(q)
    if (m) found.set(id, m[0])
  }
  const desk = serviceDesk.test(q) && !asksRule.test(q)
  const proof = licenceProof.test(q)
  const expired = pastDeadline.test(q) && !cardExpiry.test(q) && !notExpired.test(q)
  const other = different.test(q)
  const collision =
    other &&
    !/(?:の|で|と)?(?:運転)?免許(?:証)?(?:自体|も|は|が|を|の)?(?:紛失|再交付|再発行|を?なくし|も?失くし|も?返納|更新を忘|の?氏名変更|の?住所変更|の?本籍変更|も?変更|も?失効|の?有効期限が切れ)/.test(
      q,
    )
  const also = /[。、?とや]|それと|あわせて|併せて/.test(q)
  const evidenceOnly =
    proof &&
    /経歴証明(?:書)?(?:の|は|を|が)?(?:の?住所|氏名|記載|紛失|再発行|再交付|失く|なくし|期限|有効|使え|本人確認|本籍|見せ)|証明書の効力|身分証(?:明書)?として/.test(
      q,
    )
  if (proof && !desk && !evidenceOnly)
    add('licproof', /運転経歴証明書?|マイナ経歴証明書|経歴証(?:明書)?|代わりの身分証/)
  if (evidenceOnly) return updateMyna(q, found)
  if ((/マイナ|個人番号|免許情報/.test(q) || /抹消義務/.test(q)) && !/アプリの|写真の|データの初期化/.test(q))
    add('licerasure', erased)
  if (oldCard.test(q) && !proof && !/古い免許証(?:を|で|の)?(?:使|有効|身分証|顔写真)/.test(q))
    add('licfound', oldCard)
  if (
    !desk &&
    !collision &&
    !/証明書だけ|特典|支援|割引|タクシー券|いつ返(?:す|納)べき|返納させ|返納してくれ|返納すべき|返納を促|返納の説得/.test(
      q,
    )
  ) {
    if (partial.test(q) && /返納|取消|取り消|残せ|代わりに受ける/.test(q)) add('licpartial', partial)
    if (
      !found.has('licfound') &&
      (!proof || /返納.{0,8}(?:できる|の条件|できるか|可能か|要件)|返納と|返納の可否/.test(q)) &&
      (!found.has('licpartial') || /全部|全体|併せて|の条件|の要件/.test(q)) &&
      !/返納(?:し(?:た|て|ます)|後|から|済み).{0,6}(?:運転|身分|証明|割引|代わり|いつ|再取得|もう一度|取り直し)/.test(
        q,
      )
    )
      add('licquit', returned)
  }
  if (
    expired &&
    !collision &&
    !/免許の取消処分|仮免(?:許)?(?:自体|証)?(?:の|が|を|は)?(?:失効|有効期限|期限切れ|期限が)/.test(q) &&
    !penalty.test(q) &&
    !desk
  ) {
    if (/仮免/.test(q)) add('lictemp', /仮免(?:許)?/)
    if (
      ((!proof && !found.has('licfound') && !found.has('licerasure')) || /本免|再取得|取り直/.test(q)) &&
      (!found.has('lictemp') || /本免|再取得|取り直|両方/.test(q)) &&
      !/二輪|原付|大型特殊|けん引|牽引|二種/.test(q) &&
      !/(?:経歴証|証明書|資格)の再取得/.test(q)
    )
      add('licagain', /本免|再取得|取り直|取りなお/.test(q) ? /本免|再取得|取り直|取りなお/ : lapse)
  }
  if (
    !collision &&
    !desk &&
    !licencePin.test(q) &&
    !notice.test(q) &&
    !proof &&
    !/免許証以外|マイナンバーカード(?:自体|だけ)?の再交付|ナンバープレート/.test(q)
  ) {
    if (!found.has('licfound') || /申請でき|再交付と|再発行と/.test(q)) add('licreissue', lost)
    if (
      !mergerOnly(q) &&
      !/本籍(?:地)?(?:の|は|を)?(?:確認|照会|表示|記載され|調べ|読み取)|住所(?:変更)?(?:を|の)?(?:確認|証明)|氏名の読み方|カードの住所変更|本籍地だけ|国籍|在留期間/.test(
        q,
      )
    )
      add('licaddress', change)
  }
  if (
    !proof &&
    (!penalty.test(q) || (individual.test(q) && /義務|必要|携帯し|提示し/.test(q)) || substitute.test(q))
  ) {
    if (official.test(q) || /免許証の提示義務|免許証の提示を(?:拒|断)/.test(q)) add('licshow', present)
    if (
      !licencePin.test(q) &&
      !notice.test(q) &&
      !desk &&
      !collision &&
      !/更新に持って|更新.{0,8}写真|申請の?写真|講習|試験場|家に忘れ物|忘れ物|身分証|本人確認/.test(q) &&
      (!/更新.{0,6}忘れ/.test(q) || /不携帯|家に忘|持ち歩/.test(q)) &&
      (!/携帯電話|携帯料金|スマホの契約/.test(q) || /不携帯|携帯義務/.test(q)) &&
      (!found.has('licshow') || also)
    )
      add('liccarry', carried)
  }
  const result = updateMyna(q, found)
  if (mergerOnly(q)) result.delete('licaddress')
  if (
    /代理|本人以外|本人じゃな|本人でなく|家族が|代わりに|住所.*(?:県外|隣の県|他県)|県外の住所/.test(q) &&
    !/同時に更新|紛失.*条件|再交付.*要件/.test(q)
  )
    result.delete('licreissue')
  return result
}
