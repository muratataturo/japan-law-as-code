import { familyIds, familyRequests } from '../router/family.ts'
import { yen } from '../router/inputs.ts'
import type { Facts } from '../engine.ts'
import { calendar, normalizeDates } from './dates.ts'
import { quantityWords } from './numbers.ts'

// Accept only a date attached to the specific event. Two dates may be
// present, e.g. an earlier divorce and a later instalment of maintenance.
const wholeDate = /(?<![0-9年月./-])(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}[/-]\d{1,2}[/-]\d{1,2})(?!\d)/g
function eventDate(q: string, installment: boolean) {
  // A disjunction, counterfactual or negative is never an established event.
  if (
    /(?:離婚|発生|成立|生じ)(?:を希望|したい|したら|しよう|していたら|する予定|しな(?:い|かった)|しません|して(?:い)?な|しなければ|が成立しな|成立せず)|離婚した(?:友人|友達|知人|相手|親戚|父母|両親)|予定日|見込み|だったら|したと仮定|仮定して|(?:日|\d)(?:か|又は|または|もしくは|あるいは|〜|~|から)(?:令和|平成|\d)/.test(
      q,
    )
  )
    return
  const found: string[] = []
  for (const m of q.matchAll(wholeDate)) {
    const head = q.slice(0, m.index)
    const tail = q.slice(m.index + m[0].length)
    const prefix = installment
      ? /(?:養育費(?:債権)?(?:の)?(?:発生日|が生じた日|が発生した日)|この月の養育費が生じた日)(?:は|が|:)?$/
      : /(?:離婚(?:の)?(?:成立日|した日|が成立した日)|離婚日|離婚したの)(?:は|が|:)?$/
    const suffix = installment
      ? /^(?:に)?(?:(?:養育費(?:債権)?(?:が|の)?)?(?:発生した|生じた|発生分|発生の|発生[。!?、]|発生$))/
      : /^(?:に|付で)?(?:協議)?離婚(?:が成立|成立|済み?|し(?:ました|た|て|、|$)|[。!?、,]|$)/
    if (!prefix.test(head) && !suffix.test(tail)) continue
    if (installment && !/養育費/.test(head.split(/[。!?;]+/).at(-1)! + tail.split(/[。!?;]+/)[0])) continue
    if (
      /^(?:又は|か(?:ら|\d)|または|前後|頃|ごろ|予定|では(?:な|ありま)|じゃ(?:な|ありま)|以降|以前|まで|以後|より|よりも|(?:に)?離婚(?:予定|する|を予定|の申立|届|しなかった)|[~〜/-]\d)/.test(
        tail,
      ) ||
      /(?:以外|以前|未定|又は|または|例えば|たとえば|大体|約|推定|予定|およそ|多分)$/.test(head)
    )
      return
    found.push(m[0])
  }
  return found.length === 1 ? calendar(found[0], '') : undefined
}
export function familyFacts(id: string, text: string): Facts | undefined {
  if (!familyIds.has(id)) return
  const f: Facts = {}
  const normalized = normalizeDates(text.normalize('NFKC').replace(/\s/g, ''))
  if (!normalized) return f
  const q = quantityWords(normalized)
  if (
    text.length > 300 ||
    /取り?消|仮に|不詳|曖昧|かもしれ|違う人|別の人|前夫と今|再度離婚|ではなく|じゃなく|離婚する予定|離婚を予定|(?:離婚日|発生日|成立日).{0,2}(?:不明|未定)/.test(
      q,
    )
  )
    return f
  if (id === 'jointcare') return f
  const day = eventDate(q, id === 'carepriority')
  if (day) f[id === 'carepriority' ? 'arose' : 'divorce'] = day
  if (id !== 'legalcare' && id !== 'carepriority') return f
  const multiple = familyRequests(q)
  if (multiple.has('carepriority') && multiple.has('legalcare')) return f
  if (
    id === 'legalcare' &&
    /(?:養育費(?:の)?(?:取り?決め|合意)(?:は|が)?(?:今も|今まで|現在まで|いまだに)(?:ない|なし|ありません)|離婚時から(?:現在まで|今も|ずっと)(?:養育費(?:の)?)?(?:取り?決め|合意)(?:は|が)?(?:ない|なし|ありません))/.test(
      q,
    ) &&
    !/審判|調停|裁判|後で|その後/.test(q)
  )
    f.arrangement = 'none'
  // Eligibility is a separate question. Do not infer it, or the number of
  // qualifying children, from a total headcount, age, or dependent count.
  const count = q.match(
    /(?:子(?:ども|供)?(?:が|は|の|を)?(?:合計)?|未成年の子が)(\d{1,3})人(?!ずつ|程度|前後|増え|減っ|あたり|当たり|以下|以上|未満|か|と\d|〜|~)/,
  )
  if (
    count &&
    q.match(/\d+人/g)?.length === 1 &&
    !/成人|(?<!未)成年|うち|内訳|別々|上の子|下の子|とは限ら|では(?:なく|ない|ありま)|相続|児童手当|扶養控除|配偶者控除|別居|分担して|前[夫妻]|ほか|他に|うまれ|出産|見込|予定|いる場合と|[〜~]/.test(
      q,
    )
  ) {
    const n = Number(count[1])
    if (n > 0 && n <= 100) f[id === 'legalcare' ? 'minors' : 'beneficiaries'] = n
  }
  if (
    id === 'carepriority' &&
    !/あたり|当たり|ずつ|づつ|それぞれに|1人につき|増額|減額|約\d|毎年|1年分|滞納額|可能なら|見込|以内|以上|以下|未満|ほか|別途|超|希望|仮定|予定|求めたい|相場|標準額|にしたい|申請したい|ではあり|ではな|じゃな|[〜~+]/.test(
      q,
    )
  ) {
    const total = q.match(
      /(?:取り?決めた養育費|合意した養育費|養育費(?:の)?(?:取り?決め|月額)|養育費)(?:の|は|が|:)?(?:毎月|月額|月|1か月)(?:合計|計|総額)?(?:は|が|:)?([\d,万千百億]+)円(?!と\d|から|でなく|に変|を希望)/,
    )
    if (total && q.match(/[\d,万千百億]+円/g)?.length === 1) {
      const v = yen(total[1])
      if (v && v <= 99999999) f.due = v
    }
  }
  return f
}

export const familyReplies: Record<string, Record<string, string[]>> = {
  'legalcare.arrangement': {
    none: ['ずっと取り決めなし', '今も取り決めなし', '取り決めも審判もない', '離婚時から今まで取り決めなし'],
    already: ['離婚時に決めた', '離婚時に合意済み', '離婚した時に決めました'],
    review: ['離婚後に決めた', '後で決めた'],
  },
  'legalcare.care': {
    standard: ['ずっと主に監護して支払いの例外もない', '主に監護し例外なし'],
    review: ['免除あり', '支払拒絶あり', '途中から監護'],
  },
  'carepriority.applicability': {
    standard: ['定期の月払いで1か月分が全額未払い', '期限付き月払いで1か月分全額未払い'],
    review: ['一部入金', '一部入金あり', '一部払われた', '年払い', '婚姻費用'],
  },
  'assetlimit.applicability': {
    standard: [
      '協議できない',
      '話し合いがまとまらない',
      '協議がまとまらない',
      '話し合いができない',
      '協議不成立',
    ],
    review: ['分与済み', '合意済み', '離婚日に争いがある'],
  },
  'splitlimit.applicability': {
    standard: ['どちらも存命で例外なし', '特別な事情なし', '例外なし'],
    review: ['調停中', '相手が死亡', '死亡', '情報の補正あり', '審判確定'],
  },
  'jointcare.authority': {
    both: ['共同親権で監護者の指定なし', '双方が親権者で指定なし'],
    review: ['単独親権', '監護者の指定あり'],
  },
  'jointcare.act': {
    daily: ['日常の行為', '日常の監護', '日常の世話'],
    urgent: ['子の利益のため急迫の事情あり', '急迫の事情あり'],
    unable: ['他方が親権を行えない'],
    major: ['日常の行為ではなく例外もない', '日常以外で例外なし'],
  },
}
