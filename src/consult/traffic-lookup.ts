import { offenceById } from '../rules/offences.ts'
import { rateScope, asksTariff } from '../router/traffic-rate.ts'
import { vehicleCandidate } from './velocity.ts'
import {
  isVehicle,
  pointEntries,
  rateEntries,
  roadTables,
  type TrafficEntry,
  type VehicleType,
} from '../traffic-grid.ts'

// A match means "this row can be read". It must never supply an offence,
// vehicle or answer to the separate decision engine.
export const maxLookups = 12
export type Restriction = 'minor' | 'licence' | 'drink' | 'injury' | 'combined' | 'other'
export const belts = {
  front: '運転席・助手席',
  express: '後部座席・高速道路',
  street: '後部座席・一般道',
} as const
export type Seat = keyof typeof belts
export const isBelt = (e: TrafficEntry) => e.name === '座席ベルト装着義務違反'
export type TrafficSlot = {
  seat?: Seat
  label: string
  codes: string[]
  exact: boolean
  vehicle?: VehicleType
}
export type TrafficLookup = {
  slots: TrafficSlot[]
  restriction?: Restriction
  criminal: 'only' | 'also' | 'none'
  truncated: boolean
}
const normalize = (s: string) => s.normalize('NFKC').replace(/\s+/gu, '')
const catalog = [...rateEntries, ...pointEntries]
const labels = new Map<string, TrafficEntry[]>()
function index(key: string, e: TrafficEntry) {
  const title = normalize(key)
  if (!title) return
  const matches = labels.get(title) ?? []
  if (!matches.some((x) => x.code === e.code)) matches.push(e)
  labels.set(title, matches)
}
// For identical names return the tariff entry, which already links to
// the correct point row for the chosen vehicle. No fuzzy join of schedules.
for (const e of catalog) index(e.name, e)
for (const e of rateEntries) if (e.police) index(roadTables.police.fines.rows[e.police - 1][0], e)
for (const e of pointEntries) for (const i of e.police) index(roadTables.police.points.rows[i - 1][0], e)
function preferFee(entries: TrafficEntry[]) {
  const fees = entries.filter((e) => 'group' in e)
  return fees.length ? fees : entries
}
const indexByLength = [...labels].sort(([a], [b]) => b.length - a.length)
type Alias = readonly [RegExp, RegExp]
const synonyms: Alias[] = [
  [/(?:進行方向別の?|方向別の?|指定(?:の|された|のある))通行区分違反/g, /^指定通行区分違反$/],
  [/(?:路線)?バス(?:等|など)?の?優先の?通行帯違反/g, /^路線バス等優先通行帯違反$/],
  [/(?:牽引|けん引|けんいん|牽いん)(?:自動車|車)の?本線車道の?通行帯違反/g, /^牽引自動車本線車道通行帯違反$/],
  [/シートベルト|安全ベルト/g, /^座席ベルト/],
  [/チャイルドシート|ジュニアシート/g, /^幼児用補助/],
  [/ノーヘル|ヘルメット(?:着用義務違反|なし|未着用|の違反)/g, /^乗車用ヘルメット/],
  [
    /ライト(?:を|の)?(?:点け|つけ|付け)(?:ず|忘れ|なかっ|て(?:い)?な)|ライト(?:の)?無点灯|ライトなし|灯火をつけず|無灯(?:で|の|$)/g,
    /^無灯火/,
  ],
  [/ハイビーム|減光義務|ライトの減光/g, /^減光/],
  [/泥(?:水)?(?:を)?(?:はね|ハネ|跳ね)|水はね|泥をかけ/g, /^泥はね/],
  [/クラクション|警音器/g, /^警音器/],
  [/初心者マーク|若葉マーク|初心運転者(?:の保護|マーク)/g, /^初心運転者/],
  [/一方通行(?:の|で|を)?(?:逆走|逆行|違反)|進入禁止(?:の|を|に)?(?:違反|進入|入っ|無視)/g, /^通行禁止違反/],
  [/定員(?:オーバー|超過)|乗車定員違反/g, /^定員外乗車/],
  [/急ブレーキ(?:違反|禁止|をかけ|を踏ん|で|の)/g, /^急ブレーキ/],
  [
    /ブレーキ(?:が|の)?(?:壊れ|故障|効かな|不良|整備不良|なし|を付けず)|ノーブレーキ|制動装置不良/g,
    /^(?:自転車制動|自動車等整備不良（制動|軽車両整備不良)/,
  ],
  [/無車検|車検(?:が)?切れ/g, /^無車検/],
  [/自賠責(?:保険)?(?:が|の)?(?:切れ|未加入)|無保険(?:運転|(?=の(?:違反)?点数))/g, /^無保険運行/],
  [/あおり運転|煽り運転|妨害運転/g, /^妨害運転/],
  [/駐車違反|放置駐車|駐停車違反|駐禁|駐車禁止違反/g, /^(?:放置駐車|駐停車)違反（.*高齢/],
  [/整備不良/g, /^(?:自転車制動|自動車等整備不良|軽車両整備不良)/],
  [/過積載|重量超過/g, /^積載物重量/],
  [/並走禁止|(?<=自転車(?:の|で)?)並進|横並びで走/g, /^並進禁止/],
  [/安全不確認(?:の)?ドア|ドア開け/g, /^安全不確認ドア/],
  [/踏み切り不停止|踏切(?:の)?一時停止違反/g, /^踏切不停止/],
  [/携帯電話使用等/g, /^携帯電話使用等/],
  [/遮断機(?:を)?くぐ/g, /^遮断踏切/],
]
type Hit = { start: number; end: number; exact: boolean; label: string; rows: TrafficEntry[] }
function candidates(q: string) {
  const hits: Hit[] = []
  for (const [term, rows] of indexByLength) {
    let start = -1
    while ((start = q.indexOf(term, start + 1)) !== -1)
      hits.push({ start, end: start + term.length, exact: true, label: term, rows: preferFee(rows) })
  }
  for (const [re, query] of synonyms) {
    for (const m of q.matchAll(re)) {
      const rows = catalog.filter((e) => query.test(e.name))
      // Aliases can cover more than one row, including point-only rows.
      const distinct = rows.filter(
        (e) => 'group' in e || !rows.some((f) => 'group' in f && f.name === e.name),
      )
      if (distinct.length)
        hits.push({ start: m.index, end: m.index + m[0].length, exact: false, label: m[0], rows: distinct })
    }
  }
  // Full compound names own their complete span, including a shorter
  // offence name nested inside them. Denials must consume their span too.
  hits.sort((a, b) => a.start - b.start || Number(b.exact) - Number(a.exact) || b.end - a.end)
  const selected: Hit[] = []
  let end = 0
  for (const h of hits) {
    if (h.start < end) continue
    end = h.end
    selected.push(h)
  }
  return selected
}
function negated(s: string) {
  return /^(?:違反)?[」』)]?(?:(?:について)?(?:は|が|を)?(?:以外|を?除[きくい]|不要|関係な|関係がな|関係ありま|(?:聞|訊)いて(?:い)?な|知りたくな|いらな)|(?:では|じゃ|で)な(?:い|く|かった|し)|ではありま|の話ではな|(?:を)?して(?:い)?な)/.test(
    s,
  )
}
function covered(e: TrafficEntry, ids: readonly string[]) {
  const name = e.name
  if (ids.some((id) => offenceById.get(id)?.rows.some((row) => row.name === name))) return true
  if (ids.includes('sigrate') && name === '信号無視') return true
  if (ids.includes('speedfine') && name.startsWith('速度超過')) return true
  if (ids.includes('phonefine') && name.startsWith('携帯電話使用等')) return true
  return ids.includes('licfine') && /^(?:免許証不携帯|無免許運転|免許条件違反)$/.test(name)
}
function restriction(q: string): Restriction | undefined {
  const driver = q.replace(
    /(?:\d{1,3}|[一二三四五六七八九十]+)(?:歳|才)の?(?:子ども|子供|子|娘|息子|同乗者|乗客|人)(?=を(?:乗せ|載せ)|が同乗)/g,
    '',
  )
  if (
    /(?:^|\D)(?:1[0-5]|[0-9])(?:歳|才)|(?:16|十六)(?:歳|才)未満|(?<![一二三四五六七八九十百〇])(?:十[一二三四五]?|[一二三四五六七八九])(?:歳|才)|中学生|小学生/.test(
      driver,
    )
  )
    return 'minor'
  if (
    /(?:同時|同じ行為|一つの行為|1回の違反|併合|合算|合計|足して|合わせて何点|あわせて何点|まとめて何点)/.test(
      q,
    )
  )
    return 'combined'
  const positive = q.replace(
    /(?:事故|飲酒|酒気帯び|酒酔い|衝突)(?:も|は)?(?:無し|なし|ない|ありません)(?!とあり|かあり|では|とも|とは|じゃ|かどうか)/g,
    '',
  )
  if (/事故|衝突|けが人|怪我人|人身被害|ぶつけ|はねた|ひき逃げ/.test(positive)) return 'injury'
  if (/飲酒|酒気|酒酔|酔っ|酒を飲|アルコール|麻薬/.test(positive)) return 'drink'
  if (/無免許|免停中|免許(?:停止中|取消中|を取っていない|失効)|免許がない/.test(q)) return 'licence'
  if (/特定小型|電動キック|キックボード|原付二種|電動バイク|ミニカー/.test(q)) return 'other'
}
function seatCandidate(q: string): Seat | undefined {
  if (/かもしれ|か不明|ではな|じゃな|どちら|どっち|以外|比較|と後|と前/.test(q)) return
  const rear = /後部(?:座席|席)?|後席|後ろの席/.test(q),
    front = /運転席|助手席|前席|前の席/.test(q)
  if (rear === front) return
  if (front) return 'front'
  const express = /高速(?:道路|自動車国道)?|自動車専用道路/.test(q),
    local = /一般道|下道/.test(q)
  if (express !== local) return express ? 'express' : 'street'
}
function forVehicle(text: string): VehicleType | undefined {
  const value = vehicleCandidate(text)
  if (value && isVehicle(value)) return value
  if (
    /二輪車/.test(text) &&
    !/(?:以外|ではな|じゃな|自転車|原付|軽自動車|大型車|普通車|不明|かも|相手|同乗|家族|友人|トラック)/.test(
      text,
    )
  )
    return 'moto'
}
function withoutLabels(q: string, hits: Hit[]) {
  let cursor = 0,
    result = ''
  for (const h of hits) {
    result += q.slice(cursor, h.start) + '■'.repeat(h.end - h.start)
    cursor = h.end
  }
  return result + q.slice(cursor)
}
function vehicles(q: string, hits: Hit[]) {
  const masked = withoutLabels(q, hits)
  const different =
    /別件|別の相談|別の(?:車|人)|相手(?:方|の|は)|(?:家族|夫|妻|父|母|友人|同乗者)(?:の|が|は)/.test(q)
  let recent: VehicleType | undefined
  return hits.map((h, i) => {
    if (different) return
    const segment = masked.slice(i ? hits[i - 1].end : 0, h.start)
    const near = forVehicle(segment.split(/[。?！!]/).at(-1) ?? '')
    if (near) recent = near
    else if (!/^(?:違反)?(?:と|や|、|,|それと|及び|および|・|それから|に加えて)*$/.test(segment))
      recent = undefined
    return hits.length === 1 ? forVehicle(masked) : recent
  })
}
export function trafficLookup(input: string, selected: readonly string[] = []): TrafficLookup | undefined {
  if (!input || input.length > 4000) return
  const q = normalize(input)
  if (!rateScope(q) || !asksTariff(q)) return
  // Frequently used product names (e.g. child seats) and remittance
  // instructions must not be mistaken for requests for a schedule.
  const asksRow =
    /(?:反則金|罰金|違反金)(?:額|の金額|はいくら|は何円|と点数|と違反点数)|何点|基礎点数|違反点数/.test(q)
  if (
    /(?:反則金|点数|罰金)(?:は|が|も)?(?:いりま|要りま|不要|求めて|要らな|結構|聞いて(?:い)?ま|知る必要)/.test(
      q,
    )
  )
    return
  if (/採点|ゲーム|ランキング|楽天|Amazon|法令試験|免許センターの試験/i.test(q)) return
  if (
    !asksRow &&
    /(?:納付|支払|払)(?:う|い|える|えな|する|えま|方法|窓口|期限)|クレジットカード|コンビニ|送金|キャッシュレス|ペイジー/.test(
      q,
    )
  )
    return
  if (
    !asksRow &&
    /買|売|購入|値段|価格|相場|補助金|助成金|交換|レンタル|貸出|修理|見積|工賃|工事費|注文|中古|保険|ポイント|安い|代金|通販|リサイクル|下取り/.test(
      q,
    )
  )
    return
  if (
    /(?:2026|令和(?:8|八))年(?:0?[123]|[一二三])月|改正以前|施行前|昔の|過去の|古い表|自転車保険|罰ゲーム/.test(
      q,
    )
  )
    return
  const hits = candidates(q)
  const chosen = vehicles(q, hits)
  const slots: TrafficSlot[] = []
  const seen = new Set<string>()
  for (const [i, h] of hits.entries()) {
    if (negated(q.slice(h.end))) continue
    if (
      !h.exact &&
      !/義務|違反|禁止|反則|罰(?:金|則)|切符|キップ|きっぷ|減点|点数|何点|無|未着用|(?:し|付け|つけ)(?:て)?(?:い)?な|忘れ|外し|鳴ら|取締|捕ま|警察/.test(
        q,
      )
    )
      continue
    // The registered user's parking charge and use restrictions are handled
    // separately. Never substitute the driver's tariff for those questions.
    if (
      h.rows.some((e) => /^(?:放置駐車|駐停車)違反/.test(e.name)) &&
      (selected.some((id) => /^park(?:amount|day|use|credit|notice)/.test(id)) ||
        /放置違反金|使用制限|車両?の使用者/.test(q)) &&
      !/運転者(?:自身)?(?:が払う|の|側の)(?:反則金|基礎点数)/.test(q)
    )
      continue
    const rows = h.rows.filter((e) => !covered(e, selected))
    if (!rows.length) continue
    const codes = rows.map((e) => e.code),
      vehicle = chosen[i]
    const key = codes.join('/') + ':' + (vehicle ?? '')
    if (seen.has(key)) continue
    seen.add(key)
    const seat = rows.some(isBelt) && hits.length === 1 ? seatCandidate(q) : undefined
    slots.push({
      ...(seat ? { seat } : {}),
      label: h.label,
      codes,
      exact: h.exact,
      ...(vehicle ? { vehicle } : {}),
    })
  }
  if (!slots.length) return
  // The separate criminal fine is not inferred from the amount in the tariff.
  return {
    slots: slots.slice(0, maxLookups),
    truncated: slots.length > maxLookups,
    restriction: restriction(q),
    criminal: !/罰金|罰則|刑事罰/.test(q)
      ? 'none'
      : /(?:反則金|基礎点数|点数|何点|青切符)/.test(q)
        ? 'also'
        : 'only',
  }
}
