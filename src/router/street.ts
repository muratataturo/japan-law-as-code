// A sticker, a notice to the vehicle user, and a ticket to the driver
// identify different procedures. An unspecified bill or summons does not
// identify any of them. A supplied subject is joined before normalisation.
import { wardenGuideRequests, type WardenGuide, wardenContext } from './warden.ts'
import { cargoGuideRequests, type CargoGuide } from './cargo.ts'
import { garageGuideRequests, type GarageGuide } from './garage.ts'
export type StreetGuide =
  | WardenGuide
  | GarageGuide
  | CargoGuide
  | 'park-meaning'
  | 'park-mark'
  | 'park-user'
  | 'park-points'
  | 'park-explain'
  | 'park-pay'
  | 'park-late'
  | 'park-refund'
  | 'park-inspect'
  | 'park-limit'
  | 'driver-notice'
  | 'road-register'
  | 'road-private'
  | 'road-border'
  | 'land-border'

const marker = /(?:標章|黄色い?紙|ステッカー|シール|警告票|(?:貼|張|は)り?紙)/
const driver = /(?:交通)?反則(?:金|通告書|告知書)|青(?:切符|きっぷ|キップ)/
const missed =
  /出頭|不出頭|呼び?出し|行かな|滞納|未納|納めな|払わな|払えな|未払|納付(?:しな|せず)|督促|納期限.{0,8}(?:切|過ぎ|経過)|期限(?:が|を)?(?:切れ|過ぎ|経過)|無視|放ってお|ほっとい|放置したら/
const park =
  /放置(?:駐車)?違反金|放置駐車(?:違反)?|放置車両|(?:駐車違反|違法駐車|駐禁)(?:の|で|した|に|.{0,12}(?:ステッカー|標章|シール|放置|弁明|使用者|車検|出頭|通知))/
export const outsideStreet =
  /駐輪|管理組合|管理会社|マンション(?:内|の(?:敷地|駐車))|自作|作りたい|テンプレート|放置自転車|自転車等?放置|(?<!原動機付)(?<!原動機付き)自転車(?!等?以外)|チャリ|私有地|(?:無断|月[極決]|コインパーキング|契約|迷惑|管理会社|マンション内の?)駐車|廃車|不法投棄|粗大ごみ|ナンバー(?:が|の)?ない|乗り捨て|放置車両の撤去|自動車税|駐車監視員の(?:採用|試験|求人)/
// "駐禁を切られた" alone does not identify the addressee.
export function needsParkingPaper(q: string) {
  return (
    /駐(?:禁|車違反)|違法駐車/.test(q) &&
    /払|納め|納付|未納|滞納|督促|期限|違反金|点数|加点|減点|いくら|幾ら|何円|金額/.test(q) &&
    !outsideStreet.test(q) &&
    !driver.test(q) &&
    !marker.test(q) &&
    !/放置(?:駐車)?違反金|放置車両|放置駐車|使用者|違反者|運転者|所有者|車検|弁明|出頭|納付命令|違い|反則|刑事|不起訴|私道|自動二輪以外|税金|年収|手取り|差押禁止|未払い賃金|契約|控除|年金|免許更新|駐車違反ではな|取り?締まり?場所|事故/.test(
      q,
    )
  )
}
const lostContext =
  /^(?:一方|それとは別|次に|別[件の]|ところで|ただし)|所得|税|年金|保険料|賃金|クレジット|未払い残業|借金|ローン|違約金|罰金刑|訴状|裁判所の|立入検査|雇用|休業|労働|会社の責任|営業停止|駐車場代|家賃/
// Recognise the procedure by the documents. A generic inspection,
// tax receipt or administrative hearing cannot identify a parking case.
export function definesParkingNotice(q: string) {
  if (
    /行政処分|聴聞|処分庁|不利益処分|処分取消|弁明の機会の付与|交通とは関係な|放置違反金(?:ではな|でなく|じゃな)/.test(
      q,
    )
  )
    return false
  return /^(?:「)?弁明通知書(?:」)?(?:とは|って|は)(?:ど(?:ういう|んな|のような)(?:書類|通知|もの|文書|意味)|何(?:の(?:書類|こと|文書))?|なに|なん|どういうこと|どういう意味)(?:です|なの|なんです|でしょう)?(?:か|かな)?[?!。]*$/.test(
    q,
  )
}
const inquiry = /放置(?:駐車)?違反金の?滞納(?:情報)?(?:の)?(?:照会|確認|問[い合]|を調べ)/
function parkingInspection(q: string) {
  return (
    !/納税|税金|重量税|自賠責|保険料|整備不良|不正改造|検査員|工場|ディーラー|リコール|リース|車検を?拒否(?:した|したい|できる)|車検拒否(?:じゃな|ではな|とは無関係|でなく)/.test(
      q,
    ) &&
    (/車検(?:証の?返付)?拒否|自動車検査証の?返付拒否|納付(?:・|及び)?徴収済(?:み)?確認書/.test(q) ||
      inquiry.test(q) ||
      (/車検|継続検査/.test(q) && /納付証明書/.test(q)))
  )
}
function asksWhichToPay(q: string) {
  return (
    driver.test(q) &&
    /放置(?:駐車)?違反金/.test(q) &&
    /両方|どっち|どちら|双方|二つ|2つ|どれを/.test(q) &&
    /払|納め|納付/.test(q) &&
    !/払(?:ってしま|った|い済|いました)|納め(?:た|てしま|まし|済)|納付(?:済|した|しまし|してしま)|二重払い|重複|返金|還付|返還|別の違反|別の車/.test(
      q,
    )
  )
}
function notice(original: string, ids: Set<StreetGuide>) {
  const q = original
    .replace(/放置(?:駐車)?違反金(?:ではなく|でなく|じゃなく)[、,]?(?=(?:交通)?反則金)/, '')
    .replace(/(?:交通)?反則金(?:ではなく|でなく|じゃなく)[、,]?(?=放置(?:駐車)?違反金)/, '')
  if (outsideStreet.test(q)) return
  if (definesParkingNotice(q)) ids.add('park-explain')
  if (parkingInspection(q)) ids.add('park-inspect')
  const named = park.test(q) || /違反金と反則金|反則金と違反金/.test(q)
  const ticket =
    driver.test(q) && !/自転車|赤(?:切符|きっぷ|キップ)|交通違反以外|反則金(?:ではな|でなく|じゃな)/.test(q)
  if (
    ticket &&
    !/放置違反金|放置駐車違反金/.test(q) &&
    (missed.test(q.replace(/(?:信号(?:機)?|一時停止|止まれ|標識|標示|黄色|赤色)を?無視/g, '')) ||
      (/交通反則(?:告知|通告)書/.test(q) && /納付|支払|払|点数/.test(q))) &&
    !/違反点数|署名|押印/.test(q)
  )
    ids.add('driver-notice')
  if (!named || (ticket && !/放置(?:駐車)?違反金|放置車両|使用者|違反金と反則金|反則金と違反金|弁明/.test(q)))
    return
  if (
    /放置(?:駐車)?違反金(?:の話)?(?:ではな|じゃな|でなく|とは関係な)|放置駐車(?:違反)?(?:ではな|じゃな|でなく)|放置車両(?:でなく|じゃな)|(?:駐車違反|違法駐車|駐禁)(?:でなく|ではな|じゃな)/.test(
      q,
    )
  )
    return
  if (
    /放置(?:車両|駐車)/.test(q) &&
    /定義|とは|って(?:何(?!回|日|点|円)|なに|なん|どういう|どんな)|どういう状態|どんな(?:車|状態)|何を指|何分|何メートル|ハザード|エンジン|すぐに?(?:戻|移動)|当たる|あたる|見なす|みなす/.test(
      q,
    ) &&
    !/違反金(?:とは|って)|使用制限|標章|納付命令|弁明書/.test(q)
  )
    ids.add('park-meaning')
  if (marker.test(q) && !/標章.{0,10}(?:取り付け|取付|貼付|貼った).{0,10}(?:翌日|30日)/.test(q))
    ids.add('park-mark')
  if (/弁明|証拠|申し開き/.test(q)) ids.add('park-explain')
  if (/点数|加点|減点|免停|免許.{0,6}(?:影響|傷)|違反歴/.test(q)) ids.add('park-points')
  if (/車検|継続検査|検査証の返付/.test(q)) ids.add('park-inspect')
  if (
    /使用(?:が|を|は|の)?制限|使用禁止|使用停止|繰り?返|何回|前歴/.test(q) &&
    !/免許(?:の)?使用制限|使用制限(?:に対する|の)(?:不服|異議|取消訴訟)/.test(q)
  )
    ids.add('park-limit')
  if (
    !/(?:返金|返還|還付)(?:の?(?:条件|事|要件))?(?:ではな|じゃな|でなく)/.test(q) &&
    /返還|還付|返金|取り?消し|二重|両方(?:を|とも)?(?:払|納|支払)|戻(?:る|って)|ダブ|重複|両方とも|どちらも払/.test(
      q,
    ) &&
    /反則金|違反金|納付命令|仮納付/.test(q)
  )
    ids.add('park-refund')
  if (
    /使用者.{0,12}(?:責任|誰|だれ|とは)|出頭|行かな|誰が|だれが|運転(?:者|手|してい?な)|車を貸|名義人|所有者|車の持ち主|反則金.{0,9}(?:違い|違反金|区別)|違反金.{0,9}(?:反則金|違い)|30日|三十日/.test(
      q,
    ) &&
    !/反則金.{0,7}払った.{0,10}違反金/.test(q) &&
    !ids.has('park-refund') &&
    !(ids.has('park-mark') && !/責任|出頭|誰が/.test(q))
  )
    ids.add('park-user')
  const late =
    missed.test(q.replace(inquiry, '').replace(/出頭|行かない/g, '')) || /差し?押さ?え|延滞金|催告書/.test(q)
  if (late && !/出頭|運転者の反則金|反則金(?:を|が|の)?(?:払|納|滞納|未納)/.test(q)) ids.add('park-late')
  if (
    ((!late && !ids.has('park-refund') && !ids.has('park-mark')) || clearPayment.test(q)) &&
    /仮納付|納め方|支払い方|期限はいつ|いつが期限|分割|分納|納付(?:書|期限|方法|先)|納期限|いつ(?:まで|払|納)|(?:どこ|どう|何で|どのよう).{0,9}(?:支払|払|納め|納付)|(?:納付|支払|払|納め)(?:い|う|する|えば|え|める|む|る|しよう)?(?:の|は|を|が|、)?(?:方法|どこ|どうすれ|いつ|すれば|には)|納付場所|金融機関|決済|コンビニ/.test(
      q,
    ) &&
    !/反則金(?:を|の)(?:支払|納付|払)/.test(q)
  )
    ids.add('park-pay')
  if (
    ids.size === 0 &&
    /放置(?:駐車)?違反金(?:の制度|制度)?(?:って|とは|について|の仕組|の流れ|が届|を教|の通知|のこと|[!?。]|$)|放置駐車違反.{0,12}(?:責任|どうなる)|駐車違反の通知/.test(
      q,
    )
  )
    ids.add('park-user')
}

function property(q: string, ids: Set<StreetGuide>) {
  if (
    /市道|区道|町道|村道|公道|私道|認定路線|道路台帳|道路.{0,9}(?:認定|路線名)/.test(q) &&
    /路線名|認定路線|市道認定|[市町村区]道.{0,10}(?:かどうか|なのか|の名称|かを?調べ|かを?確認|に認定されてい|ですか)|公道.{0,8}(?:か|私道|調べ)|私道.{0,8}(?:か|公道|調べ)|道路台帳.{0,12}(?:閲覧|見る|見たい|調べ|どこ|開示)/.test(
      q,
    ) &&
    !/建築基準法|位置指定|私道.{0,12}(?:寄付|寄附|移管)|認定させたい|認定して|認定の条件|認定基準|認定要件|境界/.test(
      q,
    )
  )
    ids.add('road-register')
  if (
    /私道/.test(q) &&
    /舗装|ほそう|整備|補修|修繕|(?:直|なお)して|工事.{0,6}(?:助成|補助)/.test(q) &&
    !/私道(?:で(?:はな|なく)|じゃな|を除)|位置指定|セットバック|損害|賠償|税金|訴訟|通行権|通行料|地役権|騒音|陥没|穴が|崩落|危険|緊急/.test(
      q,
    )
  )
    ids.add('road-private')
  if (
    !/境界|筆界|官民境|民民境/.test(q) ||
    /行政界|選挙区|県境|学区|建築限界|車道と歩道|境界性|費用負担|時効取得|越境の損害|相続税|国境|海洋|最低賃金/.test(
      q,
    )
  )
    return
  if (/公道|[市町村区県国]道|道路|水路|官民境/.test(q) && !/私道|歩道の境界|公道ではな/.test(q))
    ids.add('road-border')
  else if (
    /隣地|隣の(?:宅地|土地|家|敷地)|隣家|隣り?合う(?:土地|敷地)|民民境|民有地同士|筆界|所有権界/.test(q) &&
    !/公道|水路|道路|隣地ではな|隣の市|遺産分割/.test(q)
  )
    ids.add('land-border')
}
const clearPayment =
  /仮納付の?(?:手順|方法|場所|期限)|分割|分納|納付(?:方法|先|場所)|支払(?:方法|い方)|納め方|金融機関|決済|コンビニ|どこで(?:支払|払|納)/
const sequence: Partial<Record<StreetGuide, RegExp>> = {
  'park-meaning': /定義|とは|って|どういう|どんな|何分|何メートル|ハザード|エンジン/,
  'park-mark': marker,
  'park-explain': /弁明|証拠|申し開き/,
  'park-points': /点数|加点|減点|免停|免許|違反歴/,
  'park-inspect': /車検|継続検査|検査証/,
  'park-limit': /使用(?:が|を|は|の)?制限|使用禁止|使用停止|繰り?返|何回|前歴/,
  'park-refund': /返還|還付|返金|取り?消し|二重|両方|重複/,
  'park-user': /誰|だれ|運転|出頭|車を貸|名義人|使用者|所有者|責任|違い|30日|三十日/,
  'park-late': missed,
  'park-pay': /支払|振込|納付|納め|分割|分納|納期限|金融機関|決済|コンビニ/,
  'driver-notice': driver,
  'road-private': /舗装|整備|補修|修繕|助成|補助/,
  'road-register': /公道|私道|認定|道路台帳|路線名/,
  'land-border': /隣地|隣家|民民境|筆界|所有権界/,
  'road-border': /境界|官民境/,
}
function orderInLine(q: string, items: Set<StreetGuide>) {
  const at = (id: StreetGuide) => {
    const re = sequence[id]
    const i = re ? q.search(re) : -1
    return i < 0 ? q.length : i
  }
  return [...items].sort((a, b) => at(a) - at(b))
}
const separated = /(?:別件|もう一つの質問|ところで)(?:ですが|です)?[、,]?/
const lead =
  /^(?:もし|私|車|これ|それ|この|その|あと|ちなみに|弁明|点数|免許|使用|何|誰|なぜ|なんで|どう|いつ|どこ|どの|払|納|支払|仮納|出頭|違反|督促|[0-9]+日|未納|滞納|期限|分割|分納|反則金|二重|返金|還付|両方|どちら|運転|家族|コンビニ|銀行|金融機関|また|繰り?返|前歴|職場の車|会社の車)/
function cluster(text: string) {
  const out = new Set<StreetGuide>()
  // Keep a question about two outstanding slips across a sentence break.
  const compare = !outsideStreet.test(text) && asksWhichToPay(text)
  if (compare) out.add('park-user')
  if (
    parkingInspection(text) &&
    !/車検拒否|返付拒否/.test(text) &&
    /納付証明書/.test(text) &&
    !outsideStreet.test(text)
  )
    out.add('park-inspect')
  let context = ''
  let subjectOnly = false
  for (const line of text.split(/[!?。;]+/).filter(Boolean)) {
    const local = new Set<StreetGuide>()
    const named = park.test(line) || driver.test(line)
    const same =
      !!context &&
      !named &&
      !lostContext.test(line) &&
      !/私道|公道|土地|隣家|水路|別の|他の|違う車/.test(line) &&
      lead.test(line)
    const joined = same ? context + 'の' + line : line
    notice(joined, local)
    if (compare && !outsideStreet.test(line)) {
      local.delete('park-refund')
      if (
        !/放置(?:駐車)?違反金(?:の納付書)?(?:が|を|は|の)?(?:滞納|未納|督促|納期限|支払|払|期限切)/.test(line)
      )
        local.delete('park-late')
      if (!clearPayment.test(line)) local.delete('park-pay')
      if (!/出頭|期限|滞納処分|どうなる/.test(line)) local.delete('driver-notice')
    }
    property(line, local)
    if (!same) context = ''
    if (named && !outsideStreet.test(line) && !/ではな|じゃな|でなく|無関係|とは関係な/.test(line))
      context = park.test(line) ? '放置違反金' : '交通反則金'
    if (!local.size && !named) context = ''
    if (
      local.size === 1 &&
      local.has('park-user') &&
      /^放置(?:駐車)?違反金(?:と反則金|について|の話|の通知|の件|が届きました)?(?:です|ですが)?$/.test(line)
    ) {
      subjectOnly = true
      continue
    }
    for (const id of orderInLine(line, local)) out.add(id)
  }
  if (subjectOnly && ![...out].some((x) => x.startsWith('park-'))) out.add('park-user')
  return out
}
export const parkingDocuments = {
  mark: '放置車両確認標章',
  driver: '駐車違反の運転者宛ての交通反則告知書・通告書',
  provisional: '放置違反金の弁明通知書と仮納付書',
  order: '放置違反金の納付命令書',
  compare: '放置違反金と反則金の違い',
} as const
// The choice identifies a document, never an admission or a payment.
// A fragment such as 「駐禁を切られた。どこで払う？」 must not override
// that choice or re-introduce the other party's procedure after a stop.
function byDocument(detail: string, original: string): Set<StreetGuide> | undefined {
  const items = new Set<StreetGuide>()
  const q = original.normalize('NFKC').replace(/\s/g, '')
  const points = /点数|減点|加点|免停|免許/.test(q)
  const pay = /払|納め|納付|期限|督促|未納|滞納/.test(q)
  if (detail === parkingDocuments.driver) return new Set<StreetGuide>(['driver-notice'])
  if (detail === parkingDocuments.mark) items.add('park-mark')
  else if (detail === parkingDocuments.compare) items.add('park-user')
  else if (detail === parkingDocuments.provisional || detail === parkingDocuments.order) {
    if (missed.test(q)) items.add('park-late')
    if (pay && (!missed.test(q) || clearPayment.test(q))) items.add('park-pay')
  } else return
  if (points) items.add('park-points')
  if (!items.size) items.add('park-user')
  return new Set(orderInLine(q, items))
}
export function streetRequests(text: string, subject?: { key: string; detail: string; original: string }) {
  if (subject?.key === 'parkingBill') {
    const scoped = byDocument(subject.detail, subject.original)
    if (scoped) return scoped
  }
  const out = new Set<StreetGuide>()
  for (const k of wardenGuideRequests(text)) out.add(k)
  for (const k of cargoGuideRequests(text)) out.add(k)
  for (const k of garageGuideRequests(text)) out.add(k)
  if (needsParkingPaper(text)) return out
  if (
    /駐(?:車|禁)監視員/.test(text) &&
    marker.test(text) &&
    /貼られ|張られ|貼った|貼ってあ|剥が|はが|外せ|取って/.test(text) &&
    !outsideStreet.test(text) &&
    !/標章を貼った人|偽物|実在|服装|記章|資格|無効/.test(text)
  )
    out.add('park-mark')
  for (const part of text.normalize('NFKC').replace(/\s/g, '').split(separated))
    if (
      !wardenContext(part) ||
      /放置違反金|違反シール|弁明|督促|納付|反則金|車検|駐車違反|標章.{0,8}(?:剥|はが|貼られ)/.test(part)
    )
      for (const id of cluster(part)) out.add(id)
  return out
}
