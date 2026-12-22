// A location named in a question about a manoeuvre is not always a request
// for a second eligibility decision. Keep the motion, sign and action local.
const permit =
  /(?:普通)?自転車(?:の)?歩道通行可|歩道(?:を|が|の)?(?:自転車で)?(?:通行|走行|通る|走る)(?:する)?(?:こと)?(?:が)?(?:可能|できる|可)(?!否)/
const marking =
  /(?:の|という|とある|と書(?:かれた|いてある)|[」』"】]){0,3}(?:道路)?(?:標識|標示)(?:(?:[や・と]|または)(?:道路)?(?:標識|標示))?(?:[（(]図\d+[）)])?(?:が|の|は|も)?(?:あり|ある|あって|あります|設(?:置されてい(?:る|ます)|置済み|けられている)|立ってい(?:る|ます)|見えた|出てい(?:る|ます))/
export function explicitWalkSign(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const claims = [...q.matchAll(new RegExp(permit.source + marking.source, 'g'))]
  return (
    claims.length === 1 &&
    /自転車|チャリ/.test(q) &&
    !/自動二輪|キック|原付|モペッド|原動機|以外|不明|見えな|未確認|仮に|たぶん|おそらく|かどう|わから|分から|なかった|ない|ありません|なくても|あるか|ありま[すし]か|あるのか|あったら|だったら|あるとすれ|見間違|はず|かも|予定|これから|設置前|撤去|と思|設置してほし|故障|補助標識|別の|複数|二つ|2つ|反対側|こちら側/.test(
      q,
    )
  )
}

// A picture may be unnecessary only if the *sole* picture reference names
// the sign itself and the text supplies its meaning and positive presence.
export function describedWalkSign(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const ref = /(?:[上下左右]?(?:図|写真|画像|イラスト))の(?:ような|とおりの)?[「『"【]?/
  return (
    explicitWalkSign(q) &&
    new RegExp(ref.source + permit.source + marking.source).test(q) &&
    !/図|写真|画像|イラスト|添付|この信号|その信号|交差点|横断歩道|進路|矢印|この標識/.test(
      q.replace(ref, ''),
    )
  )
}

export const walkConduct =
  /歩道(?:の|では|上の?|内の?)?(?:右|左|両|中央|どの部分)|車道寄り|車道側|歩道(?:を|では)?(?:好きなように|自由に|どこでも)|歩行者.{0,12}(?:妨げ|よけ|避け|優先|すれ違|ぶつか|通れ)|徐行|一時停止|通行指定部分/

export function presupposedWalk(q: string) {
  return (
    walkConduct.test(q) &&
    /歩道(?:を|が|の)?(?:(?:通行|走行|通る|走る)(?:する)?(?:こと)?(?:が)?(?:可能な|できる|可の)|走れる|通れる)(?:場合|時|とき|場所|区間|歩道)|歩道通行可.{0,16}(?:標識|標示)/.test(
      q,
    ) &&
    !/何歳|何才|年齢|走れるか|通れるか|通行の条件|歩道.{0,8}(?:いい|よい|よろしい|許可|自由に|どこでも)|通行できる(?:か|のか|のは|[?？])/.test(
      q,
    )
  )
}

export const straightAndTurn = /直進.{0,12}(?:右|左)折|(?:右|左)折.{0,12}直進/
export const elapsedAlcohol =
  /(?:飲酒|飲んで|飲んだ|お?酒を飲んで)(?:して|をして|した|後)?(?:から|後|[、,])?(?:約)?(?:何|[0-9一二三四五六七八九十数]+)時間|(?:酒気|アルコール).{0,12}(?:抜け|分解).{0,8}(?:時間|運転)|(?:時間|一晩).{0,14}(?:抜け|分解|酒気が残)/

export function textOnlyRoadGuides(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const out = new Set<string>()
  if (
    !/自転車/.test(q) ||
    /原動機|原付|モペッ?ド|電動バイク|キック|海外|外国|米国|アメリカ|ドイツ|フランス|イギリス|韓国|中国で|設置費|整備|撤去|事故|賠償|違反点数|罰金|修理|管理者|場所を|歴史|とは違|ではない|見えな|不明|わから|分から|同じ標識|どの標識/.test(
      q,
    )
  )
    return out
  if (
    /(?<!用)自転車道(?!路)/.test(q) &&
    /通ら|走行|通行し|どう通|必ず|とは|例外|走る/.test(q) &&
    !/自転車道の(?:距離|幅|長さ|地図|入口|出口)|サイクリングロード|走行距離/.test(q)
  )
    out.add('bike-path-definition')
  if (/歩行者[・と]?自転車専用/.test(q) && /信号/.test(q) && /従|守|どっち|どちら|進行/.test(q))
    out.add('bike-signal')
  if (/(?:普通)?自転車専用通行帯/.test(q) && /通行し|通る|通っ|走[れるっ]|義務|使う/.test(q)) {
    out.add('bike-lane')
    if (/(?:車道|道路)の?右(?:側|端)|右(?:側|端)の(?:自転車)?専用通行帯|逆走/.test(q)) out.add('bike-reverse')
  }
  if (
    /自転車横断帯/.test(q) &&
    /通ら|通行し|使う|進行し|渡る/.test(q) &&
    !/横断帯(?:が|の|は)?(?:な|無)|横断帯以外/.test(q)
  )
    out.add('bike-crossing')
  return out
}
