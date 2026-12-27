import { licenceLabel, licenceFineRequest } from './lic-fine.ts'
import { phoneLabel, phoneRequest } from './phone-fine.ts'
import { offenceIds } from '../rules/offences.ts'
import { roadQuestion, velocityRequest, independentGap } from './velocity.ts'
import { asksTariff, rateScope } from './traffic-rate.ts'
export { offenceIds }

// Require both a named offence (or an account of the manoeuvre) and
// interest in the table. A vehicle or a sign on its own doesn't imply a ticket.
const labels: Record<string, RegExp> = {
  sigrate:
    /信号(?:機)?(?:の|を|に)?(?:無視|違反|従わず|従わな|守らず|守らな)|(?:赤|黄色?|点滅)(?:の|色の)?(?:点滅)?信号(?:を|の|で|だが|なのに|をそのまま)?(?:も)?(?:突っ切|通過|突破|進入|止まら|渡っ|無視|違反|突っ込|走り抜け)|信号(?:の|が|で)?(?:赤色?|黄色?|点滅).{0,5}(?:で通|無視|違反|止まら)|(?:赤|黄)(?:色|の)?(?:点滅|点灯)(?:の)?信号.{0,8}(?:違反点|反則金|何点)|赤切符の信号無視/,
  stoprate:
    /(?:指定場所|踏切|踏み切り)?一時(?:不停止|停止(?:の|を|に)?(?:無視|違反|怠|しな|せず|守ら|忘れ|し忘れ))|一旦停止(?:の|を)?(?:無視|違反|しな|忘れ)|(?:止まれ|とまれ)(?:の)?(?:標識|表示|標示|の標識)?(?:で|を|なのに|の|に)?(?:止まら|停まら|無視|違反|一時停止せず|通過|違反点|何点|反則金)|(?:踏み?切り?|踏切)(?:での|の|で|を|に)?(?:不停止|止まら|停まら|停止しな|停止せず|一時停止せず|一時停止は何点|停止違反|確認しな|無視|進入違反)|遮断(?:中の|機.{0,8})?踏み?切り?.{0,6}(?:立ち?入|進入|侵入|横断|通過)|(?:踏み?切り?.{0,6})?(?:遮断機|警報機).{0,12}(?:進入|侵入|立ち?入|渡っ|通過)/,
  gaprate:
    /車間(?:距離)?(?:の|を|が)?(?:不保持|違反|足りな|詰め|つめ|保たな|確保しな|空けな|あけな|不足|とらな|取らな)|車間(?:距離)?(?:の|での|は|が)?(?:罰金|反則金|違反点数|何点)/,
  winkrate:
    /合図(?:の|を)?(?:不履行|制限(?:の|に)?違反|違反|しな|出さな|出し忘|出していな|し忘|怠|しないのに)|(?:ウ[ィイ]?ンカー?|方向指示器)(?:を|の|で|が|の出し)?(?:違反|不履行|出(?:さず|さな|し遅れ|し忘|しわす|しっぱなし|てな|してな|していな|し続け|しません)|消し忘|忘れ|つけな|なし|無し|未使用|不使用|出し過ぎ|遅れ|付けな|上げな)/,
  walkrate:
    /(?:横断|横断中の)?歩行者等?(?:を|の)?(?:妨害|通行妨害|通行を妨げ|優先違反|優先しな|優先せず)|横断歩道(?:上)?(?:の|で)?(?:歩行者(?:に|へ|を)?)?(?:道を)?(?:譲ら|ゆずら|止まらな|停まらな|一時停止しな|一時停止せず|優先しな|通行妨害|妨害)|横断歩道.{0,9}人(?:に|がいるのに|を)(?:譲ら|止まら|優先しな|ゆずら)/,
  passrate:
    /(?:二重)?追い?越し?(?:の|に)?(?:禁止(?:場所|区間)?(?:の)?(?:違反|で追い?越)|違反)|二重追い?越し?|追い?越し?禁止.{0,10}追い?越/,
  cutrate:
    /割り?込み(?:等|(?:の|で|に)?(?:違反|反則金|罰金|何点|点数)|で取られ)|(?:車列|停止列|渋滞(?:の列)?|停止中の車|並んだ車|停車中の列|信号待ちの列)(?:に|の前に|に無理に)割り?込/,
  busrate:
    /(?:乗合自動車|乗り?合い?バス|路線バス|バス)(?:の|が|を)?(?:発進|発車|出発)(?:しようとするのを|するのを|を|の)?(?:妨害|妨げ|阻害|邪魔)/,
  tramrate:
    /(?:路面電車|市電)(?:の)?(?:後方|後ろ)(?:で|の)?(?:不停止|一時不停止|停止しな|一時停止しな|止まらな|停まらな|停止せず|通過)/,
  giverate:
    /追い?[付つ]かれた(?:時の|ときの|場合の|際の|側の?)?(?:車両|車|運転者|ドライバー)?(?:の)?義務(?:に|の|を)?(?:違反|怠っ)|追い?越される側の(?:加速|義務)違反/,
  lanerate:
    /(?:進路|車線|レーン)(?:の)?変更(?:の)?(?:禁止(?:区間|場所)?)?(?:の|に)?違反|(?:車線|進路)変更禁止.{0,9}(?:車線|進路)(?:を)?変更/,
  saferate: /安全運転(?:の)?義務(?:を|に|の)?(?:違反|怠|果たさ|守ら)/,
  arrowrate:
    /(?:右折|左折)専用(?:の)?(?:車線|レーン|通行帯)(?:で|を|から)(?:うっかり|そのまま|間違えて)?(?:直進|まっすぐ)(?!(?:しな|せず|していな|をやめ))|直進専用(?:の)?(?:車線|レーン|通行帯)から[左右]折|(?:交差点の?)?指定(?:の|された|のある)?通行区分(?:を|に|の)?違反|(?:交差点の?)?(?:進行方向別|方向別)(?:の)?通行区分(?:を|に|の)?違反/,
  priorityrate:
    /(?:路線)?バス(?:等|など)?(?:の)?優先(?:の)?(?:通行帯|レーン)(?:(?:を|に|の)?違反|のルールと、?(?:その)?違反時)/,
  towrate: /(?:牽引|けん引|けんいん|牽いん)(?:自動車|車)(?:の)?本線車道(?:の)?通行帯(?:を|に|の)?違反/,
  sectionrate: /(?<!指定|指定の|指定された|指定のある|方向別|方向別の)通行区分(?:を|に|の)?違反/,
  bandrate:
    /(?:路線)?バス(?:等|など)?の?専用の?(?:通行帯|レーン)(?:を|に|の)?違反|(?<!優先|優先の|本線車道|本線車道の|専用|専用の)通行帯(?:を|に|の)?違反/,
}

const negative =
  /^(?:等)?(?:は|を|が|に)?(?:ではなく|ではない|じゃなく|じゃない|でなければ|しなかった|はしていない|していません|していない|がない|をしていない|をしてない|以外|なんてしてない|しないとき|しない場合|せずに停止)/
const queryParts = /[。?!；;]|それと|それから|あとは|もう一つ/
const amount = (q: string) => asksTariff(q) || /違反点|なんてん|何てん|いくら取|何ポイント|何万円/.test(q)
const unrelated =
  /(?:食事|行列|学校|レジ|列車|電車待ち|行進|コンサート|チケット|チケット代|システム|プログラム|パソコン|cpu|ネット|メール|通信|動画|演奏|レジ待ち|配点).{0,10}(?:割り?込|信号|点数)|割り?込み.{0,7}(?:処理|プログラム)|点数配分|ぐらいの価値|(?:青|赤)切符(?:と|の)?(?:違い|色|手続)|免許(?:の)?残り|自分の持ち点|スコア|修理代|先月の反則金を支払/
const overlaps: Record<string, string[]> = {
  sigrate: ['lightphase', 'stopline', 'stoptype', 'siglamp'],
  stoprate: ['stopline', 'stoptype', 'railstop', 'lightphase'],
  gaprate: ['followgap', 'highgap'],
  winkrate: ['siglamp', 'siglane', 'sigturn', 'siground', 'sigscale'],
  walkrate: ['crossyield', 'crossblind', 'footcross', 'unmarked', 'stopline', 'stoptype'],
  passrate: ['passzone', 'passside', 'passkind', 'passdouble', 'passcentre', 'crosspass', 'railstop'],
  cutrate: ['passcut', 'jamblock'],
  busrate: ['busstart', 'schoolbus'],
  tramrate: ['tramstop', 'stoptype', 'stopline'],
  giverate: ['yieldpass', 'passgain'],
  lanerate: ['lanechange', 'siglane'],
  saferate: [],
  arrowrate: ['arrowlane', 'laneassist', 'turnpath'],
  priorityrate: ['buslane'],
  towrate: ['towlane'],
  sectionrate: [],
  bandrate: ['laneassist'],
}
export function offenceRequests(text: string) {
  const q = roadQuestion(text)
  const found = new Map<string, string>()
  if (!amount(q) || !rateScope(q) || unrelated.test(q)) return found
  // One sentence can list several violations. A separate question about a
  // legal duty doesn't acquire the other sentence's request for an amount.
  const parts = q.split(queryParts).filter(Boolean)
  for (const [index, p] of parts.entries()) {
    const tail = parts[index + 1] ?? ''
    const follow =
      /^(?:合わせて|あわせて|その場合|両方で|別々に|それぞれ|合計|なお|この場合|普通車|自転車|大型車|通常の(?:1件|違反)?|で|なら|の)?(?:で|なら|の|だと|は|って)?(?:何点|反則金|違反点数|点数|罰金|金額|何円|いくら|何ポイント)/.test(
        tail,
      )
    const also =
      /(?:も|も一緒に|についても)(?:教えて|調べたい|知りたい|お願い|どう|$)/.test(p) &&
      index > 0 &&
      amount(parts[index - 1]) &&
      Object.values(labels).some((re) => re.test(parts[index - 1]))
    const listed =
      /(?:比較して|比べて|どっちが高い)$/.test(p) && amount(tail) && /も含め|も加え|も入れ/.test(tail)
    if (!amount(p) && !follow && !also && !listed) continue
    for (const [id, pattern] of Object.entries(labels)) {
      const hit = pattern.exec(p)
      if (!hit || negative.test(p.slice(hit.index + hit[0].length))) continue
      if (
        id === 'stoprate' &&
        /(?:市電|路面電車|横断歩道|赤(?:の|色の)?点滅|点滅信号).{0,9}一時(?:不停止|停止)/.test(p) &&
        !/止まれ|踏切|指定場所|標識/.test(p)
      )
        continue
      if (
        id === 'cutrate' &&
        /横入り|割り?込(?:み)?(?:された|まれ)|割り?込まれ|割り?込んできた|あおられ/.test(p)
      )
        continue
      found.set(id, hit[0])
    }
  }
  return found
}
export function separateGap(text: string) {
  return independentGap(text) ?? independentGap(text, (s) => offenceRequests(s).size)
}
const mentionsVehicle =
  /(?<!牽引|けん引|けんいん|牽いん)(?:普通|軽|大型|準?中型)?(?:自動二輪|乗用車|貨物車|トラック|自動車)|(?:普通|軽|大型|準?中型)車|(?:普通|原動機付(?:き)?)?自転車|(?:一般|特定小型|新基準|50cc)?原付|二輪|バイク|オートバイ|(?:電動)?キックボード|ミニカー|小型特殊/
const taggedSpeeder = /速度(?:超過|違反)|スピード違反|(?:キロ|km)(?:オーバー|超過)|制限速度/
function named(id: string, s: string) {
  if (id === 'licfine') return !!licenceLabel(s)
  if (id === 'phonefine') return phoneLabel(s)
  return id === 'speedfine' ? taggedSpeeder.test(s) : labels[id]?.test(s)
}
// Different vehicles, or different roads, may belong to different
// questions. Use a local hint only when its association is unambiguous.
export function tariffSubject(q: string, id: string) {
  if (!licenceLabel(q) && !phoneLabel(q) && !Object.values(labels).some((re) => re.test(q))) return q
  const nextVehicle = new RegExp('と(?=' + mentionsVehicle.source + ')')
  const sentences = q.split(queryParts).filter(Boolean)
  const parts = sentences
    .flatMap((s) => s.split(/[、,]/))
    .flatMap((s) => s.split(nextVehicle))
    .filter(Boolean)
  const matching = parts.filter((p) => named(id, p))
  if (!matching.length) return q
  const others = parts.filter((p) => !matching.includes(p))
  const conflict =
    (id === 'speedfine' || id === 'gaprate') && others.some((p) => /高速|一般道|自動車専用|下道/.test(p))
  const shared =
    parts.filter((p) => mentionsVehicle.test(p)).length === 1 &&
    sentences.some((s) => named(id, s) && mentionsVehicle.test(s))
  if (shared && !conflict) return q
  if (
    conflict ||
    others.some(
      (p) =>
        mentionsVehicle.test(p) &&
        (licenceLabel(p) ||
          phoneLabel(p) ||
          taggedSpeeder.test(p) ||
          Object.values(labels).some((re) => re.test(p))),
    )
  )
    return matching.join('。')
  return q
}
// Keep an explicit question about the licence offence separate from the
// same words used as a circumstance of a different driver or offence.
export function tariffContext(q: string, id: string) {
  if (!licenceFineRequest(q)) return q
  const split = q
    .split(
      /[。?!;、,]|別件|それと|それから|と(?=普通車|大型車|軽自動車|一般原付|二輪車|自転車|(?:車|原付)の|無免許運転|免許条件違反|免許証不携帯|信号無視|速度超過|ながらスマホ)/,
    )
    .filter(Boolean)
  const own = split.filter((p) => named(id, p))
  if (!own.length) return q
  const different = split.filter(
    (p) =>
      !named(id, p) &&
      (id === 'licfine'
        ? phoneLabel(p) || taggedSpeeder.test(p) || Object.values(labels).some((re) => re.test(p))
        : licenceLabel(p)),
  )
  return different.length && !own.some((p) => id !== 'licfine' && licenceLabel(p)) ? own.join('。') : q
}
export function jointCharge(q: string) {
  if (
    !/同時|合計|(?:まとめて|合わせて|あわせて)(?:何点|何円|いくら|の点数|の金額)/.test(q) ||
    /(?:同時|合計)(?:ではな|じゃな)|同時でない/.test(q)
  )
    return false
  const found = offenceRequests(q)
  return (
    found.size + Number(!!velocityRequest(q)) + Number(!!phoneRequest(q)) + Number(!!licenceFineRequest(q)) >
    1
  )
}
export function offenceContext(text: string, found: Map<string, string>) {
  const remove = new Set<string>()
  if (!found.size) return remove
  const q = roadQuestion(text)
  if (
    /いつ(?:まで)?に|どこで|いつ出|何(?:m|メートル|キロ|秒)|していい|してもい|してよい|必要|義務(?:は|も|が|を|について|って|です)|手順|方法|どうしたら|違反になる|違反(?:なの|です)か|違法(?:です|なの)?か|標識の意味|どこから|対象区間|距離の目安|間隔の目安|目安|よいか|どのくらい離|どれだけ離|何の違反|場合は止|停止位置|合図の時期|ルール|どんなとき|禁止場所|禁止され/.test(
      q,
    )
  )
    return remove
  if (
    /(?:青切符|青キップ|青きっぷ)/.test(q) &&
    !/(?:年齢|何歳|何才|対象|いつから|施行|制度|未満|開始|対象者|手続|導入|適用)/.test(q)
  )
    remove.add('blueticket')
  for (const id of found.keys()) for (const k of overlaps[id]) remove.add(k)
  return remove
}
