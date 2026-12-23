import { onSide, incidentalPath } from './road-duties.ts'
// A sidewalk may describe a location for a different manoeuvre. Keep
// distinct requests, including "歩道を走れる？ 信号はどちら？".
const cycle = /自転車(?!道の整備)|チャリ|ロードバイク|クロスバイク|サイクリング/
const other =
  /特定小型|原動機付|原付|キック(?:ボード|スケーター)|フル電動|モペッ?ド|オートバイ|自動二輪|電動バイク|ペダル付|自転車以外/
const path = /(?<!横断)歩道(?!橋)/
const park =
  /駐輪(?!場)|駐車(?!場)|(?:止|停|と)め(?:る|て|たい|ても|られ)|置(?:く|いて|きっぱなし)|自転車をお(?:く|いて)|におきっぱなし|放置/
const trafficLights = /信号(?!のない|がない|機のない|機がない)|車両用の?[赤青]|歩行者用の?[赤青]/
const specialLights = /歩行者[・と]?自転車(?:用|専用)|自転車[・と]?歩行者専用|自転車専用信号/
const nightLights = /(?:ヘッド)?ライト|前照灯|無灯火|点灯|灯火/
const streetFurniture =
  /踏切|踏み切り|信号機の?(?:歴史|色|意味|設置|交換|製造|故障|修理|費用|要望|数)|壊れ|取り?付け|設置|事故|弁償|違反点数|罰金|反則金|違反金|免停/
const notParking =
  /止まれ|一時停止|急停止|信号待ち|急ブレーキ|止まる|停まる|撤去|取り?締まり?|苦情|通報|盗難|返還|駐輪場(?:の|を|は|が)|自転車置き場|事故|賠償|移動された|店内|充電|(?<!ブ)ロック|鍵|駐車車両/
export const pathRequest =
  /(?<!横断)歩道(?:上|内)?(?:を|は|に|で|って|の)?(?:通行|走行|走る|通る)?(?:すること|する|こと|し|が|は|を|の)?(?:が|は|も)?(?:可能|でき|可否|ても?いい|ても?よい|許[さ可]|条件|禁止|例外|原則)|(?<!横断)歩道(?:上|内)?(?:を|は|に|で)?(?:走|通)(?:行し)?(?:れ|って|ても)(?:る|ます|ない|も|いい|よい|よろし|大丈夫|だめ|いけ)|(?<!横断)歩道(?:は|を|に)?.{0,7}(?:何歳|何才|通行可)|(?:何歳|何才|年齢制限).{0,16}歩道/
const permission =
  /いい[のか？?]|許可|可能|可否|でき|走れ|通れ|もいい|いいの|よい|ダメ|だめ|禁止|原則|合法|いけない|構わない|かまわない/
const focus = /乗り方|注意点|注意する|気を?つけ|走り方|ルール|どう走|走行方法|通行方法/
const bell = /(?:自転車|チャリ)の?ベル|ベル(?:で|を|は|って|の|鳴)|警音器|クラクション|警笛/
export function bicyclePurposes(text: string) {
  const rider = cycle.test(text) && !other.test(text)
  const lines = text.split(/[。!?;！？]|それと|それから|[、,]また|別件で/)
  const onPath = path.test(text)
  const places = text.split(/[。!?;！？]/).filter((x) => /車道|(?<!横断)歩道|路側帯|駐車場|広場|線路/.test(x))
  // A bare follow-up such as "駐輪もできる？" can refer back to one place.
  const onlySidewalk = places.length === 1 && onPath && !/車道|路側帯|駐車場|広場|線路/.test(places[0])
  let parking = false,
    signal = false,
    light = false,
    sign = false,
    crossing = false,
    attention = false
  let permissionQuestion = false,
    general = false,
    pathScene = false
  for (const q of lines) {
    if (!q) continue
    const sidewalk = path.test(q)
    const hasBell = bell.test(q)
    const bySignal = trafficLights.test(q) || specialLights.test(q)
    const byLamp = nightLights.test(q) && !/信号(?:機)?のライト|街灯を点灯/.test(q)
    const parked =
      (sidewalk || (onlySidewalk && /^駐輪(?:も|は|なら|して|でき)/.test(q))) &&
      park.test(q) &&
      !notParking.test(q)
    const noted =
      sidewalk &&
      (focus.test(q) || (onSide.test(q) && !incidentalPath.test(q))) &&
      !bySignal &&
      !parked &&
      !hasBell &&
      !byLamp &&
      !/事故|通学路の整備/.test(q)
    if (
      (parked ||
        (/点字ブロック|視覚障害者誘導用ブロック/.test(q) &&
          /(?:自転車|チャリ)を(?:置|止め|停め|駐輪)|駐輪/.test(q))) &&
      !streetFurniture.test(q) &&
      !notParking.test(q)
    )
      parking = true
    if (
      bySignal &&
      !streetFurniture.test(q) &&
      !/信号(?:機)?が(?:黄|青|赤)色?(?:を表示|の場合|なら)|他者より|他の車より/.test(
        q.replace(/歩行者[・と]?自転車専用.+/, ''),
      ) &&
      (specialLights.test(q) ||
        /(?:車両|自動車|歩行者)(?:の|用)信号|信号(?:機)?(?:は|なら|の)?(?:歩行者|車両|どれ|どっち|どちら)|ど(?:の|ちら|っち)の?信号|信号(?:機)?.{0,14}(?:従|守|どれ|どっち|どちら|選|見る|使う|に合わせ|進む|渡る|優先)/.test(
          q,
        ))
    )
      signal = true
    if (
      byLamp &&
      (!/尾灯|テールライト|反射器|反射材/.test(q) || /前照灯|ヘッドライト/.test(q)) &&
      !/夜景|防犯|交換|明るさの基準|色の規定|充電|取付|点滅だけ|点滅式|前照灯の色|ライトの色|修理|電池|おすすめ|値段|価格/.test(
        q,
      ) &&
      /夜|日没|日の入|薄暮|暗|無灯火|点灯義務|ライト.{0,6}(?:必須|必要|つけ|点け|義務)/.test(q)
    )
      light = true
    if (
      /道路標識|道路標示|交通標識/.test(q) &&
      /従|守|無視|適用|関係ある/.test(q) &&
      !streetFurniture.test(q) &&
      !/逆走|一方通行|一時停止|止まれ|歩道通行|補助標識/.test(q)
    )
      sign = true
    if (
      /(?:一方通行|歩行者用道路|歩行者専用道路)の?標識/.test(q) &&
      /通行|進入|進行|逆走|反対方向|対象/.test(q) &&
      !streetFurniture.test(q) &&
      !/補助標識|自転車を除く/.test(q)
    )
      sign = true
    if (
      (/自転車横断帯/.test(q) ||
        (/横断歩道/.test(q) && /自転車(?:のまま|に乗ったまま|に乗って)|降りて押す/.test(q))) &&
      /走|横断する|横断すべき|通ら|通行|通る|通っ|渡|進行|使|必要|優先|義務/.test(q) &&
      !/自動車|車の運転|車から|車側|車が|対向車|走行中の車|先に行く車|乗用車|駐車|駐停車|先行車|追い?越|追い?抜|手前|何メートル|何m|停車中|設置|停止中|廃止|徒歩|金額|反則金|罰金/.test(
        q,
      )
    )
      crossing = true
    if (noted) attention = true
    if (!sidewalk) continue
    if (
      bySignal ||
      hasBell ||
      byLamp ||
      park.test(q) ||
      noted ||
      /事故|衝突|追突|ひかれ|はねられ|ぶつか|接触|置かれた|落ちている|置いてある|倒れている|放置され/.test(q)
    )
      pathScene = true
    if (
      pathRequest.test(q) &&
      !/駐輪(?:は|が)?可能|停め(?:て)?も|車を止め/.test(q) &&
      (!bySignal || /歩道(?:を|は)?(?:通行でき|走れ|通れ|通っても|走っても|通行の条件)/.test(q))
    )
      permissionQuestion = true
    if (
      !bySignal &&
      !byLamp &&
      !parked &&
      !hasBell &&
      !noted &&
      permission.test(q) &&
      pathRequest.test(q) &&
      !/年齢|[歳才]|標識|車道|例外|条件|ど(?:のような|んな|ういう)(?:場合|とき|時)|危険|工事|がいな|子ども|子供|子乗せ|幼児|違反|取締|事故|通報|罰金|反則/.test(
        q,
      )
    )
      general = true
  }
  return {
    rider,
    parking,
    signal,
    light,
    sign,
    crossing,
    attention,
    permissionQuestion,
    general,
    incidental: onPath && pathScene && !permissionQuestion,
  }
}
