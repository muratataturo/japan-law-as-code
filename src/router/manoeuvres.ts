import { offenceRequests } from './offences.ts'
import { velocityRequest } from './velocity.ts'
export const manoeuvreIds = new Set([
  'sigturn',
  'siglane',
  'siground',
  'siglamp',
  'sigscale',
  'lanechange',
  'turnpath',
  'laneassist',
])
export const indicator =
  /ウ[ィイ]ンカ(?:ー|ア)?|う[ぃい]んかー|方向指示[器機]|指示[器機]|方向器|合図|手信号|手[での]サイン/
export const turnWord =
  /右左折|左右折|(?:右|左)折(?!車線|レーン|専用帯|用車線|専用車線|専用レーン)|[右左](?:の方)?(?:に|へ)曲が|転回|[Uuユ]ー?ターン/
export const turnLane = /[右左]折(?:専用|用)?(?:レーン|車線|通行帯)/
export const shiftWord =
  /[進針]路(?:の|を)?(?:変更|変え|変わ|移|かえ)|車線(?:の|を|の間を)?(?:変更|移|替え|変え|変わ|かえ|かわ|また|跨)|レーン(?:を|の)?(?:チェンジ|変更|変え|移|かわ|かえ)|車線[変更]*チェンジ|(?:右|左|隣|となり)(?:側)?の?(?:車線|レーン)(?:に|へ)|[左右](?:に|へ)寄せ|[左右](?:側端|端)?(?:に|へ)寄(?:る|り|せ|っ)/
export const circleWord = /環状交差点|ラウンド[・･]?アバウト/
export const laneMark =
  /(?:黄(?:色|いろ)?い?|オレンジ(?:色)?)(?:の|い|と白の)?(?:実線|線|車線|ライン|区画線|境界線|二重線|センターライン|中央線)|進路変更禁止|車線変更禁止|黄白(?:の|二重)?線|白と黄|黄と白|注意喚起表示/
export const parkingTurn =
  /道路(?:の)?外|路外|(?:駐車場|店舗|お?店|コンビニ|ガソリンスタンド|敷地|車庫|ガレージ|スーパー|自宅)(?:の(?:中|敷地|駐車場|入り?口))?(?:に|へ|の方[にへ]|に向か|まで右折|まで左折)/
export const handSignal =
  /手信号|手(?:で|の|による|でする|を使っ[てた])(?:の)?(?:サイン|合図)|手旗|腕を|どっちの腕|どちらの腕|手のひら|手を(?:伸ば|曲げ|上げ|挙げ)(?=.{0,10}(?:合図|右折|左折|進路変更))/
const tailLamp = /(?<!一時)停止を知らせる灯火|制動灯|ブレーキ(?:灯|ランプ)|後退灯|バック(?:灯|ランプ)/
const signWhen =
  /何秒|なんびょう|何[メmМ]|何キロ手前|何[十百]?(?:メートル|m)|タイミング|何時|いつ|時期|何分前|どれくらい(?:手)?前|何(?:歩|秒)前|3秒|三秒|30(?:m|メートル)|三十メートル|手前から|出す位置|どこ(?:で|から)/
const positioning =
  /どこ.{0,3}(?:寄|よせ|走|通|曲が)|寄(?:せ|る|れ|り|っ)|よ[せる]|どっちの?側|どちらの?側|曲がり方|通り方|徐行|走る位置|通行(?:方法|位置|区分)|[左右]側端|[左右]端|中央|内側|外側|位置取り|走行位置|進入方法|入り方|走り方|どの(?:レーン|車線|通行帯)|指定通行|どっちに入/
export const nonMotor =
  /自転車|チャリ|ママチャリ|原付|原動機付|キックボード|キックスケーター|二輪|バイク|スクーター|軽車両|電動車いす|特定小型|鉄道|飛行機|船舶|フォークリフト|電車|路面電車|路面軌道|路線バス|バス停/
const outside =
  /人身事故|物損事故|過失|損害賠償|慰謝料|弁償|反則金|罰則|罰金|点数|何点|交通違反の取締|取り?締まり|違反切符|訴え|判例|判決|改造|点滅(?:回数|速度|間隔)|車検|整備不良|電球|球切れ|整備基準|故障|壊れ|ハイフラ|[Ll][Ee][Dd]|修理|交換|配線|点かない|つかない|無灯火|部品|点灯しない|つきっぱなし|ハザード|非常点滅|受験|仮免|技能試験|教習所の採点|試験問題|交通整理をする|警察官の手信号|誘導員|野球|ダンス|パソコン|ゲーム|英語|翻訳|外国|海外|アメリカ|米国|イギリス|韓国|ドイツ|フランス|中国の|設置して|新設|規制して|要望/
const normalCar = /乗用車|普通車|マイカー|自家用車|四輪車|(?<!原動機付)自動車|クルマ|車で|車を運転/
const method =
  /徐行|停止(?:する|した|の|や|と|時|を)|停車|止まる|とまる|止める|後退(?!灯)|バック(?:[がにへでしすをのとや時は]|させ|のとき|$)/
const compare =
  /3秒.{0,18}30(?:m|メートル)|30(?:m|メートル).{0,18}3秒|秒と距離|距離と秒|換算|秒速|何秒で|何m進|何メートル進|距離に(?:直|する|した)|秒に(?:直|する|した)/
const speed = /時速|km\/?h|キロ(?:毎時|で|なら|の場合)|毎時|一定の速[度さ]/i
const time = /3秒|三秒|30(?:m|メートル)|三十メートル|何秒|何(?:m|メートル)/i
const stopOnly =
  /何秒間|(?:[0-9]+|三)秒(?:だけ|間だけ)|何回|いつ消|いつまで|いつ止め|消す|消し|戻す|出しっぱなし|出したまま|やめる/
const follower = /前(?:方)?の?(?:車(?!線)|クルマ)|先行車|前走車|前車|後続車|後(?:ろ|方)の?車|後ろにいる/
const obstruct = /妨げ|邪魔|じゃま|妨害|譲|ゆず|入れ(?:て|る|な|ない)|割り?込ま|優先|待つ|進ませ|応じる|拒ん/
const allow =
  /でき|出来|して[もは]?いい|して[もは]?良|して[もは]?よい|大丈夫|だめ|ダメ|侵入|かまわない|違反|禁止|可能|認め|許さ|越え|跨|またい|しても平気|可否|ルール|やって[もは]?いい|規制|できな|急(?:な|に|ブレーキ)|通れ|通行でき/
export function nonMotorDriver(s: string) {
  const driver = s.replace(
    /(?:一般原動機付自転車|一般原付|軽車両|特定小型原付|自転車|路面電車)(?=を追い?[越こ](?!され))/g,
    '前車',
  )
  return nonMotor.test(driver)
}
export function ordinarySignal(s: string) {
  return !nonMotorDriver(s) && !outside.test(s) && !/(?:違反|罰|点数|手続き)(?:が|は)?いくら/.test(s)
}
export function timingOnly(q: string) {
  return stopOnly.test(q) && !/(何秒前|手前|いつから|何m前|出すタイミング)/.test(q)
}

// An explicit second driver may ask about their own manoeuvre after the
// signal of a departing bus. Preserve whole-query exclusions for scope.
export function manoeuvreSubject(q: string) {
  // A fee elsewhere in the message is not a fee for the signal. Only lift
  // a self-contained timing question. Never turn a repair, injury or
  // payment question into instructions for the current driver.
  if (
    (velocityRequest(q) || offenceRequests(q).size) &&
    !/負傷|死傷|事故|追突|あおられ|危険|被害|点滅|故障|英訳|翻訳/.test(q)
  ) {
    const phrases = q.split(/[。!?；;、,]|別件(?:ですが|です)?|それと|それから/)
    const timed = phrases.filter(
      (p) =>
        shiftWord.test(p) &&
        (indicator.test(p) || (indicator.test(q) && /何秒前に(?:出|つけ|付け)/.test(p))) &&
        /(?:合図|方向指示器|ウ[ィイ]ンカー).{0,12}(?:タイミング|何秒前|いつ|何秒|は$)|何秒前に(?:出|つけ|付け)|何秒前.{0,14}(?:合図|方向指示器|ウ[ィイ]ンカー)/.test(
          p,
        ),
    )
    const part = timed[0]
    if (
      timed.length === 1 &&
      part &&
      part !== q &&
      ordinarySignal(part) &&
      (!nonMotorDriver(q) || normalCar.test(part))
    )
      return indicator.test(part) ? part : part + 'の合図'
  }
  if (
    !/(?:路線バス|路面電車|バス停)/.test(q) ||
    outside.test(q) ||
    nonMotorDriver(q.replace(/路線バス|路面電車|バス停/g, ''))
  )
    return q
  const own = q
    .split(/[。?!！？、]/)
    .filter(
      (s) =>
        /^(?:一方|また|続いて|その時|この時|では|あと)?(?:自分|私|自車|こちら)(?:の車|の普通車)?(?:は|が|の|も)/.test(
          s,
        ) &&
        shiftWord.test(s) &&
        ordinarySignal(s),
    )
  return own.length === 1 ? own[0]! : q
}

export function manoeuvreRequests(raw: string) {
  const result = new Map<string, string>()
  const s = manoeuvreSubject(raw.slice(0, 300).normalize('NFKC').replace(/\s/g, ''))
  // Keep exact snippets for the picker and for the order in a multi-topic question.
  if (
    !indicator.test(s) &&
    !turnWord.test(s) &&
    !shiftWord.test(s) &&
    !tailLamp.test(s) &&
    !laneMark.test(s) &&
    !circleWord.test(s) &&
    !turnLane.test(s) &&
    !handSignal.test(s) &&
    !/指定通行区分/.test(s)
  )
    return result
  if (!ordinarySignal(s)) return result
  const q = s.replace(
    /(?:右折|左折|転回|[Uu]ターン|車線変更|進路変更|レーンチェンジ|ウ[ィイ]ンカー|方向指示器|合図)(?:のこと|の話|そのもの|するん|するの)?(?:は聞いていな[いく]|は除いて|ではなく|じゃなく|しないで|は不要|は関係な[いく]|の質問ではな[いく])/g,
    '、',
  )
  const add = (id: string, ...patterns: RegExp[]) => {
    for (const re of patterns) {
      const t = q.match(re)?.[0]
      if (t) {
        result.set(id, t)
        return
      }
    }
  }
  const signal = indicator.test(q)
  if (
    signal &&
    /追い?[越こ]し?(?:車線|レーン|を|[しすせそ]|た|時|で)/.test(q) &&
    !/追い?越され|追い?越してもら|追い?[抜ぬ]|車両の故障|前(?:の車|車)の(?:合図|ウ[ィイ]ンカ)/.test(q) &&
    !timingOnly(q)
  )
    add('siglane', indicator)
  const ring =
    circleWord.test(q) && !/環状交差点(?:の)?(?:設計|設置|工事|導入|歴史|費用|場所|数|信号機)/.test(q)
  const turning = turnWord.test(q)
  const shift =
    shiftWord.test(q) || (turnLane.test(q) && /入|移|変え|寄|変更|また|越え|合図|ウ[ィイ]ンカ/.test(q))
  const actualShift =
    /(?:車線|進路|針路)(?:の|を)?(?:変更|変え|移|替え|変わ|かえ|かわ)|レーンチェンジ|車線をまた|(?:[左右]側?|隣|となり)の?(?:車線|レーン)[にへ]/.test(
      q,
    ) ||
    (turnLane.test(q) && /入|寄|変更|移|合流|越え/.test(q))
  const marking = laneMark.test(q)
  const hardShift = shift && /後続車|後ろ|後方|急ブレーキ|急ハンドル|邪魔|妨げる|急な進路変更/.test(q)
  const assist =
    follower.test(q) &&
    obstruct.test(q) &&
    (shift || turning || /指定通行区分|合図|ウ[ィイ]ンカ/.test(q)) &&
    !/後(?:続車|ろ|方).{0,9}(?:急(?:ブレーキ|ハンドル)|邪魔|迷惑|妨げる).{0,14}(?:進路変更|車線変更)/.test(
      q,
    ) &&
    !/(?:自分|私|こちら)(?:が|の)(?:車線変更|進路変更)|妨害運転|緊急(?:車|自動車)|対向車|歩行者|直進車/.test(
      q,
    )
  const methodOnly = handSignal.test(q) || tailLamp.test(q)
  const lamp =
    (tailLamp.test(q) && /(?:合図|灯火|何を|必要|いつ|何秒|方法|タイミング)/.test(q)) ||
    (signal &&
      method.test(q.replaceAll('一時停止', '')) &&
      (!turning || /(?:徐行|停止|停車|後退|バック)(?:する|するとき|時)?(?:の|での)?合図/.test(q))) ||
    (handSignal.test(q) &&
      (turning || shift || ring || /ウ[ィイ]ンカ|合図|方向指示器|手信号|手でのサイン/.test(q)))
  const asksStart = signWhen.test(q) && !timingOnly(q)
  const forTiming =
    (!assist || asksStart || /合図の時期|ウ[ィイ]ンカ.{0,8}どっち/.test(q)) &&
    !timingOnly(q) &&
    (!methodOnly || asksStart) &&
    (signal ||
      ((turning || shift) &&
        time.test(q) &&
        !/(?:駐車禁止|駐停車|停車禁止|一時停止|横断歩道|停止線|通行禁止|追い?越し禁止|交差点.{0,18}(?:進路|車線)変更.{0,10}(?:禁止|違反|しても)|変更禁止|追い?越し|追い?抜き)/.test(
          q,
        )))
  const scale =
    (!ring || actualShift) &&
    (((signal || actualShift || turning) &&
      (time.test(q) || compare.test(q)) &&
      (compare.test(q) ||
        (speed.test(q) && /何[秒mメ]|距離|どれくらい|どのくらい|何キロ|時間に|秒数|何センチ/.test(q)))) ||
      (/3秒.{0,10}(?:30m|30メートル)|30(?:m|メートル).{0,10}3秒/i.test(q) &&
        /ウ[ィイ]ンカ|合図|車線|右折|左折|進路変更|方向指示器/.test(q)))
  if (scale) add('sigscale', speed, time, compare)
  if (assist) add('laneassist', follower)
  if (lamp && !assist) add('siglamp', handSignal, tailLamp, method)
  if (ring && forTiming) add('siground', circleWord)
  const pureLamp =
    lamp &&
    method.test(q) &&
    !/(?:右折|左折|車線変更|進路変更)(?:の|での)?(?:ウ[ィイ]ンカー|方向指示器|合図)/.test(q)
  if (forTiming && !ring && !pureLamp) {
    if (turning) add('sigturn', turnWord)
    if (
      shift &&
      (actualShift || !turning) &&
      !/(?:車線変更|進路変更)(?:は|を)?(?:せず|しない|しません|なし|無し)/.test(q)
    )
      add('siglane', shiftWord, turnLane)
    if (!turning && !shift && !lamp && /右左折と進路変更|合図の時期を比べる/.test(q)) {
      add('sigturn', indicator)
      add('siglane', indicator)
    }
  }
  const safeMark =
    marking &&
    (shift || turnLane.test(q) || /車両通行帯|車線境界|進路変更禁止|車線変更禁止/.test(q)) &&
    !/駐停?車禁止の黄|黄(?:色|い)?(?:の)?縁石/.test(q)
  const laneQuestion =
    actualShift &&
    (!signal || /して[もは]?いい|出来る|できる|可否|許され|禁止|急ブレーキ|させる|条件|ルール|注意点/.test(q))
  if (
    !ring &&
    (!assist || safeMark) &&
    (safeMark ||
      (laneQuestion &&
        (allow.test(q) ||
          /後ろから|後続車が|後方の|右折車線に入|必要なこと|注意点|してはいけない/.test(q)))) &&
    (!hardShift || safeMark || /車線変更|おそれ|恐れ|可能性|急な減速|させる|義務|工事|車両通行帯/.test(q)) &&
    !/(?:だけ|のみ)(?:を)?追い?越|(?:追い?越|追い?抜).{0,9}(?:して(?:も)?いい|できる|禁止|駄目|違反|可否)/.test(
      q,
    )
  )
    add('lanechange', laneMark, shiftWord, turnLane)
  const arrow =
    /指定通行区分|進行方向別(?:の)?通行区分|車両通行帯の指定|通行区分|[右左]折専用(?:車線|レーン)/.test(q)
  const lot =
    parkingTurn.test(q) && turning && !/(?:駐車場|車庫|敷地|駐車場の出口|道路外)(?:を出|から)(?!入)/.test(q)
  const detailed =
    lot ||
    arrow ||
    (normalCar.test(q) && /どっちの?側|どちらの?側|右端か|左端か|中央か/.test(q)) ||
    /一方通行|対面通行|相互通行|[左右]折(?:する|時|の)?(?:際|時)?の?(?:直前|手前)の?(?:通行)?位置/.test(q)
  const pathQuestion =
    positioning.test(q) ||
    /(?:どの辺|どのあたり|どう通|どう入|どこに|どちらに|どのように)(?:進|寄|よ|曲|入|通|走)|どこを走|どうやって曲が|徐行が必要|徐行義務/.test(
      q,
    )
  if (
    !assist &&
    !/譲る|優先|直進車|右折禁止|左折禁止|通行禁止|進入禁止|信号の?色|歩行者|横断歩道|右折できる|左折できる|直進できる|直進していい/.test(
      q,
    ) &&
    ((ring &&
      /(?:走り方|入り方|通り方|進入方法|通行方法|寄せ|位置|どこを|時計回り)|(?:進入|入る).{0,12}(?:合図|ウ[ィイ]ンカ).{0,15}徐行/.test(
        q,
      )) ||
      (!ring &&
        ((turning &&
          (pathQuestion || (arrow && !signal)) &&
          (detailed || (/左折|左に曲が/.test(q) && normalCar.test(q)) || (signal && pathQuestion))) ||
          (arrow &&
            !/通行区分.{0,7}戻/.test(q) &&
            /指定通行区分|どこに|どっちに|どの車線|どう走|通行区分/.test(q)))))
  )
    add('turnpath', circleWord, parkingTurn, turnWord, /指定通行区分|通行区分|[右左]折専用(?:車線|レーン)/)
  if (/追い?[越こ]|追い?抜/.test(q)) {
    // Words describing the forward vehicle cannot stand for the driver's
    // own intent or make the distance to a junction a turn-signal question.
    const frontTurn =
      /(?:右折(?:のため|するため)(?:に)?(?:すでに|既に)?(?:道路の)?(?:中央|右側端|右側|右)に(?:既に|すでに)?寄(?:ってい(?:る|ます)|った|り終えた|ろうとしてい(?:る|ます))(?:(?:普通|乗用|軽自動|自動)?車)|(?:前車|前の車|前方の車)(?:が|は)右折(?:のため|するため|しよう)|右折待ちの車)/
    if (
      frontTurn.test(q) &&
      !/(?:こっち|こちら|私は|自分は|自車は|自分も|私も)(?:も)?(?:左折|右折)|左折するとき|私の右折/.test(q)
    ) {
      result.delete('sigturn')
      result.delete('turnpath')
    }
    if (/追い?越し?(?:車線|レーン)/.test(q) && !turning && !ring) result.delete('turnpath')
    if (
      /中央線|センターライン|はみ出し/.test(q) &&
      result.has('siglane') &&
      !/(?:同じ方向|車線の間|境界|進路変更禁止|車線変更禁止|車線変更は|進路変更は|車線変更(?:して|できる)|進路変更(?:して|できる)|車線を変えて|後続車|車線変更と|進路変更と)/.test(
        q,
      )
    )
      result.delete('lanechange')
  }
  return result
}
