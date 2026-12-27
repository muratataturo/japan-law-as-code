import { asksTariff, rateScope } from './traffic-rate.ts'
// Keep record of the actual words that requested a reference table.
// No road, limit or amount is implied by a match.
export function roadQuestion(text: string) {
  return text.slice(0, 480).normalize('NFKC').toLowerCase().replace(/\s/g, '')
}
const label =
  /(?:最高|制限|法定)?速度(?:の)?(?:超過|違反|オーバー)|スピード(?:の)?(?:違反|出し過ぎ|出しすぎ|超過|オーバー)|(?:速度|スピード)を?出し過ぎ/
const beyond =
  /(?:\d|[〇一二三四五六七八九十百])(?:km(?:\/h)?|キロ(?:メートル)?)(?:も|の|だけ)?(?:以上|未満|程度|くらい)?(?:オーバー|超過|スピード違反|速度違反|速度超過|超えて走|超えたら何点)|(?:制限速度|最高速度|法定速度).{0,14}(?:超え|越え|超過|オーバー)/
const marked =
  /(?:標識(?:の|が)\d+(?:km|キロ)|制限速度|速度制限|最高速度|法定速度|規制速度|制限(?:は|が)?(?:時速)?\d+|(?:\d+|[一二三四五六七八九十百]+)(?:km(?:\/h)?|キロ)制限)/
const unlikely =
  /過積載|積載量|荷物|重量|重さが|体重|燃費|遠回り|キロ(?:グラム|g)|(?:回線|通信|ネット|スマホ)(?:の)?速度|標識を(?:壊|盗|破損|撤去)|(?:速度超過|スピード違反|速度違反|オーバー|キロ超過|km超過)(?:は|じゃ|で|では|を)?(?:し(?:てい|て|たわけでは)|あてはまら)?(?:ません|ありません|ない|なく|いない)|超えたわけではない/
// A trailer weight in one question is not a speed overrun. Use a separate
// speeding sentence only when both the speed and its requested tariff are
// explicit. Retain the full context for shared circumstances or ambiguity.
export function speedClause(text: string) {
  const q = roadQuestion(text)
  if (
    !/(?:総重量|積載量|空車重量)/.test(q) ||
    !/トレーラー?|牽引|けん引|けんいん/.test(q) ||
    /事故|負傷|死傷|追突|危険|飲酒|酒気|無免許|同時|合算|歳|翻訳|海外|外国|未成年|同じ車|この車|そのまま|この場合|その場合|当時|昨年|去年/.test(
      q,
    ) ||
    !rateScope(q)
  )
    return q
  const parts = q.split(/[。!?;]|それと|それから/).filter(Boolean)
  const speeds = parts.filter((p) => label.test(p) || beyond.test(p) || marked.test(p))
  if (
    speeds.length !== 1 ||
    unlikely.test(speeds[0]) ||
    !asksTariff(speeds[0]) ||
    !/(?:普通|大型|二輪|乗用|原付|小型特殊|自動車|車種|自転車)/.test(speeds[0])
  )
    return q
  return speeds[0]
}
export function velocityRequest(text: string) {
  const q = speedClause(text)
  const word = (label.exec(q) ?? beyond.exec(q))?.[0]
  const marker = marked.exec(q)?.[0]
  if (!word && !marker) return undefined
  if (unlikely.test(q) || !rateScope(q)) return undefined
  if (!word) {
    if (!/(?:走|運転|走行|出し|出た|走った|時速|のところ|オーバー|超え|実測|実際の速度)/.test(q))
      return undefined
    if (
      /停止距離|車間距離|追越し|追い越し|進路変更|信号無視|一時不?停止|駐車違反|シートベルト|携帯電話/.test(q)
    )
      return undefined
  }
  if (!asksTariff(q) && !/(?:どうなる|どうなり|どうなっ|超過したら|切符の色|赤切符|違反の扱い)/.test(q))
    return undefined
  return word ?? marker
}
// If a distinct sentence asks about a following distance, do not treat
// the reference speed for that question as a limit or a speed in a ticket.
export function independentGap(text: string, requested: (s: string) => unknown = velocityRequest) {
  if (!/(?:車間(?:距離|時間)?|前車との距離)/.test(text) || !requested(text)) return
  if (/負傷|死傷|事故|追突|あおられ|危険|被害|英訳|翻訳|取締|写真|過失|人身|補償/.test(text)) return
  const parts = text.split(/[。!?！？；;]|それと|それから/).filter(Boolean)
  const distance = parts.filter(
    (p) =>
      /(?:車間(?:距離|時間)?|前車との距離)(?:の|は|を)?(?:目安|何|どれ|どの|必要|保つ|法律)/.test(p) &&
      !asksTariff(p) &&
      !label.test(p) &&
      !beyond.test(p),
  )
  if (distance.length !== 1) return
  const speed = parts.filter((p) => p !== distance[0]).join('。')
  if (!requested(speed)) return
  return { distance: distance[0], speed }
}
export function speedContext(text: string) {
  const q = roadQuestion(text)
  const removed = new Set<string>()
  if (!velocityRequest(q)) return removed
  if (
    !/(?:制限速度|最高速度|法定速度|速度制限)(?:は|が|の)?(?:何|いく[つら]|どれ|自体|教えて|知りた|も知りた)|何(?:キロ|km)まで(?:出|走)|生活道路.*(?:変わ|改正)/.test(
      q,
    )
  )
    removed.add('speedlimit')
  return removed
}
