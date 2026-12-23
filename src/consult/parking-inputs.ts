import type { Facts } from '../engine.ts'
import { parkingIds } from '../router/parking.ts'
import { calendar, normalizeDates } from './dates.ts'

const vehicle = {
  car: ['普通車', '普通自動車'],
  large: [
    '大型車',
    '大型自動車',
    '中型車',
    '中型自動車',
    '準中型車',
    '準中型自動車',
    '大型特殊自動車',
    '重被牽引車',
  ],
  bike: [
    '二輪',
    '二輪車',
    '自動二輪',
    '原付',
    '原付車',
    '原動機付自転車',
    '原動機付き自転車',
    '普通自動二輪車',
    '大型自動二輪車',
    '小型特殊自動車',
  ],
  unknown: ['車種不明', '車種がわからない', '車種が不明'],
}
const violation = {
  parking: [
    '一般の駐車禁止',
    '駐車禁止の一般区分',
    '駐車禁止で専用以外',
    '駐車禁止で専用ではない',
    '別表第一の四',
  ],
  standing: [
    '一般の駐停車禁止',
    '駐停車禁止の一般区分',
    '駐停車禁止で専用以外',
    '駐停車禁止で専用ではない',
    '別表第一の二',
  ],
  specialPark: ['専用の駐車禁止', '高齢運転者等専用の駐車禁止', '別表第一の三'],
  specialStop: ['専用の駐停車禁止', '高齢運転者等専用の駐停車禁止', '別表第一の一'],
  timed: ['別表第一の五', '指定枠内の時間超過', '指定枠で指定方法の時間超過'],
  unknown: ['区分が不明', '区分不明', '放置ではない', '標識不明'],
}
export const parkingReplies: Record<string, Record<string, string[]>> = {
  'parkamount.vehicle': vehicle,
  'parkuse.vehicle': vehicle,
  'parkamount.violation': violation,
  'parkday.applicability': {
    standard: ['標章の取付日', '取付日を確認済み', '確認標章の日です'],
    review: ['通知の到着日', '弁明通知書の日付', '納付命令の日付'],
  },
  'parkuse.applicability': {
    standard: ['今回の命令あり除外も確認済み', '今回の命令ありで集計確認済み'],
    review: ['今回を含んでいる', '今回の命令なし', '集計条件が不明'],
  },
  'parkuse.history': {
    none: ['なし', '0回', '前歴なし'],
    once: ['1回', '一回', '前歴1回'],
    repeated: ['2回', '2回以上', '二回以上', '前歴2回以上'],
    unknown: ['前歴不明', '前歴が不明'],
  },
  'parkcredit.stage': {
    paid: ['命令後納付済み', '命令後に払った', '命令後に徴収済み'],
    unpaid: ['命令後未納で仮納付なし', '命令ありで納付も徴収もなし'],
    declined: ['仮納付後に命令しない通知を受領', '仮納付後命令しない書面あり'],
    wait: ['仮納付だけ', '仮納付して処理中', '別件かも', '状況不明'],
  },
  'parkcredit.driverEvent': {
    fine: ['反則金を納付済み', '反則金の納付を確認', '反則金は納付済み'],
    charged: ['起訴', '起訴された', '公訴提起'],
    family: ['家裁の審判に付された', '家庭裁判所の審判に付された'],
    unverified: ['不明', '出頭しただけ', '告知だけ', '仮納付のみ', '仮納付しただけ'],
  },
}
// Propose only explicitly identified values. A generic parking prohibition
// alone doesn't rule out the dedicated category. Neither party's status,
// a formal order nor a statutory exclusion follows from "both paid".
function proposedVehicle(s: string) {
  const found = Object.entries(vehicle).filter(
    ([k, words]) => k !== 'unknown' && words.some((w) => s.includes(w)),
  )
  if (
    found.length !== 1 ||
    /車種不明|以外|ではな|かも|軽自動車|自転車の撤去|別の車|[二2]台|複数|車種を変|車種によ/.test(s)
  )
    return
  if (
    /(?:購入|買っ|所有|登録|通勤|免許|運転できる|保険|自動車税|所得税|住民税|申告)/.test(s) &&
    !found[0][1].some(
      (w) => s.includes(w + 'の放置') || s.includes(w + 'で放置') || s.includes('放置違反金は' + w),
    )
  )
    return
  return found[0][0]
}
function marker(s: string): Facts {
  const tokens = [
    ...s.matchAll(/(?<![\d./-])(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}[-/]\d{1,2}[-/]\d{1,2})(?![\d./-])/g),
  ]
  if (tokens.length !== 1) return {}
  const m = tokens[0],
    day = calendar(m[0], '')
  const left = s.slice(0, m.index),
    right = s.slice(m.index + m[0].length)
  if (
    !day ||
    /^(?:以前|以降|前|後|間|の翌|の前|から数えた|かも|では|でなく|か[0-9]|のはず|だと思|だったら|の予定)/.test(
      right,
    )
  )
    return {}
  if (
    /標章(?:の|を|が)?(?:取り?付け?日|貼付日|貼られた日|付いた日|ついた日|が付けられた日)(?:は|が|:)?$/.test(
      left,
    ) ||
    /^(?:に|付で)?(?:警察に|警察の)?(?:放置(?:車両|駐車)(?:の)?)?(?:確認)?標章(?:が|を)?(?:取り?付け|付い|つい|貼られ|張られ)/.test(
      right,
    ) ||
    (/標章(?:の|を|が)?$/.test(left) && /^に(?:取り?付け|付い|つい|貼られ|張られ)/.test(right))
  )
    return { markedOn: day }
  return {}
}
export function parkingFacts(id: string, q: string): Facts | undefined {
  if (!parkingIds.has(id)) return
  const s = normalizeDates(q.normalize('NFKC').replace(/\s/g, ''))
  if (
    !s ||
    /かもしれ|たぶん|かどうか|不確か|間違|訂正|ではな|でなく|じゃな|頃|ごろ|だいたい|未確認|か不明|だったはず|[→~〜]|または|もしくは|あるいは|又は|別件|別の車|仮に|例えば|予定/.test(
      s,
    )
  )
    return {}
  if (id === 'parkday') return marker(s)
  if (id === 'parkcredit') return {}
  const facts: Facts = {}
  const v = proposedVehicle(s)
  if (v) facts.vehicle = v
  if (id === 'parkamount') {
    const found = Object.entries(violation).filter(
      ([k, words]) => k !== 'unknown' && words.some((w) => s.includes(w)),
    )
    if (
      found.length === 1 &&
      !/駐車禁止.*駐停車禁止|駐停車禁止.*駐車禁止|以外|どちら|対象外|違う|一般と専用|比較/.test(s)
    )
      facts.violation = found[0][0]
  } else {
    const history = [
      ...s.matchAll(
        /(?:車両)?使用制限(?:命令)?(?:の)?前歴(?:は|が|:)?(なし|無し|[0-9]{1,3}回(?:以上)?)(?!未満|超|程度|ほど|くらい|以下|か|又)/g,
      ),
    ]
    if (history.length === 1 && !/前歴.{0,7}(?:以上|以下|未満|ほど|程度|くらい|か[0-9])/.test(s)) {
      const n = parseInt(history[0][1], 10)
      facts.history = n >= 2 ? 'repeated' : n === 1 ? 'once' : 'none'
    }
    const count = [
      ...s.matchAll(
        /(?:過去|前)(?:の)?(?:6か月|6カ月|6ヶ月|半年)(?:の|で|以内の|間の)?(?:対象)?納付命令(?:は|が|:)?(0|[1-9]\d{0,3})回(?!以上|以下|未満|超|程度|ほど|くらい|か|目|又)/g,
      ),
    ]
    if (count.length === 1 && !/今回を含|今回も入れ|合計|全部|総数|取り?消|見込み/.test(s))
      facts.orders = Number(count[0][1])
  }
  return facts
}
