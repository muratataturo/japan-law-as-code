import data from '../data/traffic-tables.json' with { type: 'json' }
import summary from '../checks/traffic-tables.json' with { type: 'json' }

export const scheduleRefs = {
  order: 'https://laws.e-gov.go.jp/law/' + data.law.lawId,
  statute: 'https://laws.e-gov.go.jp/law/' + data.act.lawId,
  points: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.html',
  fines: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html',
  bicycle: 'https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html',
  express: 'https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=71',
  entry: 'https://www.qsr.mlit.go.jp/nobeoka/pdf/kousokunotukaikata.pdf#page=1',
  period: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/gyosei16.html',
}
export const tariffVersion = summary
export const roadTables = data
export const rates = data.law.fines.rates
export const vehicleTypes = {
  car: '普通車',
  large: '大型車',
  moto: '二輪車',
  special: '小型特殊車',
  moped: '一般原付',
  bike: '自転車',
}
export const vehicleHint: Record<VehicleType, string> = {
  car: '普通自動車。軽乗用車を含みます。',
  large: '中型・準中型・大型特殊自動車なども含む区分です。',
  moto: '大型・普通自動二輪車。新基準原付は別の区分です。',
  special: '小型特殊自動車。別表第六の「原付等」の欄を読みます。',
  moped: '一般原動機付自転車。排気量だけで二輪車と区別しません。',
  bike: '16歳以上の自転車。軽車両の欄を参照します。自動車免許の点数は付きません。',
}
export type VehicleType = keyof typeof vehicleTypes
export const vehicleCodes = Object.keys(vehicleTypes) as VehicleType[]
export const isVehicle = (s: string): s is VehicleType => Object.hasOwn(vehicleTypes, s)
const col: Record<VehicleType, number> = { large: 1, car: 2, moto: 3, special: 4, moped: 5, bike: 6 }
const parts = (s: string) => s.split(/、|又は/)
const groupLabel = (code: VehicleType) => (col[code] >= 4 ? '原付等' : vehicleTypes[code])
const numerals = '〇一二三四五六七八九'
const kanji = (n: number): string =>
  n < 10
    ? numerals[n]
    : (n >= 20 ? numerals[Math.floor(n / 10)] : '') + '十' + (n % 10 ? numerals[n % 10] : '')
function canon(name: string) {
  return name
    .normalize('NFKC')
    .replace(/\s|[()]/g, '')
    .replace('高速道路', '高速')
    .replace('追いつ', '追い付')
    .replace('しゃ断', '遮断')
    .replace(/違反$/, '')
    .replace(/0\.25/g, '〇・二五')
    .replace(/[0-9]+/g, (n) => kanji(Number(n)))
}
export const isParking = (name: string) => /^(放置駐車|駐停車)違反/.test(name)
const parkingBase = (name: string) => name.replace(/（高齢運転者等専用場所等(?:以外)?）/, '')
// Build the two crosswalks once. A shared official label (red and
// flashing signals) must keep both source rows in order.
function makeIndex(sheet: 'points' | 'fines') {
  const out = new Map<string, number[]>()
  for (const [ordinal, [label]] of data.police[sheet].rows.entries()) {
    const expected =
      sheet === 'points'
        ? label
            .replace('交差点右左折方法違反', '自動車等交差点右左折方法違反')
            .replace(/信号無視(?:赤色等|点滅)$/, '信号無視')
        : label
    const key = canon(expected)
    const rows = out.get(key) ?? []
    rows.push(ordinal + 1)
    out.set(key, rows)
  }
  return out
}
const lookup = { fines: makeIndex('fines'), points: makeIndex('points') }
const officialIndex = (name: string, sheet: 'points' | 'fines') => lookup[sheet].get(canon(name)) ?? []
export const pointEntries = data.law.points.groups.flatMap((g) =>
  g.labels.map((name, k) => ({
    code: 'p' + g.part + '-' + g.row + '-' + (k + 1),
    part: g.part,
    row: g.row,
    name,
    points: g.points,
    police: officialIndex(name, 'points'),
  })),
)
export type PointEntry = (typeof pointEntries)[number]
export const rateEntries = rates.flatMap((group) =>
  group.labels.map((name, k) => ({
    code: 'f' + group.no + '-' + (k + 1),
    name,
    group,
    police: officialIndex(name, 'fines')[0] as number | undefined,
  })),
)
export type RateEntry = (typeof rateEntries)[number]
export const byTariffName = (name: string) => rateEntries.find((e) => e.name === name)
export const byPointName = (name: string) => pointEntries.find((e) => e.name === name)
export const findTrafficEntry = (code: string) =>
  rateEntries.find((i) => i.code === code) ?? pointEntries.find((i) => i.code === code)
export const tariffLink = (entry: RateEntry | PointEntry, vehicle?: VehicleType) =>
  '#laws/traffic/' + entry.code + (vehicle ? '/' + vehicle : '')

// Join the titles of the two legally distinct schedules. The grouping is
// deliberately not one-to-one at the speed and weight boundaries.
function pointName(name: string, vehicle: VehicleType) {
  if (name.startsWith('信号無視')) return '信号無視'
  if (name === '交差点右左折方法違反') return '自動車等交差点右左折方法違反'
  if (isParking(name)) return parkingBase(name)
  if (name.startsWith('速度超過')) {
    if (name.includes('高速') || name.includes('二十五以上'))
      return '速度超過（二十五以上三十（高速四十）未満）'
    if (name === '速度超過（十五以上二十未満）' || name === '速度超過（十五未満）')
      return '速度超過（二十未満）'
  }
  if (name.startsWith('積載物重量制限超過（五割'))
    return name.replace('（', vehicle === 'large' ? '（大型等' : '（普通等')
  return name
}
function publication(e: RateEntry, vehicle: VehicleType) {
  if (e.police !== undefined)
    return {
      set: 'fines' as const,
      ordinal: e.police,
      column: col[vehicle],
      value: data.police.fines.rows[e.police - 1][col[vehicle]],
    }
  if (!isParking(e.name) || ['bike', 'special'].includes(vehicle)) return
  // Only the first four cases are generic parking examples. The other
  // sixteen rows involve permits, timed parking or space markings.
  const i = data.police.parking.rows.slice(0, 4).findIndex((row) => row[3] === parkingBase(e.name))
  if (i < 0) return
  const j = (e.name.includes('以外') ? 4 : 7) + Math.min(3, col[vehicle]) - 1
  return { set: 'parking' as const, ordinal: i + 1, column: j, value: data.police.parking.rows[i][j] }
}
export function tariffAt(entry: RateEntry, vehicle: VehicleType) {
  const type = groupLabel(vehicle)
  const source = entry.group.amounts.find((a) => parts(a.vehicle).includes(type))
  const check = publication(entry, vehicle)
  // An asterisk is not a tariff of zero. Do not extend a group amount
  // to a more specific vehicle the Police table has marked out.
  const excluded = check?.value === '＊' || !source
  // A group figure can still appear in both official tables even for
  // vehicles not allowed to enter a motorway. Keep that as source data.
  const highway = /高速|本線車道|最低速度違反|故障車両表示義務違反/.test(entry.name)
  const restricted = highway && (vehicle === 'bike' || vehicle === 'moped')
  const listed = excluded ? undefined : source.yen
  const yen = restricted ? undefined : listed
  const basic = byPointName(pointName(entry.name, vehicle))
  const score = vehicle === 'bike' || excluded || restricted ? undefined : basic?.points
  const points = score === undefined ? undefined : basic
  const corroborated = check && listed !== undefined ? Number(check.value) * 1000 === listed : false
  return {
    entry,
    vehicle,
    type,
    source,
    check,
    excluded,
    yen,
    listed,
    restricted,
    highway,
    corroborated,
    points,
    score,
  }
}
export type TariffCell = ReturnType<typeof tariffAt>

export type TrafficEntry = PointEntry | RateEntry
const def = (src: string, name: string) => {
  const line = src.split('\n').find((s) => s.startsWith('「' + name + '」とは'))
  return line?.replace(/[一二三四五]$/, '')
}
export function trafficMeaning(e: TrafficEntry) {
  const money = 'group' in e ? def(data.law.fines.notes, e.name) : undefined
  if (money) return { title: '施行令 別表第六 備考', text: money }
  const label = 'group' in e && e.name.startsWith('信号無視') ? '信号無視' : e.name
  const detail = def(data.law.points.notes, label)
  if (detail) return { title: '施行令 別表第二 備考', text: detail }
}
export const vehicleInfo = (v: VehicleType) => def(data.law.fines.notes, groupLabel(v))
const synonyms: [RegExp, string][] = [
  [/車間距離/, '車間 車間距離不保持 前車との距離'],
  [/高速自動車国道等/, '高速道路 自動車専用道路'],
  [/^車間距離不保持/, '一般道路'],
  [/^速度超過/, 'スピード違反 スピード超過 速度違反 速度オーバー'],
  [/^免許証不携帯/, '免許忘れ 免許証を忘れた 不携帯'],
  [/^携帯電話使用/, 'スマホ 携帯 電話 ながら運転'],
  [/^指定場所一時不停止/, '一時停止違反 止まれ 一時停止無視 一時停止しなかった'],
  [/^信号無視/, '信号違反'],
  [/^信号無視（赤色等）/, '赤信号'],
  [/^合図不履行/, 'ウインカー ウィンカー 方向指示器'],
  [/^割込み/, '割り込み'],
  [/^踏切不停止/, '踏み切り 一時停止'],
  [/^交差点右左折|^自動車等交差点右左折/, '右折 左折'],
  [/^追越し/, '追い越し 追越し禁止'],
  [/^追い付かれた/, '追いつかれた側'],
  [/^横断歩行者/, '横断歩道 歩行者妨害'],
  [/^進路変更禁止/, '車線変更禁止'],
  [/^乗合自動車発進/, '路線バス 発進妨害'],
  [/^路面電車/, '市電 都電'],
  [/^座席ベルト/, 'シートベルト'],
  [/^幼児用補助/, 'チャイルドシート'],
  [/^積載物重量/, '過積載'],
  [/^(放置駐車|駐停車)違反/, '駐車違反 駐車禁止'],
  [/^妨害運転/, 'あおり運転 煽り運転'],
  [/^酒気帯び|^酒酔い/, '飲酒運転'],
  [/^警音器/, 'クラクション'],
  [/^安全不確認ドア/, 'ドア開け'],
  [/^自転車制動/, '自転車 ブレーキ'],
  [/^自動車等整備不良（制動/, 'ブレーキ'],
]
function decimal(s: string) {
  return s
    .replaceAll('〇・二五', '0.25')
    .replace(/[一二三四五六七八九]?十[一二三四五六七八九]?|[一二三四五六七八九]/g, (c) => {
      const a = c.split('十')
      return String(
        a.length === 1
          ? numerals.indexOf(c)
          : 10 * (a[0] ? numerals.indexOf(a[0]) : 1) + (a[1] ? numerals.indexOf(a[1]) : 0),
      )
    })
}
const normal = (s: string) =>
  decimal(s.normalize('NFKC'))
    .replace(/[()]/g, '')
    .replaceAll('違反', '')
    .replaceAll('追い越', '追越')
    .replaceAll('追いつ', '追い付')
function index(e: TrafficEntry) {
  return normal(e.name + ' ' + synonyms.flatMap(([re, q]) => (re.test(e.name) ? [q] : [])).join(' '))
}
const searchText = new Map([...rateEntries, ...pointEntries].map((x) => [x.code, index(x)]))
const usual = [
  '車間距離不保持',
  '高速自動車国道等車間距離不保持',
  '指定場所一時不停止等',
  '信号無視（赤色等）',
  '信号無視（点滅）',
  '信号無視',
  '追越し違反',
  '携帯電話使用等（保持）',
  '横断歩行者等妨害等',
  '免許証不携帯',
  '座席ベルト装着義務違反',
]
const rank = (e: TrafficEntry) => {
  const i = usual.indexOf(e.name)
  return i < 0 ? 100 : i
}
export type TrafficMode = 'fines' | 'points'
export function searchTraffic(mode: TrafficMode, term: string): TrafficEntry[] {
  const keys = normal(term.trim()).split(/\s+/).filter(Boolean)
  const all: TrafficEntry[] = mode === 'fines' ? rateEntries : pointEntries
  if (term.trim() && !keys.length) return []
  return all
    .filter((e) => keys.every((k) => searchText.get(e.code)?.includes(k)))
    .sort((a, b) => rank(a) - rank(b))
}
