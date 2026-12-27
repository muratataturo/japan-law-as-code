import { lossIds } from '../router/nhi-loss.ts'
import { lossReplies, lossFacts } from './nhi-loss.ts'
import { feeReplies, taitoFacts } from './taito-inputs.ts'
import type { Facts } from '../engine.ts'
import { billingIds } from '../router/billing.ts'
import { yen } from '../router/inputs.ts'
import { fiscalMonths, premiumMonths } from '../rules/billing.ts'
import { quantityWords } from './numbers.ts'

const monthReplies = Object.fromEntries(
  fiscalMonths.map((k) => [k, [premiumMonths[k], ...(k === 'apr' ? ['年度初め'] : [])]]),
)
export const billingReplies: Record<string, Record<string, string[]>> = {
  ...lossReplies,
  ...feeReplies,
  'nhimonths.chargeTown': {
    koto: ['江東区', '東京都江東区'],
    seta: ['世田谷区', '東京都世田谷区'],
    taito: ['台東区', '東京都台東区'],
    nara: ['奈良市', '奈良県奈良市'],
    other: ['別の自治体', '国保税', '自治体不明', '分からない'],
  },
  'nhimonths.chargeReason': {
    employed: ['職場の健康保険', '会社の健康保険', '社保へ', '家族の扶養へ'],
    senior: ['75歳の誕生日', '後期高齢者医療へ'],
    full: ['年度末まで', '3月末まで', '切替なし'],
    other: ['不明', 'その他', '未確認'],
  },
  'nhimonths.chargeStart': {
    ...monthReplies,
    apr: ['4月', '前年度から継続', '前年度から', '4月から', '年度初め'],
  },
  'nhimonths.chargeStop': monthReplies,
  'nhibill.noticeFor': {
    job: ['職場の保険に加入後', '就職後の国保料', '会社の保険に入った後'],
    nara: ['奈良市の10月末納期分', '奈良市の10月1日の例'],
    senior: ['75歳で切替後', '後期高齢者医療と国保'],
    other: ['不明', '国保税', '別の保険'],
  },
  'nhibill.filedExit': {
    done: ['届出済み', '脱退済み', '提出済み', '出しました'],
    pending: ['まだ', '未提出', '未届', '出していない'],
    unknown: ['不明', '分からない'],
  },
  'nhibill.familyNhi': {
    remain: ['残っている', 'います', 'いる', '家族が国保'],
    none: ['いない', 'いません', '誰もいない', 'なし'],
    unknown: ['不明', 'わからない'],
  },
  'nhibalance.balanceScope': {
    koto: ['江東区で再計算済みで精算前', '江東区の同じ世帯と年度で精算前'],
    other: ['不明', '違う', '別の自治体', '変更前', '精算済み'],
  },
}
const welfare =
  /(?:職場|勤務先|勤め先|会社|就職先)(?:の)?(?:健康保険|保険|健保|社会保険|社保)|社会保険|社保|協会けんぽ/
const enrolled = /(?:に|へ)(?:切替|切り替|加入|入[りっる])|資格取得|加入日/
const joinedWork = new RegExp(
  '(?:' +
    welfare.source +
    ')(?:に|へ)?(?:加入(?!していな|しな|予定|を予定|前|する予定|せず|できな|してな)|入(?:りました|りま|った|る)(?!予定)|切り?替|切替|(?:の)?資格取得)',
)
const uncertainWork =
  /入らず|入っていな|入れな|加入していな|加入しな|加入前|加入せず|には入ら|加入でき|切り?替えない|加入を検討|加入したり|入ったり|切り?替えたり|入る予定|加入予定|加入する予定/
const age = /75歳|後期高齢者医療/
const negative =
  /未定|かもしれ|くらい|ごろ|頃|だいたい|約[0-9]|訂正|間違|誤り|例え|たとえば|とは限|違う|かどうか|仮に|ではな|でな[くい]|じゃな|たぶん|多分|おそらく|の予定|[0-9][~〜～]|[〜~～][0-9]/
const locations = { koto: '江東区', seta: '世田谷区', taito: '台東区', nara: '奈良市' }
const monthly = /(?:^|[^0-9])([0-9]{1,2})月(?:([0-9]{1,2})日)?/g
function evidence(q: string) {
  const f: Facts = {}
  const towns = Object.entries(locations).filter(([, v]) => q.includes(v))
  if (
    towns.length === 1 &&
    !/(?:区|市)(?:役所|内)?(?:に|で|の)?(?:働|勤務|就職|通勤|通学|職場|会社|事業所)|引っ?越|転出|転入|勤務先.{0,3}(?:区|市)|職場.{0,5}(?:区|市)|(?:区|市)(?:の)?(?:会社|勤務先|職場)|比較|から.{1,6}(?:市|区)へ/.test(
      q,
    )
  )
    f.chargeTown = towns[0][0]
  // Ignore dates belonging to different people or fiscal periods.
  if (
    /(?:妻|夫|父|母|子供|子ども|家族|友人|同僚).{1,60}(?:私|僕|本人|自分)|(?:私|僕|本人|自分).{1,60}(?:妻|夫|父|母|子供|子ども|家族)|夫と妻|妻と夫|夫婦それぞれ|2人分|親子で|別世帯|転出|転入|再加入/.test(
      q,
    )
  )
    return f
  const dated = [...q.matchAll(/(?:^|[^0-9])([0-9]{4})年([0-9]{1,2})月/g)]
  if (new Set(dated.map((m) => Number(m[1]) - Number(Number(m[2]) < 4))).size > 1) return f
  const full =
    /3月末まで(?:は|の)?(?:国保|国民健康保険)|年度末まで(?:の|は)?(?:国保|継続)|(?:国保|国民健康保険).{0,7}(?:3月末|年度末)まで(?:加入|継続|のまま)/.test(
      q,
    )
  const employee =
    joinedWork.test(q) &&
    !uncertainWork.test(q) &&
    !/退職|切替前|入らず|入っていな|辞め|加入しな|(?:会社|職場|勤務先|健保|社保|社会保険|健康保険)(?:の保険|の健康保険)?(?:から国保|を(?:やめ|脱退)|の資格喪失|を喪失)|社保から/.test(
      q.replaceAll('国民健康保険', '国保'),
    )
  const seventyFive = /75歳(?:の(?:誕生日|誕生月)|を迎え|で|にな)|75歳.{0,9}後期高齢/.test(q)
  if ([full, employee, seventyFive].filter(Boolean).length === 1)
    f.chargeReason = full ? 'full' : employee ? 'employed' : 'senior'
  if (
    /転居|転出|転入|複数|2回|二人|2人|訂正|再加入|(?:[0-9]+月(?:[0-9]+日)?)(?:か|と|又は|または)[0-9]{1,2}月|[0-9]+年度/.test(
      q,
    )
  )
    return f
  const starts = new Set<string>(),
    stops = new Set<string>()
  if (/前年度から(?:国保|国民健康保険|継続)|年度初めから(?:国保|国民健康保険)/.test(q)) starts.add('apr')
  for (const m of q.matchAll(monthly)) {
    const n = Number(m[1]),
      day = Number(m[2] ?? 1)
    if (n < 1 || n > 12 || day < 1 || day > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][n - 1]) return f
    const month = fiscalMonths[(n + 8) % 12]
    const before = q.slice(0, m.index + m[0].indexOf(m[1]))
    const y = Number(before.match(/([0-9]{4})年$/)?.[1])
    if (n === 2 && day === 29 && y && (y % 4 !== 0 || (y % 100 === 0 && y % 400 !== 0))) return f
    const after = q.slice(m.index + m[0].length)
    if (
      /^(?:ごろ|頃|以降|以前|の予定|までに|[0-9]|間|[~〜])/.test(after) ||
      /(?:期限|納期|届け出|届出|申請|退職)(?:月|日)?(?:は|が|:)?$/.test(before)
    )
      continue
    const right = after
      .replace(/^(?:上旬|中旬|下旬)/, '')
      .replace(/^(?:付け?|から|より|に|で|は)/, '')
      .replace(/^(?:から|に)/, '')
    const publicStart =
      /^(?:市区町村の)?(?:国保|国民健康保険)(?:の|に|へ)?(?:加入|切り?替|切替|入[るりっ])(?!(?:の)?(?:届|申請|手続))/.test(
        right,
      )
    if (publicStart || /(?:国保|国民健康保険)(?:の)?(?:加入|資格取得)(?:月|日)?(?:は|が|:)?$/.test(before))
      starts.add(month)
    const work = right.match(welfare)
    if (
      employee &&
      ((work?.index === 0 && enrolled.test(right.slice(work[0].length, work[0].length + 9))) ||
        /(?:職場|会社|勤務先)(?:の)?(?:健康保険|保険|健保|社保)(?:の)?(?:加入|資格取得)(?:月|日)?(?:は|が|:)?$/.test(
          before,
        ))
    )
      stops.add(month)
    if (
      seventyFive &&
      (/^75歳(?:の誕生日|を迎え|で|にな)/.test(right) || /75歳の誕生(?:月|日)(?:は|が|:)?$/.test(before))
    )
      stops.add(month)
  }
  if (starts.size === 1) f.chargeStart = [...starts][0]
  if (stops.size === 1 && ['employed', 'senior'].includes(String(f.chargeReason)))
    f.chargeStop = [...stops][0]
  return f
}

function notices(q: string) {
  const f: Facts = {}
  const job = !uncertainWork.test(q) && (joinedWork.test(q) || /就職後|就職したのに/.test(q))
  const senior = age.test(q)
  const possibleOctober =
    /10月0?1日(?:付け?)?(?:から|に|より)?(?:職場|勤務先|会社|社保|社会保険|勤め先|就職先)/.test(q) &&
    /10月末(?:の)?(?:期限|納期)/.test(q)
  if (job !== senior && !possibleOctober) f.noticeFor = job ? 'job' : 'senior'
  // The local question is a precise before-settlement scenario. Never infer
  // it from a month or city alone; ask the user to pick it explicitly.
  if (
    /奈良市/.test(q) &&
    job &&
    possibleOctober &&
    !/江東区|台東区|世田谷区|転入|転出|納付済|支払済|再発行|変更後|口座振替|引き?落とし/.test(q) &&
    /精算前|再計算前/.test(q) &&
    !senior
  )
    f.noticeFor = 'nara'
  if (!senior) {
    const positive =
      /(?:国民健康保険|国保)?(?:の|を)?(?:脱退|喪失)(?:の)?(?:手続き?|届(?:け?出)?)?(?:は|が|を)?(?:済|届出済|提出済|提出し(?:た|まし)|出した|出しまし|行い|済ませ|完了|終え)/.test(
        q,
      )
    const pending =
      /(?:国民健康保険|国保)?(?:の|を)?(?:脱退|喪失)(?:の)?(?:届(?:け?出)?|手続き?)?(?:は|が|を)?(?:まだ|未(?:提|届|完|処理)|出していな|していな)/.test(
        q,
      )
    if (
      positive !== pending &&
      !/(?:年金|保険組合|職場の保険|社会保険|介護保険|社保)(?:の|を)?(?:脱退|喪失)|まだ必要|脱退届.{0,7}提出済み?(?:とは|か|では)/.test(
        q,
      )
    )
      f.filedExit = positive ? 'done' : 'pending'
  }
  if (f.filedExit !== 'pending' && f.noticeFor !== 'nara') {
    const no =
      /国保(?:に|の)?(?:加入者|家族|世帯員|残る人|残った人)(?:は|が)?(?:ほかに|他に|誰も)?(?:いません|いない|なし)|(?:家族|世帯)(?:は|で)?全員(?:が)?国保(?:を)?脱退/.test(
        q,
      )
    const yes =
      /(?:家族|妻|夫|子ども|子供|母|父|子)(?:は|が|だけ)(?:今も|まだ|引き続き)?(?:国保|国民健康保険)(?:のまま|に残|に加入中|を継続|を続け|を利用中)/.test(
        q,
      )
    if (no !== yes) f.familyNhi = no ? 'none' : 'remain'
  }
  return f
}
const strictAmount = /^[0-9,千万億百]+円/
function cash(q: string, marker: RegExp) {
  const hits = [...q.matchAll(marker)]
  if (hits.length !== 1) return
  const tail = q.slice(hits[0].index + hits[0][0].length).replace(/^(?:は|が|:|=|で)/, '')
  const expr = strictAmount.exec(tail)?.[0]
  if (
    !expr ||
    /^(?:程度|位|前後|ほど|以上|以下|超|未満|から[0-9]|(?:か|または|又は|や|と)[0-9]|のはず|台|ではな|だったが|だけ増|多く|少な|違い|分の)/.test(
      tail.slice(expr.length),
    )
  )
    return
  const n = yen(expr.slice(0, -1))
  if (n !== undefined && n >= 0 && n <= 10000000) return n
}
function amounts(q: string) {
  const f: Facts = {}
  if (/(?:台東区|世田谷区|奈良市)(?:の|で|から)(?:国保|国民健康保険)/.test(q)) return f
  if (
    /(?:前|別|昨|来)年度(?:の|分の)(?:年額|納付済|未納以外)|(?:住民税|所得税|年金保険料|介護保険料|後期高齢者医療保険料|固定資産税)(?:の|は)?(?:変更後|年額|再計算|納付済|未納)|(?:未納|納付済).{0,10}(?:の|は)(?:住民税|年金保険料|介護保険料|所得税)|介護保険料と国保|国保料と介護保険料|家族別|配偶者の分|複数の世帯|過払金|滞納処分|返金済|充当済|還付済/.test(
      q,
    )
  )
    return f
  if (
    /江東区/.test(q) &&
    !/世田谷区|台東区|奈良市|転出|転入/.test(q) &&
    /同じ世帯(?:・|かつ|、|と|で)同じ年度|同一世帯[・、]同一年度/.test(q) &&
    /再計算済み?/.test(q) &&
    /精算前/.test(q)
  )
    f.balanceScope = 'koto'
  const a = cash(
    q,
    /(?:変更後|再計算後)(?:の)?(?:国民健康保険料|国保料|保険料)?(?:の)?(?:年額|年間額|年間保険料)/g,
  )
  const p = cash(
    q,
    /(?:同じ年度に)?(?:国保料|国民健康保険料)?(?:納付済み?|支払い?済み?)(?:の)?(?:合計(?:額)?|総額|金額|額)?/g,
  )
  const d = cash(
    q,
    /(?:ほかに|別の)?(?:納期限を過ぎた|納期後の|期限後の)?(?:国保料|国民健康保険料)?(?:の)?未納(?:分|額)?/g,
  )
  const none = /(?:別の|他の|ほかの)?未納(?:は|が)?(?:なし|ありません|ない)/.test(q)
  if (a !== undefined) f.adjustedFee = a
  if (p !== undefined) f.receivedFee = p
  if (
    (a === undefined || p === undefined || p > a) &&
    !/納期限前|納期前|期限が来ていない|これから払|今後の未納|住民税|介護保険料|年金保険料/.test(q)
  ) {
    if (d !== undefined && !none) f.oldDebt = d
    if (none && q.match(/未納/g)?.length === 1) f.oldDebt = 0
  }
  return f
}
export function billingFacts(id: string, s: string): Facts | undefined {
  if (!billingIds.has(id)) return
  if (lossIds.has(id)) return lossFacts(id, s)
  if (id === 'taitofee' || id === 'taitopay') return taitoFacts(id, s)
  const raw = s.normalize('NFKC')
  const q = quantityWords(raw.replace(/\s/g, ''))
  if (negative.test(q) || /\d\s+\d/.test(raw) || /国保税|国民健康保険税|国保組合/.test(q)) return {}
  if (id === 'nhimonths') return evidence(q)
  if (id === 'nhibill') return notices(q)
  return amounts(q)
}
