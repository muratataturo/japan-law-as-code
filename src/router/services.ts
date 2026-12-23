// This stage recognises requested consumer issues. A matching occupation,
// product or deadline never proves a statutory condition.
export const serviceIds = new Set([
  'svcqual',
  'svcquit',
  'svcfee',
  'svcgoods',
  'visitkind',
  'cashsale',
  'coolnotice',
  'coolcost',
  'unordered',
])
const distance = /通信販売|通販|ネットで注文|ネットで購入|フリマ|オークション/
const course =
  /特定継続(?:的)?役務|継続(?:的)?(?:役務|サービス)|エステ|美容医療|美容クリニック|美容脱毛|脱毛(?:サロン|クリニック|コース)|医療脱毛|英会話|語学(?:教室|学校|スクール|の授業)|家庭教師|学習塾|進学塾|通塾|塾を(?:途中|やめ|辞め|解約)|退塾|塾の(?:契約|入学金|授業料|月謝|解約)|パソコン(?:教室|スクール)|結婚(?:相談所|相手紹介)/
const teaching = /授業|月謝|学習塾|家庭教師|塾の解約/
const cancellation = /クーリング[・･ー\-]?オフ|クーリングオフ|クーリング|クーリン[グク]オフ|クリーングオフ/
const leave =
  /中途解約|途中解約|解約(?:を|し|で|は|が|した|する|でき)|契約(?:を|の)?.{0,8}(?:やめ|止め|破棄|解除|撤回|キャンセル|取り?消|断り)|(?:退会|退塾)(?:し|でき|を|料)|やめたい|辞めたい|辞められ|やめられ|キャンセル(?:は|が|を)?(?:でき|可能|したい)|途中で.{0,9}(?:やめ|辞め|退会|止め)/
const limit =
  /解約料|請求(?:の|額の)?上限|いくら(?:まで)?請求|請求(?:される|できる|の)?金額|解約(?:手数料|金|費用)|キャンセル料|違約金|精算(?:額|金|したい)|中途解約.{0,11}(?:お金|上限|損害|請求|いくら|代金)|契約残額|(?:提供|受講|授業)開始(?:の)?(?:前|後).{0,15}(?:請求|費用|上限|いくら)|サービスを受けた分の請求/
const goods = /関連商品|指定消耗品|教材|サプリ(?:メント)?|化粧品|美顔器|クリーム|美容液/
const bundle =
  /(?:関連商品|教材|サプリ(?:メント)?|化粧品|美顔器|クリーム|美容液).{0,24}(?:返品|返せ|返却|開封|使用|使っ|解除|解約|別売|返金|クーリング|対象|どうなる)|(?:解約|解除|クーリング).{0,19}(?:教材|化粧品|サプリ|関連商品)/
const price =
  /提供期間|契約期間|期間と金額|総額.{0,9}(?:以上|以下|超|未満|ちょうど|ぴったり|対象)|対象になる|対象ですか|制度の対象|対象の金額|条件を満た|要件を満た|対(?:象)?(?:に|と)なる条件|特定継続.{0,10}(?:期間・金額|要件|該当|対象|当た|あた|って何|とは)|何か月|何ヶ月|金額の条件|合算|含め|含む|入会金.*(?:対象|加算)|(?:1|2|一|二)[かヶカケ箇個]月(?:だけ|ちょうど|でも|の契約)|5万(?:円)?(?:ちょうど|以下|ぴったり|でも|未満)/
const location =
  /(?:自宅|玄関|自分の家|うち|居宅|家|職場|喫茶店|路上)(?:に|で|まで|へ|を)(?:やってき|来た|来て|訪問|業者|売りに|販売に|来店|リフォーム|上が|持ってき|持って来|セールス|勧誘|営業|訪ね|突然|引き止め|呼び止め|商品|訪ねてき|契約)/
const came =
  /訪問(?:販売|して|され|業者|によ|に来|を受|があ)|来訪|家にきた|契約しに来|売りに来|売りにき|実家に(?:来|き)|自宅.{0,13}(?:来|きた|勧め|営業|販売|契約)/
const deal = /買(?:わ|っ|い)|申込|申し込|購入|物品|商品|売り|契約|販売|勧誘|見積|セットで|注文|勧め/
const solicit = /訪問販売|訪問で|電話勧誘|キャッチセールス|特定顧客|営業所等以外|業者が家/
const venue =
  /訪問販売(?:の(?:対象|適用範囲|条件|扱い|場所)|の定義|の取引場所|に(?:当た|あた|該当|なる|含ま|入)|(?:です|なの|かどう)か|って何|とは)|(?:キャッチセールス|特定顧客).{0,15}(?:場所|該当|とは|対象|扱い|定義|条件|当たる|あたる)|訪問販売扱い|訪問販売か[?？]|特定顧客に|店頭でも訪問販売/
const low =
  /少額.{0,9}(?:例外|現金取引|対象外)|少額取引|(?:3000|3,000|3千|三千|2[0-9]{3})円(?:未満|ちょうど|以上|以下|なら|でも|で|だけ|の)?|その場で.{0,13}(?:現金|全部払|全額払)|契約時.{0,10}(?:全額|現金)/
const address =
  /通知(?:を|は)?(?:どう|どのよう)|通知のやり方|通知方法|通知の仕方|発信(?:時|した|主義|の効力|で|日)|到達時|届いた時|効力.{0,7}(?:発生|生じ|いつ)|いつ.{0,8}効力|通知.{0,13}(?:メール|(?<!リ)フォーム|書面|電子|効力|到着)|メール|電子的|電磁的|(?<!リ)フォーム|口頭|口約束|電話(?:だけ|でも|で通知)|書留|郵送/
const costs =
  /クーリング・?オフ(?:後|の後)の費用|返送(?:料|費|代)|送料|返還費用|引き?取り?(?:にかかる|の)?費用|運賃|違約金|キャンセル料|撤回後の役務|サービス(?:の)?料金|受けた(?:分|サービス).{0,9}(?:払|負担|請求)|使用料/
const periodQuery =
  /クーリング・?オフ(?:の)?期間|期限|何日|いつまで|期間内|間に合|何日目|どれくらい|いつから|[0-9]日目|いつが最終|起算|期間の数え|日数の/
const statute =
  /(?:特商法|特定商取引法|特定商取引に関する法律)(?:の)?第?([0-9]+)条(?:の([0-9]+))?(?:第?([0-9]+)項)?/
const articles: Record<string, string> = {
  '2.1': 'visitkind',
  '9.2': 'coolnotice',
  '9.4': 'coolcost',
  '24.2': 'coolnotice',
  '24.4': 'coolcost',
  '26.5': 'cashsale',
  '41.1': 'svcqual',
  '41.2': 'svcqual',
  '48.2': 'svcgoods',
  '48.3': 'coolnotice',
  '48.4': 'coolcost',
  '49.1': 'svcquit',
  '49.2': 'svcfee',
  '49.5': 'svcgoods',
  '59.1': 'unordered',
  '59.2': 'unordered',
}
function asWorker(s: string) {
  return /(?:塾|サロン|教室|エステ|クリニック).{0,12}(?:勤務|講師を|従業員|バイト|で働|を退職)|雇用契約|労働契約/.test(
    s,
  )
}
export function atHomeDeal(s: string) {
  return (
    (location.test(s) || came.test(s)) &&
    deal.test(s) &&
    !/業者が来ない|契約をしていない|契約前|勧誘ではな|訪問販売(?:では|じゃ)な|消費者から訪問を頼|訪問を装|訪問介護|訪問看護|訪問診療/.test(
      s,
    )
  )
}
export function serviceRequests(q: string) {
  const s = q.normalize('NFKC').replace(/\s/g, '')
  const out = new Map<string, string>()
  function want(id: string, rx: RegExp) {
    const t = s.match(rx)?.[0]
    if (t && !out.has(id)) out.set(id, t)
  }
  if (!s || /文例|書き方|テンプレート|代筆|ひな形|英訳|翻訳|クイズ|小説|統計|研修用/.test(s)) return out
  const law = s.match(statute)
  if (law) {
    const id = law[2]
      ? law[1] === '59' && law[2] === '2'
        ? 'unordered'
        : undefined
      : articles[law[1] + '.' + (law[3] ?? 1)]
    if (id) out.set(id, law[0])
  }
  const service = course.test(s) && !asWorker(s)
  const home = atHomeDeal(s)
  const cooling = cancellation.test(s)
  const old = /中途解約|途中解約|中途解除|途中で|過ぎ|経過|期限切れ|期間後|途中から|過ぎたら/.test(s)
  const late = old || !cooling
  const door = solicit.test(s) || home
  const word = /クーリング・?オフ|解約|キャンセル|解除|やめたい|辞めたい|取り?消/
  if (venue.test(s)) want('visitkind', venue)
  if (
    (door || cooling || /少額(?:取引|の現金)/.test(s)) &&
    low.test(s) &&
    !distance.test(s) &&
    !(service && !door)
  )
    want('cashsale', low)
  if (
    /送り?付け商法|ネガティブオプション|送りつけ商法|一方的に.{0,16}返還|(?:商品|品物).{0,9}業者が返還を請求|(?:注文し|頼んで).{0,24}返還請求/.test(
      s,
    ) &&
    !/送り(?:付け|つけ)商法かも|誤配|家族|二重発送|事故|送り付け商法(?:で|じゃ)は?な/.test(s) &&
    !/(?:届いた|届き|送られ|送り付けられ).{0,19}(?:相談|どうし|捨て|払う|払った|受け取|かも)/.test(s)
  )
    want('unordered', /送り?付け商法|ネガティブオプション|送りつけ商法|返還/)
  if (service || (teaching.test(s) && /中途解約/.test(s))) {
    if (price.test(s) && !/(?:月謝|代金)の?支払(?:期限|時期)/.test(s)) want('svcqual', price)
    if (goods.test(s) && bundle.test(s) && !/関連商品.{0,9}(?:含|合算)/.test(s)) want('svcgoods', goods)
    if (late && limit.test(s)) {
      const specific = /解約料|違約金|キャンセル料|解約(?:手数料|金|費用)/
      want('svcfee', specific.test(s) ? specific : limit)
    }
    if (
      late &&
      leave.test(s) &&
      (!out.size ||
        /(?:途中|中途)(?:で)?(?:解約|解除)(?:の|も|は|が|を)?(?:でき|可能|方法|したい|したら|条件)|解約(?:は|も)?(?:でき|可能|したい|の可否)|退会でき|やめられ|やめたい/.test(
          s,
        )) &&
      (old || /退会|退塾|やめられ|やめたい|辞めたい|辞められ/.test(s)) &&
      !/商品.{0,5}解約/.test(s)
    )
      want('svcquit', leave)
  }
  if (cooling || door) {
    if (
      cooling &&
      address.test(s) &&
      !/(?:業者から|勧誘の|広告の|催促の|請求の)メール|メール(?:で|から)勧誘/.test(s) &&
      (!distance.test(s) || door || service)
    )
      want('coolnotice', address)
    if (
      (cooling || /撤回後/.test(s)) &&
      costs.test(s) &&
      !/(?:期間|期限|日数|何日)(?:と|、|や)(?:違約金|キャンセル料)/.test(s) &&
      (!service || !old) &&
      (!distance.test(s) || door || service)
    )
      want('coolcost', costs)
  }
  if (
    (home || service) &&
    !cooling &&
    leave.test(s) &&
    !out.size &&
    !/転職|退職|クレジットをやめ|労働契約|雇用契約|予約だけ|施術の予約|予約のキャンセル/.test(s)
  )
    want('cooling', word)
  return out
}
export function serviceOverlap(s: string, topics: ReadonlyMap<string, string>) {
  const omitted = new Set<string>()
  const has = [...serviceIds].some((id) => topics.has(id))
  const drop = (id: string) => omitted.add(id)
  if (
    topics.has('cooling') &&
    (course.test(s) || atHomeDeal(s)) &&
    !/平均(?:的な)?損害|消費者契約法|条項|違約金|上限|キャンセル料|解約料/.test(s)
  )
    drop('cancellation')
  if (has) {
    if (asWorker(s) && !/契約総額|授業料|月謝|提供済み|特定継続|中途解約|退塾/.test(s)) drop('svcquit')
    if (!/第?59条/.test(s) && /誤配|二重発送|送り(?:付け|つけ)商法かも/.test(s)) drop('unordered')
    if (
      !periodQuery.test(s) &&
      !/(クーリング・?オフ|(?<!中途|途中)解約)(?:も|と|の可否|できる[か?]|はでき)|クーリング・?オフ.{0,5}可能/.test(
        s,
      )
    )
      drop('cooling')
    if (
      topics.has('svcfee') &&
      topics.has('svcquit') &&
      !/(?:途中|中途)?解約(?:は|を|が|も|の)?(?:でき|可能|したい|してよい|の?可否|権|いつ|条件)|退会(?:でき|したい)|やめ(?:られ|たい)|辞めたい|可否も/.test(
        s,
      )
    )
      drop('svcquit')
    if (!distance.test(s)) drop('mail-return')
    if (/結婚(?:相談所|相手紹介)/.test(s) && !/婚姻|結婚できる年齢|婚姻適齢/.test(s)) drop('marriage')
    if (!/消費者契約法|平均的な損害|平均損害|違約金条項|貸金|遅延損害/.test(s)) {
      drop('cancellation')
      drop('damages')
      drop('consumer-delay')
    }
  }
  return omitted
}
export function serviceScope(s: string, topics: Map<string, string>, withheld: string[]) {
  for (const id of serviceOverlap(s, topics))
    if (topics.delete(id) && !withheld.includes(id)) withheld.push(id)
}
