import type { Facts, Rule } from '../engine.ts'
import { lightingClause, lightingIds } from '../router/lighting.ts'
import { centimeters } from './centimeters.ts'
import { garageMetres } from './garage-inputs.ts'
import { quantityWords, smallNumbers } from './numbers.ts'

const other = ['分からない', 'わからない', '不明', '確認できない']
const time = {
  night: ['夜', '夜間', '日没後', '日没時', '深夜', '夜中', '日が暮れた後'],
  dark: [
    '昼間で暗い',
    '昼間の暗い場所',
    '昼の暗いトンネル',
    '昼間の暗い濃霧',
    '昼間で暗いです',
    '昼の濃霧で暗い',
  ],
  clear: ['明るい昼', '昼間で明るい', '昼間で暗くない', '昼で明るい', '昼間の明るい道'],
  other,
}
const road = {
  street: ['一般道', '一般道路', '高速以外の一般道', '普通の一般道'],
  fast: ['高速道路', '高速自動車国道', '自動車専用道路', '高速', '自専道', '高速道'],
  other,
}
export const lightingReplies: Record<string, Record<string, string[]>> = {
  'carlamp.lightTime': time,
  'parklamp.lightTime': time,
  'lowbeam.lightTime': time,
  'carlamp.lightRoad': road,
  'parklamp.lightRoad': road,
  'lowbeam.lightRoad': road,
  'carlamp.lampTunnel': {
    road: ['トンネルではない', 'トンネルの外', 'トンネル以外', '照明なし', '照明のないトンネル'],
    lit: ['照明あり', '照明のあるトンネル', '照明ありのトンネル', '明るいトンネル'],
    other,
  },
  'carlamp.lampVehicle': {
    car: ['普通車', '自家用車', '乗用車', '普通自動車', '軽自動車', 'けん引なし'],
    pull: ['牽引する側', 'けん引する側', '引く側', '牽引車'],
    drawn: ['牽引される側', 'けん引される側', '引かれる側', '被牽引車'],
    moped: ['原付', '原付バイク', '原動機付自転車'],
    other,
  },
  'parklamp.parkType': {
    car: ['普通車', '自家用車', '自動車', '普通自動車', '乗用車', '軽自動車', '大型車', 'トラック'],
    exempt: ['普通自動二輪車', '大型自動二輪車', '小型特殊', '小型特殊自動車', '普通二輪', '大型二輪'],
    other,
  },
  'parklamp.parkEquip': {
    none: ['消灯', '全部消している', 'どれもなし', '何もつけていない', '点けてない', 'つけていない'],
    hazard: ['ハザード', 'ハザード点灯中', '非常点滅表示灯', '尾灯', '尾灯をつけている'],
    parking: ['適合駐車灯', '基準適合の駐車灯', '基準に適合する駐車灯'],
    other,
  },
  'parklamp.parkPlace': {
    none: ['両方なし', 'どちらもない', 'どちらも満たさない', 'どちらにも該当しない'],
    lit: ['照明で後方50mから明瞭', '照明で後方50メートルから明瞭に見える'],
    sign: ['夜間用停止表示器材を見やすく設置', '適合する警告反射板を見やすく設置'],
    other,
  },
  'lowbeam.beamTraffic': {
    meet: ['すれ違いで妨げるおそれあり', '対向車の妨げになる', '対向車にまぶしい', '行き違いで妨げるおそれ'],
    behind: ['直後で妨げるおそれあり', '直後で前車の妨げ', '前車の直後でまぶしい'],
    none: ['どちらでもない', '他車なし', 'ほかの車がいない'],
    safe: ['妨げるおそれなし', '妨げるおそれはない', '妨げのおそれなし'],
    other,
  },
  'lowbeam.beamKit': {
    high: ['走行用点灯でロービームあり', 'ハイビーム点灯でロービーム装備', 'ハイビーム点灯で前部霧灯あり'],
    basic: ['他の自動車の前照灯', 'それ以外の自動車'],
    moped: ['原付', '原動機付自転車', '原付バイク'],
    trolley: ['トロリーバス'],
    other: [...other, '光度不明', '光度が分からない'],
  },
  'mudsplash.spraySurface': {
    puddle: ['水溜り', '水溜まり', '水たまり'],
    mud: ['ぬかるみ', '泥濘'],
    dry: ['どちらでもない', 'どちらもない', '乾いた道', '乾いた路面'],
    other,
  },
  'mudsplash.sprayWhen': {
    before: ['これから', '通る前', '対策', '走る前', 'これから通る'],
    slowed: ['徐行した', '泥よけを付けた', '徐行すれば十分か', '泥よけをつけた'],
    happened: ['すでにかかった', '人に水がかかった', '歩行者にかかった', 'かけてしまった'],
    other,
  },
}

const imprecise =
  /約|大体|だいたい|およそ|概ね|ほぼ|程度|くらい|ぐらい|前後|ほど|未満|以下|以上|以内|より|超え|不明|わからな|分からな|[〜~±]|[+−-]\d|[か又]ら?\d+(?:m|cm|cd|カンデラ|メートル)まで(?:の間|の範囲)/
const negate =
  /ではなく|じゃなく|でなく|ではなかった|じゃなかった|ではありません|に訂正|と言ったけど|ではない(?:場合|とき)|かもしれ|(?:か|かは|かが|かどうか|かどうかは|かも)(?:不明|微妙|曖昧|わから|分から|判断でき|知ら)|とは(?:言え|いえ|限ら)|ないわけでは|わけではない/
const mps = /前方|視界|見通し|見える距離/
const lightVehicles = /普通(?:乗用)?車|普通自動車|自家用車|軽自動車|乗用車|トラック|大型車/
function one(q: string, options: Record<string, RegExp>) {
  const keys = Object.keys(options).filter((k) => options[k].test(q))
  return keys.length === 1 ? keys[0] : undefined
}
function measured(q: string, key: string) {
  if (imprecise.test(q) || negate.test(q) || /または|もしくは|ないし|又は|[0-9]から[0-9]/.test(q)) return
  const pat =
    key === 'parkWidth'
      ? /(?:道路の幅員|道幅|車道幅員?|車道の幅員?|幅員)(?:は|が|:|=)?([\d.]+(?:センチ(?:メートル)?|cm|メートル|m(?![a-z]))(?:\d+(?:cm|センチ))?)/g
      : key === 'beamCd'
        ? /(?<![\d.,万億〇零一二三四五六七八九十百千])([\d,]+)(?:カンデラ|cd)(?![a-z])/g
        : key === 'lampAhead'
          ? /(?:前方|前方の|前方が|前方は|先までの距離は)([\d.,]+(?:km|m|メートル))(?![a-z])/g
          : /(?:視界|見通し)(?:は|が|:|=)?([\d.,]+(?:km|m|メートル))(?![a-z])/g
  const found = [...q.matchAll(pat)]
  if (found.length !== 1) return
  const raw = found[0][1]
  const end = q.slice(found[0].index! + found[0][0].length)
  if (
    /^(?:から\d|[かとや・、,]\d|[かとや・、,](?:約|およそ)\d|(?:以上|以下|未満|超|くらい|程度)|しか見えないわけではない|ではない|じゃない|でない)/.test(
      end,
    )
  )
    return
  if (key === 'beamCd') {
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw)) return
    return Number(raw.replaceAll(',', ''))
  }
  if (key === 'parkWidth') return centimeters(raw)
  return garageMetres(raw)
}
function spray(q: string) {
  const facts: Facts = {}
  const place = one(q, { puddle: /水(?:た|溜)まり/, mud: /ぬかるみ|泥濘/, dry: /乾いた路面|乾いた道/ })
  if (place && !/避け|よけて|ないところ|ではない|でもない/.test(q)) facts.spraySurface = place
  // 「はねないため」は予防の相談。「はねていない」は過去の否定。
  if (
    /(?:汚水|水|泥)を(?:はね|跳ね|飛ばさ|かけ)ない(?:ため|ようにする)(?:の|に)?(?:対策|方法|注意|どう)/.test(
      q,
    ) &&
    !/既に|すでに|昨日|かかった|はねた|飛ばした|かけた|徐行した|しまった/.test(q)
  ) {
    facts.sprayWhen = 'before'
    return facts
  }
  if (
    /(?:水|泥|汚水)(?:が|を)?(?:飛ば|かけ|はね|かか)(?:してい|して|さ|ってい|てい|て|ら)?(?:ない|ません|なかった|いない|ず)/.test(
      q,
    )
  )
    return facts
  if (
    /かけてしま|人に(?:水|泥|汚水).{0,5}(?:飛ばし|かけ|はねた)|(?:かかった|はねた|飛ばした|かけた|かかりました)/.test(
      q,
    )
  )
    facts.sprayWhen = 'happened'
  else if (/徐行すれば|徐行した|泥よけ.{0,5}(?:だけ|付けた|つけた|あれば|付ければ)|徐行だけ/.test(q))
    facts.sprayWhen = 'slowed'
  else if (/防ぐ|防止|走る前|これから|通る前|対策|徐行(?:は|する|が)?必要|どうすれば/.test(q))
    facts.sprayWhen = 'before'
  return facts
}
function settled(rule: Rule, raw: Facts) {
  const f = { ...raw }
  for (const key of rule.inactive?.(raw) ?? []) delete f[key]
  return f
}
// Restrict mixed Arabic / 万 notation to complete candela measurements.
export function candelaWords(text: string) {
  return text.replace(/[〇零一二三四五六七八九十百千万億\d]+(?=カンデラ|cd)/gi, (raw) => {
    const match = /^([1-9]\d{0,2})万(\d{0,4})$/.exec(raw)
    return match ? String(Number(match[1]) * 10000 + Number(match[2])) : smallNumbers(raw)
  })
}
export function lightingFacts(rule: Rule, text: string): Facts | undefined {
  if (!lightingIds.has(rule.id)) return
  const label = text.normalize('NFKC').toLowerCase().replace(/\s/g, '')
  for (const [key, field] of Object.entries(rule.fields)) {
    if (field.type !== 'integer') continue
    const intro = field.label.normalize('NFKC').replace(/\s/g, '') + 'は'
    if (!label.startsWith(intro)) continue
    const raw = label.slice(intro.length).replace(/です[。.]?$/, '')
    const n =
      field.unit === 'cm'
        ? centimeters(raw)
        : field.unit === 'm'
          ? garageMetres(raw)
          : /^(?:\d{1,7}|\d{1,3}(?:,\d{3}){1,2})cd$/.test(raw)
            ? Number(raw.slice(0, -2).replaceAll(',', ''))
            : undefined
    return n !== undefined && n >= field.min && n <= field.max ? { [key]: n } : {}
  }
  const q = candelaWords(quantityWords(lightingClause(text, rule.id)))
  if (!q || negate.test(q)) return {}
  if (rule.id === 'mudsplash') return settled(rule, spray(q))
  const f: Facts = {}
  const night =
    /(?:夜間|夜中|日没(?:後|時)|日の入り後|日出前|日の出前|夜(?:に|の|は|、|で|道|でも)|深夜)/.test(q)
  const day = /日中|昼間?|日没前|日出後|日の出後|昼の/.test(q)
  const bright = /暗く(?:は)?ない|明るい|明るく(?:て|、|視界)|明るさが十分/.test(q)
  const dark = /暗(?:い|くて|く、|く視界|所|がり)|真っ暗/.test(q)
  if (
    night !== day &&
    !/日没後か|夜か昼|(?:夜間?|日中|昼間?|日没(?:後|前|時)|日(?:の)?出(?:後|前)|日の入り後|暗い|明るい)(?:時間|場所|時刻)?(?:で[はも]?|じゃ)な|明るく(?:は)?な/.test(
      q,
    )
  ) {
    if (night) f.lightTime = 'night'
    if (day && bright !== dark) f.lightTime = bright ? 'clear' : 'dark'
  }
  const roadKind = one(q, {
    street: /一般道|一般の道路|一般の道/,
    fast: /高速道路|高速道|高速自動車国道|自動車専用道|自専道|高速の|高速で/,
  })
  if (roadKind && !/以外|(?:一般道|高速道路?|自動車専用道路?)(?:で[はも]?|じゃ)な/.test(q))
    f.lightRoad = roadKind
  const park = rule.id === 'parklamp',
    drive = rule.id === 'carlamp'
  if (drive) {
    if (
      /トンネル(?:の)?外|トンネル以外|トンネルではない|照明(?:が|の)?(?:無い|ない|なし)トンネル|市街地の路上/.test(
        q,
      )
    )
      f.lampTunnel = 'road'
    else if (
      /トンネル/.test(q) &&
      /照明(?:のある|がある|あり|により|で|がつい|の下)|照明付き/.test(q) &&
      !/未点灯|消灯|故障|点かない|切れ/.test(q)
    )
      f.lampTunnel = 'lit'
    if (!/(?:けん引|けんいん|牽引|引っ張|被牽引|けん引車|故障|路線バス)/.test(q)) {
      const kind = one(q, { moped: /原付|原動機付/, car: lightVehicles })
      if (kind && !/(?:車|原付|トラック)(?:で[はも]?|じゃ)な/.test(q)) f.lampVehicle = kind
    } else {
      const kind = one(q, {
        pull: /(?:他|ほか)の車(?:両)?を(?:けん引|牽引)(?:する|している)自動車/,
        drawn: /(?:けん引|牽引)され(?:る|ている)自動車/,
      })
      if (kind && !/(?:車|原付|トラック)(?:で[はも]?|じゃ)な/.test(q)) f.lampVehicle = kind
    }
  }
  if (park) {
    const kind = one(q, { car: lightVehicles, exempt: /小型特殊|(?:大型|普通)(?:自動)?二輪/ })
    if (kind && !/(?:車|二輪|トラック)(?:で[はも]?|じゃ)な/.test(q)) f.parkType = kind
    const equip = one(q, {
      none: /何も(?:つけ|点け)ていない|すべて消灯|全部消灯/,
      hazard: /(?:ハザード|尾灯)(?:を)?(?:点灯中|つけている|点けている)/,
      parking: /基準(?:に)?適合(?:する|した|の)駐車灯を(?:つけている|点けている|点灯中)/,
    })
    if (equip) f.parkEquip = equip
  }
  if (rule.id === 'lowbeam') {
    const traffic = one(q, {
      meet: /対向車(?:の|を)?(?:交通を)?妨げるおそれ(?:が)?(?:ある|あり)|対向車にまぶしい/,
      behind: /(?:前車|前の車)の直後.{0,8}妨げるおそれ(?:が)?(?:ある|あり)/,
      none: /ほかの車がいない|他車(?:は|が)?いない|他車なし/,
      safe: /妨げるおそれ(?:は|が)?(?:ない|なし)/,
    })
    if (traffic && !/(?:妨げるおそれ|他車|対向車)(?:が|は)?(?:ある|ない|いる|いない)か/.test(q))
      f.beamTraffic = traffic
    const kit = one(q, {
      moped: /原付|原動機付/,
      trolley: /トロリーバス/,
      high: /(?:走行用前照灯|ハイビーム)(?:を)?(?:点灯中?|つけている).{0,10}(?:ロービーム|すれ違い用前照灯|前部霧灯)(?:を|が|も)?(?:装備|あり|ある)/,
    })
    if (kit) f.beamKit = kit
  }
  for (const key of ['darkRange', 'lampAhead', 'beamCd', 'parkWidth']) {
    const field = rule.fields[key]
    if (field?.type !== 'integer' || ((key === 'lampAhead' || key === 'darkRange') && !mps.test(q))) continue
    const n = measured(q, key)
    if (n !== undefined && field.min <= n && n <= field.max) f[key] = n
  }
  return settled(rule, f)
}
