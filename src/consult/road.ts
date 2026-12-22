import { elapsedAlcohol, explicitWalkSign, straightAndTurn } from '../router/road-scenes.ts'
import { travelClauses, travelRequests } from '../router/travel.ts'
import { needsPicture } from './missing-details.ts'
import { travelIds } from '../router/travel.ts'
import { mobilityIds } from '../router/mobility.ts'
import { mobilityFacts } from './mobility-inputs.ts'
import { cycleIds } from '../router/cycle.ts'
import { cycleFacts } from './cycle-inputs.ts'
import { travelFacts } from './travel-inputs.ts'
import { dutyIds } from '../router/road-duties.ts'
import { dutyFacts } from './road-duty-inputs.ts'
import type { Facts } from '../engine.ts'
import { quantityWords } from './numbers.ts'
import { unambiguousText } from '../router/inputs.ts'

// Avoid floating-point rounding at an inclusive distance threshold.
export function centimeters(value: string) {
  const s = value
    .toLowerCase()
    .replaceAll('センチメートル', 'cm')
    .replaceAll('センチ', 'cm')
    .replaceAll('メートル', 'm')
  const cm = /^(\d{1,6})(?:cm)?$/.exec(s)
  if (cm) return Number(cm[1])
  const m = /^(\d{1,4})(?:\.(\d{1,2}))?m(?:(\d{1,2})cm)?$/.exec(s)
  if (!m || (m[2] && m[3])) return
  return Number(m[1]) * 100 + Number(m[3] ?? (m[2] ?? '').padEnd(2, '0'))
}

const ageTargets: Record<string, RegExp> = {
  childseat: /チャイルドシート|幼児用補助装置|ベビーシート|ジュニアシート/,
  sidewalk: /(?<!横断)歩道/,
  blueticket: /青(?:切符|きっぷ|キップ)|反則通告|反則金/,
  license: /普通免許|準中型免許|運転免許|車の免許|本免許/,
  alcohol: /飲酒|お酒|酒を飲/,
  tobacco: /喫煙|タバコ|たばこ|煙草/,
  criminalage: /刑事責任|刑法|刑罰|刑事罰/,
}
const locations: Record<string, Record<string, RegExp>> = {
  nostop: {
    intersection: /交差点/,
    corner: /曲がり角/,
    crossing: /横断歩道/,
    cycle: /自転車横断帯/,
    rail: /踏切/,
    zone: /安全地帯/,
    bus: /バス停|停留所/,
  },
  nopark: {
    entrance: /車庫|駐車場の?(?:出入口|入口|出口)/,
    works: /工事区域/,
    hydrant: /消火栓|指定消防水利/,
    alarm: /火災報知機/,
  },
}

function ageIn(id: string, s: string, ids: string[]) {
  const ageRx =
    /(?<![\d.,])(\d{1,3})歳(?:(\d{1,2})(?:か|カ|ヶ|箇)月|(半))?(?![代頃台]|ぐらい|ごろ|くらい|前後|から|まで|の頃|差|近く)/g
  const candidates = s.split(/[。!?；;]/).filter((x) => ageTargets[id].test(x))
  const parts = ids.length > 1 && candidates.length ? candidates : [s]
  const ages = parts.flatMap((x) => [...x.matchAll(ageRx)])
  if (
    ages.length !== 1 ||
    parts.some((x) =>
      /歳(?:と|や|か|、)?\d+歳|歳児と|年齢不詳|(\d{1,3})歳(?:から|まで|差|前後|の頃|だった|のときでは)/.test(
        x,
      ),
    )
  )
    return {}
  const part = parts.find((x) => ageRx.test(x))
  if (!part) return {}
  const [token, years, months, half] = ages[0]
  const others = ids.filter((other) => other !== id && ageTargets[other]?.test(part))
  // Only share a single explicit age within the same activity. Never copy a
  // child's age to a driver's licence or a parent's age to a child seat.
  if (
    others.length &&
    !others.every(
      (other) =>
        (['alcohol', 'tobacco'].includes(id) && ['alcohol', 'tobacco'].includes(other)) ||
        (['sidewalk', 'blueticket'].includes(id) && ['sidewalk', 'blueticket'].includes(other)),
    )
  )
    return {}
  if (ids.length > 1 && !ageTargets[id].test(part)) return {}
  if (/誕生日まで|歳以上|才以上|予定|何年後|年後に|来年|昔は|当時の話|だったら|かどうか不明/.test(part))
    return {}
  if (
    id === 'childseat' &&
    /歳(?:の)?(?:父|母|親|祖父|祖母|ドライバー|運転者|私|自分|大人)|私は\d+歳|運転者は\d+歳/.test(part)
  )
    return {}
  if (id === 'sidewalk' || id === 'blueticket')
    if (/歳(?:の)?(?:子|息子|娘).{0,8}乗せ|同乗者|二人乗り/.test(part)) return {}
  if (Number(years) > 125 || Number(months) > 11 || (id === 'childseat' && Number(years) > 17)) return {}
  if (token.endsWith('歳') && /歳\d/.test(part)) return {}
  const facts: Facts = { age: Number(years) }
  if (id === 'license' && (months || half)) facts.months = half ? 6 : Number(months)
  return facts
}

export function roadFacts(id: string, text: string, ids: string[] = [id]): Facts | undefined {
  if (id === 'helmet') {
    const q = unambiguousText(text)
    if (
      !q ||
      needsPicture(text) ||
      /子ども|子供|児童|幼児|小学生|保護者|同乗|乗せ|運転させ|運転しない|運転せず|運転者以外|本人以外|運転者ではな|運転する人ではな|かぶらせ|着用させ|家族|二人乗|2人乗|二輪|バイク|電動キック|原付|押し歩き/.test(
        q,
      )
    )
      return {}
    if (
      /(?:自転車|チャリ|ロードバイク)(?:の)?(?:運転者(?:本人|自身)?(?:の|は|に|が)|を運転(?:するとき|する時|する人|する場合|中|する私|する自分))|自分で(?:普通)?自転車を(?:運転|こぐ|漕ぐ)/.test(
        q,
      ) &&
      /ヘルメット/.test(q)
    )
      return { role: 'driver' }
    return {}
  }
  if (mobilityIds.has(id)) {
    if (needsPicture(text)) return {}
    const plain = unambiguousText(text.replace(/(?:上限|基準|制限)以内/g, '基準内'))
    return plain ? mobilityFacts(id, plain, centimeters) : {}
  }
  if (cycleIds.has(id)) {
    if (needsPicture(text)) return {}
    const plain = unambiguousText(text)
    return plain ? cycleFacts(id, plain, centimeters) : {}
  }
  if (travelIds.has(id)) {
    if (needsPicture(text)) return {}
    // Alternatives between directions say nothing about which movement
    // applies, but can still describe exactly one signal colour.
    const plain = unambiguousText(
      id === 'lightphase' && straightAndTurn.test(text)
        ? text.replace(/(直進|右折|左折)(又は|または|もしくは)(?=直進|右折|左折)/g, '$1・')
        : text,
    )
    if (!plain) {
      // An elapsed-time question can only open the non-decisive review path.
      const local = travelClauses(text).filter((p) => travelRequests(p).has(id))
      if (
        id === 'drivealcohol' &&
        text.length <= 300 &&
        local.length === 1 &&
        elapsedAlcohol.test(local[0]) &&
        !/貸|提供|同乗|友人|代行|乗せ|渡|飲ませ/.test(local[0])
      )
        return { scene: 'morning' }
      return {}
    }
    return travelFacts(id, plain)
  }
  if (dutyIds.has(id)) {
    const raw = unambiguousText(text)
    const plain = raw && unambiguousText(quantityWords(raw))
    if (!plain) return {}
    // One diagram question may repeat 横断歩道 in the description.
    // Keep a single distance tied to this crossing, never pick between two.
    if (id === 'crosspass' && ids.length === 1 && text.includes('\n補足　')) {
      const [base, detail, extra] = text.split('\n補足　')
      if (extra !== undefined || !detail || !needsPicture(base)) return {}
      const compact = plain.replace(/[。!?;]+/g, '')
      if (
        !/横断歩道|自転車横断帯/.test(compact) ||
        /交差点の手前|別の|比較|(?:まで|から)の距離|それぞれ/.test(compact)
      )
        return {}
      return dutyFacts(id, compact, centimeters)
    }
    return dutyFacts(id, plain, centimeters)
  }
  const age = Object.hasOwn(ageTargets, id)
  const area = Object.hasOwn(locations, id)
  if (!age && !area && id !== 'clearance') return
  const plain = unambiguousText(text.replaceAll('才', '歳'))
  if (!plain) return {}
  const s = quantityWords(plain)
  if (!unambiguousText(s)) return {}
  if (id === 'license') {
    const month = /^直近の誕生日からの月数(?:は|が|:)?(\d{1,2})(?:か|カ|ヶ|箇)月(?:です)?[。!?]?$/.exec(s)
    if (month && Number(month[1]) < 12) return { months: Number(month[1]) }
  }
  if (id === 'childseat' && !/歳/.test(s)) {
    const infant = [...s.matchAll(/生後(\d{1,2})(?:か|カ|ヶ|箇)月(?!から|まで|ぐらい|ごろ|半)/g)]
    if (infant.length === 1 && Number(infant[0][1]) < 12 && !/妊娠|予定|別の子/.test(s)) return { age: 0 }
  }
  if (age) {
    const a = ageIn(id, s, ids)
    if (
      id === 'sidewalk' &&
      !needsPicture(text) &&
      explicitWalkSign(s) &&
      s.split(/[。!?;]/).filter((p) => /(?<!横断)歩道/.test(p)).length === 1
    )
      return { ...a, ground: 'sign' }
    return a
  }
  const stated =
    /^(基準となる位置からの距離|駐車後に車の右側に残る道路の幅)(?:は|が|:)?(.+?)(?:です)?[。!?]?$/.exec(s)
  if (stated && area === (stated[1] === '基準となる位置からの距離')) {
    const n = centimeters(stated[2])
    return n !== undefined && n <= 100000 ? { [area ? 'distance' : 'width']: n } : {}
  }
  const facts: Facts = {}
  const parts = s.split(/[。!?；;]/)
  const near = parts.filter((x) =>
    id === 'clearance' ? /右側|余地|残余幅/.test(x) : Object.values(locations[id]).some((rx) => rx.test(x)),
  )
  if (near.length !== 1) return facts
  const context = near[0]
  if (area) {
    const hits = Object.entries(locations[id]).filter(([, rx]) => rx.test(context))
    if (hits.length !== 1) return facts
    if (hits[0][0] !== 'bus' || /運行時間中|運行中|運行時間内/.test(context)) facts.place = hits[0][0]
  }
  if (
    ids.some(
      (other) =>
        other !== id &&
        (other === 'clearance'
          ? /右側|余地|残余幅/.test(context)
          : Object.values(locations[other] ?? {}).some((rx) => rx.test(context))),
    )
  )
    return facts
  const numbers = [
    ...context.matchAll(
      /(?<![\d.+−,\-])(\d{1,6}(?:\.\d{1,2})?(?:cm|センチ(?:メートル)?|m|メートル)(?:\d{1,2}(?:cm|センチ(?:メートル)?))?)(?![\d.ma-z]|ずつ|手前から|幅の道路|先から|あたり)/gi,
    ),
  ]
  if (
    numbers.length === 1 &&
    !/車幅|全長|車の幅|道路幅|道幅|直径|高さ|制限速度|時速|毎秒|道路の幅/.test(context)
  ) {
    const value = centimeters(numbers[0][1])
    if (value !== undefined && value <= 100000) facts[area ? 'distance' : 'width'] = value
  }
  return facts
}
