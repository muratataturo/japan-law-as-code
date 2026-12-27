import { asksToRing, bellEquipment } from './cycle-practice.ts'
import { walkConduct } from './road-scenes.ts'
import { explainDirection, humanSide } from './traffic-explanation.ts'

// Match a manoeuvre and its setting in the same request. A crossing, a
// bicycle or a siren in the background does not by itself identify a rule.
const subjects: Record<string, RegExp> = {
  walkedge: /歩行者|徒歩|歩く|歩いて|歩けば|歩か|歩ける|歩きます|歩き方/,
  footcross:
    /斜め(?:横断|に(?:道路を)?(?:渡|横断))|斜行|スクランブル交差点|横断禁止|歩行者等横断禁止|車(?:両)?の直(?:前|後)|横断歩道(?:以外|が近|の近|を使わ)|近くに横断歩道/,
  bikestrip: /路側帯/,
  bikefoot: /(?<!横断)歩道(?!橋)|普通自転車通行指定部分/,
  bikepass: /自転車|チャリ|ロードバイク/,
  crossyield: /横断歩道/,
  crossblind: /横断歩道|自転車横断帯/,
  crosspass: /横断歩道|自転車横断帯/,
  unmarked: /横断歩道(?:が|の|は|も)?(?:無い|ない|ありません|設けられていない|無し|なし|なく)|横断歩道外/,
  stopline: /止まれ|とまれ|一時停止|停止線/,
  slowzone: /徐行|見通し(?:の|が)(?:きかない|利かない|悪い)|見とおしのきかない/,
  railstop: /踏(?:み)?切(?:り)?|遮断機/,
  emergency: /救急車|緊急(?:自動車|車両)|消防車|緊急走行(?:中)?の?パトカー/,
  horn: /クラクション|ホーン|警音器|警笛|自転車の?ベル|チャリの?ベル/,
  jamblock: /交差点|停止禁止部分|横断歩道|自転車横断帯/,
  schoolbus: /通学通園バス|通[学園]バス|スクールバス|園バス|幼稚園(?:の送迎)?バス|送迎バス/,
  junction: /交差点|交差道路|十字路|十字路口|左方優先/,
}
export const dutyIds = new Set(Object.keys(subjects))
const bike = /自転車|チャリ|ロードバイク/
const actor = /歩行者|徒歩|歩(?:き|いて|く|行中)|歩く人|人が(?:道路を)?渡/
const noMark = subjects.unmarked
const stopped =
  /(?:路上)?駐車(?:中|した|して|車)|停止(?:中|車|し(?:た|て)|の車)|[止停]ま(?:った|って|る)(?:いる|いた|る)?(?:前の|別の|他の)?(?:車|バス)|停車(?:中|した|して|車)/
// A driver stopping for a pedestrian is not a second vehicle hiding
// the crossing. Keep stopped vehicles and overtaking separate.
const yielding =
  /(?:一時)?停止し(?:て|た)(?=(?:[、,]?(?:歩行者|人(?:が|を)|横断|渡|先に|譲|待|ゆず|通過|確認)|[。!?]|$))/g
export const incidentalPath = /歩道(?:よりも?車道|(?:の|が)ある(?:道路|道)の車道)/
export const onSide = /車道寄り|車道(?:側|がわ)|車道より(?:を|に寄|で|の部分|の場所|の端)|歩道の中央より車道/
export const pushingRule =
  '二輪・三輪の自転車を降りて押して歩く人は、側車付きや他の車両をけん引する場合を除き、歩行者として扱われます。'
export const pushingNotice = pushingRule + 'ここで確認するのは乗車中の一時停止です。'
export function bicycleOnFoot(text: string) {
  const push = /押し歩|押して|手押し|降りて(?:歩|通)|降りてから/.test(text) && bike.test(text)
  const riding =
    /(?:自転車|チャリ)(?:に乗(?:っ|る|り)|を運転|で走|の走行)|乗車中|乗った(?:時|とき|まま)|乗っている/.test(
      text,
    )
  return { push, riding }
}
const over =
  /追い?[越抜ぬこ][しすいせさ]|追い?[越抜]|[抜ぬ](?:く|い|け|き)|側方|(?:脇|わき|横)を(?:通|すり)|前(?:方)?に出/
const jam =
  /渋滞|混雑|詰ま|つまって|ふさぐ|塞ぐ|(?:先|前方|出口).{0,10}(?:空き|空い|進め|動け|出られ|抜けられ)|止ま(?:ってしま|るおそれ)|停止する(?:おそれ|ことに)|停止禁止部分/
const irrelevant =
  /駐車場の?場所|事故|過失|賠償|慰謝料|違反点数|何点|何円|反則金|罰金|罰則|量刑|免許停止|免停|裁判|判例|道路工事の申請|通報先|取締|取り締ま|相談先|窓口|購入|販売|修理|保険料|設置(?:方法|費用|要望|基準)|積雪|除雪|空き状況|地図|時刻表|道案内|どこにある|ルート|の由来|ゲーム|クイズの作成|翻訳/
export const unrelatedRoadUse =
  /録音|撮影|画像|写真|動画|自動運転|支援システム|自動で止|認識技術|検出する|録画|サイレンの音|搬送費|運賃|請求書|費用|価格|料金|交通量|統計|整備計画|予算/
export const outsideCyclePassing =
  /自転車同士|(?<!ロード)(?<!クロス)(?<!マウンテン)バイク(?:で|が|の)|オートバイ|原付|二輪車|キック(?:ボード|スケーター)|対向|すれ違|自転車を押|自転車を降/
export const parkedAtCrossing =
  /(?:横断歩道|自転車横断帯)(?:(?:の)?(?:上|直前|手前)(?:で|に)?|[でに])(?:路上)?(?:駐車|停車|停止)(?:中|している|した|車).{0,8}(?:追い?[抜越]|抜い|抜く|側方|横|脇|わき|前に出)/
const parking = /駐停車|駐車|停車禁止|駐輪|停めて(?:も|いい)|[停止]める場所|何分(?:まで|間)|客待ち|客を降ろ/
const ridingOther =
  /キック(?:ボード|スケーター)|オートバイ|自動二輪|原付|モペット|フル電動|手押し|押し歩|押して|自転車以外/

function asksToStop(q: string, comparing: boolean) {
  if (/交差点/.test(q)) return true
  if (!/標識|標示/.test(q)) return false
  if (comparing) return true
  if (/止まれの意味|語源|何色|止まれに似|標識の値段/.test(q)) return false
  if (ridingOther.test(q) && !/自転車(?:に乗|を運転|で走|の走行)/.test(q)) return false
  // The text displayed on the sign is not itself a request for a decision.
  const rest = q.replace(/[「『]?(?:止まれ|とまれ)[」』]?/g, '')
  return (
    /ところ|場所|運転|に乗|で走|通過|進入|見かけ|あった|標識の前|標識のある|標識(?:が|は)あ/.test(q) &&
    /止ま(?:る|り|ら|った|れ)|停まる|停止する/.test(rest)
  )
}

// Keep each manoeuvre with its own place when a question compares several.
export function dutyClauses(s: string) {
  return s.split(
    /[。!?；;]|(?:と|や)?[、,](?=(?:横断歩道|自転車横断帯|交差点(?:の左|で左|で右)|歩行者に自転車|踏切|救急車|消防車|緊急車両|止まれの標識|通学通園バス|進行中の車|自転車で|自転車は|車で自転車|消火栓|車庫の前|年収|所得税|残業代))/,
  )
}
const actionCues: Record<string, RegExp> = {
  bikepass: /側方通過|右側を通過|横を通|間隔|追い?[抜越]|自転車を抜/,
  crosspass: /走行中|追い?[抜越]|追い?[ぬこ]|抜い|追越|追抜/,
  crossblind: stopped,
  crossyield: /横断歩道(?:で|に|を|は|の)?(?:歩行者|人|渡|近|手前|一時停止)|横断歩道/,
  bikefoot: /車道寄り|指定部分|徐行|歩道のどこ|歩行者の通行/,
}

export function dutyRequests(text: string) {
  const found = new Map<string, string>()
  if (
    !/歩|道|車|側|交|笛|停|踏|坂|バス|チャリ|ベル|標識|クラクション|ホーン|警音|遮断機|横断|優先|見通し|見とおし|徐行|十字|信号/.test(
      text,
    )
  )
    return found
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (/海外|外国の|日本以外|米国|アメリカ|英国|イギリス|韓国|ドイツ|フランス|中国で/.test(s)) return found
  const { push, riding } = bicycleOnFoot(s)
  // Keep a stopped vehicle next to the question about passing it.
  const together = s.replace(
    /((?:横断歩道|自転車横断帯|停止車|停止している車|停車中の車)[^。!?;]{0,43})。(?:その)?(?=(?:横|わき|脇|側方)を(?:通|抜)|追い?[越抜])/g,
    '$1、',
  )
  // Only join a short, otherwise unattached question about the gap to
  // the cyclist explicitly being overtaken, not a gap to another vehicle.
  const spacing = together.replace(
    /(自転車を追い?[越こ][^。!?;]{0,18})[。!?](?=(?:そのときの|横の|安全な)?間隔(?:は|を|が|も))/g,
    '$1、',
  )
  // Keep a rider with a governing condition separated by a comma.
  const connected = spacing.replace(
    /((?:一時停止の?標識|止まれの標識|歩道通行可|歩道を通ることができる)[^。!?;]{0,30}(?:なら|場合は?|場所で(?:も)?|ときは?|と違い))[、,](?=自転車[はもで])/g,
    '$1',
  )
  for (const q of dutyClauses(connected)) {
    if (
      !q ||
      irrelevant.test(q) ||
      unrelatedRoadUse.test(q) ||
      (parking.test(q) && !parkedAtCrossing.test(q))
    )
      continue
    const riderBell = bike.test(q) && !ridingOther.test(q) && q.match(/(?<!デシ)ベル(?!ト|ギー)/)
    const add = (id: string, ok: boolean) => {
      const match =
        ok &&
        (q.match(subjects[id]) ??
          (id === 'walkedge' && /歩道|路側帯|道路|道で/.test(q)
            ? q.match(humanSide)
            : id === 'horn' && riderBell))
      if (match && !found.has(id)) {
        const cue = actionCues[id]
        found.set(id, (cue && q.match(cue)?.[0]) || match[0])
      }
    }
    const cyclist = bike.test(q) && !ridingOther.test(q)
    const walk = actor.test(q) || subjects.walkedge.test(q)
    const angle = /斜め|斜行|スクランブル交差点/.test(q)
    const isUnmarked = noMark.test(q)
    const passing = over.test(q) || /(?:停止|停車)(?:中の|した)車の(?:横|わき|脇)[、,]通(?:る|っ|過)/.test(q)
    const blocked = jam.test(q)
    const carStopped = stopped.test(q.replace(yielding, ''))
    const crossing = subjects.crossblind.test(q)
    add(
      'walkedge',
      !cyclist &&
        !explainDirection(q) &&
        !/自転車|バイク|横断歩道|車椅子|車いす|歩行者天国|歩道橋|マラソン|集団|行列/.test(q) &&
        /歩道|路側帯|道(?:路)?の?(?:右|左|どちら|どっち)|通行位置|右側通行|左側通行/.test(q) &&
        /右|左|端|どこ|どっち|どちら|どの側|通行位置|歩く側|工事|やむを得ず/.test(q),
    )
    add(
      'footcross',
      (angle || walk || /横断禁止/.test(q)) &&
        !cyclist &&
        !/点滅|赤信号|信号(?:が|は)赤/.test(q) &&
        /横断|渡|わたる/.test(q) &&
        !/歩行者を|車で|停ま|停止|優先/.test(q),
    )
    add(
      'bikestrip',
      cyclist && /左|右|禁止標示|歩行者用|通行禁止|妨げ|標示|白線|逆走|条件|どちら|どっち|片側/.test(q),
    )
    add(
      'bikefoot',
      cyclist &&
        !incidentalPath.test(q) &&
        (onSide.test(q) ||
          (walkConduct.test(q) && /通行|通る|走行|自転車で|乗って|自転車[がは]|で走/.test(q)) ||
          /通行指定部分|徐行|歩行者.{0,10}(?:妨げ|よけ|避け|いたら|優先)|一時停止|走る位置|指定部分|時速|速度|何キロ/.test(
            q,
          )) &&
        (!/徐行の意味|徐行とは/.test(q) || /徐行(?:し|が義務|が必要)/.test(q)) &&
        (!/ベル/.test(q) || /徐行|歩行者と(?:すれ違|ぶつか)|歩行者の通行を妨げ/.test(q)) &&
        !/歩道橋|路側帯|ど(?:れ|の|ちら|っち)の?信号|信号(?:機)?.{0,8}(?:従|守|見る)/.test(q),
    )
    add(
      'bikepass',
      cyclist &&
        !crossing &&
        !outsideCyclePassing.test(q) &&
        !/路側帯|歩行者の横|自転車同士|対向|すれ違|逆走|歩道を走/.test(q) &&
        /(?:横|脇|わき|側方|右側|追い?[越抜]|追い?[こぬ]|抜く).{0,19}(?:間隔|通過|速度|時速|距離|通る|安全|離|空け|あけ|メートル|cm|減速)|自転車との?(?:側方)?間隔|(?:車|自動車)で?自転車を追い?[抜越]/.test(
          q,
        ),
    )
    add('unmarked', isUnmarked && /交差点|直近/.test(q) && /歩行者|人が|歩いて|横断中|横断者/.test(q))
    add('crossblind', !isUnmarked && carStopped && passing && !/手前(?:の)?\d/.test(q))
    add(
      'crosspass',
      !isUnmarked &&
        passing &&
        !carStopped &&
        !/(?:横断歩道|自転車横断帯)(?:の|を)?(?:通過(?:した)?後|過ぎ|越え|直後|先)|(?<!一般原動機付)自転車を|軽車両を|(?<!一般)原付を|歩行者を|通り抜け|抜けられ|停止中/.test(
          q,
        ),
    )
    add(
      'crossyield',
      !isUnmarked &&
        !blocked &&
        !angle &&
        !passing &&
        !carStopped &&
        !/車の直|自転車(?:が|に乗|の横断)|(?:赤|青)信号|信号(?:機)?が(?:赤|青)|押しボタン|横断禁止|歩行者(?:は|が)渡れる/.test(
          q,
        ) &&
        /歩行者優先|止ま|停ま|停止|徐行|減速|接近|渡ろう|渡っている|横断中|渡る人|横断者|人が見え/.test(q),
    )
    const rail = subjects.railstop.test(q)
    const emergency = subjects.emergency.test(q)
    const school = subjects.schoolbus.test(q)
    const stopSign = /止まれ|とまれ|一時停止(?:すべき|の?指定|の?標識)/.test(q)
    add(
      'stopline',
      !rail &&
        !(
          /停止(?:線|の標識)|止まれの標識/.test(q) &&
          /塗り?直|引き?直|新設|要望|補修|修繕|設置して|設置の相談/.test(q) &&
          !/どこで止ま|手前で|停止位置|義務|止まれば|止まるべき|止まっても|反則金|罰則/.test(q)
        ) &&
        (!push || riding || /自動車|乗用車|トラック|タクシー/.test(q)) &&
        !/歩道|止まれもない|歩行者を妨げ|止まれ(?:る|れば|ます|ない|ません)|制動(?:距離|性能)/.test(q) &&
        !crossing &&
        !emergency &&
        !school &&
        !/赤点滅|点滅信号|環状交差点/.test(q) &&
        (/停止位置|停止線|どこ|位置|手前|直前|何m|何メートル|標識がない|指定なし/.test(q) ||
          (stopSign && asksToStop(q, push && riding))),
    )
    add(
      'slowzone',
      !school &&
        !crossing &&
        !rail &&
        !/歩道|ベル|警音器|警笛|追い?越|左折|右折/.test(q) &&
        /徐行(?:の?標識|の?指定|(?:義務|すべき|する|しなければ(?:ならない|いけない)|が必要な|が要る|がいる)(?:のは|べき)?場所)|交差点|曲がり角|カーブ|まがり角|まがりかど|上り坂|登り坂|頂上|下り坂|どこで徐行/.test(
          q,
        ) &&
        /徐行|速度|減速|どうす|どう走|止まる/.test(q),
    )
    add(
      'railstop',
      !/開かず|信号(?:機)?の(?:種類|色|構造|仕組み|意味|表示)|止まる時間|渡れない時間|非常ボタン|故障|立ち往生|閉じ込め|動かなく|通行止|工事|警報音の|待ち時間|開かない|追い?越|鉄道会社/.test(
        q,
      ) &&
        /一時停止|止ま|とま|停ま|停止線|進入|入って|入れる|警報|遮断機が|通過|止める|信号|通り方|渡って/.test(
          q,
        ),
    )
    add(
      'emergency',
      !/呼ぶ|呼ん|救急搬送|料金|費用|要請|通報|赤信号を無視|到着時間|サイレンの音量/.test(q) &&
        /譲|ゆず|避け|よけ|寄せ|寄る|寄れば|寄った|接近|近[づず]|来た(?:ら|時|とき|場合)|後ろから|一方通行|一時停止/.test(
          q,
        ),
    )
    add(
      'horn',
      (!bellEquipment.test(q) || asksToRing.test(q)) &&
        !/鳴らない|鳴らさず|鳴らさな|鳴らなかった|玄関|呼び鈴|携帯電話の|スマホの|アプリ|目覚まし|チャイム|車検|交換|取り付け|音量|工事|壊れ|故障|鉄道|列車|駅員|サッカー|審判|登山/.test(
          q,
        ) &&
        /警笛(?:鳴らせ|区間)|鳴ら|ならす|使用|使[うえっ]|合図|違反|禁止|ベルで.{0,8}(?:どかし|退かし|道を[開あ]け)/.test(
          q,
        ),
    )
    add(
      'jamblock',
      blocked &&
        /交差点内|入る|入って|入れる|進入|侵入|青信号|ふさぐ|塞ぐ|横断歩道上|止ま|停止禁止部分|停止する/.test(
          q,
        ),
    )
    add(
      'schoolbus',
      (!/路線バス|バス停/.test(q) ||
        /(?:通学通園|通園|通学|スクール|園)バス(?:の|が乗降中に|が停車中に)(?:横|脇|そば|わき|側方).{0,14}(?:通|徐行|どう|義務)/.test(
          q,
        )) &&
        /側方|そば|近くを通|脇|わき|横を|追い?[越抜]|徐行|通過|安全確認/.test(q),
    )
    add(
      'junction',
      !blocked &&
        !emergency &&
        !crossing &&
        !/環状|右左折|右折|左折|信号待ち|路面電車|優先席|優先道路の定義|歩行者優先|青信号|赤信号/.test(q) &&
        /左方|左から|右から|優先関係|どっちが優先|どちらが優先|誰が優先|交差道路|道幅|道路の幅|車同士|交差する車/.test(
          q,
        ) &&
        /優先|譲|妨害|先に|待つ|止ま|徐行|どうす/.test(q),
    )
  }
  return found
}
