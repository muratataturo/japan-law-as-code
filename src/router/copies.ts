export const copiesIds = new Set(['copyrequest', 'copyentry', 'copywide', 'familywide'])
export type CopiesGuide =
  | 'copy-compare'
  | 'copy-person'
  | 'copy-written'
  | 'copy-address'
  | 'copy-secret'
  | 'copy-desk'
  | 'copy-age'
  | 'copy-number'
  | 'copy-central'
  | 'copy-counter'
  | 'copy-network'
  | 'copy-certificate'
  | 'copy-empty'
  | 'copy-old'
  | 'copy-evidence'
  | 'copy-ancestry'
const prop = /住民票|住民登録|住基ネット|住民基本台帳|除票|広域住民|広域交付住民/
const citizen = /住民票(?!コードの変更)|除票|住民登録|広域住民|広域交付住民/
const koseki = /戸籍(?!の?表示|の?筆頭者)|除籍|改製原戸籍/
const remote =
  /広域(?:住民|交付|で|の)|他(?:の|区)?(?:市|区|町|村|自治体)|別の(?:市|町|区|役所|自治体)|別な(?:市|区)|市外|区外|町外|住所(?:地)?(?:と違う|でない|以外|のない|とは別)|住んでいない(?:市|町|区|場所)|どこ(?:の|で)でも|遠くの(?:市|役所)|全国どこ|他県|県外|本籍(?:地)?(?:以外|と別|のない)/
const get =
  /取(?:り|っ|る|れ|って)|と(?:る|れ|りたい|って)|もら|取得|出せ|ほしい|欲しい|請求|交付|申請|発行|取寄|取り寄せ|入手|貰/
const compare = /違い|違う|どう違|どちら|どう使|どっち|同じもの|何が異|使い分け/
const explicit =
  /できるか確認|かどうか確認|比べたい|条件を(?:確認|調べ)|資格を(?:確認|調べ)|要件を確認|判定|可否|申請したい|請求したい|取りたい|取ってほしい|取ってもら|載せたい|表示したい|記載したい|記載してほしい|もらいたい|発行したい|取得したい/
const role =
  /私[がのは]|自分|本人が|同一世帯(?:員|の家族)?[がは]|同じ世帯(?:の人)?[がの]|世帯が別|別世帯|世帯分離|親(?:族|子|の|が)|[父母兄姉弟妹妻夫孫][がのはに]|配偶者|家族[がのはに]|子ども|子(?:供|の|が|と同)|代理(?:人|で)|委任状|第三者(?:が|として)|遺族|友人|知人|同居/
const broad =
  /何ですか|なんですか|というのは|って何|とは(?:[?。]|どう|どんな|なん|何|$)|誰(?:が|でも|です|まで|なら|に|\?|。|$)|だれ|どんな人|できる人|取れる人|請求できるのは|いつ|何時|窓口|場所|手数料|料金|どこ[へでに]|持ち物|必要書類|必要な書類|本人確認書類|時間帯|土日|休日|時間外|地域活動センター|サービスコーナー/
const household = /続柄|世帯主(?:の)?(?:氏名|名)|本籍(?:地)?|筆頭者/
const num = /個人番号(?!カード)|マイナンバー(?!カード)|住民票コード/
const display = /記載|印刷|明記|のせ|載[るせっり]|掲載|表示|書かれ|書いて|省略|付け|付[きの]|入り|表示|見える/
const foreign =
  /在留資格|外国人|海外から|永住許可|帰化|国外在住|国外転出|外国籍|外国の|海外在住|米国|アメリカ|イギリス|フランス|フィリピン|中国籍|翻訳|英訳|英語で/
function analyze(raw: string) {
  const checks = new Map<string, string>(),
    guides = new Set<CopiesGuide>()
  for (const q of raw
    .normalize('NFKC')
    .replace(/\s/g, '')
    .split(/別件|ところで|話は変わ|[;]|(?:また|ついでに)[、,]/)) {
    if (
      foreign.test(q) ||
      /勝手に|同意なく|無断で|不審|DV支援|支援措置|交付制限|ストーカー|通報|閲覧を制限|発行の通知|取得したか|故障|発行エラー|取れない原因|発行できない原因|続柄.{0,10}(?:直し|訂正|変更)|転籍届|(?:本籍|戸籍)を.{0,12}移す/.test(
        q,
      ) ||
      /改ざん|偽造|なりすまし|成り済まし|不正取得|不正請求|不正利用|委任状の(?:書き方|用紙)|行政書士|弁護士の職務|違反|詐欺|盗ま|紛失|盗難|拾った|閲覧請求|証明写真|刑事罰|漏えい|漏洩|戸籍法(?:第)?\d+条|住民基本台帳法(?:第)?\d+条/.test(
        q,
      )
    )
      continue
    // A copy in another procedure can be a required attachment, or a consequence
    // of moving in. In either case it is not itself a request about who may apply.
    if (
      /(?:転入|引っ?越し|転居).{0,10}(?:前に|届を出|事前|手続.*して).{0,12}住民票を|事前に転入|転入前に住民票|転居届のとき/.test(
        q,
      )
    )
      continue
    if (
      /届|免許|パスポート|口座|開設|賃貸|登記|車庫証明|ローン/.test(q) &&
      /(?:住民票|除票|戸籍謄本)(?:の写し)?(?:が|は|を|も)?(?:必要|要り|要る|いり|提出|添付)/.test(q)
    )
      continue
    const city = prop.test(q),
      fam = koseki.test(q),
      far = remote.test(q)
    const fit = (id: string, topic: RegExp) => {
      checks.set(id, topic.exec(q)?.[0] ?? '証明書')
    }
    if (/不在住(?:の)?証明|不在に関する証明/.test(q)) guides.add('copy-empty')
    if (
      /(?:以前|今まで|過去|歴代|前々|前)の?住所.{0,12}(?:証明|履歴|記録|たど|調べ)|住所(?:の|変更の)?履歴.{0,12}(?:証明|住民票|附票|付票|たど|調べ)|戸籍の?[附付]票.{0,9}住所/.test(
        q,
      )
    )
      guides.add('copy-address')
    if (
      /(?:友達|友人|知人|同級生).{0,22}(?:引っ?越し?先|新し[いく]住所|転居先|今の住所).{0,18}(?:知りたい|教えて|分かる|調べ)/.test(
        q,
      )
    ) {
      guides.add('copy-secret')
      continue
    }
    const hasMultipleItems =
      [
        /続柄|世帯主の氏名/,
        /本籍(?!地以外)|筆頭者/,
        /個人番号(?!カード)|マイナンバー(?!カード)/,
        /住民票コード/,
      ].filter((r) => r.test(q)).length > 1
    const showSeveral =
      hasMultipleItems &&
      display.test(q) &&
      !/委任状|住民票記載事項証明|申請書|届書|履歴書|名簿|帳票|戸籍謄本|契約書|社員証|印鑑|免許証|隠す|画像|送る|提出/.test(
        q,
      )
    if (!city && !fam && showSeveral && /本籍/.test(q) && /続柄/.test(q) && num.test(q)) {
      fit('copyentry', household)
      continue
    }
    if (!city && !fam) continue
    if (/住基ネット|住民基本台帳ネット/.test(q) && /戸籍|印鑑/.test(q)) {
      guides.add('copy-network')
      continue
    }
    if (city && fam && compare.test(q) && !far) {
      guides.add('copy-compare')
      continue
    }
    if (
      /(?:住民票|除票|戸籍謄本|戸籍証明|印鑑登録証明).{0,18}(?:有効期限|何か月有効|いつまで(?:使|有効)|有効期間|何日間有効|発行から)|有効期限.{0,7}住民票/.test(
        q,
      ) &&
      !/カード|失効した|電子証明書|運転免許|パスポート|発行から.*(?:無料|料金)/.test(q)
    ) {
      guides.add('copy-age')
      continue
    }
    if (
      fam &&
      far &&
      /戸籍(?:証明|謄本|抄本|の?附票|の?付票|の?全部事項|の広域|も広域)|除籍|改製原戸籍|戸籍[をはも]/.test(
        q,
      ) &&
      !/本籍地を移|異動届|戸籍(?:の)?届出/.test(q) &&
      (get.test(q) || /広域|本籍地以外|別の市/.test(q))
    ) {
      if (!explicit.test(q) && broad.test(q)) guides.add('copy-ancestry')
      else fit('familywide', koseki)
    }
    if (!city) continue
    if (
      /電話|教えてもらえ|照会/.test(q) &&
      /(?:記載|登録|内容|どこに住|住所|人探し|連絡先)/.test(q) &&
      !/市役所の電話|電話番号の|電話予約|電話で(?:予約|請求)|電話での予約/.test(q)
    ) {
      guides.add('copy-secret')
      continue
    }
    if (!citizen.test(q)) continue
    if (
      /引っ?越し.{0,6}住民票を移|住民票を(?:移し|移す|異動|うつす)|住民票の(?:異動|移動)|住民票だけ移|住民票が別|住民票と(?:現住所|実際の住所)|扶養|給付金|確定申告|運転免許(?:の|証の)|マイナンバーカードの(?:申請|受取|更新)|マイナンバーを変更|ローンの書類/.test(
        q,
      ) &&
      !/(?:住民票の写し|除票).{0,9}(?:請求|取る|取得|記載)/.test(q)
    )
      continue
    const ask = explicit.test(q),
      people = role.test(q),
      info = broad.test(q)
    const old = /除票|消除された住民票|住民票が除かれ/.test(q)
    const specific = /住民票(?:の)?記載事項証明|記載事項証明書/.test(q)
    const changed =
      /改製原住民票|前々?の?住所|転入前住所|異動前住所|以前の住所|過去の住所|住所(?:の)?履歴/.test(q)
    const number = num.test(q),
      marked = display.test(q)
    const note =
      household.test(q) && (!/本籍地以外.*戸籍/.test(q) || /住民票.{0,10}本籍|本籍.{0,6}住民票/.test(q))
    const access =
      far &&
      (get.test(q) || /広域|他市での住民票|住所地以外での住民票/.test(q)) &&
      !/コンビニ|郵送請求/.test(q) &&
      /(?:広域交付で除票|除票.{0,5}広域|広域(?:交付)?住民票|住民票.{0,9}広域|広域交付.{0,12}住民票|住所地?以外|住んでいない|市外|区外|町外|住所以外|他県|県外)|(?:別の|他の|他市|他区|遠くの|全国どこ|どこでも).{0,20}住民票|住民票.{0,12}(?:別の|他の|他市|他区|他自治体|遠くの|全国どこ|どこでも)/.test(
        q,
      )
    if (showSeveral) {
      fit('copyentry', /本籍|続柄|個人番号|マイナンバー|住民票コード|世帯主/)
      if (!/請求資格|誰が|受付時間|窓口|持ち物|取れる人/.test(q)) continue
    }
    if (access) {
      if (
        /いつ|何時|休日|時間外|窓口|サービスコーナー|地域活動センター|どこで|手数料|料金|土曜|日曜|祝日|夜間/.test(
          q,
        ) &&
        !ask
      )
        guides.add('copy-counter')
      else if ((info && !ask) || /文京区外.{0,20}文京区で/.test(q)) guides.add('copy-central')
      else fit('copywide', /広域住民票|広域交付|住民票|除票/)
      if ((!note && !number) || !marked || specific) continue
    }
    if (specific) {
      guides.add('copy-certificate')
      continue
    }
    if (changed && /改製原住民票|写し|取|証明|発行|記載|載/.test(q)) {
      guides.add('copy-address')
      continue
    }
    if (
      /時間外|休日|土日|土曜|日曜|夜間|夜でも|祝日|コンビニ|サービスコーナー|地域活動センター/.test(q) &&
      get.test(q) &&
      !far &&
      !/マイナンバーカードの|オンラインで|転出届|(?:他|別|隣|県外|市外|区外).{0,6}コンビニ|コンビニ(?:交付)?の料金|コンビニ交付の申請/.test(
        q,
      )
    ) {
      guides.add('copy-desk')
      if (!number && !note) continue
    }
    if (number && (marked || /記入|入った|ほしい|希望|表示|を付け|付き|のある|の入|を含/.test(q))) {
      if (ask || (people && !info) || /亡くなっ|死亡/.test(q)) fit('copyentry', num)
      if (!ask && (!people || info || /亡くなっ|死亡/.test(q))) {
        guides.add('copy-number')
        if (note && !old) guides.add('copy-written')
      }
      continue
    }
    if (
      note &&
      (marked || /住民票(?:の写し)?の(?:続柄|本籍|筆頭者)|住民票.{0,5}(?:続柄|筆頭者)とは/.test(q)) &&
      !/本籍.*変更|続柄を(?:直|変更)|誤記/.test(q)
    ) {
      if (ask || (people && !info)) fit('copyentry', household)
      else if (!access) guides.add('copy-written')
      continue
    }
    if (old && !ask && !people && /とは|何ですか|どのよう|意味|いつまで保存|保存期間/.test(q)) {
      guides.add('copy-old')
      continue
    }
    if (/第三者|第三者請求|疎明資料/.test(q) && /書類|契約書|疎明|必要なもの|資料/.test(q)) {
      guides.add('copy-evidence')
      continue
    }
    if (
      (get.test(q) || /請求資格|委任状|第三者請求/.test(q)) &&
      /住民票の写し|住民票(?:を|の?請求|が|は|って|も)|除票|代理人|委任状|第三者請求/.test(q) &&
      !/何円|いくら|手数料|郵送|取り寄せ(?!ず)|オンライン|郵便|ダウンロード|代金|料金|紛失|転出届|手続きの期限|車庫証明の添付/.test(
        q,
      )
    ) {
      if (ask || (people && !info)) fit('copyrequest', citizen)
      else if (/誰|だれ|請求できる人|取れる人|請求資格|請求方法|委任状|第三者請求/.test(q))
        guides.add('copy-person')
    }
  }
  return { checks, guides }
}
export const copiesRequests = (q: string) => analyze(q).checks
export const copiesGuides = (q: string) => analyze(q).guides
