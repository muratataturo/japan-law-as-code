import { fieldError, type Facts, type Rule } from '../engine.ts'
import { minutes } from '../router/inputs.ts'
import { yenAmount } from './plan/salary-input.ts'

// Do not infer which elements of pay are eligible, a statutory holiday
// from a day off, or a statutory excess from mere attendance.
export const payReplies: Record<string, Record<string, string[]>> = {
  'paymonth.basis': {
    month: [
      '算入額確認済みで毎月同じ',
      '算入額を確認済みで毎月同じ',
      '月給の範囲を確認済みで毎月同じ',
      '範囲確認済みで月固定',
    ],
    year: [
      '算入額確認済みで年間から',
      '算入額を確認済みで年間から',
      '月給の範囲を確認済みで年間から',
      '範囲確認済みで月ごとに異なる',
    ],
    review: ['固定残業代あり', '固定残業代がある', '範囲が不明', 'どの手当か不明', '算入額が不明'],
  },
  'paymonth.work': {
    extra: ['法定時間外のみ', '法定時間外', '法定外残業だけ', '法定時間外労働のみ'],
    holiday: ['法定休日のみ', '法定休日', '法定休日だけ', '法定休日労働のみ'],
    mixed: ['法定時間外と法定休日', '両方', '両方あります', '法定休日と法定時間外'],
    night: ['所定内深夜だけ', '所定内の深夜だけ', '所定内深夜のみ'],
    review: ['区分が分からない', '区分が不明', '代替休暇あり', '代替休暇がある'],
  },
}

export function payYen(s: string) {
  const match = /^(\d{1,4})\.(\d{1,4})万円?$/.exec(s)
  if (match) return Number(match[1]) * 10000 + Number(match[2].padEnd(4, '0'))
  return yenAmount(s)
}

export function payMinutes(value: string) {
  const s = value.replace(/^(?:[1-9]\d{0,2})(?:,\d{3})+(?=(?:時間|分))/, (m) => m.replaceAll(',', ''))
  const m = /^(\d{1,4})\.(\d{1,2})時間$/.exec(s)
  if (m) {
    const total = Number(m[1] + m[2].padEnd(2, '0'))
    return total % 5 === 0 ? (total * 3) / 5 : undefined
  }
  const only = /^(\d{1,6})分$/.exec(s)
  return only ? Number(only[1]) : minutes(s)
}

const duration = String.raw`(?:[0-9,]+(?:\.\d+)?時間(?:半|\d+分)?|[0-9,]+分)`
const cash = String.raw`(?:\d{1,4}\.\d{1,4}万円?|[〇零一二三四五六七八九十百千万億\d,]+(?:円|万))`
const connector = String.raw`(?:時間)?(?:の合計|の時間|合計|分)?(?:は|が|を|:|=|で)?(?:月に|月|毎月|合計)?`
const uncertain =
  /約\d|およそ\d|たぶん|多分|だいたい|前後|以上|以下|未満|くらいの|程度|見込み|予定|仮定|たとえば|例えば|想定|もしも|希望|不明|かも|比較|か[0-9]|(?:から|ないし|または|もしくは|と|とで|や)[0-9]|[~〜～±−‐\-]\d|[0-9][\d万千百円時間分]*ではな|去年|昨年|前職|別の会社|転職|先月|複数月|累計|合算|平均月給|世帯|同僚|友人|知人|家族の|妻[はがの]|夫[はがの]|親[はがの]|他人|彼女|他社|部下|上司|父[はがの]|母[はがの]|配偶者|子供[はがの]|子ども[はがの]|兄弟|姉妹|友達|同居人|の例|以前|取消|嘘|うそ|間違|訂正|ていせい|修正|[→⇒↔⇔]|じゃな|ではなく|くはない|の予定|仮に|誤記|[、,](?:いや|やっぱり)|はなしでは|ではありません|だったか|ないとは|かどうか|([万時間分円])(?:ほど|位|くらい|ぐらい)/
const definitions: [string, string][] = [
  [
    'yearMinutes',
    String.raw`(?:年間|1年間|年合計|1年|年)の?所定(?:労働|勤務)?|所定(?:労働|勤務)?時間(?:は|が|の)?年間?`,
  ],
  [
    'monthMinutes',
    String.raw`(?<!年)(?<!年間)(?<!年の)(?<!年間の)(?<!日)(?<!日の)(?<!週)(?<!週の)(?<!年平均)(?<!年平均の)(?<!月平均)(?<!月平均の)所定(?:労働|勤務)?(?!時間(?:は|が|の)?年間?)`,
  ],
  ['overtimeMinutes', String.raw`(?<!所定)(?:法定時間外|法定外残業)(?:労働|勤務)?`],
  ['holidayMinutes', String.raw`法定休日(?:の)?(?:出勤|労働|勤務)?`],
  ['nightMinutes', String.raw`深夜(?:帯の|の)?(?:勤務|労働|分|帯)?`],
]
export function payInputs(rule: Rule, text: string): Facts {
  const normalized = text.normalize('NFKC')
  const s = normalized.replace(/\s/g, '')
  const facts: Facts = {}
  if (!s || uncertain.test(s) || /\d\s+\d/.test(normalized)) return facts
  const seen = new Set<string>()
  function put(key: string, n?: number) {
    if (seen.has(key) && facts[key] !== undefined && facts[key] === n) return
    if (seen.has(key)) {
      delete facts[key]
      return
    }
    seen.add(key)
    if (n !== undefined && !fieldError(rule.fields[key], n)) facts[key] = n
  }
  const money = new RegExp(
    String.raw`(?:月給(?:制)?|月額(?:給与|賃金)|月俸)(?:の?額面|の?算入額)?(?:が|は|:|=|で)?(${cash})|(?<![\d,.\-万億千百十])(${cash})の月給`,
    'g',
  )
  if (
    !/基本給|手取り(?:の|は|で)?月給|税込手取|年収から|賞与込|固定(?:残業|給)|残業代込|みなし|含む|込み/.test(
      s,
    )
  )
    for (const m of s.matchAll(money)) {
      const after = s.slice(m.index + m[0].length)
      const before = s.slice(0, m.index)
      if (
        (m[2] &&
          /年収|年俸|賞与|ボーナス|年額|日給|時給|手当|残業代|収入|年金|利益|所得|売上|譲渡|薬代|医療費|贈与|保険料|課税/.test(
            before.split(/[、,。!?;]/).at(-1)!,
          )) ||
        /^(?:[0-9.億万千百十円]|,\d|弱|強|台|ずつ|では|じゃ|から|まで|〜|~|と月給)/.test(after)
      )
        put('basePay')
      else put('basePay', payYen(m[1] ?? m[2]!))
    }
  for (const [key, noun] of definitions) {
    const re = new RegExp(String.raw`(?:${noun})${connector}(${duration})`, 'g')
    for (const m of s.matchAll(re)) {
      const before = s.slice(0, m.index)
      const after = s.slice(m.index + m[0].length)
      if (
        /(?:1日(?:あたり|当たり)?|毎日|日平均|1?週(?:間|合計)?|毎週|年間平均|年平均|1日平均|1日につき)(?:の|で|に|は)?$/.test(
          before,
        ) ||
        /^(?:[0-9半]|分(?!の賃金|の残業代|の割増)|と\d+分|[×÷+]|ずつ|から|まで|ごと|で毎日|で週|ずつ毎日|では|じゃ|あたり|当たり|超(?:え|の)|程度|以内|〜|~)/.test(
          after,
        )
      )
        put(key)
      else put(key, payMinutes(m[1]!))
    }
  }
  if (
    /深夜(?:帯|勤務|労働|分)?(?:は|が|も)?(?:無し|なし|ゼロ|ない|ありません)(?!で(?:は|も)|こと|わけ|かも|とは|かは|かを|とし|なら|の場合|場合|とき|はず|でしょうか)/.test(
      s,
    )
  )
    put('nightMinutes', 0)
  if (facts.monthMinutes && facts.yearMinutes) {
    delete facts.monthMinutes
    delete facts.yearMinutes
  }
  return facts
}
