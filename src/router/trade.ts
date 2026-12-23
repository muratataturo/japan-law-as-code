import { phoneDispute, saleToVisitor, solicitedGoods } from './sales-story.ts'

// Separate the question about a transaction from the facts that would
// decide it. A contract date alone is not a statutory notice date.
export type TradeGuide =
  | 'cancel-address'
  | 'cancel-details'
  | 'cancel-sent'
  | 'cancel-next'
  | 'cancel-missing'
  | 'cancel-other'
  | 'cancel-used'
  | 'cancel-work'
  | 'cancel-session'
  | 'purchase-hold'
  | 'purchase-resale'
  | 'purchase-visit'
  | 'sale-charge'
  | 'rent-reserve'
  | 'rent-advert'
  | 'condo-notify'

const sale = /訪問販売|自宅.{0,9}(?:セールス|販売員|営業マン)|飛び込み営業/
const off =
  /クーリング[・ー-]?オフ|クーリン[クグ]オフ|クリーングオフ|クーリング(?![・ー-]?オフ)(?=の通知|の方法)/
const purchase =
  /訪問(?:での?)?(?:購入|買い?取り?|買取り?)|出張(?:買い?取り?|買取り?)|押し買い|買い?取り?業者.{0,13}(?:家に|玄関|自宅|訪問)|(?:家に|玄関|自宅).{0,13}買い?取り?業者/
const offDuration =
  /いつまで|何日(?:間|目|以内|から|まで)?|最終日|期限(?:は|を|も|いつ)|起算日|間に合|期間(?:内か|に含|が過|の数え)|期間を計算|日付の計算|期間を過ぎ|クーリング[・ー-]?オフの期間|日数(?:の|を|は)/
const withdrawal = /撤回|解除|解約|取り?消し?|やめたい|キャンセル/
const usage = /使用済|(?:使っ|つかっ)(?:て|た|ちゃ)|使用(?:した|後|して|中)|消費(?:した|して)|一部使|開封/
const realty = /不動産|宅地|建売|建て売り|土地|建物|一戸建て|戸建て?|マンション|分譲住宅|中古住宅|新築住宅/
const rental =
  /借家|貸し?部屋|貸し?主|借り?主|賃貸|家賃|敷金|アパート|マンション|大家|不動産(?:屋|業者|会社)|入居|賃借|賃料/
const term =
  /(?:賃貸借|賃貸|借家|借りた|借りる|借りている)(?:の|契約)?(?:の)?(?:期間|年数)|借家.{0,12}(?:何年|何か月|1年未満)|(?:定期|普通)(?:建物)?借家|契約期間(?:の定め|の下限|が短|は何|は?\d+)|(?:部屋|建物|マンション|住宅|アパート).{0,10}\d+(?:年|か月|ヶ月)だけ借り/
const other =
  /別の法律|他の法(?:律|令)|ほかの法(?:律|令)|特(?:商法|定商取引法)(?:の)?(?:対象外|適用外|以外)|個別の約款|保険業法|宅地建物取引業法|宅建業法|生命保険(?:の契約)?|金融商品取引法/
const document = /書面|契約書(?:面)?|法定書面|申込書面|書類|契約の書面/
const missing =
  /もら(?:って|え|えず|わず)|貰(?:って|え|わず)|受け取(?:って|れ|らず)|交付(?:され|が)|渡さ(?:れ|ず)|未交付|不交付|届(?:か|いて)|書面.{0,7}(?:無い|ない|なく|不備)|契約書.{0,8}(?:なかった|なく|無く|ない|不備)|記載漏れ/
const refusal =
  /ない|なかっ|ません|せんでした|なく|無く|無い|ず|未交付|不交付|不備|記載漏れ|もらえな|届かな|不明|わから|分から/
const noSubject = /教材作成|学習用|試験勉強|記事の執筆|例文の翻訳|英訳|法改正の歴史|語源|小説|統計|相談件数/
export function tradeRequests(s: string) {
  const guides = new Set<TradeGuide>(),
    stop = new Set<string>(),
    hints = new Map<string, string>()
  if (!s || s.length > 300 || noSubject.test(s)) return { guides, stop, hints }
  const hint = (key: string, rx: RegExp) => {
    const m = s.match(rx)
    if (m) hints.set(key, m[0])
  }
  const cooling = off.test(s)
  const byDoor = sale.test(s)
  const visitor = saleToVisitor(s)
  const byBuyer = purchase.test(s) || visitor
  const recover =
    visitor &&
    /返し[てた]|返せ|返却|取り?戻|取り?返|撤回|後悔|キャンセル|買戻|解除|解約|取り?消|やめたい/.test(s)
  const approached = !byBuyer && solicitedGoods(s)
  if (approached) hints.set('visitkind', approached)
  if (
    /電話勧誘(?:販売)?(?:ではな|ではありませ|じゃな|でな)|電話(?:の勧誘)?は受けていな|勧誘の電話(?:は|が)?(?:なかっ|な[いく]|ありませ)/.test(
      s,
    ) &&
    !byBuyer &&
    !byDoor &&
    !cooling &&
    !/連鎖販売|業務提供誘引|特定継続/.test(s)
  )
    stop.add('cooling')
  const phone = phoneDispute(s)
  if (phone) hints.set('cooling', phone)
  if (recover) hint('cooling', /買い?取|買取|売っ|売却|売らされ|押し買い/)
  // Marriage is only the subject of a marriage question. The occasion
  // or name of an item and its legal status are separate.
  if (
    /結婚(?:記念|指輪|リング|祝い|式場|式の|相談所|相手紹介)|婚姻(?:費用|中の|時の|届の写し)/.test(s) &&
    !/婚姻適齢|結婚(?:は)?何歳|婚姻でき|(?:結婚|婚姻)(?:が|は|を)?(?:でき|可能|年齢|したい|するに|する条件)/.test(
      s,
    )
  )
    stop.add('marriage')
  const useRights = cooling || withdrawal.test(s)
  const missingPaper =
    byDoor &&
    document.test(s) &&
    missing.test(s) &&
    refusal.test(s) &&
    /(?:会社|業者)(?:の)?(?:住所|所在地|宛先|連絡先)|(?:通知|連絡)(?:先|をどこ)|いつから|クーリング|取り消|解除|解約/.test(
      s,
    )
  const missingSeller = /(?:会社|業者)(?:の)?(?:住所|所在地|宛先|連絡先)|(?:通知|連絡)(?:先|をどこ)/.test(s)
  const notification =
    cooling &&
    !/(?:販売)?会社から(?:の)?(?:通知|連絡|メール|はがき)|オフ(?:は|を)(?:まだ)?して(?:い)?な|身に覚えがな/.test(
      s,
    ) &&
    /(?:通知|連絡|書く|書け|書き|宛名|宛先|メール|はがき|ハガキ|郵便|出す|送る|書面|伝え)/.test(s)
  const delay =
    (notification ||
      (/クレジット会社|信販会社/.test(s) && /販売会社|事業者/.test(s) && /8日以内|8日目/.test(s))) &&
    !/発信時|到達時|発信主義|通知の効力/.test(s) &&
    /届か|間に合わ|到着|必着|届くまで|届いた日|消印|発送日|到達|届けば|届く日|郵便局.{0,6}休/.test(s)
  const mail =
    notification &&
    /代表(?:取締役|者|の名前)|社長の?(?:名前|氏名)|会社宛|御中|宛名|誰宛|だれ宛|信販会社|クレジット会社/.test(
      s,
    )
  const contents =
    notification &&
    /はんこ|ハンコ|判子|印鑑|印章|押印|捺印|記入|記載|電話番号|書き方|どう書く|必要事項|何を書|文例/.test(s)
  const effect =
    cooling &&
    /(?:通知|連絡|メール|はがき|書面).{0,8}(?:発し|出し|送信し|送っ|届い|し)(?:た|て)(?:あと|後|から|しまった後)|通知後|撤回後|クーリング[・ー-]?オフ(?:後|した後|のあと|の後|が成立したら|したら).{0,10}(?:返金|返品|返却|どうな|流れ|手続)/.test(
      s,
    ) &&
    !/(?:後|あと|から).{0,7}(?:撤回を取り消|撤回したい|再契約|取り消したい|やめたい)/.test(s)
  if (missingPaper) guides.add('cancel-missing')
  if (mail && !missingSeller && !delay) guides.add('cancel-address')
  if (contents && !missingSeller) guides.add('cancel-details')
  if (delay) guides.add('cancel-sent')
  if (effect && !delay) guides.add('cancel-next')
  if (cooling && other.test(s)) guides.add('cancel-other')
  if (byBuyer) {
    if (/転売|第三者.{0,7}(?:譲|売|渡|処分)|ほかの人に(?:売|譲|渡)|別の(?:人|業者)に(?:売|渡)/.test(s))
      guides.add('purchase-resale')
    if (
      !/渡し(?:た(?!く)|済み)|引き?渡した後|すでに渡し|渡してしま|代金の引き?渡し|代金を渡す/.test(s) &&
      /手元|手もと|渡さなく|引き?渡さな|渡さず|すぐ.{0,8}渡|渡す(?:の|必要|義務|前)|引き?渡し(?:の義務|拒否|を拒|を断|は必要|はいつ|を保留)|渡したくな|渡せと|渡すべき|持ち帰らせ/.test(
        s,
      )
    )
      guides.add('purchase-hold')
    if (
      (visitor &&
        /強引|ほかの品|別の品|他の物|ほかに|(?:ないか|無いか)[?」]|押し買い|以外も|売らされ|無理[にや]|断れ/.test(
          s,
        )) ||
      /しつこ|断っ(?:た|ても)|断りたい|頼んでいない|突然の訪問|いきなり|飛び込み|勝手に来|勧誘(?:を受け|が来|禁止)|査定だけ|査定しか/.test(
        s,
      )
    )
      guides.add('purchase-visit')
  }
  const procedure = guides.size > 0
  if (byDoor && useRights && !byBuyer && !/広告制作|会社間|法人契約|業務委託/.test(s)) {
    if (
      /リフォーム|改修工事|修繕工事|工事(?:が|は|の|を|代|完)|屋根工事|施工済/.test(s) &&
      /完了|完工|完成|着工|工事中|(?:工事|リフォーム).{0,5}(?:始|済|途中|終|進)|施工|元に戻/.test(s)
    )
      guides.add('cancel-work')
    else if (
      usage.test(s) &&
      /商品|購入|買っ|布団|ふとん|寝具|掃除機|鍋|なべ|消耗品|化粧品|健康食品|サプリ|美顔器/.test(s) &&
      !/エステ|特定継続|関連商品|通販|通信販売/.test(s)
    )
      guides.add('cancel-used')
  }
  if (
    cooling &&
    /エステ(?:ティック|サロン)?/.test(s) &&
    /施術済|(?:施術|エステ|コース).{0,7}(?:回|受け|利用済)|[0-9]+回(?:は|を|だけ|もう)?(?:受け|通っ|利用)/.test(
      s,
    ) &&
    !/教材|関連商品|化粧品|中途解約|都度払い/.test(s)
  )
    guides.add('cancel-session')
  const explicitPeriod =
    recover ||
    offDuration.test(s) ||
    /期間も|通知を発した日|通知日(?:を|が|は)|法定書面の受領日(?:は|が)|クーリング[・ー-]?オフ(?:も|をしたい|でき|はでき|の可否|ができ)/.test(
      s,
    )
  if (procedure && !(explicitPeriod && !guides.has('cancel-other'))) {
    stop.add('cooling')
  }
  if (
    procedure &&
    !/通知方法|何で通知|電子メールで(?:も|通知)|送信(?:済|した|した日)|フォームから|口頭でも|電話で(?:も|通知)|発信(?:時|主義)|到達時|効力(?:は|が|の)|第(?:9|24|48)条/.test(
      s,
    )
  )
    stop.add('coolnotice')
  if (
    guides.has('cancel-other') &&
    !byDoor &&
    !byBuyer &&
    !/特定継続|電話勧誘販売|連鎖販売|業務提供誘引/.test(s)
  )
    stop.add('coolcost')
  if (
    (guides.has('cancel-work') || guides.has('cancel-used') || guides.has('cancel-session')) &&
    !procedure &&
    cooling &&
    !/電話だけ|通知方法|送料|使用料|違約金/.test(s)
  )
    hint('cooling', off)
  const brokerage =
    rental.test(s) &&
    !/投資用|駐車場|雇用|奨学金|住宅ローン|入会金|塾の|生命保険|給与|結婚式|介護施設|老人ホーム|福祉施設|高齢者施設|老人保健|入院|施設の入居|経費|確定申告|申告書|所得税|消費税|法人税/.test(
      s,
    )
  if (
    brokerage &&
    /申(?:し)?込(?:み)?(?:証拠)?金|預(?:か)?り金|申込時.{0,7}(?:渡し|払)|部屋を押さえ/.test(s) &&
    /返(?:ら|し|せ|還|金|却|って|さ|す)|戻|もど|撤回|キャンセル|取り?やめ|やめた|断っ|解約/.test(s)
  )
    guides.add('rent-reserve')
  if (
    brokerage &&
    /(?:仲介|媒介|不動産(?:屋|会社|業者)|宅建)/.test(s) &&
    /広告(?:料|費|代)|宣伝(?:料|費)|募集(?:報酬|広告料)|(?:別途|ほかに|他に)AD/i.test(s)
  )
    guides.add('rent-advert')
  if (
    /管理組合|分譲マンション|区分所有(?:者|建物)|マンションの管理規約/.test(s) &&
    /売却|貸し出|賃貸|部屋を貸|人に貸|専有部分を貸|所有者(?:の)?変更|新しい所有者|区分所有者に/.test(s) &&
    /届(?:け出|出)|通知|知らせ|報告|手続|誓約書/.test(s) &&
    !/税務署|登記|相続登記|住宅宿泊|民泊/.test(s)
  )
    guides.add('condo-notify')
  const property =
    realty.test(s) &&
    /売買|分譲|購入|買主|買い?手|買った|売り?主/.test(s) &&
    !/事業用|法人契約|企業間|土地を貸|賃貸借|売却益|申告|経費|補償の範囲|損害保険|源泉徴収/.test(s)
  if (
    property &&
    /違約金|違約料|解除料|解約料|キャンセル料|損害賠償額の予定/.test(s) &&
    /解約|取り?やめ|解除|支払|払う|請求|要求|上限|高すぎ|いくら|超え|有効|無効/.test(s)
  ) {
    guides.add('sale-charge')
    if (
      !/業者同士|宅建業者間|宅地建物取引業者相互|手付(?:金)?(?:だけ|のみ|を放棄)|商人間|個人間|売主も個人/.test(
        s,
      ) &&
      !/(?:宅建業法|宅地建物取引業法)(?:の)?第?38条/.test(s)
    )
      hint('cancellation', /違約金|違約料|解除料|解約料|キャンセル料|損害賠償額の予定/)
  }
  const restore =
    brokerage &&
    /退去|退室|明け?渡/.test(s) &&
    /無断(?:で)?(?:設置|改修|工事)|造作|改造|増設|改装|撤去費|撤去料|花壇|物置/.test(s) &&
    /清算|原状|請求|費用|費は|負担|払|撤去|撤収|弁償/.test(s)
  if (
    ((brokerage && (/敷金|退去費用|原状回復|申込金|広告料|申込証拠金/.test(s) || restore)) ||
      [...guides].some((k) => k.startsWith('rent-') || k === 'condo-notify' || k === 'sale-charge')) &&
    !term.test(s)
  )
    stop.add('building')
  if (
    !/借地(?:権|の期間|契約)|土地を借り/.test(s) &&
    (guides.has('sale-charge') || guides.has('condo-notify'))
  )
    stop.add('land')
  return { guides, stop, hints, restore }
}
