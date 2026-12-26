import { weekNames, workdays, type WeekKey } from '../rules/week-overtime.ts'
import type { Facts } from '../engine.ts'
import { payMinutes } from './pay-inputs.ts'

export const weekReplies: Record<string, Record<string, string[]>> = {
  'weekextra.applicability': {
    standard: [
      '通常制で同じ週',
      '通常制の同じ週',
      '8時間40時間制で同じ週',
      '通常の週40時間制で同じ週',
      '通常制で同一週',
    ],
    review: [
      '変形労働時間制',
      'フレックス',
      'フレックスタイム制',
      '変形制です',
      '複数の勤務先',
      '週44時間制',
      '夜勤で日をまたぐ',
      '制度が不明',
    ],
  },
  'weekextra.holiday': {
    ...Object.fromEntries(
      workdays.map((k) => [
        k,
        [
          weekNames[k] + '曜に働いた',
          weekNames[k] + '曜日は勤務',
          weekNames[k] + '曜に出勤',
          weekNames[k] + '曜勤務',
          weekNames[k] + '曜',
          weekNames[k] + '曜日',
        ],
      ]),
    ),
    none: [
      '働いていません',
      '休みました',
      '法定休日勤務なし',
      '法定休日は休み',
      '法定休日は出勤していません',
      'なし',
      '働かなかった',
      '出勤なし',
      '出勤しなかった',
    ],
    review: ['法定休日が不明', '指定が不明', '4週4日制', 'どの日か分からない'],
  },
}

const day = '[月火水木金土日]'
const weekday = day + '(?:曜日?)?'
const days =
  '(?:平日|' +
  weekday +
  '(?:から|~|〜|[-ー])' +
  weekday +
  '(?:まで)?|' +
  weekday +
  '(?:[・と]?' +
  weekday +
  '){0,6})'
const label = '(?:の)?(?:実働|実労働|勤務)(?:時間)?'
const length = String.raw`(?:\d{1,4}(?:\.\d{1,2})?(?:時間(?:半|\d{1,2}分)?|[hH])|\d{1,4}分|お?休み|休んだ|非番|勤務なし|出勤なし|休暇|休)`
const pattern = new RegExp(
  '(?<![0-9毎年月火水木金土日曜翌先今来昨])(' +
    days +
    ')(?:(?:が|は)?(?:法定休日|所定休日)(?:の|で)?)?(?:' +
    label +
    ')?(?:は|も|に|が|:|=)?(?:いずれも|それぞれ|すべて|全て|毎日|各日|各|毎回)?(?:' +
    label +
    ')?(?:は|が|:)?(' +
    length +
    ')',
  'g',
)
const names = '月火水木金土日'
function group(raw: string): WeekKey[] {
  if (raw === '平日') return workdays.slice(0, 5)
  const clean = raw.replace(/曜日?|まで|[・と]/g, '')
  if (/から|~|〜|[-ー]/.test(clean)) {
    const i = names.indexOf(clean[0]),
      j = names.indexOf(clean[clean.length - 1])
    return j < i ? [] : workdays.slice(i, j + 1)
  }
  return Array.from(clean).map((d) => workdays[names.indexOf(d)])
}
export function shiftMinutes(s: string) {
  if (
    /^(?:休み?|お休み|休んだ|非番|勤務なし|出勤なし|休暇|なし|無し|休みでした|働いていません|勤務しなかった|ゼロ)$/.test(
      s,
    )
  )
    return 0
  return payMinutes(s.replace(/[hH]$/, '時間'))
}
export function weekInputs(text: string): Facts {
  const source = text.normalize('NFKC')
  const s = source.replace(/\s/g, '')
  const facts: Facts = {}
  // Never deduce a break, a legal holiday, the week boundary or eligibility.
  if (
    !s ||
    /\d\s+\d/.test(source) ||
    /仮に|予定|かもしれ|およそ|だいたい|たぶん|訂正|変更|正しくは|ではなく|じゃなく|かどうか|祝日を除|同僚|妻[はがの]|夫[はがの]|知人|家族[はがの]|比較|2週|二週|翌週|来週|先々週|別の週|前の週|先週.*今週|今週.*先週|他の会社|複数の?勤務先|休憩(?:を|込|含|[0-9])|拘束|合算|日付|出退勤|始業|終業|時刻/.test(
      s,
    )
  )
    return facts
  const seen = new Set<WeekKey>()
  const matches = Array.from(s.matchAll(pattern))
  const shortLabels = new Set(matches.filter((m) => /^[月火水木金土日]$/.test(m[1])).map((m) => m[1]))
  for (const m of matches) {
    // A standalone 日 in 日8時間 or 日40分 is a unit, not Sunday.
    if (shortLabels.size < 3 && /^[月火水木金土日]$/.test(m[1]) && !/^(?:[月火水木金土日][:=])/.test(m[0]))
      continue
    const tail = s.slice(m.index + m[0].length)
    if (
      /^(休|お?休み|休暇)$/.test(m[2]) &&
      /^(?:憩|日|業|出勤|なのに|のはず|だったが|だが|だけど|でも|のところ)/.test(tail)
    )
      continue
    if (
      /^(?:[0-9.:分秒半]|程|ぐらい|前後|以上|未満|程度|くらい|以内|超|弱|強|ほど|ずつ残業|(?:の|は|が)?(?:残業|法定時間外|時間外|有給|有休|休憩|欠勤|遅刻|早退|休ん|休暇|昼休)|[〜~]|から|か[0-9]|と[0-9]|(?:で)?合計|分の|給|を除|足す|追加|多く|短縮|減)/.test(
        tail,
      )
    )
      continue
    if (
      /残業(?:は|が)?$|時間外(?:は|が)?$|所定(?:時間)?(?:は|が)?$|合計|祝日を除/.test(
        s.slice(Math.max(0, m.index - 6), m.index),
      )
    )
      continue
    const value = shiftMinutes(m[2])
    if (value === undefined || value > 1440) continue
    for (const k of group(m[1])) {
      if (seen.has(k) && facts[k] !== value) delete facts[k]
      else facts[k] = value
      seen.add(k)
    }
  }
  const holidays = new Set<string>()
  if (
    /法定休日(?:の|は|に|には)?(?:の?勤務|出勤|労働)?(?:は|が)?(?:なし|無し|休み|働いていない|働いていません|出勤していない|0(?:分|時間))(?![0-9分半])/.test(
      s,
    )
  )
    holidays.add('none')
  for (const k of workdays) {
    const name = weekNames[k] + '曜日?'
    const explicit = new RegExp('(?:' + name + '(?:が|は|の)?法定休日|法定休日(?:は|が|の)?' + name + ')')
    if (!explicit.test(s) || facts[k] === undefined) continue
    holidays.add(facts[k] === 0 ? 'none' : k)
  }
  if (
    holidays.size === 1 &&
    !/法定休日.{0,7}(?:不明|分から|未定|だと|仮定|かも|指定なし|ですか|以外|ではな|じゃな|とする)|4週4日/.test(
      s,
    )
  )
    facts.holiday = [...holidays][0]
  return facts
}
