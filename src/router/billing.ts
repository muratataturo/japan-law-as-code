import { lossIds, lossRequest } from './nhi-loss.ts'
import { taitoRequest, taitoIds } from './taito.ts'
import type { LifeGuide } from './life.ts'
export const billingIds = new Set([...lossIds, ...taitoIds, 'nhimonths', 'nhibill', 'nhibalance'])
const nhi = /国民健康保険(?!組合)|国保(?!組合|連)/
const workplace =
  /(?:職場|会社|新しい会社|勤め先|勤務先|就職先)(?:の)?(?:健康保険|健保|保険|社保|社会保険)|(?:社会保険|社保|協会けんぽ)/
const change = /加入|入(?:っ|り|る)|就職|切り?替|移[行るっ]|抜け|脱退|やめ(?:た|ま)|被扶養者にな|喪失/
const notice =
  /納付書|納入通知|通知|請求|督促|納期|納期限|末期限|引き?落と|口座振替|二重(?:払い?|請求|にな|で|です|の)|支払い.{0,4}二重|重複|支払いが残|払い続|支払う必要/
const month =
  /何月(?:の?分)?(?:から|まで|が|です|か)|何(?:か|ヶ|ケ|カ|箇|ヵ)?月分|何(?:か|ヶ|ケ|カ|箇|ヵ)月|月数|何[ヶか]月間|月割|いつ(?:の?分)?(?:から|まで)|対象月|加入月|脱退月|負担する月|期間は|保険料がかかる月/
const risk = /ATM|還付金詐欺|銀行に行|暗証番号|振り?込め詐欺/i
// Mentioning new coverage does not identify an existing bill as NHI.
export function missingPremiumIssuer(s: string) {
  if (!workplace.test(s) || !change.test(s) || !notice.test(s) || !s.includes('保険料')) return false
  const rest = s.replace(
    /(?:会社|職場|勤務先|就職先|勤め先)(?:の)?(?:社会保険|社保|健康保険|健保|保険)(?!料)(?:の被扶養者)?(?:に|へ)(?:加入|入[りっる]|切り?替)/,
    '',
  )
  return (
    rest !== s &&
    !/健康保険|医療保険|保険税|国保|介護|後期高齢|年金|健保|社会保険|社保|雇用保険|保険会社|給与|控除|明細|民間|労災|火災|生命|給付|別件|住民税|収入|税金/.test(
      rest,
    )
  )
}
export function billingRequest(
  s: string,
  hints: Map<string, string>,
  guides: Set<LifeGuide>,
  stop: Set<string>,
) {
  if (!s || s.length > 420) return
  if (
    nhi.test(s) &&
    /還付|払い戻[しす]|返金/.test(s) &&
    /口座番号|通帳|暗証番号|キャッシュカード|認証コード|銀行口座/.test(s) &&
    /電話|メッセージ|SMS|と言われ|聞かれ|教えて|伝えて|求められ/.test(s)
  ) {
    guides.add('nhi-call')
    return
  }
  if (risk.test(s)) return
  if (!nhi.test(s)) {
    if (
      /(?:職場|会社|勤め先|勤務先)(?:の)?(?:健康保険|健保)(?:に|へ)(?:加入しまし|加入した|入りまし|入った)/.test(
        s,
      ) &&
      /手続|届出|届け出/.test(s) &&
      !/退職|転居|年金|扶養|保険料|資格喪失|書類|厚生|海外|保険証|本人確認|再発行|変更|住所|医療費|傷病|任意継続|マイナ/.test(
        s,
      )
    )
      guides.add('nhi-employment')
    if (
      /(?:保険料|保険の納付書).{0,15}(?:種類|制度名|発行元|何の|名前|どこを見|何を確認).{0,10}(?:分から|わから|不明|確認|よい|いい)|何の保険料.{0,12}(?:分から|わから|不明)/.test(
        s,
      )
    )
      guides.add('insurance-issuer')
    return
  }
  if (
    /国保(?:の)?組合|国民健康保険組合|国(?:民健康)?保険?税|国保(?:料|の保険料)?(?:ではなく|以外の|は不要|じゃな|は除く)|保険料控除|労災保険料/.test(
      s,
    )
  )
    return
  if (
    /(?:就職|仕事を始め|働き始め)/.test(s) &&
    /国保.{0,6}(?:手続|届出)/.test(s) &&
    !/未加入|入れない|加入の手続|保険料|退職/.test(s)
  )
    guides.add('nhi-employment')
  if (
    /75歳/.test(s) &&
    /(?:なる|なっ|迎え|誕生)/.test(s) &&
    /国保.{0,10}(?:手続|届け|届出)/.test(s) &&
    !/扶養|家族|保険料|障害/.test(s)
  )
    guides.add('nhi-aged')
  if (lossRequest(s, hints, guides, stop)) return
  if (
    /(?:国保|国民健康保険)(?:の|料の?|の保険料の?)?(?:減免|軽減|免除)(?:が|は|でき|され|を|[?。]|$)/.test(
      s,
    ) &&
    !/非自発|離職|失業|退職|未就学|7割|5割|2割|均等割|出産|産前産後|税金/.test(s)
  ) {
    guides.add('nhi-waive')
    return
  }
  const trial = taitoRequest(s)
  if (trial) {
    if (trial === 'rates') guides.add('nhi-taito')
    else if (trial === 'basis') guides.add('nhi-basis')
    else hints.set(trial, s.match(/国保料|国民健康保険料|国保|国民健康保険/)![0])
    if (!/国保.{0,8}(?:加入期限|加入手続|14日以内)/.test(s)) {
      stop.add('nhi')
      hints.delete('nhi')
    }
    return
  }
  const fee =
    /(?:国保|国民健康保険)(?:の)?(?:対象月|支払い)|国保.{0,6}二重|国保.{0,10}(?:対象は何月|払う月)|加入手続.{0,15}対象月|(?:脱退|やめ|抜け).{0,9}(?:請求|通知書)|何(?:月分|[かヶカ]月分).{0,13}(?:請求|払|納付|納め)|国保料|保険料|過誤納|納めすぎ|払いすぎ|納め過ぎ|納付書|納付済|賦課|充当|未納|滞納|料金の通知|二重払|(?:国保|国民健康保険)(?:から|の)?(?:請求|還付|納期|通知)/.test(
      s,
    )
  if (
    !fee ||
    /療養費|高額療養|医療費の還付|自己負担|受診料|医療費.{0,6}(?:払|精算|請求)|保険証の返還/.test(s)
  )
    return
  const transition =
    (workplace.test(s) && change.test(s)) ||
    /(?:医療|健康)保険(?:が|を)(?:変わ|変え|切り?替)|就職|75歳|後期高齢|脱退|国保(?:は|を)?(?:やめ|辞め|抜け|離れ|外れ)|世帯主|被扶養者にな/.test(
      s,
    )
  const match = s.match(nhi)![0]
  const filingLimit =
    /賦課決定|期間制限|いつまで(?:変更|遡|さかのぼ)|過去.{0,7}何年|何年.{0,14}(?:さかのぼ|遡)|変更(?:できる)?期限|(?:遡|さかのぼ).{0,10}期限|さかのぼれる期間/.test(
      s,
    )
  const askRefund = /還付|返金|払い?戻し|過誤納|納め[す過]ぎ|払い[す過]ぎ|戻(?:る|り|っ)|充当/.test(s)
  const financial =
    /変更後(?:の|年|額)|納付済|納めた(?:金)?額|支払済|(?:還付|充当|過誤納)(?:の)?(?:額|金額|はいくら|額はいくら)|年額と|精算.{0,8}(?:計算|差額|いくら|でき|したい)|還付の見込|いくら.{0,10}(?:還付|戻|返)|差額(?:はいくら|を計算)|未納.{0,6}充当/.test(
      s,
    )
  const refundDue =
    askRefund &&
    /いつまで|時効|期限|何年|何日|手続|請求書|必要書類|申請|申込|受け取/.test(s) &&
    !/納期限(?:後|を過ぎ)|納期前/.test(s)
  const monthOnly =
    /(?:対象は何月|何月まで[?。])|(?:加入|脱退)(?:した)?月.{0,12}保険料|(?:国保料|保険料)(?:の)?(?:対象期間|対象月|期間|月数|月割)|何月分|何[ヵかヶ]?月分|保険料はいつの分|月割/.test(
      s,
    )
  const compareMonth =
    monthOnly ||
    ((month.test(s) || /年度(?:の)?途中/.test(s)) &&
      !/納期|納付書|納付回数|賦課決定|遡及|還付|軽減|減免|加入期限|何年|支払期限|届出期限|請求期限|申請期限|時効|いつまでに|国保で受診|いつまで使/.test(
        s,
      ))
  const bill =
    transition &&
    notice.test(s) &&
    !(
      /納付済|変更後/.test(s) &&
      !/(?:通知|納付書|請求).{0,10}(?:届|来)|[0-9]月末(?:納期|の?期限)|(?:脱退|加入|就職|切替)後.{0,10}(?:通知|納付書|請求)|二重|重複|支払いが残/.test(
        s,
      )
    )
  const changeReason =
    /上が|高[いく]|下が|上昇|増え|安く|増額|減った|金額が変|額が変|変更通知書|なぜ変|どうして変|非課税.{0,7}(?:請求|払|かか|保険料)/.test(
      s,
    )
  if (compareMonth)
    hints.set(
      'nhimonths',
      s.match(/何月分|何[かヶヵカ]月分|対象月|対象期間|加入月|月数|月割|年度途中/)?.[0] ??
        s.match(month)?.[0] ??
        match,
    )
  if (bill) hints.set('nhibill', s.match(notice)?.[0] ?? match)
  if (
    financial &&
    !filingLimit &&
    !(/納付済(?:み)?[、。?]?国保/.test(s) && !askRefund && !/年額|差額/.test(s)) &&
    (askRefund || /精算|差額|納付済|変更後.{0,6}年額/.test(s))
  )
    hints.set('nhibalance', s.match(/変更後|還付額|納付済|充当|精算|未納額|還付|過誤納/)?.[0] ?? match)
  if (
    fee &&
    !financial &&
    !filingLimit &&
    !askRefund &&
    !changeReason &&
    !bill &&
    !compareMonth &&
    /(?:国保料|国民健康保険料|国保の保険料)(?:の|は|を|って)?(?:金額|いくら|何円|計算|試算|算定|年額)|年収.{0,14}(?:国保料|国民健康保険料|国保の保険料)/.test(
      s,
    )
  )
    guides.add('nhi-basis')
  if (!transition && /納付書|通知が|保険料の請求/.test(s) && !financial && !changeReason && !askRefund)
    guides.add('insurance-issuer')
  if (
    !transition &&
    !askRefund &&
    !financial &&
    /納期限|納期は|いつ(?:までに|から|ごろ)?(?:納付|支払|払う|納め)/.test(s)
  )
    guides.add('nhi-installments')
  if (filingLimit) guides.add('nhi-assessment')
  if (askRefund && (refundDue || (!financial && !filingLimit))) guides.add('nhi-refund')
  if (changeReason && !financial) guides.add('nhi-change')
  if (/減免|納付(?:の)?相談|猶予|払えない|払うのが難しい|支払えない/.test(s)) guides.add('nhi-waive')
  if (
    (compareMonth && /年度(?:の)?途中|遅れ|いつの分|加入または|加入や脱退/.test(s)) ||
    (/納付回数|納期と|何回|納付回|分割|支払う回数/.test(s) && !bill && !financial)
  )
    guides.add('nhi-installments')
  if (
    ![...hints.keys()].some((k) => billingIds.has(k)) &&
    ![...guides].some((k) => /^nhi-(?:change|installments|assessment|refund|waive|basis)$/.test(k))
  )
    return
  if (
    !/国保.{0,7}(?:加入手続|加入の届|加入期限|いつまでに加入|加入の期限)|退職.{0,8}(?:届出|何日以内)/.test(s)
  ) {
    hints.delete('nhi')
    stop.add('nhi')
  }
  if (
    !/脱退(?:の)?(?:届(?:出)?(?:の出し|の方法|が必要|は必要|はどう|はいつ|も必要|をどう)|手続き?は|手続き?も|手続き?が必要)|国保.{0,3}やめるには|届出は必要|手続き?が必要/.test(
      s,
    )
  ) {
    guides.delete('nhi-employment')
    guides.delete('nhi-aged')
  }
  if (!/何歳|加入条件|認定|年齢要件/.test(s) && bill) stop.add('seniorcover')
}
