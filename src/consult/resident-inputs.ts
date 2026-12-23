import { collectionIds } from '../router/collection.ts'
import { collectionFacts, collectionReplies, currentAnnual } from './collection-inputs.ts'
import type { Facts } from '../engine.ts'
import { yen } from '../router/inputs.ts'
import { anotherTaxpayer } from '../router/resident-notice.ts'
import { residentIds, residentRequests } from '../router/resident.ts'
import { calendar, normalizeDates } from './dates.ts'
import { quantityWords } from './numbers.ts'

function one<T>(values: T[]) {
  return values.length === 1 ? values[0] : undefined
}

function amount(line: string, tag: RegExp) {
  // Only read a whole, labelled yen amount. Never consume a suffix of a malformed
  // numeral or a neighbouring wage, deduction, previous notice or amount per month.
  const matches = [
    ...line.matchAll(
      new RegExp(
        '(?:' +
          tag.source +
          ')' +
          String.raw`(?:は|が|を|で|:|=)?([0-9,億万千百]+)円(?!ずつ|程度|前後|くらい|ぐらい|以上|以下|未満|超|から|台|とか|または|[~〜→]|か[ら\d]|[とや、,][\d,億万千百]+円)`,
        'g',
      ),
    ),
  ]
  const hit = one(matches)
  if (
    !hit ||
    /(?:前(?:年|年度|回)|昨年|旧|毎月|月額|1回|一回|月々|概算|一人|1人|所得税|事業税|自動車税|固定資産税|給与収入|給料|年金収入|年収|見込|仮定|予想|約|ほぼ)[^。!?;、]{0,6}$/.test(
      line.slice(0, hit.index),
    )
  )
    return
  return yen(hit[1])
}

// Read place phrases only as connective text. No location, address or
// residence status is retained. In particular, delivery and registration
// dates are not proof of when someone moved in.
const locality =
  /^(?:[\p{Script=Han}ヶヵ々ぁ-んァ-ヴA-Za-z]{1,13}(?:市|区|町|村|郡|都|道|府|県)(?:内|外)?|別の(?:市|自治体|市町村|市区町村)|新住所|市外|市内|他市|県外|県内|区内|区外|都内|実家|北海道|東北|関東|北陸|関西|九州|四国|沖縄|東京|名古屋|横浜|大阪|神戸|京都|仙台|福岡|札幌|[A-Z])$/u
function placePhrase(text: string) {
  return (
    locality.test(text) &&
    !/^(?:通知|納税|届|支払|退職|入社|以前|転職|申告|申請|会社|事業|土地|勤務|給与|引っ?越|転居|発送)|転出届|転入届|届いた|月末|時点|送付|郵送|課税|到着|新築|契約|決定|役所|役場|勤務先|の住所|私は|本人は/.test(
      text,
    )
  )
}
function moveAfterDate(tail: string) {
  const prefix =
    /^(?:付け?で|に|から|より)?[、,]?([^。、,!?;()\d]{0,38}?)(?:引[きっ]?越|ひっこ[しす]|転居|転入(?!届)|住み始め|住所を移し)/u.exec(
      tail,
    )
  if (
    !prefix ||
    !/^(?:(?:しました|した|して|しまして|し|する|す|た|ました|済み?|します)?(?:[、。!?;,)「」]|$|で(?:す|した)|が|ので|のに|時|とき|後|したら|ら|場合|なら|住民税|市民税|のため|のあと|とすると|なのに))/.test(
      tail.slice(prefix[0].length),
    )
  )
    return false
  if (!prefix[1]) return true
  const itinerary = /^(?:(.{1,16}?)(?:から|を))?(?:(.{1,16}?)(?:へ|に))?$/u.exec(prefix[1])
  return (
    !!itinerary &&
    (!itinerary[1] || placePhrase(itinerary[1])) &&
    (!itinerary[2] || placePhrase(itinerary[2]))
  )
}
function moveFacts(q: string, f: Facts) {
  if (
    anotherTaxpayer(q) ||
    /(?:転居|転入|引っ?越)(?:し)?(?:た)?(?:わけでは|事実は|予定は|つもりは|し(?:てい)?な)|もしも|仮定|(?:転居|引っ?越|転入|年度|\d日)(?:し)?(?:た)?(?:の)?(?:じゃない|ではない|ではありません|でなかった|じゃありません|していません|したのではない|しなかった|前に|より前に|より後に|する前に|の翌日|の前日|になるかも|かもしれない|つもり)|[2二]回以上|再度|転々|何度も/.test(
      q,
    )
  )
    return
  const fiscal = one([...q.matchAll(/(?<![\d.])((?:19|20)\d{2})年度/g)])
  if (
    fiscal &&
    Number(fiscal[1]) >= 1901 &&
    !/(?:〜|~|又は|または|\d(?:年度?)?から|去年から|昨年から|前年度から)\d{2,4}年度|年度(?:から|〜|~|又は|または)(?:\d|来年|翌年度|翌々年度|次年度|今年度)/.test(
      q,
    )
  )
    f.fiscal = Number(fiscal[1])
  const dates = [
    ...q.matchAll(/(?<![\d./-])(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}[-/]\d{1,2}[-/]\d{1,2})(?![\d./-])/g),
  ]
  // Reject a second, less specific move too. It must not disappear when
  // its month, suffix or description falls outside the calendar grammar.
  const events = dates.filter((m) =>
    /^(?:付け?で|に|から|より)?[、,]?[^。、,!?;()\d]{0,38}?(?:引[きっ]?越|ひっこ[しす]|転居|転入|住み始め|住所を移)/u.test(
      q.slice(m.index! + m[0].length),
    ),
  )
  if (events.length > 1) return
  const hit = one(
    dates.filter(
      (m) =>
        (/(?:転居日|引っ?越し日|転入日|新住所に移った日)(?:は|が|:)?$/.test(q.slice(0, m.index)) &&
          /^(?:です|でした|[、,。!?;]|$|で(?:す|した|、))/.test(q.slice(m.index! + m[0].length))) ||
        moveAfterDate(q.slice(m.index! + m[0].length)),
    ),
  )
  if (
    !hit ||
    /予定|見込|頃|ごろ|転居前後|2回|何度|複数回|住民票だけ|仮住まい|住所を移していな|登録のみ|現住所と違う|転居していない|転居しない|転入届|転居届|引っ?越し届|住民票の異動|再転居|再び|もう一度|[2二]度|[2二]回|(?:から|に|にも|で|へ)?(?:また|さらに)(?:\d月|転居|転入|引っ?越)|移動しただけ|転居の相談|転出(?:届|の手続)|入居予定|つもり|もし|仮に|転居(?:する|しよう)と/.test(
      q,
    )
  )
    return
  const moved = calendar(hit[0], '')
  if (moved) f.moved = moved
}
function exitFacts(q: string, f: Facts) {
  const months = [
    ...q.matchAll(
      /(?<!\d)(1[012]|0?[1-9])月(?:末(?:日)?|(?:[12]?\d|3[01])日)?(?:に|で|をもって|付で|の)?(?:会社を|勤務先を)?(?:退職(?!金|所得|手当|一時金)|辞め|やめ|退社)|(?:退職月|退職したの)(?:は|が|:)?(1[012]|0?[1-9])月/g,
    ),
  ]
  const m = one(months)
  const clause = m ? q.split(/[。!?;]|それから|別件/).find((part) => part.includes(m[0])) : ''
  if (
    m &&
    clause &&
    !/予定|頃|ごろ|かも|見込み|[0-9]月(?:から|と|か|〜|~|または)|[0-9](?:か|と|〜|~|または)[0-9]{1,2}月/.test(
      clause,
    )
  ) {
    const month = Number(m[1] || m[2])
    const invalidDay = q.match(/(?<!\d)(\d{4})年(\d{1,2})月(\d{1,2})日/g)?.some((date) => !calendar(date, ''))
    const alt =
      (q.includes('申出あり') && q.includes('申出なし')) ||
      /申(?:し)?出.{0,32}(?:ときと|場合と|場合や|比較|または|あるとき|ないとき).{0,15}申(?:し)?出/.test(q)
    const date = m[0].match(/^(\d{1,2})月(\d{1,2})日/)
    const looseInvalid = date && !calendar('2024年' + date[1] + '月' + date[2] + '日', '')
    if (!invalidDay && !looseInvalid && !alt) {
      if (month <= 4) f.timing = 'winter'
      else if (month === 5) f.timing = 'last'
      else if (
        /(?:一括徴収(?:の|を)?|本人の)?申(?:し)?出(?:は|が|を)?(?:な[しく]|していな|ませんでした|ありません|ない|なかった)|一括徴収を希望し(?:な[いか]|ません)/.test(
          q,
        )
      )
        f.timing = 'absent'
      else if (
        /(?:一括徴収(?:の|を)?|本人の)申(?:し)?出(?:は|が|を)?(?:あり|済|した|しました)|一括徴収を申(?:し)?出(?:まし)?た/.test(
          q,
        )
      )
        f.timing = 'requested'
    }
  }
  if (f.timing === 'last' || f.timing === 'absent') return
  const balance = amount(
    q,
    /(?:住民税(?:の)?|翌月以降(?:の)?)?(?:未徴収(?:税)?額|未徴収分|住民税の残(?:り|額)|残りの住民税)|(?:^|[。!?、,;]|住民税(?:の)?|翌月以降(?:の)?)残額/,
  )
  const payable = amount(
    q,
    /5月(?:31日|末)まで(?:に|の)?(?:支払われる|支払う)?(?:支払(?:い)?(?:予定)?額|給与(?:・退職手当等|と退職金)?(?:の合計)?|退職手当等)/,
  )
  if (
    balance !== undefined &&
    balance > 0 &&
    (!/ローン|返済|借入|借金|債務|違約金|預金|貯金|クレジット|ふるさと納税/.test(q) ||
      /住民税の?(?:残額|残り|未徴収)|残りの住民税/.test(q))
  )
    f.balance = balance
  if (payable !== undefined) f.payable = payable
}

export function residentFacts(id: string, question: string): Facts | undefined {
  if (!residentIds.has(id)) return
  const f: Facts = {}
  const s = quantityWords(question.normalize('NFKC').replace(/\s/g, '')).replace(
    /(?:令和|[rR])([1-9]\d?)年度/g,
    (_, n) => String(2018 + Number(n)) + '年度',
  )
  const q = normalizeDates(s)
  if (collectionIds.has(id)) return collectionFacts(id, q ?? '')
  if (
    !q ||
    /ではなく|じゃなく|訂正|不確か|取り?消|未定|だいたい|およそ|仮に|別の人|違う人|夫と妻|各人|合算|変更前|変更後|更正|差引前|[~〜→]/.test(
      q,
    )
  )
    return f
  if (id === 'resplace') {
    moveFacts(q, f)
    return f
  }
  if (id === 'resexit') {
    exitFacts(q, f)
    return f
  }
  const requests = residentRequests(q)
  const channels = [...requests.keys()].filter((k) => ['respay', 'resbill', 'respension'].includes(k))
  const incompatible = channels.length > 1 || /併用|年金と給与|給与と年金|普通徴収と特別徴収/.test(q)
  const explicit =
    id === 'respay'
      ? /(?:給与(?:天引き|分|特別徴収)|給与からの特別徴収)の?(?:住民税の?)?年税額/
      : id === 'resbill'
        ? /普通徴収(?:分)?の?(?:住民税の?)?年税額/
        : /(?:年金特別徴収|年金分|公的年金分)の?(?:住民税の?)?年税額/
  // With one shared figure for a comparison propose it once. The other
  // collection method still needs a deliberate reuse action or its own figure.
  const first = [...channels].sort((a, b) => q.indexOf(requests.get(a)!) - q.indexOf(requests.get(b)!))[0]
  const common =
    channels.length === 2 &&
    channels.includes('resbill') &&
    channels.includes('respay') &&
    first === id &&
    /同じ|比較|比べ/.test(q) &&
    !/併用|別々|異なる|分ずつ|年金/.test(q) &&
    /(?:住民税の?|同じ|通知書の?)年税額(?:は|が|:)?[\d,億万千百]+円/.test(q) &&
    [...q.matchAll(/年税額/g)].length === 1 &&
    !/(?:給与|普通徴収|天引き)(?:分)?の?(?:住民税の?)?年税額/.test(q)
  const otherTax = /固定資産税|事業税|自動車税|消費税|所得税|保険料|ふるさと納税|ローン/.test(q)
  const annual =
    (id === 'respension' && requests.has('resprior') ? currentAnnual(q) : undefined) ??
    amount(q, explicit) ??
    (!incompatible || common
      ? amount(
          q,
          otherTax
            ? id === 'resbill' &&
              /普通徴収/.test(q) &&
              !/固定資産|事業税|自動車税|消費税|保険料|ふるさと納税|所得税の?(?:通知|納付書)/.test(q)
              ? /(?:住民税|納付書|住民税の通知書)(?:の)?(?:年税額|年額)/
              : /住民税(?:の)?(?:年税額|年額)/
            : /(?:住民税の?|通知書(?:にある|の|記載の)?)?年税額|住民税(?:の)?年額/,
        )
      : undefined)
  if (annual !== undefined && annual > 0) f.annual = annual
  if (id === 'respension') {
    const provisional = amount(
      q,
      /仮徴収(?:済み?|した|された)?(?:税?額|分)?(?:の|は)?(?:3回分の?)?(?:合計(?:額)?|総額|計)/,
    )
    if (provisional !== undefined) f.provisional = provisional
  }
  return f
}

export const residentReplies: Record<string, Record<string, string[]>> = {
  ...collectionReplies,
  'resplace.applicability': {
    standard: ['国内で1回、住民票と住所は一致', '国内1回で住民票と一致'],
    review: ['住民票と違う', '海外転出', '複数回転居'],
  },
  'resbill.applicability': {
    standard: ['通常の4期分割', '4期で初回に端数を合算'],
    review: ['一括', '年1回', '併用', '変更通知'],
  },
  'respay.applicability': {
    standard: ['6月から通常の12回', '6月から翌5月の12回'],
    review: ['途中変更', '一度に全額', '転職した'],
  },
  'respension.applicability': {
    standard: ['前年度から継続し3回仮徴収済み', '前年から継続で仮徴収済み'],
    review: ['初年度', '今年から', '中止', '転出した'],
  },
  'resexit.applicability': {
    standard: ['給与から徴収中で引継ぎも未払いもなし'],
    review: ['転職先で継続', '未払いあり', '引継ぎあり'],
  },
  'resexit.timing': {
    requested: ['6〜12月で申出あり', '申出ありで12月退職', '12月退職で申出あり'],
    absent: ['6〜12月で申出なし', '申出なしで12月退職', '12月退職で申出なし'],
    winter: [1, 2, 3, 4].flatMap((n) => [n + '月', n + '月退職', n + '月に退職', n + '月末で退職']),
    last: ['5月', '5月退職', '5月に退職', '5月末で退職'],
    review: ['退職月が不明', '申出の有無が不明'],
  },
}
