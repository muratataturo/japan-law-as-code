// A police report is distinct from an employer's injury report, an insurer's
// claims form, and a later request for a certificate. Never infer fault.
export const incidentIds = new Set([
  'crashcase',
  'crashaid',
  'crashreport',
  'crashwait',
  'crashresume',
  'crashride',
  'crashcert',
  'crashyears',
  'crashnet',
])
export const proofIds = new Set(['crashcert', 'crashyears', 'crashnet'])
const paper =
  /交通事故.{0,18}(?:証明書|証明を申請)|物損事故.{0,16}証明を(?:取|申請)|(?:交通|車両|人身|物損|自動車|自転車|車の)?事故(?:の)?証明(?:書|を|が|に|は|も|って|の|と|できる|を取り|取り|[?。]|$)|自動車安全運転センター.{0,12}事故/
const coverage =
  /事故証明.{0,9}(?:不要|省略|代用|代わり|省け|必須|必要(?:です|なの|か)|ない(?:場合|まま))|(?:保険|共済|賠償|労災|休業給付).{0,16}事故証明/
const getPaper =
  /取得|申請|交付|発行でき|もら[えいっう]|受け取れ|受取人|取(?:れ|り|る)|委任|代理|家族|知人|第三者|親族|当事者|誰|利益|届出.{0,7}(?:なし|ない)|届け(?:出|て).{0,8}(?:ない|いない)|警察に.{0,9}(?:連絡|報告|言っ|伝え)/
const interval =
  /いつまで|何年前|何年(?:まで|間|経過|分|を|た|で|過ぎ|か|[?。]|$)|[0-9一二三四五六七八九十]+年(?:前|経過|が経|を経|経った|以上|未満|たった|を過ぎ|過ぎ|で申請|でも)|(?:取れる|申請できる|申請する|申請できる人と)期間|交付期限|申請期限|期限|有効期間|経過年数|発生から|交付期間/
const viaWeb =
  /オンライン|インターネット|ネット(?:で|の|から|申請|交付|申し込み|を使|経由)|スマホ|スマートフォン|電子申請|住所(?:が|を|の)?変|住所が違|引っ?越|転居|郵送先/
const detailsOnly =
  /申請(済|した|して|後)|発行済|取得済|手数料|料金|費用|いくら|何円|金額|記載事項|訂正|見方|郵送|発送|届く|届か|到着|何日|日数|即日|様式|読み方|偽造|再発行|振込|未着|申請書の書き方|どこで|どこの窓口|問い合わせ先|取りに行く/
const separateRequest =
  /(?:ネット|オンライン|インターネット)(?:での)?申請(?:の)?(?:要件|条件|可否)|委任状|申請できる人|取得できる人|申請資格|代理で|代理人でも|交付対象|いつまで(?:取|交付|申請)|何年前|申請期限|交付期限|転居して|ネットでも取れ|オンラインで申請できる|何年まで/
const requestedPeriod = /何年前|いつまで(?:取|交付|申請)|申請期限|交付期限|何年まで/
const unrelatedCertificate =
  /無事故|無違反|運転経歴|運転記録|累積点数|登記|車庫証明|印鑑証明|保険の証明|被害届|戸籍|罹災|り災/
export const incidentNonQuestion =
  /地図の|作文|翻訳|英訳|小説|台本|ゲーム|イラスト|研修資料|統計|検挙件数|ニュースの|ドライブレコーダーの選び方/
export function certificateQuery(q: string) {
  return (
    paper.test(q) &&
    !otherAccident.test(q) &&
    !unrelatedCertificate.test(q) &&
    !incidentNonQuestion.test(q) &&
    (!coverage.test(q) || /取得|取れ|申請|交付|発行|ネット/.test(q))
  )
}
export function incidentInformation(q: string) {
  const guides = new Set<'incident-cost' | 'incident-window' | 'incident-post'>()
  if (!certificateQuery(q)) return guides
  if (
    /(?:料金|費用|手数料|金額|振込|払い方|何円|いくら|支払|払込|入金期限|入金方法)/.test(q) &&
    !/修理|賠償|保険料|再発行/.test(q)
  )
    guides.add('incident-cost')
  if (
    /即日|取りに行く|県外|他(?:の)?(?:都道府県|県)|窓口での手続|窓口(?:は|が|の)?どこ|どこで|申請場所|どこに(?:行|申請|申し込)|事務所|当日|すぐ(?:に)?(?:もら|受け取|発行|交付|取れ)/.test(
      q,
    )
  )
    guides.add('incident-window')
  if (
    /届(?:か|きま|く|いていな|いてな)|未着|郵送|発送|到着|何日|日数|入金後|問い合わせ先|いつ来る|いつ受け取/.test(
      q,
    ) &&
    !/届(?:出|け出)|届けた住所|入金期限/.test(q)
  ) {
    if (
      /ネット|オンライン|電子申請|スマホ|到着|郵送|発送|入金|届かな|届きません|未着|問い合わせ先|届いていな/.test(
        q,
      )
    )
      guides.add('incident-post')
    else guides.add('incident-window')
  }
  return guides
}
export function certificateInquiryOnly(q: string) {
  return (
    certificateQuery(q) &&
    (detailsOnly.test(q) || incidentInformation(q).size > 0) &&
    !separateRequest.test(q)
  )
}
export function incidentNotice(q: string) {
  if (
    certificateQuery(q) &&
    /(?:記載|内容|氏名|住所|事故現場|証明書).{0,25}(?:訂正|間違|誤り)|再発行/.test(q)
  )
    return '交通事故証明書の訂正や再発行はここでは判定できません。交付を受けたセンター事務所に確認してください。'
  if (event.test(q) && !otherAccident.test(q) && /過失割合|慰謝料|賠償額|示談金/.test(q))
    return '事故の過失割合や賠償額は判定できません。現場での措置や警察への報告とは別に、個別の確認が必要です。'
}
const event =
  /同乗者.{0,12}(?:妨げ|禁止|妨害|報告)|運転者以外の乗務員.{0,8}救護|警察の到着まで待機.{0,4}命令|物件事故|交通事故|人身事故|物損事故|物損だけ|非接触事故|自損事故|単独事故|車両事故|ひき逃げ|当て逃げ|(?:自転車|チャリ|バイク|原付|車両|バス|路面電車|トラック|タクシー|運転(?:者|手|中)|歩行者|同乗者|乗務員|(?<!電|列|停|洗)車|交差点|道路|走行中|道交法).{0,23}(?:事故|転倒|接触|衝突|ぶつか|ぶつけ|擦っ|こすっ|はね[たら]|ひい|轢|物損|破損|負傷者の救護)|(?:事故.{0,22}(?:救急車|乗合バス|路面電車|運転者|自転車|車両|負傷した運転|乗務員|現場での待機|同乗者|乗客)|事故(?:現場|を起こした|のとき警察|時に他の乗務員|の後.{0,6}(?:通報|救護|警察)))/
const otherAccident =
  /労災事故|飛行機事故|鉄道事故|医療事故|船舶事故|(?<!路面)電車(?:内|で|の|事故)|列車事故|原発事故|学校の事故|事故物件|事故歴|海外|事故証明書?不提出理由書|事故証明.{0,8}提出先/
const unrelated =
  /過失割合|慰謝料|賠償|補償額|罰則|刑罰|刑事責任|処分|違反点数|違反の点数|罰金|免許取消|免停|反則金|示談|症状固定|傷病手当|傷害保険|診断書|確定申告|労働者死傷病報告|労基署|労働基準監督署|事故証明書?に載/
const classification =
  /交通事故(?:に|と)(?:なる|当た|あた|該当|含ま|扱|いえ|言え|認め)|交通事故(?:の(?:定義|意味|範囲)|って何|ですか|とは)|事故扱い|事故になる|非接触事故|接触(?:なし|がない|していない|しなかった).{0,12}(?:でも|場合|転倒)|ぶつからなくても/
const aid =
  /救護(?:と|や|義務|措置|しなけ|する(?:の|人)|は誰|も必要|が必要|は必要)|助ける義務|(?:停止|危険防止|運転停止)(?:する)?義務|直ちに停止|止まる義務|二次事故の防止|危険防止|事故後の措置|事故(?:時|のとき)の措置/
const report =
  /報告(?:の)?(?:義務|事項|先|内容|方法|対象|相手|担当者|するのは|する人|する必要|する項目|は必要|が必要|しな|するには)|届(?:け)?出(?:の)?義務|警察(?:官|署)?(?:への|に|へ|の|まで).{0,9}(?:通報|届|連絡|報告|申告|知らせ|言[うわっ]|伝え)|報告者|誰が(?:通報|報告|届)|届け出る人|何を伝える|(?:被害がない|けがなし|物損だけ|大丈夫).{0,13}(?:警察|届け|届出|110番)/
const wait =
  /待機命令|現場(?:から|を).{0,8}(?:去っては|離れない|動かない|待て|待機)|警察(?:署|官)?(?:が|の|個別の|からの).{0,15}(?:指示|命令|到着まで待)|待機を命じ|現場を去るな|その場に(?:とどま|留ま)/
const carry =
  /運転(?:の)?継続|(?:運転|業務)(?:を|の)?続け|引き続き.{0,6}運転|乗務員に(?:任せ|引き継|(?:措置|報告|救護)(?:を)?させ)|業務継続|運転を再開/
const interference =
  /妨げ|妨害|報告を(?:させな|止め|やめさせ)|(?:通報|連絡|届け出)を(?:止め|やめさせ|させな)|同乗者の禁止|口止め/
const automatic = /特定自動運行|自動運転|運転者のいない/
// A true/false statement about reporting calls for the general safety
// guidance. There is no particular reporter or police presence to identify.
export function incidentStatement(q: string) {
  if (!event.test(q) || otherAccident.test(q) || (!aid.test(q) && !report.test(q))) return false
  const statement = /(?:正し(?:い|く)|誤り(?:です|か)|正誤|本当(?:ですか|[?？]|$)|まるかばつ|○か×)/.test(q)
  const leave =
    /立ち去|帰宅|帰って|そのまま帰|警察に届けず|そのまま行|行ってしま|と言って去|別れた|どっちが先|どちらが先|当事者で話/.test(
      q,
    )
  const work = /修繕|補修|異状|陥没|道路の穴/.test(q)
  return (
    statement ||
    ((leave || work) && !/誰が|だれが|報告(?:先|者|事項|内容)|どこに報告|警察官は|何を伝え|報告方法/.test(q))
  )
}
// An actual collision with a road fixture can still need urgent
// instructions even if the driver didn't write a question mark.
export function fixtureCrash(q: string) {
  return (
    /(?:ガードレール|カーブミラー|防護柵|道路標識|信号(?:機|柱)|道路反射鏡|道路の(?:設備|施設))(?:など|等|の一部)?(?:を|に|と|も|へ|[、,])?(?:車(?:を|で)|自転車(?:を|で)|少し|うっかり)?(?:壊し|こわし|破損し|損傷し|当て|ぶつけ|ぶつかっ|接触し|衝突し|なぎ倒し)/.test(
      q,
    ) &&
    /交通事故|接触事故|物損事故|自損事故|車(?:を|で)|運転中|運転して|バイクで|自転車(?:で|を)/.test(q) &&
    /(?:壊し|こわし|破損し|損傷し|当て|ぶつけ|ぶつかっ|接触し|衝突し|なぎ倒し)(?:てしまっ|てしまい|ちゃっ|て(?!い?な|い?ません|おらず)|まし|た)/.test(
      q,
    ) &&
    !incidentNonQuestion.test(q) &&
    !/(?:破損|損傷|接触|衝突)し?てい?な|修理代を請求|報告済み|届出済|警察に(?:連絡|報告|届け)し?た|修理費|損害賠償|業務災害|保険金|証明書|目撃|過去の|撤去費|何年前|もし|した場合の罰|裁判|示談|壊され|交通事故の例/.test(
      q,
    )
  )
}
export function incidentRequests(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const out = new Map<string, string>()
  const add = (id: string, rx: RegExp) => {
    const word = q.match(rx)?.[0]
    if (word && !out.has(id)) out.set(id, word)
  }
  if (!q || otherAccident.test(q) || incidentNonQuestion.test(q)) return out
  if (fixtureCrash(q)) {
    add('crashaid', /交通事故|事故|車|運転|バイク/)
    add('crashreport', /ガードレール|カーブミラー|防護柵|道路標識|信号|道路反射鏡|道路/)
  }
  if (certificateQuery(q)) {
    const net = viaWeb.test(q),
      duration = interval.test(q)
    const informative = detailsOnly.test(q) || incidentInformation(q).size > 0
    if (!informative || separateRequest.test(q)) {
      const more =
        /委任状|窓口(?:で|は|の)|正当な利益|親族|交付対象|申請できる人と|警察に.{0,12}(?:報告|届け|届出|連絡|言っ|伝え).{0,9}(?:ない|なし)|届出なし/
      if (
        (!net &&
          !duration &&
          (getPaper.test(q) || /事故証明書?(?:って何|について|がほしい|が欲しい|とは|[?。]|$)/.test(q))) ||
        more.test(q)
      )
        add('crashcert', more.test(q) ? more : paper)
      if (
        net &&
        (!informative ||
          /(?:ネット|オンライン|インターネット)(?:での)?申請(?:の)?(?:要件|条件|可否)|ネットでも取れ|オンラインで申請できる|転居して|委任状/.test(
            q,
          ))
      )
        add('crashnet', viaWeb)
      if (duration && (!informative || requestedPeriod.test(q))) add('crashyears', interval)
    }
  }
  if (/自動車安全運転センター法(?:第)?29条/.test(q)) add('crashcert', /自動車安全運転センター法/)
  const law = q.match(
    /(?:道路交通法|道交法)(?:第)?(67|72|73)条(?!の[0-9一二三四五六七八九])(?:第?([0-9]+)項)?/,
  )
  if (
    law &&
    (!law[2] ||
      (Number(law[2]) >= 1 && Number(law[2]) <= ({ 67: 2, 72: 4, 73: 1 } as Record<string, number>)[law[1]]))
  ) {
    const id =
      law[1] === '67'
        ? law[2] === '2'
          ? 'crashcase'
          : undefined
        : law[1] === '73'
          ? 'crashride'
          : law[2] === '4'
            ? 'crashresume'
            : law[2] === '2' || law[2] === '3'
              ? 'crashwait'
              : /救護|前段/.test(q)
                ? 'crashaid'
                : 'crashreport'
    if (id) out.set(id, law[0])
  }
  const explicitPolice =
    /警察(?:官|署)?(?:にも|へも|に|への|へ).{0,8}(?:報告|通報|連絡|申告|届|伝え)|報告(?:事項|先|内容|方法)|報告義務(?:も|は|が|と|について)|事故後の措置|救護義務(?:と|も|について)/
  if (!event.test(q) || automatic.test(q) || (!explicitPolice.test(q) && unrelated.test(q))) return out
  if (classification.test(q) && !paper.test(q)) add('crashcase', classification)
  if (wait.test(q)) add('crashwait', wait)
  const resume = carry.test(q) && /緊急(?:自動)?車|救急車|傷病者|乗合|バス|路面電車|乗務員/.test(q)
  const obstruct = interference.test(q) && /同乗|乗客|乗って(?:い|た)人|助手席|乗車者/.test(q)
  if (resume) add('crashresume', carry)
  if (obstruct) add('crashride', interference)
  if (
    ((!obstruct && !resume) || /負傷者の救護(?:と|、|や)|救護義務(?:と|、|や|も)/.test(q)) &&
    !incidentStatement(q) &&
    aid.test(q) &&
    !/(?:救護|措置|停止)義務違反を?した場合の|救護義務違反の罰/.test(q)
  )
    add('crashaid', aid)
  const another =
    /警察への報告を先|(?:警察(?:官)?への)?報告(?:事項|内容|先|者|義務は)|誰が報告|警察に何を伝え/
  if (
    !incidentStatement(q) &&
    report.test(q) &&
    (!paper.test(q) || another.test(q)) &&
    ((!obstruct && !resume && !wait.test(q)) || another.test(q)) &&
    !/警察に(?:通報|報告|連絡|届け出)(?:した後|済み|済|た後|ました|てから)|警察に(?:通報|連絡|報告)後|警察へ届けた|警察への報告(?:後|は済)|勤務先.{0,5}報告義務|保険会社への報告|会社に報告|署名|被害届/.test(
      q,
    )
  )
    add('crashreport', report)
  return out
}
