import { withoutCreditDays } from './credits.ts'
import { foreignTraffic, missingVehicle } from './traffic-inquiry.ts'

export const ticketPaymentIds = ['ticketdays', 'ticketslip', 'ticketpay', 'ticketcase']
export const ticketIds = new Set([
  'ticketperson',
  'ticketnotice',
  'ticketsend',
  'ticketcredit',
  ...ticketPaymentIds,
])
const process =
  /青(?:切符|キップ|きっぷ)|反則(?:金|者|行為|告知書|通告(?:書|制度)?)|交通(?:反則|違反)|(?:仮|本)納付書|道(?:交|路交通)法(?:第)?(?:12[5-9]|130)条/
const excluded =
  /偽物|詐欺|なりすまし|振り込め|フィッシング|交通費|交通系IC|鉄道|電車(?!両)|切符の払い戻|試合|競技|サッカー|ゲーム|反則負け|海外旅行|改正前|昔の|旧法|施行前|何年に|異議申立|不服申立|審査請求|英訳|英語|英会話|翻訳|宅配便|郵便切手の|領収証|領収書|(?:令和(?:8|八)|2026)年0?[1-3]月|20(?:0[0-9]|1[0-9]|2[0-5])年|令和[元1-7一二三四五六七]年|平成/
const deny =
  /(?:青(?:切符|きっぷ|キップ)|反則(?:金|通告書|行為)|交通違反|反則者)(?:の話|の相談|のこと)?(?:で(?:は|も)な(?:い|く)|じゃな|は無関係|は関係な|は除[きい])/
const levy = /放置(?:駐車)?違反金|放置車両(?:確認標章)?|弁明通知|納付命令|使用者宛/
const fee =
  /送付(?:するための|に要する|の)?(?:費用|料金|代|費)|郵送料|郵送費|送料|切手代|郵便代|配達証明(?:の)?料金/
const paid = /仮に?納付|仮払い?|仮に払|仮に納め|仮の納付|仮に支払/
const credit =
  /返還|還付|返金|戻(?:る|り|って)|返(?:って|る|し|され)|本納付|正式.{0,6}(?:納付|払)|みな|見な|二重|充当|再度|もう一度|もう1回|払い直|払い?直|別(?:の)?種別|違う種別|公示|納付の効力|是正|効力|仮納付(?:後|した後)(?:は|に)?どうなる/
const identity =
  /居所|氏名|逃亡|逃げる(?:おそれ|恐れ)|身元(?:不明|が不明)|名乗らな|名前が(?:不明|分からな|わからな)|126条/
const notice = /書面|告知|警察官|青(?:切符|きっぷ|キップ)|除外|例外|反則者|反則金/
const who =
  /反則者(?:の)?(?:定義|要件|範囲|条件|該当性|に該当|にな|に当た|にあた|から|とは|か|って)|125条(?:第)?2項|対象(?:から|を)?(?:外れ|外となる|外になる|外です|外か|除外)|(?:対象|適用)(?:の)?(?:条件|除外事由|除外条件|例外)|除外(?:事由|条件)|(?:年齢以外|ほか)の条件/
const disqualify =
  /無免許|免許(?:の効力)?(?:が|の)?停止中|免停中|国際(?:運転)?免許|酒気帯び|酒酔い|酒に酔|酔った状態|薬物|運転制限|事故(?:を起|をおこ|が原因|を伴|と無関係|の原因|なし|があ|がな|の場合|にな|に至)|交通事故|人身事故|物損事故/
const applicable = /対象|反則者|出る|交付|切られ|切れ|なる|なり|適用|済む|済み|すむ|扱い|どうな|効力/
const specific =
  /無免許(?:運転)?の(?:反則金|罰金)(?:の)?(?:額|金額|いくら)|免許(?:停止|取消)(?:の)?(?:日数|期間|点数)|何点|何円|いくら|違反点数/
const when =
  /返還(?:される)?のはいつ|返金(?:日|はいつ)|いつ(?:ごろ|まで|振り込|返金)|何日(?:で|後)|届かない|手続(?:き)?の方法|申請先|振込先|再発行|住所変更|口座|問い合わせ先/
const unrelatedFee =
  /(?:税[金額]?|申告書|免許更新|通販|書留|荷物|商品|商品券|小包|郵便物|クレジットカード)(?:の|にかかる|に関する|の支払いの)(?:郵送費|送料|送付費用|郵送料)/
const legalAct = /交通反則(?:通告|告知)|反則(?:者|金|行為)|青(?:切符|キップ|きっぷ)|125条/
const directAsk =
  /(?:違反|事故|無免許|免停中|酒酔い|酒気帯び).{0,20}青(?:切符|キップ|きっぷ)(?:ですか|かな|なの|になる|[?。!]|$)/
const trafficAmount = /反則金(?:の額|の金額)?(?:は|って|も|いくら|が)?(?:いくら|幾ら|何円|の金額)/
function withinTraffic(text: string) {
  // Avoid letting "税金はいくら" or another topic's postage rewrite
  // the requested action. Keep a stand-alone context and follow-up question.
  return text
    .split(/(?<=[。?!])/)
    .filter(
      (part) => legalAct.test(part) || !/(?:年収|給与|税金|税額|所得税|住民税|健康保険|送料込み)/.test(part),
    )
    .join('')
}
const calendarTopic =
  /反則金|青(?:切符|キップ|きっぷ)|交通反則(?:告知|通告|切符)|(?:仮|本)納付書|反則者|道(?:交|路交通)法(?:第)?(?:12[789]|130)条/
// A duration can belong to the fine, a refund, the licence or the delivery.
// Keep an explicit payment-period question in a multi-topic sentence. A bare
// "when" needs the payment context and must not borrow another event.
const paymentDays =
  /(?:反則金|青(?:切符|きっぷ|キップ)|仮納付書|本納付書|通告書)(?:の)?(?:期限|支払期日)|納付(?:の)?(?:期限|期日|期間|日数)|支払い?(?:の)?期限|支払う期限|期限の特例|納付の起算|納付.{0,5}やむを得ない理由/
const dateQuestion =
  /(?<![0-9])(?:7|10|七|十)日(?:目|以内|間)|何日(?:間|目|以内|まで|後|から|の)?|いつまで|いつから数|どちらの日|起算|やむを得ない理由|期限は(?:いつ|[?。!]|$)|(?:通告書|郵送).{0,8}(?:遅れて|遅く|到着|効力)/
const expired =
  /(?:期限|期日)(?:後|[をがもは]?切れ|超過|[をがもは]?過ぎ|[をが]?超え)|期限外|期限[がをは]?経過|既に失効/
const skipDays = /期限(?:は|が)?(?:気にしない|不要|ではな|は除|以外)|反則金以外|期限内(?:に|の|で|です)|時効/
const notAPaymentDate =
  /返す|返し|返って|返ります|戻|もどる|返金|返還|還付|届け出|届く|届か|届きま(?:すか|せん)|督促|催促|出頭|何月何日から|施行|導入|開始時期|保持|保有|保管|保存|前科|何点|免停|免許(?:の)?停止|免許(?:証)?の更新|再取得|異議|申立|申請期限|有効期間|効力は何日|前歴|取締り期間|行政処分|講習|何日かか|何日掛か|いつまで待|期限は何年|保存期間|何日後?に(?:来|送)|裁判が/
function periodIntent(q: string, lost: boolean) {
  if (expired.test(q) || skipDays.test(q)) return
  const explicit = paymentDays.exec(q)
  if (explicit) return explicit[0]
  const date = dateQuestion.exec(q)
  if (!date || notAPaymentDate.test(q)) return
  if (lost && !/いつまで(?:に)?(?:支払|払|納)|何日目|日数/.test(q)) return
  if (
    /何日(?:で|後に|後)?(?:受け取|停止|拘留|再交付|更新|再取得|使え)|いつまで(?:続く|有効)|いつまで.{0,6}(?:更新|申請|再交付)/.test(
      q,
    )
  )
    return
  return date[0]
}
const lostMarker =
  /紛失|亡失|なく(?:し|す|な)|無く(?:し|す|な)|落とし|汚損|破損|破(?:い|れ)|やぶ(?:い|れ)|失く|滅失|汚し|再発行|再交付|新しい納付書|納付書の交付/
const instalment =
  /分割(?:納付|払)?|分納|一括(?:払い?|納付)?|(?:何回か|複数回|[0-9一二三四五六七八九]+回)に?分け|一部(?:だけ|を先に)|数回払い?|月賦/
const prosecution =
  /公訴|起訴|家(?:庭)?裁(?:判所)?(?:で|の|に|は|による)?(?:の)?審判|家庭裁判所.{0,7}付され|130条|128条(?:第)?2項/
function payQuestions(q: string, result: Map<string, string>) {
  if (
    !calendarTopic.test(q) ||
    /税の?仮納付書|供託|交通費の|交通違反ではな|(?:仮|本)納付書(?:ではなく|じゃなく)|税務署|海外の反則金/.test(
      q,
    )
  )
    return
  const parts = q.replace(
    /(?:税金|納税|所得税|住民税|年金|ローン|遺産|相続|医療費|保険料|クレジット|商品代|賃金|借金)(?:が|の|を|は|も)?(?:分割(?:納付|払い?)?|分納|納付期限|一括払い?|支払(?:い)?期限)/g,
    '',
  )
  const withSlip = parts.replace(
    /(?:運転免許(?:証)?|免許証|財布|スマホ|青切符|保険証|マイナンバーカード|鍵|通告書|領収書|受領書)(?:を|が|の)?(?:紛失|再交付|破損|なくし|無くし|失くし|亡失)/g,
    '',
  )
  const lost = lostMarker.exec(withSlip),
    pay = instalment.exec(parts),
    court = prosecution.exec(parts)
  if (
    lost &&
    /納付書|払込(?:票|用紙)|支払(?:い)?用紙|振込用紙/.test(parts) &&
    !/(?:なくし|失くし|無くし|紛失し|汚し|破損し)て(?:いな|な|いま(?:せん|すか))|(?:再発行|再交付)(?:の)?(?:料金|費用|手数料)|どこ(?:の|で|に).{0,6}郵送/.test(
      parts,
    )
  )
    result.set('ticketslip', lost[0])
  if (
    pay &&
    !/(?:分割|分納)(?:納付|払い?)?(?:しない[。!]|は?不要|や期限ではな|以外)|公平|分割.{0,13}(?:手数料|金利)|何回払いまで|刑事罰の罰金(?:の|を)?(?:分割|分納)|分割(?:払い?|納付)?(?:ではない|は除|は不要)/.test(
      parts,
    )
  )
    result.set('ticketpay', pay[0])
  if (court && !/起訴率|統計|起訴状|起訴猶予|起訴便宜|公訴時効|判例検索|不起訴証明/.test(parts))
    result.set('ticketcase', court[0])
  const when = periodIntent(withoutCreditDays(parts), !!lost)
  if (when) result.set('ticketdays', when)
}
export function ticketRequests(text: string) {
  const result = new Map<string, string>()
  const formatted = text.normalize('NFKC').replace(/\s/g, '')
  for (const chunk of formatted.split(/別件|ところで|別の質問|話は変わ|[;]|(?:また|ついでに)[、,]/)) {
    const q = withinTraffic(chunk)
    if (!process.test(q) || excluded.test(q) || deny.test(q) || levy.test(q) || foreignTraffic.test(q))
      continue
    payQuestions(q, result)
    const send = fee.exec(q)
    if (
      send &&
      !unrelatedFee.test(q) &&
      legalAct.test(q) &&
      !/料金表|いくら|何円|金額|送料込み|具体的な額|明細|支払先|払う場所|詐欺/.test(
        q.replace(/(?:年収|給与|税金|所得税|住民税)[^。!?]{0,15}(?:いくら|何円|金額)/g, ''),
      ) &&
      !/(?:送料|送付費用|郵送料)(?:の話)?(?:ではな|は不要です|はいらな|は除く)/.test(q)
    )
      result.set('ticketsend', send[0])
    const back = credit.exec(q)
    const backInFocus = q.replace(/(?:支払|納付)(?:い)?期限(?:は|が)?いつまで/g, '')
    if (
      back &&
      (paid.test(q) || (/反則金/.test(q) && /返還条件|返還を|返金の条件/.test(q))) &&
      (!when.test(backInFocus) ||
        (result.has('ticketdays') && /返還|返金|充当|二重/.test(q) && !/何日(?:で|後に)返|いつ返/.test(q))) &&
      ((!result.has('ticketdays') &&
        !result.has('ticketpay') &&
        !result.has('ticketslip') &&
        !result.has('ticketcase')) ||
        /返還|返金|充当|二重|みな|払い直|還付|仮納付の効力/.test(q)) &&
      !/(?:返還|充当|返金)は(?:不要|聞い|除く)/.test(q)
    )
      result.set('ticketcredit', back[0])
    const issue = identity.exec(q)
    if (
      issue &&
      (!result.has('ticketcase') || /告知(?:で.{0,18}の|の)例外|書面で告知|告知するか/.test(q)) &&
      notice.test(q) &&
      !/紛失|マイナンバー|身分証|本人確認書類|住所変更|書き方|変更手続|署名の義務|書面の拒否|受領拒否|個人情報|記載ミス|告知書の訂正/.test(
        q,
      )
    )
      result.set('ticketnotice', issue[0])
    const reason = who.exec(q)
    const cause = disqualify.exec(q)
    if (
      (reason || (cause && (applicable.test(q) || directAsk.test(q)))) &&
      (!back || !!reason || !paid.test(q)) &&
      !/青(?:切符|キップ|きっぷ)なし|再発行の対象|補助の対象|講習の対象|異議の対象/.test(q) &&
      (!specific.test(q) || (!!reason && trafficAmount.test(q) && /と|及び|[、。?]/.test(q))) &&
      !/支払期限|納付期限|免許証の返納|給付|講習|青(?:切符|キップ|きっぷ)で免停|違反金の減免/.test(q) &&
      (!missingVehicle(q) || !!reason || !cause || !/^無免許/.test(cause[0])) &&
      (!issue || /対象から外れ|反則者(?:の)?(?:要件|定義|除外)|125条/.test(q) || !!cause)
    )
      result.set('ticketperson', reason?.[0] ?? cause![0])
  }
  return result
}
