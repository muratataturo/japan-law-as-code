import { foreignTraffic, missingVehicle } from './traffic-inquiry.ts'

export const ticketIds = new Set(['ticketperson', 'ticketnotice', 'ticketsend', 'ticketcredit'])
const process =
  /青(?:切符|キップ|きっぷ)|反則(?:金|者|行為|告知書|通告(?:書|制度)?)|交通(?:反則|違反)|道(?:交|路交通)法(?:第)?12[5-9]条/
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
export function ticketRequests(text: string) {
  const result = new Map<string, string>()
  const formatted = text.normalize('NFKC').replace(/\s/g, '')
  for (const chunk of formatted.split(/別件|ところで|別の質問|話は変わ|[;]|(?:また|ついでに)[、,]/)) {
    const q = withinTraffic(chunk)
    if (!process.test(q) || excluded.test(q) || deny.test(q) || levy.test(q) || foreignTraffic.test(q))
      continue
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
      !when.test(backInFocus) &&
      !/(?:返還|充当|返金)は(?:不要|聞い|除く)/.test(q)
    )
      result.set('ticketcredit', back[0])
    const issue = identity.exec(q)
    if (
      issue &&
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
