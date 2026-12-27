import { drivingAndExchange, exchangeIds, exchangeRequest } from './exchange.ts'
import { visitorIds, visitorRequest } from './visitors.ts'
import type { InternationalGuide } from '../consult/international-guides.ts'
import type { Clarification } from '../consult/clarify.ts'

export const internationalIds = new Set(['idpissue', 'idpreturn', 'idpphoto', ...visitorIds, ...exchangeIds])
const normalize = (text: string) => text.normalize('NFKC').replace(/\s+/g, '')
const abroad = /国外(?:運転)?免許|海外(?:運転)?免許|国際(?:運転)?免許|国際運転許可証/
const trip =
  /(?:外国|海外|国外|渡航先|ハワイ|グアム|アメリカ|米国|イタリア|フランス|タイ|韓国|台湾|オーストラリア|カナダ|ドイツ|イギリス|英国|スペイン)(?:で|に行って)(?:レンタカー|バイク|オートバイ|車|自動車|二輪)?(?:に乗|を借|を運転|運転(?!免許))|海外旅行.{0,10}レンタカー/
const domestic = /(?:日本|国内)(?:の|で取った|で取得した|発行の|発給の)?(?:運転)?免許(?:証)?/
const shortTerm =
  /(?:有効期間|有効期限|期限|残[り存])[^。;!?]{0,15}(?:[1一]年(?:間)?(?:以上(?:は|が|も)?(?:ない|無い|ありません|残っていな)|未満|を切|に足り|もない|ない)|(?:あと|残り)?(?:半年|[1-9]|1[01])(?:か月|ケ月|ヶ月|ヵ月|カ月|月)?(?!\d|年))/
const issuance =
  /申請|交付|発給|発行|取(?:得|れ|りた|る)|作(?:れ|りた|る)|もらえ|対象|取扱|条件|要件|申し込|手続|手つづ|もらう/
export const inboundLanguage =
  /(?:日本|国内)(?:に帰国して|に来て|国内)?(?:で(?!交付|取得|発給|発行)|を|において)(?:(?!国外|国際|日本の免許|運転免許).){0,15}(?:運転(?!免許)|乗れ|乗る|走れ|有効|使え|レンタカー|通用)|日本(?:に|へ)(?:入国|上陸)|入国日|上陸日|外国(?:で|が|の)(?:発給|発行|取得|交付|免許|運転免許)|外免切|(?:外国|海外)(?:で(?:の)?(?:国際(?:運転)?免許(?:証)?を?)?(?:取得|発給|発行|交付)|発行)|海外の(?:運転)?免許|外国免許|ビザ|在留資格|短期滞在|再入国/
const other =
  /教員|建築士|医師免許|看護師|操縦免許|船舶|ボート|無線免許|猟銃|国際免許状|宅建|美容師|免許皆伝|フォークリフト|航空機/
const renewal = /期間前(?:の)?更新|早めに更新|更新期間前|前倒し|特例更新/
const skip =
  /再交付|再発行|紛失|なくし|盗難|盗まれ|破損|住所変更|氏名変更|再取得|経由申請|更新手数料|更新料|違反点数|青切符|反則金|罰金|無免許運転|無免許になる/
const direction =
  /(?:海外|渡航先|外国|国外)(?:に|へ|で|運転免許|旅行|出張|赴任|留学)|日本(?:発給|で(?:交付|発給|発行|取得))|出国|帰国/
const credential =
  /(?:大型|準?中型|普通)(?:自動車|二輪|二種)?(?:運転)?免許|普通車の免許|(?:普通|大型)(?:自動)?二輪|限定なしの準?中型|免停中|免許停止中|二輪(?:車)?免許|(?:大型|小型)特殊|仮免|原付|二種|けん引|牽引|[58][tTト]/
const side = (s: string) => Boolean(abroad.test(s) || trip.test(s))
export function internationalRequest(input: string) {
  const rules = new Map<string, string>()
  const guides = new Set<InternationalGuide>()
  const answer = { rules, guides }
  if (input.length > 420) return answer
  const q = normalize(input)
  const split = drivingAndExchange(q)
  const change =
    (split &&
      (exchangeRequest(split.other) ||
        (domestic.test(split.other) && exchangeRequest('外国免許から' + split.other)))) ||
    exchangeRequest(q)
  if (change) {
    if (split) {
      const other = visitorRequest(split.driving)
      if (other) {
        for (const [k, v] of other.rules) change.rules.set(k, v)
        for (const g of other.guides) change.guides.add(g)
      }
    }
    return change
  }
  const visit = visitorRequest(q)
  if (visit) return visit
  if (!side(q)) return answer
  if (
    !other.test(q) &&
    !skip.test(q) &&
    inboundLanguage.test(q) &&
    /国際(?:運転)?免許/.test(q) &&
    /(?:日本|国内).{0,24}(?:運転|使え|有効|乗れ|通用)|上陸|入国/.test(q) &&
    !/外免切|切替|切り替|再交付/.test(q)
  ) {
    guides.add('idp-arrival')
    return answer
  }
  if (
    other.test(q) ||
    inboundLanguage.test(q) ||
    skip.test(q) ||
    /(?:国外|国際)(?:運転)?免許証?(?:じゃなく|ではなく|以外|の話では|は不要|については不要)/.test(q)
  )
    return answer
  const named = abroad.exec(q)?.[0]
  const topic = named ?? trip.exec(q)?.[0]
  if (!topic) return answer
  const proxy = /代理(?:人|申請|で|を|に)|委任状|家族に(?:頼|行)|親(?:族)?に頼/.test(q)
  const legal =
    /申請(?:は|が)?(?:でき|出来|可|無理|可能)|申し込め|申込みでき|対象(?:外)?(?:か|です)|申請(?:資格|条件)|もらえ|発給され|交付され|取得でき|作れ|取れ|取れる|取りたい|取得したい|作りたい/.test(
      q,
    )
  const decision =
    /取れるか|作れるか|どうなる|どうす[るれ]|使え|有効|効力|返す|返納|提出|無効|失効|使える|返還|返して|期限|いつまで|停止中|免停|満了/.test(
      q,
    )
  const entry = issuance.test(q)
  const hasHolding =
    /交付済|発給済|持っている|取った|取得後|発給後|発行後|渡航中|帰国|返納|返却|効力|提出した|返還|返して/.test(
      q,
    )
  const changed =
    /失効(?!していな|する前)|取消|取り消|期限切|切れ(?:た|て|ま|る)|免停|免許停止|停止処分|停止中|効力.{0,6}停止|停止期間|満了(?:した|しました|しそう|して|後|なら|にな|[。!?]|$)|期限が過ぎ/.test(
      q,
    )
  const limit =
    /有効期間|有効期限|何年間|何か月|何年|期限は|何日間|いつまで|期間は|有効なの|いつから|どれくらい有効|何ヶ月|どのくらい有効|あと.{0,3}(?:か|ヶ|カ|ケ|ヵ)月で切れ|何度|何回|更新|再申請|再度申請|[1一]年以内|2回|繰り返し|複数回/.test(
      q,
    ) || shortTerm.test(q)
  const renewalRequest = renewal.test(q) && /(?:日本|国内|運転)(?:の|で)?(?:運転)?免許/.test(q)
  const photo = /写真|顔写真|証明写真|証明用の?撮影|フォト/.test(q)
  const photoTest =
    photo &&
    /(?:\d+(?:\.\d+)?(?:mm|cm|ミリ|センチ|[×xX])|[0-9一二三四五六七八九十半]+(?:か|ヶ|カ|ケ|ヵ)?(?:月|年)前|この写真|チェック|条件に合|使える写真か|撮影から|裏(?:面)?.{0,6}(?:書いて|記入して|未記入|空欄)|横向き|正面じゃな|医療上|宗教上)/i.test(
      q,
    )
  const docs =
    /持ち物|必要書類|必要な(?:もの|物|書類)|(?:何|なに)(?:が必要|を持|を用意|がいる)|書類|渡航証明|パスポート|旅券|eチケット|申請先|窓口|どこ(?:に|で|へ)|申請場所|手続き?方法|申請方法|取り方|必要な手続|申請手続|取得手続|取る方法|取得方法/.test(
      q,
    )
  const wallet = /マイナ免許|マイナンバー(?:カード)?|2枚持ち|従来の免許|同時携帯|両方持/.test(q)
  const fee =
    /(?:国外|国際)(?:運転)?免許証?(?:の|を取る)?(?:交付)?(?:手数料|費用|料金|取得費)/.test(q) ||
    (/交付手数料|手数料|取得費|費用|料金|いくら|何円/.test(q) &&
      !/(?:税|給与|年収|手当|給付|保険料|残業|賃金)/.test(
        q.replace(/(?:国外|国際)(?:運転)?免許証?の(?:交付)?手数料/, ''),
      ))
  const markings =
    /区分|指定印|指定(?:は|欄)|スタンプ|押印|[A-Ea-e]欄|[A-E](?:〜|~|から|・|と)[A-E]|運転できる車|乗れる車|車種|車両区分|何に乗|分類/.test(
      q,
    )
  const returnQuestion = /返納|返す|返却|返還|提出時期|提出すべき|いつ提出|提出した|預けた/.test(q)
  const hasDomestic = domestic.test(q) || /日本の普通免許|国内免許|日本の免許|日本での免停/.test(q)
  const future = /免停予定|停止処分予定|(?:あと|残り).{1,5}(?:月|日|年)で(?:切れ|失効|満了)/.test(q)
  const automatic = changed && (!legal || hasHolding) && (hasHolding || decision || hasDomestic) && !future
  const applying = (legal || (entry && credential.test(q)) || (markings && credential.test(q))) && !proxy
  if (!named) {
    guides.add('idp-abroad')
    if (wallet) guides.add('idp-wallet')
    return answer
  }
  if (proxy) guides.add('idp-proxy')
  if (docs && !proxy) guides.add('idp-docs')
  if (photoTest && !proxy) rules.set('idpphoto', '写真')
  else if (photo && !proxy) guides.add('idp-picture')
  if (wallet && !proxy) guides.add('idp-wallet')
  if (fee || /(?:国際|国外)(?:運転)?免許証?の(?:交付)?手数料/.test(q)) guides.add('idp-cost')
  if (markings && !credential.test(q)) guides.add('idp-marks')
  if (automatic && !proxy) rules.set('idpreturn', topic)
  else if (returnQuestion && !proxy) guides.add('idp-giveback')
  if (
    limit &&
    !photo &&
    !automatic &&
    !renewalRequest &&
    !proxy &&
    !returnQuestion &&
    (!applying || shortTerm.test(q) || /有効期間|有効期限|更新でき/.test(q))
  )
    guides.add('idp-term')
  if (
    applying &&
    !automatic &&
    (!photoTest || credential.test(q)) &&
    ((!photo && !docs && !wallet) || credential.test(q) || shortTerm.test(q)) &&
    !/更新でき|更新したい|現地|渡航先で/.test(q)
  )
    rules.set(
      'idpissue',
      photo && q.indexOf('写真') < (credential.exec(q)?.index ?? 0) ? credential.exec(q)![0] : topic,
    )
  if (
    !guides.size &&
    !rules.size &&
    /(?:国際|国外)(?:運転)?免許(?:証)?(?:について|のこと)?(?:や|と|も|、|[。!?])/.test(q) &&
    /年収|税金|住民税|給与|失業|雇用保険/.test(q)
  )
    guides.add('idp-abroad')
  if (renewalRequest && !rules.size && !guides.size) guides.add('idp-term')
  if (!rules.size && !guides.size) {
    if (
      trip.test(q) ||
      /ハワイ|グアム|外国|渡航先|海外|どの国|締約|条約|使える国|有効な国|大使館|レンタカー/.test(q)
    )
      guides.add('idp-abroad')
    else if (/手続|申請したい|申請する|どうやって|取り方|申込み|交付申請/.test(q)) guides.add('idp-docs')
    else if (/指定区分/.test(q)) guides.add('idp-marks')
  }
  if (
    !/国外(?:運転)?免許/.test(q) &&
    !trip.test(q) &&
    !hasDomestic &&
    !direction.test(q) &&
    !credential.test(q) &&
    !wallet &&
    !entry &&
    !photo &&
    !docs &&
    !proxy &&
    !fee &&
    !returnQuestion &&
    !markings &&
    !/免停/.test(q) &&
    !guides.has('idp-abroad')
  ) {
    guides.clear()
    rules.clear()
  }
  return answer
}
export function internationalQuestion(text: string): Clarification | undefined {
  const q = normalize(text)
  if (
    other.test(q) ||
    skip.test(q) ||
    inboundLanguage.test(q) ||
    /外免|切替|切り替/.test(q) ||
    exchangeRequest(q)
  )
    return
  if (
    !side(q) &&
    domestic.test(q) &&
    /申請|手続|申し込/.test(q) &&
    /有効期間|有効期限|残り|期限/.test(q) &&
    !renewal.test(q) &&
    !/(?:国際|旅券|パスポート|返納|書換|住所|証明書|運転経歴|マイナ|入国|新規|紛失|再交付|車庫)/.test(q)
  ) {
    return {
      subject: 'road',
      prompt: '日本の運転免許の期限を確認して、何の手続きを申請したいですか？',
      detail: '国内免許の残り期間が関係する手続を選んでください。',
      options: [
        {
          label: '国外運転免許証を申請',
          hint: '本人が日本の免許を使って申請',
          symbol: 'globe',
          question: q + ' 国外運転免許証を本人が申請できるか確認したい',
        },
        {
          label: '国内免許の期間前更新',
          hint: '渡航などで通常期間に更新できない場合',
          symbol: 'clock',
          question: '海外渡航のため運転免許証を期間前更新できますか',
        },
        {
          label: '国内免許の更新期間',
          hint: 'いつからいつまで更新できるか',
          symbol: 'id',
          question: '運転免許の更新期間はいつからいつまでですか',
        },
      ],
    }
  }
  if (!abroad.test(q) || /(?:年収|税金|申告|他の手続|ではなく)/.test(q)) return
  const request = internationalRequest(q)
  if (request.rules.size || request.guides.size) return
  if (!direction.test(q) && !domestic.test(q) && /国際/.test(q))
    return {
      subject: 'road',
      prompt: '国際免許は、どこで運転するためのものですか？',
      detail: '発給した国と運転する場所で確認する手続が変わります。',
      options: [
        {
          label: '日本の免許で海外へ',
          hint: '国外運転免許証の申請・有効期間',
          symbol: 'globe',
          question: /期間|いつまで|有効|何年|期限/.test(q)
            ? '日本で発給された国外運転免許証の有効期間は？'
            : '日本の免許で海外で運転したい。国外運転免許証について教えて',
        },
        {
          label: '外国の免許で日本へ',
          hint: '日本で運転するときに必要な確認',
          symbol: 'car',
          question: '外国で取得した国際運転免許証で日本で運転するには？',
        },
      ],
    }
  return {
    subject: 'road',
    prompt: '日本の国外運転免許証について、どこを確認しますか？',
    detail: '本人申請の要件と、発給された後の手続を分けて確認できます。',
    options: [
      {
        label: '申請できる免許と指定区分',
        hint: '国内免許の種類・限定・効力',
        symbol: 'id',
        question: q + ' 国外運転免許証を申請できる？',
      },
      {
        label: '申請の持ち物と写真',
        hint: '渡航の証明・免許証・写真',
        symbol: 'files',
        question: '国外運転免許証の必要書類と写真は？',
      },
      {
        label: '有効期間と更新',
        hint: '国内免許の期限と渡航時の注意',
        symbol: 'clock',
        question: '国外運転免許証の有効期間と更新は？',
      },
      {
        label: '返納・提出',
        hint: '失効と免許停止、それぞれの手続',
        symbol: 'desk',
        question: '国外運転免許証の返納と提出を知りたい',
      },
    ],
  }
}
