import { roadQuestion } from './velocity.ts'
import { asksTariff } from './traffic-rate.ts'

export const laneIds = new Set(['buslane', 'arrowlane', 'towlane'])

export const busLaneWord =
  /(?:路線)?バス(?:等|など)?(?:の)?(?:(?:専用|優先)(?:の|車両)?(?:通行帯|レーン|車線|道路)?|レーン)|(?:路線)?バス(?:等)?(?:の)?(?:専用|優先)(?:と|か)(?:専用|優先)/
export const arrowLaneWord =
  /(?:進行方向別|方向別)(?:の)?(?:車両)?通行区分|(?:交差点(?:の)?|進行方向(?:別)?の)?指定通行区分|車線(?:ごと|毎)の(?:進行方向|矢印)|(?:交差点|車線|レーン|路面).{0,9}矢印|(?:左折|右折|直進)(?:専用|用)?(?:の)?(?:レーン|車線|通行帯)/
export const trailerWord = /トレーラ[ーァ]?|被?(?:牽引|けん引|けんいん|牽いん)(?:自動車|車)?/
const freeway =
  /高速(?:自動車国道|道(?:路)?|で|を|の|は|だと|なら|に|走行|上|[?。]|$)|本線(?:車道)?|自動車専用道(?:路)?/
const lane =
  /通行帯|走行(?:する)?車線|車線(?:の指定|の決まり|のルール|の制限|を走|を通)|ど(?:こ|の車線|のレーン|っち|ちら|んな車線)|追い?越(?:し|す|せ|さ|車線)|右側|左端|左側|一番左|通行区分|走る位置|走行位置|走る場所|走行レーン/
const excluded =
  /日本以外|外国の|(?:タイ|香港|米国|英国|アメリカ|オーストラリア|中国|韓国|台湾|フランス|ドイツ|カナダ|ハワイ|イギリス|海外|国外)(?:の|で|に|は|だと)|ゲーム|翻訳|英訳|英語|読み方|動画の作り方|サーキット|レースゲーム|模型|トミカ|ミニカーのおもちゃ|専用道路の建設|鉄道模型|教習所の試験の配点/
const negative =
  /^(?:の件|の話|のこと)?(?:は|については)?(?:じゃな|ではな|でなく|じゃなく|を除く|の話ではなく|聞いていない|除外)/
const inquiry =
  /の?走り方|の?通り方|ルール|通行方法|条件|義務|意味|違い|通って|走って|使って|走れ|通れ|使え|守る|指定(?:された方向)?と(?:違う|異なる)|通る(?:とき|には|必要)|して(?:も)?(?:い[いぃ]|良い|よい|よろしい)|でき(?:る|ます)|入れ(?:る|ます)|入って|どう(?:する|すれば|したら)|してはだめ|違反(?:になる|になり|ですか|でしょうか|なの|か[?。]|かどうか)|従(?:う|わ)|通行(?:は|でき|して)|出る必要|適用|対象車両/
const maneuver =
  /(?:左折|右折|直進)(?:専用|用)?(?:の)?(?:レーン|車線|通行帯)(?:から|を|で|なのに|だが|に入って|のまま|からの|での)(?:そのまま|うっかり|誤って|間違えて)?(?:直進|まっすぐ|真っ直ぐ|左折|右折|[左右]に曲が)/
const position =
  /位置取り|後続車|前(?:の)?車(?:が|は)|譲る必要|進路変更|入れてもら|入り?込|右折の合図|どこを通り|中央に寄|寄せ方|何(?:m|メートル|秒)前|追い?越し?車線を走り続け/
const marker =
  /矢印信号|信号(?:機)?の?(?:青い?)?矢印|信号(?:機)?.{0,5}矢印が点灯|指定方向外進行禁止|方向指示器|看板の矢印/
// These questions describe a different object (a film trailer, the
// dimensions of a sign) or a separate legal claim. The presence of a
// recognisable vehicle is insufficient to start a driving decision.
const notDriving =
  /動画(?:を|の)?編集|映画|予告編|ドラマ|イラスト|アニメ|画像生成|撮り方|撮影方法|塗装費|設置費|工事費|建設費|工賃|料金(?:は|の|が|を)|整備計画|何キロ続|車線の?幅|のサイズ|の寸法|の高さ|の長さ|廃止|なくなったら|過失割合|損害賠償|慰謝料|保険金|請求額|事故(?:の|で|を|[。?]|$)|休憩|駐車場|駐車(?:する|でき|して|違反)|どこで(?:調べ|買う|売る|休む|借り|充電|乗り換え|借りられ)|タイヤ交換/
const denial =
  /(?:直進|左折|右折|通行|走行)(?:は|を)?(?:しなかった|していない|してない|していません|せずに)|(?:入って|走って|通って|曲がって)(?:いない|いません|ない|なかった)/
const hours =
  /何時から|何時まで|規制時間を教え|時間帯を教え|運行時刻|時刻表|停留所の場所|運賃|乗車できる|設置(?:条件|基準|場所)|守らない車を通報|監視カメラ|取り?締まりの場所|どこにある/
const towOnly =
  /けん引免許|牽引免許|けんいん免許|牽引の?資格|免許(?:が|は|の)?必要|何キロ出|速度(?:制限|違反)|最高速度|通行料金|高速料金|車検費用|タイヤ交換|車線数|燃費|故障車を運ぶ費用/
const detour = /車線変更|進路変更|ウ[ィイ]ンカ|合図|黄(?:色|線)|追い?越し?禁止|進路を変更/
const parts = /[。?!;]|それと|それから|別件(?:で)?|もう一つ/
type Row = { id: string; label: string }
function named(s: string) {
  const list: Row[] = []
  if (excluded.test(s) || notDriving.test(s) || denial.test(s)) return list
  function add(id: string, re: RegExp) {
    const match = re.exec(s)
    if (match && !negative.test(s.slice(match.index + match[0].length))) list.push({ id, label: match[0] })
  }
  const ask = inquiry.test(s),
    move = maneuver.test(s)
  const onlyFee = asksTariff(s) && !inquiry.test(s.replace(/(?:反則金|点数|金額|罰金)(?:の|に)?違い/g, ''))
  const bus = busLaneWord.test(s)
  if (
    bus &&
    !onlyFee &&
    (!/優先(?:の)?(?:通行帯|レーン)(?:の)?違反|専用(?:の)?(?:通行帯|レーン)(?:の)?違反/.test(s) || ask) &&
    !hours.test(s) &&
    !/バス(?:等|など)?(?:の)?専用(?:道路|駐車場|乗り場|停留所|信号|出入口|割引|席)|優先席|バス(?:等)?(?:の)?優先(?:発進|乗車|信号)/.test(
      s,
    ) &&
    (!detour.test(s) || ask) &&
    (/レーン|通行帯|車線|専用と(?:バス)?優先|優先と(?:バス)?専用|専用か優先|優先か専用/.test(s) || ask)
  )
    add('buslane', busLaneWord)
  if (
    arrowLaneWord.test(s) &&
    (!marker.test(s) || /進行方向別|指定通行区分|専用(?:レーン|車線)/.test(s)) &&
    (!onlyFee || move) &&
    (!/通行区分(?:の|に)?違反/.test(s) || ask || move) &&
    !hours.test(s) &&
    (move ||
      (!position.test(s) &&
        (!detour.test(s) || ask) &&
        (ask ||
          /進行方向別|専用(?:の)?(?:レーン|車線|通行帯)|指定通行区分(?:とは|の対象|って何|の原則|の例外)|交差点.{0,6}車線の矢印/.test(
            s,
          )))) &&
    !/対向車|渋滞の長さ|信号の色|交差点の形状|信号待ちの列/.test(s)
  )
    add('arrowlane', arrowLaneWord)
  if (
    trailerWord.test(s) &&
    (!/本線車道(?:の)?通行帯(?:の)?違反/.test(s) || ask) &&
    !onlyFee &&
    !hours.test(s) &&
    ((freeway.test(s) && lane.test(s)) ||
      (/けん引車|牽引車|トレーラー|被(?:牽引|けん引)車/.test(s) &&
        /走行(?:車線|レーン)|本線車道通行帯|どの車線を走/.test(s))) &&
    (!towOnly.test(s) || /走る車線|どの車線|通行帯|どこを走/.test(s))
  )
    add('towlane', trailerWord)
  return list
}
// Retain an adjacent fact or follow-up only when it clearly describes
// the same vehicle or lane. Do not join different named manoeuvres.
function segments(q: string) {
  const result: string[] = []
  for (const p of q.split(parts).filter(Boolean)) {
    const prev = result.at(-1)
    if (
      prev &&
      ((trailerWord.test(prev) &&
        !trailerWord.test(p) &&
        freeway.test(p) &&
        lane.test(p) &&
        !named(prev).length) ||
        (arrowLaneWord.test(p) &&
          !arrowLaneWord.test(prev) &&
          /^(?:普通車|大型車|軽自動車|一般原付|特定小型原付|自転車)(?:です|で|の場合|だと)/.test(prev) &&
          !named(prev).length &&
          !/違反|免許|最高速度|追い?越|点数|青切符|反則金|信号|高速|バス|追突|人身/.test(prev)) ||
        (arrowLaneWord.test(prev) &&
          /^(?:自転車|一般原付|普通車|特定小型原付)(?:では|で|も|なら|は|です)$/.test(p)) ||
        (busLaneWord.test(prev) &&
          /^(?:普通車|原付|一般原付|自転車|小型特殊)(?:では|で|も|なら|は|です)$/.test(p)))
    ) {
      result[result.length - 1] = prev + '、' + p
    } else result.push(p)
  }
  return result
}
export function laneRequests(text: string) {
  const q = roadQuestion(text)
  const found = new Map<string, string>()
  for (const p of segments(q)) {
    for (const row of named(p)) found.set(row.id, row.label)
  }
  return found
}
// Decide each rule only from its own clause. The truck in a later fine
// question, or a weight from another trailer, must not set these fields.
export function laneQuestion(text: string, id: string) {
  const q = roadQuestion(text)
  const partsHere = segments(q)
  const selected = partsHere.filter((p) => named(p).some((x) => x.id === id))
  if (selected.length !== 1) return ''
  if (
    id === 'buslane' &&
    /専用と(?:バス)?優先|優先と(?:バス)?専用|優先(?:通行帯|レーン)と(?:バス)?専用|専用(?:通行帯|レーン)と(?:バス)?優先/.test(
      selected[0],
    )
  )
    return ''
  const words = selected[0].split(
    /それに|それから|、(?:別に|一方|あと)|(?:と|や)[、,]?(?=(?:普通車|大型車|自転車|原付|年収|給与|トレーラー|バス優先|バス専用|指定通行区分違反))/,
  )
  const matches = words.filter((p) => named(p).some((x) => x.id === id))
  if (matches.length === 1) return matches[0]
  return selected[0]
}
