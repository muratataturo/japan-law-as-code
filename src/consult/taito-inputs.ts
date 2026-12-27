import type { Facts } from '../engine.ts'
import { yen } from '../router/inputs.ts'
import { quantityWords, smallNumbers } from './numbers.ts'

const ages = {
  younger: ['40歳未満', '全期間40歳未満'],
  care: ['40歳以上65歳未満', '全期間40～64歳', '全期間介護分あり'],
  older: ['65歳以上75歳未満', '全期間65歳以上'],
  changes: ['40歳になる', '65歳になる', '75歳になる', '年度中に変わる', '不明'],
}
export const feeReplies: Record<string, Record<string, string[]>> = {
  'taitofee.feePeriod': {
    whole: ['台東区の2026年度に通年加入', '台東区で令和8年度通年', '台東区2026年度通年'],
    partial: ['途中加入', '途中で脱退', '途中で変更', '年度途中'],
    outside: ['他の区', '台東区以外', '他の自治体', '別の年度'],
  },
  'taitofee.feeUnit': {
    solo: ['一人暮らし', '単身', '1人', '一人', '独り暮らし', '大人1人'],
    two: ['夫婦のみ', '大人2人', '夫婦だけ', '大人二人'],
    oneKids: ['親1人と子ども', '大人1人と子供'],
    twoKids: ['夫婦と子ども', '夫婦と子供', '大人2人と子供'],
    other: ['3人以上の大人', '大人3人', '世帯主は国保外'],
  },
  'taitofee.feeBasis': {
    salary: ['給与収入のみで調整なし', '給与収入のみ・調整なし', '給与のみで調整なし'],
    net: ['所得', '所得で入力', '所得金額', '事業所得'],
    special: ['失業軽減', '特例あり', '年金あり', '未申告'],
  },
  'taitofee.feeHeadBand': ages,
  'taitofee.feeMateBand': ages,
  'taitofee.feeEarners': {
    few: ['0人', '1人', '一人', 'なし', 'いません'],
    both: ['両方', '2人', '二人'],
    unsure: ['未確認'],
  },
  'taitopay.payScope': {
    ten: ['台東区2026年度の普通徴収10期', '台東区で令和8年度普通徴収10回'],
    change: ['途中加入', '変更あり', '納期変更'],
    other: ['年金天引き', '他の自治体'],
  },
}
export function stableBand(n: number) {
  if (n >= 20 && n <= 38) return 'younger'
  if (n >= 41 && n <= 63) return 'care'
  if (n >= 66 && n <= 73) return 'older'
}
const past = String.raw`(?:2025年|令和(?:0?7|七)年|前年|去年|昨年)(?!度)(?:分|中)?(?:の|は|に|で|[、:])?`
const current = String.raw`(?:2026年|令和(?:0?8|八)年|今年)(?!度)(?:分|中)?(?:の|は|に)?`
const sign = String.raw`(?:は|が|:|=)?`
const wages = String.raw`(?:給与年収|給与収入|額面年収|年間給与|年収|年俸)`
const income = String.raw`(?:給与所得|総所得金額|所得金額|事業所得|所得)`
const value = String.raw`([〇零一二三四五六七八九十百千万億\d,]+)(?:円)?`
const unsafe =
  /(?:不明|訂正|間違|いや(?:違|[0-9]|、)|正しくは|やっぱり|本当は|仮定|正確には|見積(?:もり|り)|多分|たぶん|らしい|おそらく|あるいは|もしくは|または|又は|そうでな|ではな|でなく|じゃな|くらい|程度|見込|見通し|予定|概ね|だいたい|およそ|約\d|誤り|違った|かもしれ|比較|[~〜+−-]\d|\d[~〜]|\d\s+\d|どちらか|手取り年収|平均年収|世帯年収|合算年収|月収|毎月|控除前の所得|世帯全体|世帯合計|一昨年|おととし|前々年|(?:約|ほぼ)[0-9一二三四五六七八九十百千万億]|[0-9円万億](?:前後|位|ぐらい|程度)|マイナス|−|[0-9][円万億][+−-])/
const familyWords =
  /配偶者|もう1人|家族|夫婦|[夫妻父母]|親の|息子|娘|友人|兄弟|姉妹|同僚|別世帯|子供|子ども|子の|祖父|祖母|別人/
const ambiguousTail =
  /^(?:[円0-9一二三四五六七八九十百千万億〇零]|\.|[、,かやと]\d+(?:万|億|円)|前後|以下|以内|以上|未満|超|程度|ずつ|弱|強|台|から|かも|を除|\/|%)/
function amount(raw: string) {
  const n = yen(smallNumbers(raw.replace(/円$/, '')))
  if (
    n === undefined ||
    n > 330000000 ||
    (!/[万億千百]/.test(raw) && !raw.endsWith('円') && n > 0 && n < 10000)
  )
    return
  return n
}
function entry(q: string, label: string) {
  const words = [...q.matchAll(new RegExp(label, 'g'))]
  if (words.length !== 1) return
  const hit = words[0]
  const after = q.slice(hit.index + hit[0].length)
  const m = new RegExp('^' + sign + value).exec(after)
  if (!m || ambiguousTail.test(after.slice(m[0].length))) return
  const raw = m[1]
  if (!/円$|[万億]/.test(m[0]) && !/^0$/.test(raw)) return
  return { text: hit[0] + m[0], n: amount(raw + (m[0].endsWith('円') ? '円' : '')) }
}
function period(q: string, label: string) {
  const a = entry(q, past + label)
  const b = entry(q, label + '(?:は|が|の)?' + past)
  return a && b ? undefined : (a ?? b)
}

// In a single person's question keep a separately dated 2025 input for NHI
// out of the 2026 tax calculation. Require both years and both amounts.
export function separateFeeYear(q: string) {
  if (
    !/国民健康保険|国保/.test(q) ||
    !/(?:所得税|税金|税額|税負担|住民税|手取り)/.test(q) ||
    unsafe.test(q) ||
    familyWords.test(q) ||
    /世帯主/.test(q) ||
    /同年|同額|それぞれの年|年度別|両年|両方の年|2年分|増え|減っ|に上が|に下が|事業|退職|年金|社保|重複/.test(
      q,
    )
  )
    return q
  const earlier = period(q, wages)
  const latest = entry(q, current + wages)
  if (earlier?.n === undefined || latest?.n === undefined || q.match(new RegExp(wages, 'g'))?.length !== 2)
    return q
  return q.replace(earlier.text, '')
}

const partNames: Record<string, [string, number]> = {
  payMedical: ['医療分(?:保険料)?', 670000],
  paySenior: ['(?:後期高齢者)?支援金分(?:保険料)?', 260000],
  payCare: ['介護(?:納付金)?分(?:保険料)?', 170000],
  payChild: ['(?:子ども・?)?子育て支援金分(?:保険料)?', 30000],
}
function notices(s: string) {
  const f: Facts = {}
  if (
    /(?:月額|各月|毎月|月平均|前年度|変更前|給与天引き|年金天引き|口座振替額|納付済み|住民税の年額|後期高齢者医療保険料)/.test(
      s,
    )
  )
    return f
  const q = s.replaceAll(/子(?:ども|供)・?子育て支援金分/g, '子育て支援金分')
  const all = /年額(?:の内訳)?[:はが]/.test(q)
  for (const [key, [label, max]] of Object.entries(partNames)) {
    const toMatch = key === 'paySenior' ? '(?<!子育て)' + label : label
    const a = entry(q, toMatch + (all ? '(?:の?年額)?' : '(?:の)?年額'))
    if (a?.n !== undefined && a.n <= max) f[key] = a.n
  }
  return f
}

function annual(text: string) {
  const f: Facts = {}
  // The universal support levy also names children in childless households.
  const q = text.replaceAll(/子(?:ども|供)・?子育て支援金/g, '支援金')
  // Membership, full-year coverage and the type of income require independent confirmation.
  // Do not infer the first two from a work address, a birthday or a gross salary.
  // Isolated labels from the form identify the subject even before
  // the household has been selected. No other amount or condition fits.
  const n = /^(子どもの合計人数|うち未就学児の人数)(?:は|が|:)?(\d{1,2})人(?:です|でした)?[。!]?$/.exec(q)
  if (n) {
    const key = n[1] === '子どもの合計人数' ? 'feeKids' : 'feeSmall'
    const count = Number(n[2])
    if (count > 12 || (key === 'feeKids' && count === 0)) return f
    return { [key]: count }
  }
  const other =
    /^(?:もう1人の大人|配偶者)の(?:2025年|昨年|前年|去年)の(給与収入|給与年収|年収|所得|事業所得|給与所得)(?:は|が|:)?([\d,億万]+円)(?:です|でした)?[。!]?$/.exec(
      q,
    )
  if (other) {
    const sum = amount(other[2])
    if (sum === undefined) return f
    return { [other[1].endsWith('所得') ? 'feeMateNet' : 'feeMatePay']: sum }
  }
  const family = /子(?:ども|供)|子が|夫婦と子|親子|子連れ|未就学児(?:は|が)?[1-9]|[1-9]人の未就学児/.test(q)
  const solo =
    /(?:単身(?:者|世帯)?|[1一]人(?:暮らし|世帯|加入)|独り暮らし|大人1人のみ|私だけ|自分だけ|本人のみ)/.test(q)
  const one = /大人(?:は|が)?1人|親(?:は|が)?1人/.test(q)
  const two = /大人(?:は|が)?2人|夫婦(?:2人|だけ|のみ|と子)|私と妻|私と夫/.test(q)
  if (
    !/3人の大人|大人[3-9]|加入しない|国保外|別世帯|世帯分離|単身赴任|扶養に|勤務先の保険|後期高齢者医療に|保険は別々|ほかにも|他にも|成人した子|子(?:ども|供)?の?(?:所得|収入|バイト|年収)|子(?:ども|供)?(?:は|が|の|に).{0,6}(?:給与|収入|所得|バイト)|就職した子|子(?:ども|供)?は?いない|子(?:ども|供)?(?:は|が)?0人|大人[0-9]{2,}人|大人が?[3-9]人/.test(
      q,
    )
  ) {
    if (solo && !family && !two && !familyWords.test(q)) f.feeUnit = 'solo'
    if (!solo && !one && two && !family && /夫婦(?:2人|のみ|だけ)|大人2人(?:のみ|だけ|世帯)/.test(q))
      f.feeUnit = 'two'
    if (!solo && family && two !== one) f.feeUnit = two ? 'twoKids' : 'oneKids'
  }
  if (f.feeUnit === 'oneKids' || f.feeUnit === 'twoKids') {
    const n = [...q.matchAll(/子(?:ども|供)?(?:は|が|を|計|合計)?(\d{1,2})人/g)]
    const pre = [...q.matchAll(/未就学児(?:は|が|を|計|合計)?(\d{1,2})人/g)]
    const count = Number(n[0]?.[1])
    if (n.length === 1 && count > 0 && count <= 12) f.feeKids = count
    const p = Number(pre[0]?.[1])
    if (pre.length === 1 && p <= 12 && (n.length === 0 || (n.length === 1 && p <= count))) f.feeSmall = p
    if (pre.length === 0 && /未就学児(?:は|が)?(?:なし|いない|いません)/.test(q)) f.feeSmall = 0
  }
  if (
    /未申告|年金収入|産前産後|非自発的失業|特定受給資格者|離職理由|離職コード|失業軽減|退職金|所得未確定|配当所得|譲渡所得|売上|世帯収入|見積|転入|転出|別世帯|手取り額/.test(
      q,
    )
  )
    return f
  if (
    !/(?:年度中|年内|今年|来年|昨年|途中|来月|翌月).{0,5}\d+歳|\d+歳(?:になる|になり|になる予定|から|まで|以上|以下|未満|当時)|年齢不明|誕生日|当時\d{1,2}歳|20\d{2}年.{0,3}\d{2}歳/.test(
      q,
    )
  ) {
    const head = [...q.matchAll(/(?:世帯主|本人)(?:は|が|の年齢は)?(\d{2})歳/g)]
    const mate = [...q.matchAll(/(?:配偶者|もう1人(?:の大人)?)(?:は|が|の年齢は)?(\d{2})歳/g)]
    const unique = [...q.matchAll(/(?:^|[^\d])(\d{2})歳/g)]
    const current = !familyWords.test(q) && !family && !two && unique.length === 1 ? unique[0][1] : undefined
    const a = head.length > 1 ? undefined : stableBand(Number(head[0]?.[1] ?? current))
    const b = mate.length === 1 ? stableBand(Number(mate[0][1])) : undefined
    if (a && (head.length === 1 || current) && (unique.length === 1 || two || family)) f.feeHeadBand = a
    if (b && two && !solo) f.feeMateBand = b
  }
  if (
    /前年(?:度)|昨年度|去年度|扶養|家族の年収|合算|給与と事業|事業と給与|年収の幅|賞与を除|月額|か月分|手取り|うちの|夫の|妻の|[父母]の|世帯主と/.test(
      q,
    )
  )
    return f
  if ((!familyWords.test(q) && !two && !family) || f.feeUnit === 'solo') {
    const prior = period(q, wages)
    const net = period(q, income)
    const countPay = q.match(new RegExp(wages, 'g'))?.length ?? 0
    const currentPay = countPay === 2 ? entry(q, current + wages) : undefined
    if (
      (countPay > 1 && (currentPay?.n === undefined || countPay !== 2)) ||
      (q.match(new RegExp(income + '(?!割|税|控除)', 'g'))?.length ?? 0) > 1
    )
      return f
    if (
      /(?:給与|賃金|年収)[^。!?、]{0,10}[、とや](?:別途|ほかに|他に)(?:給与|収入)|ほかの収入|他の所得|副収入|手当を除|含まない|合計収入|給与所得控除後/.test(
        q,
      )
    )
      return f
    if (prior?.n !== undefined && !net && !/事業|フリーランス|自営|副業|個人事業/.test(q))
      f.feeHeadPay = prior.n
    if (net?.n !== undefined && !prior) f.feeHeadNet = net.n
  } else if (two && !solo) {
    const h = entry(q, '(?:世帯主)(?:の)?' + past + wages)
    const m = entry(q, '(?:配偶者|もう1人(?:の大人)?)(?:の)?' + past + wages)
    if (h?.n !== undefined && m?.n !== undefined && q.match(new RegExp(wages, 'g'))?.length === 2) {
      f.feeHeadPay = h.n
      f.feeMatePay = m.n
    }
  }
  return f
}
export function taitoFacts(id: string, raw: string) {
  if (raw.length > 420 || unsafe.test(raw.normalize('NFKC'))) return {}
  const s = quantityWords(raw.normalize('NFKC').replace(/\s/g, ''))
  if (/国保組合|国民健康保険組合|国保税|国民健康保険税|\d+\.\d+|\d+,\d{1,2}円|[0-9]万と[0-9]+万/.test(s))
    return {}
  return id === 'taitofee' ? annual(s) : notices(s)
}
