import type { Facts } from '../engine.ts'
import { cargoIds } from '../router/cargo.ts'
const common = {
  limit: ['上限', '上限だけ', '上限だけ知りたい', '限度', 'いくらまで'],
  check: ['実際に比較', '測定済み', '比べたい', '比較', '実測値', '確認したい'],
}
const ground = {
  car: ['車体', '普通の四輪車', '四輪車', 'トラック'],
  bike: ['側車なしの自動二輪車', '側車なしのバイク'],
  moped: ['原付の積載装置', '原動機付自転車の積載装置'],
  review: ['その他', '側車付き', '自転車'],
}
export const cargoReplies: Record<string, Record<string, string[]>> = {
  'loadlength.vehicle': ground,
  'loadwidth.vehicle': ground,
  'loadheight.vehicle': {
    car: ['通常の四輪車', '通常のトラック'],
    mini: ['軽四輪', '三輪の普通自動車'],
    bike: ['側車なしのバイク', '小型特殊自動車'],
    moped: ['原付', '原動機付自転車'],
    designated: ['指定を確認済み'],
    review: ['その他'],
  },
  'loadmass.vehicle': {
    car: ['車検証あり', '最大積載量の記載あり'],
    bike: ['装置付きの二輪車で側車なし'],
    moped: ['積載装置付きの原付'],
    trailer: ['原付のリヤカー'],
    micro: ['積載装置付きのミニカー'],
    small: ['積載装置付きの小型特殊'],
    review: ['その他', '記載なし'],
  },
  ...Object.fromEntries([...cargoIds].map((k) => [k + '.mode', common])),
}
// Parse using decimal digits. Converting through a binary fraction can move the threshold by one unit.
const units: Record<string, Record<string, number>> = {
  mm: { m: 3, メートル: 3, cm: 1, センチ: 1, センチメートル: 1, mm: 0, ミリ: 0, ミリメートル: 0 },
  g: { t: 6, トン: 6, kg: 3, キログラム: 3, キロ: 3, g: 0, グラム: 0 },
  kg: { t: 3, トン: 3, kg: 0, キロ: 0, キログラム: 0 },
}
export function cargoNumber(raw: string, unit: string) {
  if (!Object.hasOwn(units, unit)) return
  const m = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([a-zぁ-んァ-ヶー]+)?$/i.exec(raw)
  if (!m) return
  const kind = m[3]?.toLowerCase() ?? unit
  if (!Object.hasOwn(units[unit], kind)) return
  const digits = units[unit][kind],
    decimals = (m[2] ?? '').replace(/0+$/, '')
  if (decimals.length > digits) return
  const integer = Number(m[1].replaceAll(',', '') + decimals.padEnd(digits, '0'))
  if (Number.isSafeInteger(integer)) return integer
}
const size = String.raw`(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(センチメートル|ミリメートル|メートル|センチ|ミリ|mm|cm|m|キログラム|グラム|キロ|トン|kg|g|t)(?![a-zA-Z/毎]|程度|ほど|以上|以下|弱|強|未満|超|くらい|から|までの間|ぐらい|ではな|じゃな|でなく|や|か\d)`
function read(q: string, labels: string, unit: string) {
  const pattern = new RegExp('(?:' + labels + ')(?:は|で|が|:|に|=|の)?' + size, 'gi')
  const values = [...q.matchAll(pattern)]
  if (values.length !== 1) return
  const [match] = values
  // A quantity per item, one of two alternatives or part of a range is not a confirmed total.
  const tail = q.slice(match.index + match[0].length)
  if (
    !/^(?:$|[。?!、,;]|です(?!か|よね)|で(?!は|す)|なら|の(?:場合|車両|トラック|車体|自動車|荷物|時)|ずつ(?:はみ出|出[るて])|はみ出|出て|に積|になり|あります(?!か)|と(?:年収|車幅|長さ|幅|高さ|重さ|荷物|車体|全長|税金|後ろ?|左|右|前))/.test(
      tail,
    )
  )
    return
  return cargoNumber(match[1] + match[2], unit)
}
const measurements = ['extent', 'first', 'second', 'height', 'weight']
export function discardedCargo(id: string, facts: Facts, key: string, changed: boolean) {
  if (!cargoIds.has(id)) return []
  const discard = new Set<string>()
  if (key === 'mode' && facts.mode === 'limit') for (const k of measurements) discard.add(k)
  if (key === 'vehicle') {
    if (facts.vehicle !== 'car') discard.add('capacity')
    if (facts.vehicle !== 'designated') discard.add('designated')
    // Dimensions relative to a car body cannot be reused for a different loading platform.
    if (changed) for (const k of ['base', 'first', 'second', 'bed']) discard.add(k)
  }
  return [...discard].filter((k) => Object.hasOwn(facts, k))
}
export function cargoFacts(id: string, text: string): Facts | undefined {
  if (!cargoIds.has(id)) return
  const raw = text.normalize('NFKC')
  const q = raw.replace(/\s/g, '')
  if (
    /\d\s+\d/.test(raw) ||
    /[-~〜]|くらい|程度|およそ|ほぼ|[約概]|ぐらい|分から|計測中|どちら|測っていな|不確か|ではな|でなく|じゃな|(?<!車体)または|いずれ|おそらく|未確認|[0-9](?:mm|cm|m|kg|g|t)(?:以上|以下|から|未満|弱|強)|[0-9]台|別の車|それぞれの車/.test(
      q,
    )
  )
    return {}
  const f: Facts = {}
  const value = (key: string, labels: string, unit = 'mm') => {
    const n = read(q, labels, unit)
    if (n !== undefined) f[key] = n
  }
  if (id === 'loadmass') {
    value('capacity', '車検証などの最大積載重量|最大積載重量|最大積載量|車検証の積載量', 'kg')
    value(
      'weight',
      '載せる荷物の合計重量|荷物(?:自体|全体)?の(?:合計重量|重さ|重量)|積載物(?:全体)?の(?:重さ|重量)|(?:載せる)?荷物|積荷|貨物の重量',
      'g',
    )
  } else if (id === 'loadheight') {
    value(
      'bed',
      '地面から積載面までの高さ|荷台(?:まで|の床面)?の高さ|積載面(?:まで)?の高さ|地面から荷台まで|荷台の地上高',
    )
    value('height', '荷物自体の高さ|荷物の高さ|積載物の高さ|貨物の高さ|積荷の高さ')
    value('designated', '公安委員会が定めた高さ|確認した指定の高さ')
  } else {
    const wide = id === 'loadwidth',
      dim = wide ? '幅' : '長さ'
    value(
      'base',
      '車体または装置の' +
        dim +
        '|(?:自動車|車体|積載装置|乗車装置|トラック|車)の' +
        dim +
        '|' +
        (wide ? '車幅|車体幅' : '車体の全長|車の全長|車長|トラックの全長'),
    )
    value(
      'extent',
      '(?:荷物|積載物|貨物|積荷)(?:全体|自体)?の' + dim + (wide ? '|荷物の横幅' : '|荷物の全長'),
    )
    value(
      'first',
      wide ? '左(?:側)?(?:へのはみ出し|のはみ出し|へ|に)?' : '前(?:方|側)?(?:へのはみ出し|のはみ出し|へ|に)?',
    )
    value(
      'second',
      wide
        ? '右(?:側)?(?:へのはみ出し|のはみ出し|へ|に)?'
        : '(?:後ろ|後方|後)(?:へのはみ出し|のはみ出し|へ|に)?',
    )
  }
  if (
    /(?:トラック|四輪車|普通車|乗用車|軽自動車|軽トラ|軽四輪)/.test(q) &&
    !/バイク|二輪|原付|側車|牽引|リヤカー|自転車|トレーラ/.test(q) &&
    ['loadlength', 'loadwidth'].includes(id)
  )
    f.vehicle = 'car'
  const only = /上限だけ|限度だけ|上限のみ/.test(q)
  const compare = /実際の荷物と比べ|実測値と比較/.test(q)
  if (only && !compare) {
    f.mode = 'limit'
    for (const k of measurements) delete f[k]
  }
  if (compare && !only) f.mode = 'check'
  return f
}
