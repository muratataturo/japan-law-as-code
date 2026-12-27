import { vehicleQuestion } from './cycle-practice.ts'
import { roadQuestion } from './velocity.ts'
import { asksTariff } from './traffic-rate.ts'
export const lightingIds = new Set(['carlamp', 'parklamp', 'lowbeam', 'mudsplash'])
const lamps =
  /無灯火|ヘッドライト|前照灯|車幅灯|番号灯|尾灯|無点灯|(?<!信号|青|赤|黄|警告|誘導|スモール|車内|室内)(?:ライト|灯火|点灯)/
const dim =
  /ハイビーム|ロービーム|上向き(?:の)?(?:まま|ライト|前照灯|ヘッドライト)|(?:ライト|前照灯|ヘッドライト)(?:を|は|の)?(?:下向き|上向き|減光)|減光|走行用前照灯|すれ違い用前照灯|灯火の操作/
const encounter = /対向車|前の車|前車|直後を|すれ違|すれちが|行き違|向かいから車|相手を?(?:まぶし|眩し)/
const stop = /駐停車|駐車(?!場|料金|券|禁止|違反)|停車|路肩|車を(?:止|停|と)め|車を(?:止|停|と)めた/
const parked = /ハザード(?:ランプ)?|駐車灯|非常点滅表示灯/
const splash =
  /泥(?:水)?(?:はね|跳ね|ハネ)|水(?:はね|跳ね|ハネ)|(?:泥|水|泥水|汚水)を?(?:はね|跳ね|ハネ|飛ば|かけ)|泥(?:よけ|除け)器?|(?:水(?:た|溜)まり|ぬかるみ)/
const cycle = /(?<!原動機付)(?<!原動機付き)自転車|チャリ|ロードバイク|電動キック|サイクリング/
const mobile =
  /乗用車|普通車|自動車|軽自動車|トラック|二輪車?|原付|バイク|クルマ|車(?:のライト|のヘッドライト|で|は|を運転)|走行|ドライバー|運転[者中]|高速道路|高速道|一般道/
const timed = /日没|日出|日の出|日の入|夜|日中|昼|薄暮|夕(?:刻|暮|方)|深夜|トンネル|濃霧|霧の中|暗い道|視界/
const want =
  /義務(?!違反)|必要|要る|いるの|必須|いつ|ルール|しなきゃ|ないと(?:ダメ|だめ|いけな)|なくて(?:も)?(?:いい|大丈夫)|どうする|どうすれば|どうしたら|何を|何時|何メートル|何m|つける|付ける|点ける|つけな|点けな|点灯する|違反(?:か|に(?:なる|なり|当たる))|切り替え|下向きに|消す|使い方|使って|気をつけ|大丈夫|十分|それでいい|必要ない|付ければ|注意(?:点|する)|防ぐ|徐行|すべき|しないと|つけなくて|どこから|どんな/
const inadmissible =
  /読み方|読みかた|どう読む|言葉の意味|意味を教え|標語を|作文|詩を|例文|ゲーム|クイズの作|英訳|英語|翻訳|教習所の予約|歌詞|映画|ドラマ|動画編集|歴史|統計|広告|イルミネーション|ライトアップ|光熱費|電気代|電球|スマホ|懐中電灯|自宅|部屋の|自動点灯機能|踏切の警報|電車の|プラモデル|野球|ステージ|キャンプ|写真|ランナー|長靴|シミ抜き|洗濯|釣り|通学路の照明|バレー|懐中|点灯式|コンサート/
const outOfScope =
  /外国|海外|アメリカ|米国|イギリス|韓国|ドイツ|フランス|中国の|サーキット|私有地|屋内|駐車場内|駐車場(?:で|の中)|車検|整備不良|改造|眩しさの?対策|新車|色温度|ルーメン(?:を|から)|調整の仕方|交換|故障の直し方|直し方|費用|コスト|工賃|修理|やり方|故障した|壊れ|事故(?:に遭|を起|の責任|の過失)|コーティング|製品|スニーカー|シューズ|ズボン|靴の|靴に|服の|服に|衣服|洋服|傘の|洗車|フロアマット|照明(?:の|を)点灯(?:の仕方|する人|する装置)|(?:ライト|前照灯)(?:を|の)?点灯(?:の方法|する方法|する手順)|(?:ライト|灯火)(?:の)?点灯の仕方|販売|価格|買いたい|おすすめ|オススメ|ランキング|取付|取り付け|保険(?:金|で|会社)|賠償|過失割合|示談|慰謝料|弁償|クリーニング|通報|苦情|ナンバー照会|課税|取締りの場所|信号待ちの合図|サンキュー|お礼|サンキューハザード|渋滞最後尾/
const skip =
  /^(?:の話|について|は|のこと|の質問)?(?:はいらな|いらな|は不要|じゃな|ではな|を除|は除|は聞いて|はいいから|以外|の話ではな|は関係な)/
function inspect(s: string) {
  const found = new Map<string, string>()
  if (inadmissible.test(s) || outOfScope.test(s) || (asksTariff(s) && !want.test(s))) return found
  function add(id: string, word: RegExp) {
    const match = word.exec(s)
    if (match && !skip.test(s.slice(match.index + match[0].length))) found.set(id, match[0])
  }
  if (
    splash.test(s) &&
    (want.test(s) ||
      /運転|歩行者|通行人|人に|通行|迷惑|かかった|防止|対策|注意|(?:汚水|水|泥)を(?:はね|跳ね|飛ばさ|かけ)ないようにする方法/.test(
        s,
      )) &&
    !/水(?:た|溜)まり(?:を|に|の)?(?:避け|よけ|落と|映|反射|深さ|できる原因)|水はねの音|泥よけのサイズ|自転車の泥除け(?:の|を)?外/.test(
      s,
    )
  )
    add('mudsplash', splash)
  if (cycle.test(s)) return found
  const light = lamps.test(s),
    beam =
      dim.test(s) ||
      (light && encounter.test(s) && /まぶし|眩し|下向き|減光|切り替え|消す|消さ|義務|操作/.test(s))
  const parkedHere = ((parked.test(s) || light) && stop.test(s)) || (/駐車灯/.test(s) && timed.test(s))
  if (
    parkedHere &&
    !/運転中|駐車位置|停車位置|渋滞の最後尾|合図の方法|パーキングメーター|駐車可否|停車できる場所/.test(s) &&
    (want.test(s) || timed.test(s) || /灯火|ハザード|非常点滅表示灯|駐車灯/.test(s))
  )
    add('parklamp', parked.test(s) ? parked : lamps)
  if (
    beam &&
    (encounter.test(s) || want.test(s) || timed.test(s) || mobile.test(s)) &&
    !/測定方法|取付位置|故障警告|パッシング|合図に使/.test(s)
  )
    add('lowbeam', dim.test(s) ? dim : lamps)
  const separate =
    /走行(?:中|時)(?:の|に|は|も)?(?:点灯|ライト|灯火)|いつから点灯|点灯義務と|点灯する条件と|走行(?:中|時)と(?:駐|停)/.test(
      s,
    )
  if (
    light &&
    (vehicleQuestion(s) !== 'lamp' ||
      /車の(?:点灯|灯火|ライト|前照灯)|原付|乗用車|トラック|普通車|自動車|軽自動車/.test(s)) &&
    ((!beam && !parkedHere) || separate) &&
    (mobile.test(s) || timed.test(s) || /点灯義務|前照灯|車幅灯|ヘッドライト/.test(s)) &&
    (want.test(s) || timed.test(s) || /点灯義務|車幅灯|前照灯|無灯火(?:運転)?(?:は|って)?違反/.test(s)) &&
    !/(?<!一時)停止(?:を|の)(?:知らせる|合図)|ブレーキ|ウ[ィイ]ンカ|方向指示|赤信号|青信号|黄色信号|信号(?:機|の|が|灯)|踏切警報機|ライトの色|テールライトだけ|点滅させ|パッシング|視力検査|オートライトの設定|点灯方法|尾灯の故障|車内灯|標識の照明/.test(
      s,
    )
  )
    add('carlamp', lamps)
  return found
}
function clauses(q: string) {
  const output: string[] = []
  // A comma often separates a condition from the question it qualifies. Only
  // split it if a new topic starts, or the two sides each name a road action.
  const cue = (s: string) => lamps.test(s) || dim.test(s) || parked.test(s) || splash.test(s)
  const next =
    /^(?:年収|給与|税金|クラクション|警音器|自転車|原付|普通車|車の|車で|高速|一般道|駐停車|駐車|停車|路肩|ハイビーム|対向車|トンネル|水たまり|ぬかるみ|泥はね|無灯火|道路交通法)/
  for (const block of roadQuestion(q).split(/それと|さらに|それから|もう一つ|別件(?:で)?|ついでに|一方、/)) {
    const parts = block
      .replace(/(年収|税金|申告)([^。!?;]{0,28}?)と、(?=夜間|昼間|夜の|昼の|普通車|一般道)/g, '$1$2。')
      .split(/[。?!;]+/)
      .filter(Boolean)
    let current = ''
    for (const p of parts) {
      // A tax amount or another incident is never a condition of a lamp question.
      const unrelated =
        /給与|年収|税金|確定申告|スマホ|携帯電話|警音器|クラクション|車庫法|駐車時間|車間距離|信号無視|横断歩道|シートベルト|バスレーン|一時停止|赤信号|運転免許|合図の時機|どの灯火で/
      // Keep a light meter reading in the same case as the operation it
      // qualifies. A new sentence with its own lamp question starts afresh.
      const rating =
        /ライト|前照灯/.test(current) && /(?:cd|カンデラ)/.test(current) && dim.test(p) && !want.test(current)
      const distinct =
        cue(current) &&
        cue(p) &&
        !rating &&
        !(dim.test(current) && dim.test(p) && !want.test(current) && !timed.test(p))
      if (current && (unrelated.test(current) || unrelated.test(p) || distinct)) {
        output.push(current)
        current = ''
      }
      const pieces = p.split(
        /(?<=[とや、])(?=年収|税金|給与|クラクション|警音器|自転車|原付|普通車|車の|車で|高速|一般道|駐停車|駐車|停車|路肩|ハイビーム|対向車|トンネル|水たまり|ぬかるみ|泥はね|無灯火|道路交通法)/,
      )
      for (const [index, t] of pieces.entries()) {
        const newIssue = /^(?:年収|給与|税金|クラクション|警音器|自転車|道路交通法)/.test(t)
        const sameBeam =
          (rating || dim.test(current)) && dim.test(t) && !/と$/.test(current) && !/^対向車/.test(t)
        const separate =
          cue(current) &&
          cue(t) &&
          !sameBeam &&
          index > 0 &&
          next.test(t) &&
          (/[とや]$/.test(current) || want.test(current) || cycle.test(current) || asksTariff(t))
        if (
          current &&
          (separate ||
            newIssue ||
            (!cue(current) && cue(t) && /年収|給与|自転車|税金|クラクション|警音器/.test(current)))
        ) {
          output.push(current)
          current = ''
        }
        current += (current && index === 0 ? '、' : '') + t
      }
    }
    if (current) output.push(current)
  }
  // Keep the bicycle context across short follow-up sentences. An explicit
  // change to a car or moped starts a separate scope.
  let riding = false
  return output.map((part) => {
    if (cycle.test(part)) riding = true
    else if (/乗用車|普通車|自動車|原付|トラック|バイク|二輪|車で|車の|クルマ|別件/.test(part)) riding = false
    else if (riding && cue(part)) return '自転車の' + part
    return part
  })
}
export function onlyMotorLamps(text: string) {
  const parts = clauses(text)
  return (
    parts.some((s) => ['carlamp', 'parklamp', 'lowbeam'].some((k) => inspect(s).has(k))) &&
    !parts.some((s) => cycle.test(s) && lamps.test(s))
  )
}
export function lightingRequests(text: string) {
  const found = new Map<string, string>()
  for (const p of clauses(text)) for (const [id, word] of inspect(p)) found.set(id, word)
  return found
}
export function lightingClause(text: string, id: string) {
  const parts = clauses(text).filter((p) => inspect(p).has(id))
  if (parts.length !== 1) return ''
  return parts[0]
}
