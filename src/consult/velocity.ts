import type { Facts } from '../engine.ts'
import { tariffSubject, jointCharge, tariffContext } from '../router/offences.ts'
import { independentGap, roadQuestion } from '../router/velocity.ts'
import { speedInactive } from '../rules/velocity.ts'
import { smallNumbers } from './numbers.ts'

export const speedReplies: Record<string, Record<string, string[]>> = {
  'speedfine.paceUse': {
    plain: [
      '通常',
      '通常の1件',
      '1件',
      '単独',
      '通常の表',
      '表だけ',
      '通常で',
      '通常のケース',
      '特別な事情はない',
      '該当なし',
    ],
    injury: ['事故', '事故あり', '事故を起こした'],
    drink: ['飲酒', '酒気帯び', '飲酒あり'],
    licence: ['無免許', '免停中', '無免許運転'],
    minor: ['16歳未満', '15歳'],
    combined: ['同時', '複数', '同時違反'],
    other: ['分からない', 'わからない', '不明'],
  },
  'speedfine.paceMode': {
    over: [
      '超過分',
      '超過幅',
      'オーバーした分',
      '超過した分',
      '差',
      '何キロ超えたか',
      '超えた分',
      '超過速度',
    ],
    pair: [
      '両方',
      '二つの速度',
      '2つの速度',
      '走行速度と制限速度',
      '制限速度と走行速度',
      '2つから計算',
      '両方分かる',
    ],
    bands: ['一覧', '一覧で', '比較表', '違反一覧', '一覧を見たい', '早見表', '表を見たい'],
    other: ['分からない', '不明', '分からず', 'わからない'],
  },
  'speedfine.paceRoad': {
    street: ['一般道', '普通の道路', '下道', '一般道路'],
    express: ['高速', '高速道路', '高速自動車国道', '自動車専用道路', '自専道'],
    compare: ['両方', '比較', '両方比較', 'どちらも', 'どっちも'],
    other: ['分からない', '不明', 'わからない'],
  },
  'speedfine.paceCar': {
    car: ['普通車', '普通自動車', '乗用車', '軽乗用車', '軽自動車', '普通乗用車'],
    large: ['大型', '大型車', '中型車', '大型自動車', '準中型車', '大型特殊自動車'],
    moto: ['自動二輪', '自動二輪車', '大型自動二輪車', '普通自動二輪車', '二輪車'],
    moped: ['一般原付', '原付一種', '新基準原付', '一般原動機付自転車'],
    special: ['小型特殊', '小型特殊自動車'],
    bike: ['自転車', '普通自転車'],
    other: ['特定小型原付', 'ほか', '不明', '分からない', 'わからない'],
  },
}
const has = (q: string, rows: Record<string, RegExp>) => {
  const found = Object.keys(rows).filter((k) => rows[k].test(q))
  return found.length === 1 ? found[0] : undefined
}
const roadWords = {
  street: /一般(?:道|道路)|下道|高速(?:道路)?(?:ではなく|じゃなく)(?:一般道|下道)/,
  express: /高速自動車国道|自動車専用(?:の)?道|自専道|高速(?:道路|で|に乗|を|上|の|なら|は|と|にて|$)/,
}
export function vehicleCandidate(text: string) {
  if (
    /(?:家族|前車|後続車|相手|前の車|友人|父|母|子ども|子供|同乗者|別の人)(?:は|が|の).{0,9}(?:車|原付|バイク)|(?:車|原付|バイク)(?:ではな|じゃな|以外|かどうか|かも|だと思|らしい)|特定小型|電動キック|キックボード|ミニカー|原付二種|電動バイク/.test(
      text,
    )
  )
    return
  const q = text.replace(/原動機付(?:き)?自転車/g, '原付')
  return has(q, {
    car: /普通(?:乗用|貨物)?(?:自動)?車|軽(?:自動|乗用|貨物)車|(?<!大型|中型|普通|軽|小型)乗用車/,
    large: /(?:大型|中型|準中型)(?:自動車|車|貨物|特殊|トラック)(?!の免許|免許)/,
    moto: /(?:普通|大型)?自動二輪(?:車)?|(?:250|400|750|1000|1200)ccの?(?:二輪|バイク|オートバイ)/,
    special: /小型特殊(?:車|自動車)/,
    moped: /一般原付|新基準原付|原付(?:一種|1種)|50ccの?原付/,
    bike: /(?<!原動機付|原動機付き|軽車両の例は)自転車/,
  })
}
export function roadCandidate(q: string) {
  if (
    /(?:高速(?:道路)?|一般道(?:路)?)(?:ではな|じゃな|以外|かもしれ|だと思|かな|か不明|かどうか)|前の車は高速/.test(
      q,
    )
  )
    return
  if (
    roadWords.street.test(q) &&
    roadWords.express.test(q) &&
    /比較|それぞれ|の違い|両方|比べ|どう違|どちらも|どっちも|一般道(?:路)?と高速|高速(?:道路)?と一般道/.test(
      q,
    )
  )
    return 'compare'
  return has(q, roadWords)
}
export function useCandidate(q: string) {
  // The age of a passenger or another party is not the age of the driver.
  if (
    /(?:夫|妻|友人|同乗|子ども|子供|乗客|相手|被害者|家族|娘|息子).{0,15}(?:\d歳|無免許|酒気帯び|事故|飲酒)|\d歳の?(?:子|同乗|乗客|友人|家族|娘|息子|人を乗せ)|\d歳を乗せ/.test(
      q,
    )
  )
    return
  if (
    /(?:事故|酒気帯び|酒酔い|飲酒|無免許|免停).{0,9}(?:していな|してな|していません|起こさな|起こしていな|起こしてな|起こしていません|なし|無し|でな|ではな|じゃな|ではありま|はな|はありま|は起きてな|か不明|仮定|だとして|とは違)|事故ありと|自賠責/.test(
      q,
    )
  )
    return
  const risks = has(q, {
    drink: /酒気帯び(?:運転|で|あり)|酒酔い|飲酒運転|飲酒後|酒を飲んで/,
    licence: /無免許(?:運転|で|です|中)|免停中|免許停止中/,
    minor: /(?:^|[^\d])(?:1[0-5]|[1-9])歳(?:の|で|が|です)|16歳未満/,
    injury: /事故(?:を)?(?:起こ|あり|有り|にな|に遭)|人身事故|物損事故|ぶつけた/,
    combined: /同時に.{0,10}(?:違反|超過)|違反(?:が|は)?同時|合わせて何点|合計(?:何点|いくら)/,
  })
  if (risks) return risks
  if (/事故|飲酒|酒気|免許|無免|同時|年齢|未満|歳/.test(q)) return
  if (/通常の(?:表|1件|違反|反則)|単独(?:の違反|の1件)|表(?:だけ|の金額|上の額|の点数)|反則金の一覧/.test(q))
    return 'plain'
}

const unit = '(?:キロメートル毎時|キロメートル|キロ|km/h|km毎時|km)'
const num = '(?<![0-9.・,~〜～−+‐–—-])([0-9]{1,3})'
const edge = '(?![a-z/0-9.・,~〜～]|以上|以下|程度|くらい|ぐらい|前後|ほど|未満|から[0-9]|か[0-9]|〜|ないし)'
const tagged =
  '(?:標識の|標識が|上限(?:は|が)?|最高速度(?:が|の|は)?|制限速度(?:が|の|は)?|速度制限(?:が|の|は)?|規制速度(?:が|の|は)?|法定速度(?:が|の|は)?|制限(?:が|の|は)?)'
function values(q: string, patterns: string[]) {
  const set = new Set<number>()
  for (const expr of patterns) {
    for (const m of q.matchAll(new RegExp(expr, 'g'))) set.add(Number(m[1]))
  }
  return [...set]
}
type Difference = { paceLimit: number; paceActual: number; paceOver: number }
type ReadSpeeds = { facts: Facts; conflict?: Difference }
function speeds(input: string): ReadSpeeds {
  // 「時速10kmです」can stand alone, but a preceding field label determines
  // its role. Strip only the redundant hourly prefix after a known label.
  const q = input
    .replace(
      /(?:最高速度|制限速度|法定速度|制限)?(?:を|から)?(?:超え|越え)た(?:分|幅)(?=は|が|で|時速|毎時|\d)/g,
      '超過幅',
    )
    .replace(
      /((?:最高速度|法定速度|制限速度|速度制限|規制速度|制限|標識|上限|速度超過|速度オーバー|スピードオーバー|超過(?:速度|幅|分))(?:は|が|で|の)?)(?:時速|毎時)(?=\d)/g,
      '$1',
    )
  // Retain exact units. A post, ticket number, age, or annual salary cannot
  // be used as a speed. Ambiguous estimates and two different drivers need confirmation.
  if (
    /(?:およそ|約|たぶん|多分|おそらく|だいたい|大体|最大|プラスマイナス|±)(?:(?:制限速度|規制速度|最高速度|走行速度|実測|制限|超過速度|超過幅|超過分)(?:は|が)?)?(?:時速)?\d|(?:前の車|相手|前車|後続車|友人|対向車|夫|妻|家族)(?:が|は|の速度|の(?:車|自動車|バイク|普通車|自転車)).{0,9}\d|[\d.]+[~〜～‐–—ー-]\d|[0-9]+[.,・][0-9]+(?:km|キロ)|(?:km(?:\/h)?|キロ)(?:か|から|~|〜|～|または|以下|程|以上|未満|前後|程度|くらい|ぐらい|ほど)|(?:超過|オーバー|超えた|違反)(?:かも|したかも|したと思|[だか]と思|くらい|かな|程度|ぐらい|前後|以上|未満|か不明|かどうか|じゃな|ではな)|(?:超過|オーバー).{0,5}訂正|誤差|メーター読み|計器読み|四捨五入/.test(
      q,
    )
  )
    return { facts: {} }
  const limit = values(q, [
    tagged + '(?:時速)?' + num + unit + edge,
    num + unit + '(?:の)?(?:速度)?制限(?:の|で|を|が|区間|道路|$)',
    num + unit + 'の(?:道路|道)を',
  ])
  const over = values(q, [
    '(?<!制限速度|最高速度|制限|法定速度|走行速度|実測|のところ|実際は|制限速度は|速度制限は|速度は|制限は)' +
      num +
      unit +
      edge +
      '(?:の|も|だけ)?(?:オーバー|超過|スピード違反|速度違反|速度超過)',
    '(?:速度(?:超過|オーバー)(?:は|が|で)?|スピードオーバー(?:は|が|で)?|超過(?:速度|幅|分)(?:は|が|で)?|オーバーしたのは|最高速度を|制限(?:速度)?を|法定速度を)(?:時速|毎時)?' +
      num +
      unit +
      edge +
      '(?!で走)',
    '(?:スピード違反|速度超過|速度違反)(?:、|,)?プラス' + num + unit + edge,
    num + unit + edge + '(?:だけ|も)?(?:超えて|超えた|超えました|越えて|越えた|越えました)',
  ])
  const actual = values(q, [
    '(?:で|、|のところ|の道路で)時速' + num + unit + edge + '(?=、|。|[!?]|$)',
    '(?<!制限|速度|制限速度は|標識は|制限速度が)時速' +
      num +
      unit +
      edge +
      '(?:でした|です|出た|で光|で撮|となり|だった)',
    '(?:のところ(?:を)?|ところを|の道を|の道路を|制限(?:の道)?を|に対し(?:て)?|走行速度(?:は|が)?|実測(?:速度)?(?:は|で)?|実際は|実際の速度は)(?:時速|毎時)?' +
      num +
      unit +
      edge,
    num +
      unit +
      edge +
      '(?:出した|出して|で走(?!行速度)|で運転|で通過|で捕ま|でつかま|で検挙|を出した|を出して|を出し)',
  ])
  const empty = { facts: {} }
  if (over.length > 1 || limit.length > 1 || actual.length > 1) return empty
  const tokens = [...q.matchAll(new RegExp(num + unit + edge, 'g'))].map((m) => Number(m[1]))
  if (over.length) {
    // Two values can be a limit and a reading. Never choose the last
    // value from an inconsistent triplet or assume a missing unit's role.
    if (tokens.some((n) => ![...limit, ...actual, over[0]].includes(n))) return empty
    if (limit.length && actual.length && actual[0] - limit[0] !== over[0]) {
      if (tokens.length === 3 && limit[0] > 0 && limit[0] <= 300 && actual[0] <= 500 && over[0] <= 500)
        return { facts: {}, conflict: { paceLimit: limit[0], paceActual: actual[0], paceOver: over[0] } }
      return empty
    }
    if ((limit.length && !actual.length && over[0] === limit[0]) || (actual.length && actual[0] === over[0]))
      return empty
    return { facts: { paceMode: 'over', paceOver: over[0] } }
  }
  if (limit.length || actual.length) {
    const f: Facts = { paceMode: 'pair' }
    if (limit.length) f.paceLimit = limit[0]
    // A single mention never supplies both fields.
    if (actual.length && (!limit.length || tokens.length >= 2)) f.paceActual = actual[0]
    return { facts: f }
  }
  return empty
}
function speedText(text: string) {
  return roadQuestion(independentGap(text)?.speed ?? text).replace(
    /[〇零一二三四五六七八九十百]+(?=km|キロ|歳)/g,
    smallNumbers,
  )
}
export function speedConflict(text: string) {
  if (/\d\s+\d/.test(text.normalize('NFKC'))) return
  return speeds(speedText(text)).conflict
}
export function speedFacts(text: string): Facts {
  const q = speedText(text)
  const { facts: f, conflict }: ReadSpeeds = /\d\s+\d/.test(text.normalize('NFKC'))
    ? { facts: {} }
    : speeds(q)
  if (
    !conflict &&
    !f.paceMode &&
    /早見表|一覧|超過幅(?:ごと|別)|何(?:キロ|km)(?:オーバー)?(?:で|から)(?:何点|いくら|反則金|点数|赤切符)|どこから(?:赤切符|反則金)|赤切符(?:は|に).{0,6}どのくらい/.test(
      q,
    )
  )
    f.paceMode = 'bands'
  const subject = tariffSubject(q, 'speedfine')
  const road = roadCandidate(subject),
    car = vehicleCandidate(subject),
    use = jointCharge(q) ? 'combined' : useCandidate(tariffContext(q, 'speedfine'))
  if (road) f.paceRoad = road
  if (car) f.paceCar = car
  if (use) f.paceUse = use
  else if (f.paceMode === 'bands' && !/事故|飲酒|酒気|免許|同時|年齢|歳/.test(q)) f.paceUse = 'plain'
  for (const k of speedInactive(f)) delete f[k]
  return f
}
