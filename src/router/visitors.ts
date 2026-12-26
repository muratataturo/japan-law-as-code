import type { InternationalGuide } from '../consult/international-guides.ts'

export const visitorIds = new Set(['visitdocs', 'visitperiod', 'visituse'])
export const localIssuer =
  /(?:台湾|スイス(?:連邦)?|ドイツ(?:連邦共和国)?|フランス(?:共和国)?|ベルギー(?:王国)?|モナコ(?:公国)?|アメリカ|米国|カナダ|オーストラリア|香港|中国|韓国|フィリピン|タイ|イギリス|英国|ベトナム|インド|ブラジル|シンガポール|イタリア|スペイン|ハワイ|オランダ|ニュージーランド|インドネシア|カリフォルニア州)(?:(?:発給|発行|で取った|で取得した|の|現地|国内|で発給された|の普通|の車の|で発行された)){0,2}(?:運転)?免許/
const local =
  /(?:現地|外国|海外)(?:で(?:取得した|取った|取得|発行された|発給された)|発行|の|の車の)?(?:運転)?免許/
const idp = /国際(?:運転)?免許|国際運転許可証|\bIDP\b/i
const issuedHere =
  /(?:日本発給|日本(?:で|が)(?:発行|交付|取得|発給)(?:した|された)?|日本の)(?:の)?(?:国際|国外)(?:運転)?免許/
const domesticPlace =
  /(?:日本(?:国内)?|国内)(?:では|でも|を|での|で(?!発給|発行|交付|作|取得|手続|取った|免許を取得)|における|に入国|に上陸|に来|に戻|に住|に滞在|に在住|国内で|の(?:タクシー|レンタカー|公道|車|道路|運転期間|旅客))|来日|訪日|帰国して(?:日本|運転)|上陸|入国|出国から|再入国|(?:住民票|住民登録).{0,24}帰国/
const refused =
  /外免切|書[き換]?換え|切[り替換]+え?|再交付|紛失|再発行|盗まれ|再取得|免許返納|返したい|国際免許状|外国人の免許更新|操縦免許|船舶|パイロット|国際免許(?:証)?(?:は不要|じゃな|ではな|以外)|違反点数|青切符|反則金|罰金|罰則/
const timeWords =
  /運転(?:可能|できる|出来る)?期間|いつ(?:から|まで)|何年(?:間|有効|使)|いつが期限|どれくらい|どのくらい|有効(?:期限|期間)|期限(?:は|を|の|が|切)|有効最終日|期間を計算|再上陸|上陸|入国日|再入国|発給日|[0-9]+(?:か|ヶ|ケ|カ|ヵ)月(?:間)?で帰国|[3三](?:ヶ|ケ|カ|か|ヵ)月|何日まで|何日間|[12一二]年(?:後|以上|経過|を過ぎ|たった|経った)|[0-9]か月後|起算/
const needDocs =
  /証書|書類|様式|原本|条件を調べ|翻訳|訳文|日本語訳|和訳|提示する免許|(?:ジュネー(?:ブ|ヴ)|ウィーン)条約/
const useWords =
  /タクシー|旅客|運転代行|代行運転|ハイヤー|乗客|用途|目的|指定車種|指定の範囲|車両の条件|携帯|持ち歩|持って走|持参|不携帯|コピー|スマホの?(?:画像|写真)|画像だけ|忘れ|提示/
const foreignWords = /ジュネー(?:ブ|ヴ)条約|ウィーン条約|日本語訳|翻訳文|上陸|入国/

export function visitorRequest(q: string) {
  if (!q || q.length > 420 || refused.test(q)) return
  const country = localIssuer.exec(q)?.[0]
  const label = country ?? local.exec(q)?.[0]
  const international = idp.exec(q)?.[0]
  const jp = issuedHere.exec(q)?.[0] ?? q.match(/国外(?:運転)?免許/)?.[0]
  if (!label && !international && !jp) return
  // A request about a passport (such as an immigration requirement)
  // must not be answered as an application for a permit to travel abroad.
  if (
    domesticPlace.test(q) &&
    /(?:旅券|パスポート)(?:の原本)?(?:を|の|は|も)?(?:持ち歩|持参|不携帯|携帯|提示|忘れ|画像|コピー)/.test(
      q,
    ) &&
    !/申請|発給手続|海外旅行|代理人/.test(q)
  ) {
    return { guides: new Set<InternationalGuide>(['visitor-carry']), rules: new Map<string, string>() }
  }
  if (
    /(?:車検証|自動車検査証|保険証|在留カード|旅券|パスポート|マイナンバーカード|領収書)(?:の原本)?(?:を|の|は|も)?(?:持ち歩|持参|不携帯|携帯|提示|忘れ|画像|コピー)/.test(
      q,
    ) &&
    !/(?:国際|外国)(?:運転)?免許(?:証)?(?:の原本)?(?:を|の|は|も)?(?:携帯|提示|コピー|忘れ)/.test(q)
  )
    return
  const mention = international ?? label ?? jp!
  const place = domesticPlace.test(q)
  const translated = !!label && /翻訳|日本語訳|和訳/.test(q)
  const personal = !!(country || local.test(q) || foreignWords.test(q))
  const issuerNamed =
    /(?:英国|イギリス|米国|アメリカ|台湾|韓国|中国|タイ|ドイツ|フランス|インド|カナダ)(?:の|発給の|で取った|で取得した|で発給された)国際(?:運転)?免許/.test(
      q,
    )
  if (!place && !translated && !(international && foreignWords.test(q))) return
  // A Japanese licence to be used abroad, a profession or an administrative
  // application made in Japan is not a question about driving in Japan.
  if (
    /海外で(?:の)?(?:運転|レンタカー)|日本(?:で|の)申請|申請(?:するには|方法|先)|運転免許を日本で取得|国内免許の期間前更新|海外渡航|国外免許の返納/.test(
      q,
    ) &&
    !/(?:日本|国内)で(?:車|運転|乗れ|通用|使え)|再上陸/.test(q)
  )
    return
  if (
    !/(?:走|運転(?!免許)|使|乗れ|乗り|証書|有効|利用|通用|公道|レンタカー|タクシー|旅客|提示|携帯|訳|様式|コピー|持参|上陸|入国|期間|いつまで|認め|免停|免許停止|運転禁止|車両|公的機関)/.test(
      q,
    )
  )
    return
  const guides = new Set<InternationalGuide>()
  const rules = new Map<string, string>()
  const answer = { guides, rules }
  if (
    jp &&
    !label &&
    !/日本(?:で|の)申請|申請条件|発給してもらう|渡航先/.test(q) &&
    place &&
    /(?:日本(?:国内)?|国内)(?:で|を|では|でも|において).{0,13}(?:走|使|運転(?!免許)|利用|乗れ|通用)/.test(q)
  ) {
    rules.set('visitdocs', jp)
    return answer
  }
  const terms = timeWords.exec(q)
  const purpose = useWords.exec(q)
  const papers = needDocs.exec(q)
  const explicit =
    /計算|試算|確認したい|条件を確認|調べたい|判定|チェック|\d{4}(?:年|-|\/)|何日まで|使える期間|期限は|期限を|いつまで/.test(
      q,
    )
  const countryList =
    /国(?:と地域|・地域)?の?(?:一覧|リスト)|どの国|どこの国|何カ国|何か国|対象国|6か国|6カ国|どんな国|使える国|対象の国|国や地域を教え/.test(
      q,
    )
  const requestTranslation =
    /訳.{0,9}(?:どこ|誰|だれ|作成者|依頼先|頼め|頼む|取る方法|作って|頼めば)|(?:どこ|誰|だれ).{0,9}(?:翻訳|訳文|日本語訳)|翻訳者(?:の一覧|は|について)/.test(
      q,
    )
  const format =
    /様式(?:を教えて|の調べ方|について|の違い|とは)|条約の違い|何条約|締約国(?:の一覧|を教え)|(?:ジュネー(?:ブ|ヴ)|ウィーン)条約.{0,12}違い/.test(
      q,
    )
  if (countryList) guides.add('visitor-nations')
  if (requestTranslation) guides.add('visitor-issuer')
  if (format) guides.add('visitor-treaty')
  if (/免許停止|免停|国内の処分|取り消さ|取消処分|運転禁止|仮禁止|停止処分/.test(q)) guides.add('visitor-bar')
  if (
    purpose &&
    /携帯義務|提示義務|提示について|持ち歩く(?:もの|書類)|携帯するもの|携帯と提示/.test(q) &&
    !/タクシー|旅客|運転代行|コピー|画像|判定|条件を確認/.test(q)
  )
    guides.add('visitor-carry')
  if (terms) {
    if (
      !explicit &&
      /3(?:か|ヶ|カ|ケ|ヵ)月(?:ルール|のルール)|再上陸の扱い|再入国の扱い|再上陸の注意|三か月ルール/.test(q)
    )
      guides.add('visitor-reentry')
    else if (!explicit && /期間(?:の見方|の考え|の数え方|の仕組み|について)|有効期間とは|期限の見方/.test(q))
      guides.add('visitor-time')
    else if (!/上陸したらどうすれ|来日して運転するには|日本に入国したら運転できる/.test(q))
      rules.set('visitperiod', terms[0])
  }
  if (
    purpose &&
    !guides.has('visitor-carry') &&
    !/日本の免許を持参|パスポートの提示|旅券の携帯|パスポートの携帯/.test(q)
  )
    rules.set('visituse', purpose[0])
  const concrete =
    country ||
    /ウィーン条約の様式(?:で|だけ)|日本語訳は(?:いる|必要)|JAF|翻訳文(?:がない|なし)|指定法人|台湾日本関係協会|ドイツ自動車連盟/.test(
      q,
    )
  if (
    !countryList &&
    !requestTranslation &&
    !format &&
    !guides.has('visitor-bar') &&
    ((papers &&
      (!purpose ||
        /証書の種類|様式|翻訳|訳文(?:の作成|は必要)|(?:JAF|ADAC|指定法人)の訳文|日本語訳(?:は必要|と)/.test(
          q,
        )) &&
      (!terms ||
        /証書(?:の種類|と)|書類と|必要な書類|翻訳文の条件|日本語訳は必要|訳の作成者|様式/.test(q))) ||
      (!terms && !purpose && (jp || concrete || label || issuerNamed)) ||
      (personal && /発給元を確認|免許の種類を確認/.test(q)))
  )
    rules.set('visitdocs', label ?? papers?.[0] ?? mention)
  if (!rules.size && !guides.size) guides.add('idp-arrival')
  return answer
}
