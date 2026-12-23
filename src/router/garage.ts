import { geographyOnly } from './roadside.ts'
export const garageIds = new Set(['garagefit', 'garageproof', 'garagekei'])
export type GarageGuide = 'garage-certificate' | 'garage-filing' | 'garage-light' | 'garage-conditions'

export const openCar =
  /(?:登録(?:自動)?車|普通(?:自動)?車|軽(?:自動車|四輪|四)?(?:を|は|の)?除|軽(?:自動車|四輪|四)?以外|小型乗用車|白ナンバー)/
export const lightCar =
  /(?:軽(?:自動車|四輪車?|四|乗用車|トラ|バン)|軽(?=の|も|は|で|を|と|に|なら|だけ|です|の場合|[、,。]|$))(?!を?除|以外|ではな|じゃな|でなく)/
const cargo =
  /車庫(?:証明|届|の?変更|の?申請)|(?:自動車|自家用車|クルマ|車)の?保管場所|保管場所(?:証明|変更届|届出|の?(?:変更届|要件|条件|広さ|直線距離))|車庫|駐車場(?:の(?:変更届|証明|使用承諾)|(?:だけ|のみ|を|が)?(?:変更|変え|替え|借り替え))|自認書|使用承諾証明書|保管場所の?(?:所在図|配置図)/
const storeContext = (q: string) =>
  /(?:車|車両|軽四輪|軽の|軽に乗|自宅と|本拠から|駐車場|使用の本拠|軽トラ|ガレージ|自動車|車検証)/.test(q) &&
  /保管場所/.test(q)
const shortLight =
  /自家用(?:の)?軽(?:自動車|四輪車?|四)(?:の|で|に|は|を|も|って|について|の場合|、){0,3}(?:車庫|保管場所)?(?:の)?届[け出]/
const proof = /車庫証明(?:書)?|保管場所の?証明(?:書)?|証明申請/
const storage = /保管場所|車庫/
const other =
  /トランクルーム|偽造|虚偽|詐取|外国の|外国で|海外|遺骨|遺失物|拾得物|危険物|拳銃|銃砲|毒物|医薬品|薬品|個人情報|個人データ|マイナンバー|遺言書|廃棄物|産廃|帳簿|公文書|処方箋|電子取引|契約書の保管場所|動物|火薬|ガソリンの保管場所|コンテナ|自転車置き場|アメリカ|カリフォルニア|英国|イギリス|中国[ので]|韓国|台湾|自転車(?!以外)|チャリ|バイク|二輪|駐輪|自走式立体|建築|建て替|建替|建ぺい|容積率|増築|新築|固定資産税だけ|車庫入れ|車庫飛ばし|路上駐車|シャッター|ガレージの工事|賃料|貸主|家主|大家|家賃|駐車場代|管理会社|解約|新規契約|契約更新|違約金|値上げ|月額|敷金|損害賠償|無断駐車|迷惑駐車|違法駐車|罰(?:金|則)|放置車両|保管場所標章|代行|詐欺|陸送|盗難|紛失|再発行|再交付|有効期間|有効期限|廃車|運転免許|車検の?更新|車庫前|車庫の?(?:前|出入口|出入り口|入口|出口)(?:から|のそば|の近く|の手前|の横|に(?:車|駐車)|付近|周辺)|(?:消火栓|横断歩道|交差点|バス停|踏切)から|駐車禁止|駐停車禁止/
const cost =
  /代理申請|委任|費用|郵送|受付は|土日|日曜|夜間|休日|受領|エラー|交付状況|到着|届かない|取り?消|偽造|訳して|翻訳|英文|契約書を作|作成したい|違法|他人の車|他人の自動車|貨物事業|貨物運送|事業用|営業用|何キロ(?:走|運転)|何(?:日|営業日)後に(?:もら|申請|交付|受|発行)|手数料|収入証紙|値段|代金|料金|いくら|何円|何時|受付時間|営業日|交付日数|取得日数|何日(?:間)?かか|かかる日数|何日で(?:発行|もら|取れ|でき|出来|交付)|どれくらいかか|交付まで|書き方|記入例|記載例|オンラインだけ|テンプレ|様式を?作/
const excluded =
  /(?:車庫証明|保管場所(?:の届出|証明)?|車庫届出|車庫の要件|車庫の距離)(?:の話)?(?:ではな|でなく|じゃな|は不要(?:なので|だから|ですので|です[。!])|はいらない(?:ので|から|[。!])|とは無関係|は除|以外の)/
const request =
  /そろえるもの|揃えるもの|必要書類|手順|添付|申請先|届出先|提出先|警察署|手続(?:き|の)?(?:方法|の?流れ|はどう|だけ|を教|について|を知)|どこ(?:で|に|へ)|窓口|申請方法|取(?:り方|得方法)|やり方|出し方|どうすれ|どうや|何を(?:出|用意|準備)|どのよう|必要な(?:物|もの|書類)|書類|申請したい|届[け出]出?たい|自認書|使用承諾証明書|所在図|配置図|申請書|届出書|持ち物/
const needed =
  /いらない|要否|必要(?!な?(?:物|もの|書類|費用|経費))|い(?:るの|ります)|要る|要り|不要|いつ(?:まで|必要)|何日以内|届出期限|申請期限|場合(?:は|が)|どんなとき|要件を判定|必須|義務|要らない|したらどうなる|だけ変|のみ変/
const changes =
  /(?:車庫|保管場所|駐車場)(?:の位置)?(?:だけ|のみ|を|が|の|だけを|のみを)?(?:変|かえ|替え|移|借り替え|引越)|(?:変更|変えた)(?:後の)?(?:車庫|保管場所)|変更届|車庫届|保管場所の?届|変更の?届/
const fit =
  /直線(?:で|距離)?|何キロ|距離|何(?:km|メートル|m)|[0-9.]+(?:km|キロ|メートル|m)(?![a-z/])|車庫(?:証明)?(?:の)?(?:広さ|場所の条件|条件|要件|大きさ)|保管場所(?:の)?(?:要件|条件|基準|大きさ|広さ)|車庫証明を?(?:取れる|満たす|取るための)駐車場|収(?:容|ま)|おさま|はみ出|使用権原|何[メキ]|どこまで離|どれ(?:だけ|くらい)離|どんな条件|何キロまで離/i
const zone = /適用(?:地域|地区|区域)|対象(?:地域|地区|区域)/
const privateWay = /私道|私有地|路地|私有(?:の)?通路|道路状の土地|道路に見える/
function streetSite(q: string) {
  return (
    privateWay.test(q) &&
    /(?:車庫|保管場所)(?:に|と|として|で|にでき|に出来|に使|にして|申請|証明|の条件)|(?:車庫|保管場所)に?.{0,6}(?:路地|私道)/.test(
      q,
    )
  )
}
function expiredProof(q: string) {
  return (
    proof.test(q) &&
    /運輸支局|登録で|登録に|交付後|証明日|交付から/.test(q) &&
    /(?:有効|期限|期間|期日)(?:が|を|は|の)?(?:切れ|過ぎ|経過)|古すぎ|古くて|古い(?:車庫|保管場所)|期限切れ|有効切れ/.test(
      q,
    )
  )
}
function analyze(text: string) {
  const checks = new Map<string, string>(),
    guides = new Set<GarageGuide>()
  let ambiguous = false
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (!streetSite(s) && !cargo.test(s) && !storeContext(s) && !shortLight.test(s))
    return { checks, guides, ambiguous }
  for (const q of s.split(
    /(?<=長時間駐車|路上駐車|路上保管|青空駐車|を車庫代わりにする)(?:と|や|、)(?=車庫|保管場所|登録車|普通車|軽自動車)|(?<=距離|要否|申請|対象地域|適用地域|車庫証明|要件|届出)(?:と|や|、)(?=道路|路上|長時間駐車|公道|青空駐車)|(?<=距離|要否|申請|車庫証明|要件|届出)(?:と|や|、)(?=車庫(?:の?前|の?出入口)|消火栓|交差点|バス停|放置違反金)|別件|ところで|別の質問|話は変わ|[;]|(?:また|ついでに)[、,]/,
  )) {
    if (
      (!streetSite(q) && !cargo.test(q) && !storeContext(q) && !shortLight.test(q)) ||
      other.test(q) ||
      cost.test(q) ||
      excluded.test(q)
    )
      continue
    if (geographyOnly(q) || /車庫代わり|車庫がわり|車庫法の?長時間駐車/.test(q)) continue
    if (
      !lightCar.test(q) &&
      (expiredProof(q) ||
        (proof.test(q) &&
          ((/他(?:府)?県|他の都道府県|県外|別の(?:県|都道府県)|ほかの県/.test(q) &&
            /申請(?:書|用紙)|様式|書式|用紙/.test(q)) ||
            (/訂正|誤記|書き間違|記載ミス/.test(q) && /交付後|交付済|交付された|運輸支局|発行後/.test(q)))))
    ) {
      guides.add('garage-certificate')
      continue
    }
    if (streetSite(q)) {
      guides.add('garage-conditions')
      if (!fit.test(q) && !/新規登録|変更登録|移転登録|変更届|適用地域/.test(q)) continue
    }
    const light = lightCar.test(q),
      regular = openCar.test(q),
      docs = request.test(q)
    const condition = storage.test(q) && fit.exec(q)
    const formal = proof.exec(q)
    const change = changes.exec(q)
    const isProcedure =
      !condition ||
      /届[け出]|要否|申請(?:方法|先|が)|必要(?:か|です|にな)|証明(?:は|が|の有無|要|と|も|を(?!取るため|取れる)|や|、|の?必要)|手続|新規登録|移転登録|変更登録/.test(
        q,
      )
    if (condition && !/届[け出](?:の)?(?:条件|要件)|届出が必要な条件/.test(q)) {
      checks.set('garagefit', condition[0])
      if (/直線|測る|測り|道のり|どんな書類|使用権原/.test(q) && docs) guides.add('garage-conditions')
    }
    if (!isProcedure) continue
    const event =
      change || /変更登録|移転登録|新規登録|新たに運行|初めて運行|使い始め|転入|使用の本拠の?変更/.exec(q)
    const obligation = needed.test(q)
    const hint = (formal || event || /届出|届[け出]|車庫|保管場所/.exec(q))?.[0]
    if (!hint) continue
    if (!light && !regular && !formal && /駐車場/.test(q) && !storage.test(q) && !!change) {
      ambiguous = true
      continue
    }
    const registration = regular || (!light && (!!formal || /登録を?する|移転登録|新規登録|変更登録/.test(q)))
    const paper = !!change && (!formal || /だけ|のみ|変更届|保管場所の?届|車庫届/.test(q))
    const want = docs || zone.test(q) || /とは|について|流れ|手続|必要なとき|いつ必要/.test(q)
    const decide =
      obligation ||
      (!docs &&
        !zone.test(q) &&
        (!!formal ||
          !!event ||
          shortLight.test(q) ||
          /届出|届け出|必要|どうなる|変わる|どうしたら/.test(q))) ||
      /判定|チェック/.test(q) ||
      (!docs && /確認したい/.test(q))
    if (!registration && !light) {
      if (docs && /自認書|使用承諾証明書|所在図|配置図|使用権原/.test(q)) guides.add('garage-conditions')
      else if (paper || /届出|車庫の?手続|保管場所(?:が|は|の|を).*必要/.test(q)) ambiguous = true
      continue
    }
    if (registration) {
      if (decide) checks.set('garageproof', light && regular ? openCar.exec(q)![0] : hint)
      if (want || (!!change && /どうすれば|どうする|どうしたら/.test(q)))
        guides.add(paper ? 'garage-filing' : 'garage-certificate')
    }
    if (light) {
      if (decide) checks.set('garagekei', light && regular ? lightCar.exec(q)![0] : hint)
      if (want || shortLight.test(q) || (!!change && /どうすれば|どうする|どうしたら/.test(q)))
        guides.add('garage-light')
    }
  }
  return { checks, guides, ambiguous }
}
export function garageRequests(q: string) {
  return analyze(q).checks
}
export function garageGuideRequests(q: string) {
  return analyze(q).guides
}
export function unclearGarage(q: string) {
  const a = analyze(q)
  return a.ambiguous && !a.guides.size && !a.checks.size
}
