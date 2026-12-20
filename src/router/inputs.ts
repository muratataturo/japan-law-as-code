import { fieldError, validDate, type Facts } from '../engine.ts'
import { getRule } from '../registry.ts'

// Validate the whole decimal group before discarding separators. Smaller parts
// in a compound number may not overflow into a unit already supplied.
export function yen(raw: string) {
  const thousands = /^(?:([1-9]\d{0,3})万)?([1-9])千(?:([1-9])百)?$/.exec(raw)
  if (thousands)
    return Number(thousands[1] ?? 0) * 10000 + Number(thousands[2]) * 1000 + Number(thousands[3] ?? 0) * 100
  const parts = /^(?:([\d,]+)億)?(?:([\d,]+)万)?([\d,]+)?$/.exec(raw)
  if (!parts || !raw) return
  let value = 0
  let larger = false
  for (const [i, part] of parts.slice(1).entries()) {
    if (part === undefined) continue
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(part)) return
    const digits = part.replaceAll(',', '')
    const n = Number(digits)
    if (!Number.isSafeInteger(n) || (larger && digits.length > 4)) return
    value += n * [1e8, 1e4, 1][i]
    larger = true
  }
  return Number.isSafeInteger(value) ? value : undefined
}

export function minutes(text: string) {
  const m = /^(?:(\d{1,4})時間(半)?)?(?:(\d{1,4})分)?$/.exec(text)
  if (!m || (!m[1] && !m[3]) || (m[2] && m[3]) || (m[1] && Number(m[3]) >= 60)) return
  return Number(m[1] || 0) * 60 + (m[2] ? 30 : Number(m[3] || 0))
}

function breakTimes(s: string): Facts {
  const values: Facts = {}
  const anchor =
    /(実働|実労働(?:時間)?|勤務時間|休憩(?:時間)?)(?:が|は|で|:|を)?(\d+時間(?:半|\d+分)?|\d+分|なし|無し)(?![\d.分半秒])/g
  for (const [, name, amount] of s.matchAll(anchor)) {
    const key = name.startsWith('休憩') ? 'rest' : 'work'
    const value = key === 'rest' && /^(なし|無し)$/.test(amount) ? 0 : minutes(amount)
    if (value === undefined || Object.hasOwn(values, key)) return {}
    values[key] = value
  }
  // An extra duration can qualify or contradict the labelled time.
  const remainder = s.replace(anchor, '')
  if (/\d(?:時間|分|秒)/.test(remainder)) return {}
  if (values.work !== undefined && /実働|実労働|勤務時間/.test(remainder)) return {}
  if (values.rest !== undefined && /休憩/.test(remainder)) return {}
  // A requested, mandatory or denied duration is not evidence of time actually taken.
  if (
    /(?:必要|法定|規定|希望|予定|理想)(?:な|の|する)?休憩/.test(s) ||
    /(?:時間半?|分|休憩|なし)(?:は|を|も|が|の|って|だけ|じゃ)?(?:最低|本当に|必ず)?(?:必要|義務|必須|する予定|予定|希望|欲し|ほし|取るべき|とるべき|とりたい|取りたい|取る必要|とる必要|休みたい|休める|休めます|もらえ|取れる|取れな|取れず|取れません|取れます|とれな|とれます|取らな|取らず|取ってな|取っていな|取っていません|取りません|とりません|取る予定|取るはず|要る|いるの)/.test(
      s,
    )
  )
    delete values.rest
  return values
}

function calendarDate(s: string) {
  const days = [...s.matchAll(/(?<![\d.,])(\d{4})(年|[/-])(\d{1,2})(月|[/-])(\d{1,2})(日?)(?![\d./-])/g)]
  if (days.length !== 1) return
  const [, year, first, month, second, day, unit] = days[0]
  if (first === '年' ? second !== '月' || !unit : first !== second) return
  const rest = s.replace(days[0][0], '')
  if (/\d+(?:年|月|日|[/-]\d)/.test(rest)) return
  const date = year + '-' + month.padStart(2, '0') + '-' + day.padStart(2, '0')
  return validDate(date) ? date : undefined
}

// "他の対象元本" is a separate balance. Do not count it as this loan's principal.
const loanPrincipal = {
  key: 'principal',
  pattern:
    /(?:^|[、。,:;!?])(?:今回の)?(?:(?:借入れ?|貸付け?|ローン|借金)の?)?元本(?:が|は|の|:)?([\d,億万]+)円/,
}
const anchors: Record<string, { key: string; pattern: RegExp }> = {
  income: {
    key: 'taxable',
    pattern: /(?<!非)(?:課税所得|所得控除後(?:の総所得金額)?|課税総所得金額)(?:が|は|の|:)?([\d,億万]+)円/,
  },
  wage: { key: 'hourly', pattern: /(?<!最低|希望|想定)時給(?:が|は|の|:)?([\d,億万]+)円/ },
  interest: loanPrincipal,
  damages: loanPrincipal,
}

// Only propose complete labelled amounts. No automatic defaults for applicability,
// exception flags, consent, residence or dates with multiple possible readings.
export function unambiguousText(question: string) {
  if (question.length > 300) return
  const normalized = question.normalize('NFKC')
  if (/\d\s+\d/.test(normalized)) return
  const s = normalized.replace(/\s/g, '')
  if (
    /違って|じゃなかった|ではなかった|とは限ら|なかったのに|ないか|ではなく|じゃなく|ではない|じゃない|でなく|違う|を除く|含まれる|を除いて|不明|仮に|または|又は|もしくは|かもしれ|未確認|どちら|(?<!契)約\d|およそ|だいたい|程度|くらい|ぐらい|前後|以上|以下|未満|(?<!何(?:年|日|[ヶカか箇]?月))以内|超え|を含|(?<!申|申し)込み|〜|~|(?:\d|円|分|時間|%)から\d|(?<!\d)[+−-]\d/.test(
      s,
    )
  )
    return
  return s
}

export function suggestions(id: string, question: string): Facts {
  const rule = getRule(id)
  const s = unambiguousText(question)
  if (!rule || !s) return {}
  const facts: Facts = {}
  const put = (key: string, value: unknown) => {
    const field = rule.fields[key]
    if (field && (typeof value === 'number' || typeof value === 'string') && !fieldError(field, value))
      facts[key] = value
  }
  if (id === 'break') {
    const times = breakTimes(s)
    for (const [key, v] of Object.entries(times)) put(key, v)
    if (Object.keys(times).length !== Object.keys(facts).length) return {}
  }
  if (id === 'holiday' || id === 'wage') put('day', calendarDate(s))
  if (id === 'notice') {
    const days = [...s.matchAll(/(?<![\d.,年月日])(\d{1,4})日前/g)]
    if (days.length === 1 && !/\d+日/.test(s.replace(days[0][0], ''))) put('notice', Number(days[0][1]))
  }
  const anchor = anchors[id]
  if (anchor && s.split('円').length === 2 && !/円(?:[\d半]|と\d+銭)/.test(s)) {
    const raw = anchor.pattern.exec(s)?.[1]
    if (raw) put(anchor.key, yen(raw))
  }
  const rates = s.replaceAll('パーセント', '%').replace('契約年率(0.01%単位)', '契約年率')
  if (['interest', 'damages', 'consumer-delay'].includes(id) && rates.split('%').length === 2) {
    const rate = /(?:年利|年率|(?<!\d)年)(?:が|は|の|:)?(\d{1,4})(?:\.(\d{1,2}))?%(?![\d.])/.exec(rates)
    if (rate) put('rate', Number(rate[1] + (rate[2] ?? '').padEnd(2, '0')))
  }
  return facts
}
