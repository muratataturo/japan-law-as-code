import type { Facts } from '../engine.ts'
import { yen } from '../router/inputs.ts'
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
    /(?:前(?:年|年度|回)|昨年|旧|毎月|月額|1回|一回|月々|概算|一人|1人|所得税|事業税|自動車税|固定資産税|給与収入|給料|年金収入|年収|見込|仮定|予想|約|ほぼ).{0,6}$/.test(
      line.slice(0, hit.index),
    )
  )
    return
  return yen(hit[1])
}

function moveFacts(q: string, f: Facts) {
  const fiscal = one([...q.matchAll(/(?<![\d.])((?:19|20)\d{2})年度/g)])
  if (fiscal && Number(fiscal[1]) >= 1901 && !/(?:〜|~|から|まで|又は|または)\d{2,4}年度/.test(q))
    f.fiscal = Number(fiscal[1])
  const dates = [
    ...q.matchAll(/(?<![\d./-])(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}[-/]\d{1,2}[-/]\d{1,2})(?![\d./-])/g),
  ]
  const hit = one(
    dates.filter(
      (m) =>
        /(?:転居日|引っ?越し日|転入日|新住所に移った日)(?:は|が|:)?$/.test(q.slice(0, m.index)) ||
        /^(?:に|から|付で)?(?:他市に|別の市に|新住所に|市外へ|市外に|市内へ|市内に)?(?:引っ?越|転居|転入|住み始め)/.test(
          q.slice(m.index! + m[0].length),
        ),
    ),
  )
  if (!hit || /予定|見込|頃|ごろ|転居前後|2回|何度|複数回|住民票だけ/.test(q)) return
  const moved = calendar(hit[0], '')
  if (moved) f.moved = moved
}
function exitFacts(q: string, f: Facts) {
  const months = [
    ...q.matchAll(
      /(?<!\d)(1[012]|0?[1-9])月(?:末(?:日)?|(?:[12]?\d|3[01])日)?(?:に|で|をもって|付で|の)?(?:退職|辞め|やめ|退社)|(?:退職月|退職したの)(?:は|が|:)?(1[012]|0?[1-9])月/g,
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
    if (!invalidDay) {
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
    /(?:住民税(?:の)?|翌月以降(?:の)?)?(?:未徴収(?:税)?額|未徴収分|住民税の残(?:り|額)|残りの住民税)|残額/,
  )
  const payable = amount(
    q,
    /5月(?:31日|末)まで(?:に|の)?(?:支払われる|支払う)?(?:支払(?:い)?(?:予定)?額|給与(?:・退職手当等|と退職金)?(?:の合計)?|退職手当等)/,
  )
  if (balance !== undefined && balance > 0) f.balance = balance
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
  if (
    !q ||
    /ではなく|じゃなく|訂正|不確か|取り?消|未定|だいたい|およそ|仮に|別の人|違う人|夫と妻|各人|合算|訂正|変更前|変更後|更正|差引前|[~〜→]/.test(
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
  const channels = [...residentRequests(q).keys()].filter((k) =>
    ['respay', 'resbill', 'respension'].includes(k),
  )
  const incompatible = channels.length > 1 || /併用|年金と給与|給与と年金|普通徴収と特別徴収/.test(q)
  const explicit =
    id === 'respay'
      ? /(?:給与(?:天引き|分|特別徴収)|給与からの特別徴収)の?(?:住民税の?)?年税額/
      : id === 'resbill'
        ? /普通徴収(?:分)?の?(?:住民税の?)?年税額/
        : /(?:年金特別徴収|年金分|公的年金分)の?(?:住民税の?)?年税額/
  const annual =
    amount(q, explicit) ??
    (!incompatible
      ? amount(q, /(?:住民税の?|通知書(?:にある|の|記載の)?)?年税額|住民税(?:の)?年額/)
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
