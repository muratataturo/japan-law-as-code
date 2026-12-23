export const averageIds = new Set(['avgspan', 'wageitem', 'avgwage', 'offamount', 'fireamount', 'advancepay'])
const payment =
  /いくら|幾ら|何円|ど(?:の|れ)(?:くらい|ぐらい)|手当の額|補償額|金額|総額|計算|算出|試算|支払額|払う額|もらえる額|貰える額|受取額|手取り前の額/
const average = /平均賃金|(?:労働基準法|労基法)(?:第)?12条/
const off =
  /休業手当|(?:会社|勤務先|職場|店舗?|使用者)(?:の|側の)?(?:都合|指示|責任).{0,8}(?:休業|休まされ|休み|自宅待機)/
const firing =
  /解雇(?:の)?予告手当|解雇手当|予告手当|即日解雇|解雇の?予告|(?:今日で|明日から)(?:解雇|クビ).{0,18}手当|解雇(?:された|です|される).{0,14}(?:予告|通告).{0,12}手当/
const advance =
  /非常時払|非常(?:の)?場合の賃金|賃金の非常払|給料の非常払|(?:給与|給料|賃金|バイト代|働いた分)(?:日)?(?:を|は|の|って|より)?(?:期日)?(?:前払|前借|先払|前倒し|前もって|も?早く|早めに|前に.{0,7}(?:もら|貰|請求|受け取|払))|(?:前払|前借).{0,5}(?:給料|賃金|給与)|労基法第?25条/
const item =
  /算入|含め|含む|入れれ|入れる|入ります|入る|除外|差し引|控除する|除く|除か|含ま|何が対象|対象(?:になる|の賃金)/
const itemName =
  /臨時|賞与|ボーナス|通勤手当|交通費|残業代|試用期間|育児休業|育休|介護休業|産前産後|産休|現物|休業期間|休んだ日|私傷病/
const term =
  /起算|対象期間|算定期間|対象の期間|何日間|何か月|何ヶ月|何カ月|どの(?:3|三)?か?月|どの期間|いつから|どこから|どこまで|締[切め]|暦日数(?![はが]?\d)|カレンダーの日数|平均賃金の日数|開始日|基準日/
const separateAverage =
  /(?:と|や|、|・)最低保障(?:額)?|平均賃金も(?:計算|教えて|知りたい)|平均賃金(?:と|や|、|も|・|はいくら|は何円|の(?:計算方法|出し方|金額|計算式))|(?:と|や|、|・)平均賃金(?:は|も|を|[。?!]|$)/
const nationwide =
  /(?:(?:都|県|府|市|地方|国|地域|東京|大阪|名古屋|北海道|福岡|沖縄|京都|神奈川|横浜|札幌|海外)(?:で|の|における)(?:\d+代の)?平均賃金|国内の|都内の|米国|中国の|韓国|台湾|ベトナム|アメリカ|英国|ドイツ|カナダ|フランス|各国|新卒|地方の|全国|国別|業種別|男女別|年代別|都道府県|日本(?:人)?の|世界|業界|統計|中央値|大卒|初任給|相場|OECD|ランキング|平均年収|平均月収|平均給与|平均時給|平均の年収)/
const otherPurpose =
  /源泉徴収|確定申告|所得税|課税|非課税|社会保険料|時効|消滅|遅延損害金|罰則|違約金|助成金|雇用調整|給付申請|いつ振り込|支払期限|いつまでに払/
export function averageRequests(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const wants = new Map<string, string>()
  const separateCalculation = /(?:[。!?]計算(?:して|も|方法)|最低保障額.{0,12}平均賃金の話)/.test(q)
  const nextAmount =
    /[。!?](?:(?:その|もらえる|受け取れる|\d+日前に予告されていたら|給料の代わりの)?(?:手当|補償)(?:額|の額|は|を)?).{0,6}(?:いくら|どれくらい|どのくらい|何円|計算|金額|の額)/.test(
      q,
    )
  const linkedOff = nextAmount && off.test(q) && !/(?:助成金|解雇|予告|労災|病気|出産)/.test(q)
  const linkedFire =
    nextAmount &&
    /(?:今日で|明日から)?解雇(?:された|される|となった|と言われ|です)/.test(q) &&
    !/(?:休業|助成金|給与明細|退職手当|失業手当)/.test(q)
  const add = (key: string, s: string, re: RegExp) => {
    const part = s.match(re)?.[0]
    if (part && !wants.has(key)) wants.set(key, part)
  }
  if (linkedFire) add('fireamount', q, /解雇/)
  for (const s of q.split(/[。!?;]+/)) {
    if (
      !s ||
      /平均賃金(?:と|や|の)?(?:いう|という)?(?:単語|英語|翻訳|英訳|読み方)|平均賃金(?:を|の)?(?:英語|翻訳|英訳)|(?:給料|賃金)の前払い(?:サービス|アプリ)/.test(
        s,
      )
    )
      continue
    if (
      advance.test(s) &&
      !/(?:給料|賃金|給与)日前に(?:退職|辞め|転職)|前払(?:い)?(?:サービス|アプリ|手数料)|(?:の|用の)?(?:前払費用|前受金)/.test(
        s,
      )
    )
      add('advancepay', s, advance)
    // The allowance can be the reason for asking how to compute the
    // average wage. Only request a second amount if it has its own cue.
    const baseOnly =
      /平均賃金(?:自体)?(?:の|を)?(?:計算方法|計算式|算出方法|求め方|出し方|計算して|計算したい)/.test(s) &&
      !/(?:休業手当|解雇予告手当|手当額|手当)(?:自体)?(?:の|も|は|を)?(?:額|金額|計算(?!する(?:ため|際|とき|にあたり)|に使)|試算|算出|いくら|何円)|(?:いくら|何円)(?:の|が)?(?:休業手当|手当)|支払額|手当も|それぞれ|両方|それに加え/.test(
        s,
      )
    const pay =
      !baseOnly &&
      payment.test(s) &&
      (!otherPurpose.test(s) || /(?:手当(?:の|も)?(?:金額|計算|試算)|手当はいくら)/.test(s))
    const askingOff =
      off.test(s) &&
      !/(?:産前産後|産後|出産|育児|育児介護|介護|育児短時間|育児時短|出生時育児)休業手当|休業補償給付|労災(?:の)?休業手当|休業手当金|公務員|助成金|雇用調整/.test(
        s,
      )
    const askingFire = firing.test(s) && !/予告手当(?:の|は)?何日分|予告手当(?:の)?日数/.test(s)
    const listed =
      (askingOff && askingFire) ||
      /平均賃金(?:と|や|、|・)(?:休業手当|解雇予告手当)|(?:休業手当|解雇予告手当)(?:と|や|、|・)平均賃金/.test(
        s,
      )
    const comparison =
      /(?:休業手当|受け取った額|支給額)(?:が|は|で)?(?:[0-9,.万]+円|平均賃金の(?:何割|何%|6割|60%))|何割|足りる|足ります|下回|違法|支給済み/.test(
        s,
      )
    if (
      askingOff &&
      !comparison &&
      (pay || listed || linkedOff || /\d+日(?:間|分)?(?:の)?休業(?:手当|した|させられ)/.test(s)) &&
      !/休業手当(?:が|は)?出な|休業手当の対象|要件|支給条件/.test(s)
    )
      add('offamount', s, off)
    if (
      askingFire &&
      (pay || listed) &&
      !/解雇(?:の)?予告手当(?:が|の)?(?:未払|支払時期|請求先)|解雇手当(?:の)?対象/.test(s)
    )
      add('fireamount', s, firing)
    if (!average.test(s) || (nationwide.test(s) && !/労基法|労働基準法/.test(s))) continue
    const eventTerms = /(?:休業初日|解雇通知日|通告日|発生日|基準日).{0,6}含(?:め|む|ま)/.test(s)
    const details =
      !eventTerms &&
      (item.test(s) ||
        (itemName.test(s) && /(?:扱い|どうなる|賞与は|ボーナスは|通勤手当は|残業代は)/.test(s)))
    const period = term.test(s) && (!details || /締[切め]|いつから|どの期間|何日間|暦日数/.test(s))
    if (details) add('wageitem', s, itemName.test(s) ? itemName : average)
    if (eventTerms) add('avgspan', s, average)
    if (period) add('avgspan', s, term)
    if (
      /平均賃金(?:は|が|約|日額|1日|は1日|の1日分)?(?:[0-9,.万]+円)|時給の平均賃金|平均賃金の(?:半額|半分|何割|何%|[0-9]+[%割倍日])/.test(
        s,
      ) &&
      !separateAverage.test(s)
    )
      continue
    if (
      /(?:制裁|懲戒|減給|傷病手当|失業給付|休業補償|労災|雇用保険|年休|有給|標準報酬|賃金日額|海外|国際比較)/.test(
        s,
      ) &&
      !separateAverage.test(s) &&
      !/平均賃金(?:自体)?の(?:計算|算出|求め方)/.test(s)
    )
      continue
    if (
      (askingFire || askingOff || details || period || eventTerms) &&
      !separateAverage.test(s) &&
      !/平均賃金(?:自体)?(?:を|も)(?:計算|教え|算出|知りたい|求め)/.test(s)
    )
      continue
    if (
      (!otherPurpose.test(s) || separateAverage.test(s)) &&
      (separateCalculation ||
        /平均賃金(?:は$|とは|って|の意味|の出し方|の求め方|の算出|の算定|[がをはも]?どう|の最低保障|[?。!]|$)|計算|算出|いくら|何円|求め|教え|知りたい|最低保障|労基法(?:第)?12条/.test(
          s,
        ))
    )
      add(
        'avgwage',
        s,
        /最低保障/.test(s) && period
          ? /最低保障/
          : s.match(/平均賃金/g)?.length === 1
            ? average
            : /平均賃金も(?:計算|教え|知り)|平均賃金(?:はいくら|も|を)/,
      )
  }
  return wants
}
export function preferAmounts(q: string, topics: Map<string, string>, remove: (id: string) => void) {
  if (
    topics.has('fireamount') &&
    !/(?:解雇)?予告(?:手当)?(?:の|は|が)?(?:何日|期間|日数|いつ|何日前)|予告(?:期間)?と(?:解雇)?予告手当/.test(
      q,
    )
  )
    remove('notice')
  if (topics.has('avgspan') && topics.has('avgwage') && /平均賃金.*平均賃金/.test(q)) {
    const direct = q.match(/平均賃金(?:も|を|は)(?:計算|いくら|教え|求め|知りたい)/)?.[0]
    if (direct) topics.set('avgwage', direct)
  }
  if (
    topics.has('avgspan') &&
    !/予告手当|予告期間|何日前|解雇予告|突然の解雇/.test(q) &&
    /解雇通知日|通告日/.test(q)
  )
    remove('notice')
  if (topics.has('avgspan') && !/民法|期間計算|初日不算入|満了日/.test(q)) remove('period')
  if (
    (topics.has('avgwage') ||
      topics.has('wageitem') ||
      topics.has('avgspan') ||
      topics.has('offamount') ||
      topics.has('fireamount')) &&
    !/最低賃金|最賃|時給換算|時給に換算/.test(q)
  ) {
    remove('wage-conversion')
    remove('wage-commission')
  }
  if (topics.has('advancepay') && /結婚費用|結婚(?:式|資金)/.test(q) && !/婚姻|何歳|結婚でき/.test(q))
    remove('marriage')
  if (topics.has('advancepay') && !/産前産後|産前休業|産後|妊娠中|産休|出産後/.test(q)) {
    remove('postpartum')
    remove('prenatal')
  }
  if (
    topics.has('avgwage') &&
    /平均賃金(?:自体)?(?:の|を)?(?:計算方法|計算式|算出方法|求め方|出し方|計算して|計算したい)/.test(q) &&
    !/何割|何%|下回|足り|割合|支給済み|払う必要|義務は|支払義務|もらえ|必要ですか|二つ|両方|それぞれ|休業手当(?:は|が|も|の対象)/.test(
      q,
    )
  )
    remove('suspension')
  if (topics.has('offamount') && !/何割|下回|足り|達(?:して|する)|割合|支給済み/.test(q)) remove('suspension')
}
