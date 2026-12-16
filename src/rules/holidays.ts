import { date, result, review, rule } from '../engine.ts'
import { dayAfter, weekday, displayDate } from './dates.ts'

// 春分日と秋分日は国立天文台の各年の暦要項から入力する。天文現象を外挿しない。
// https://eco.mtk.nao.ac.jp/koyomi/yoko/
const equinoxes: Record<number, [number, number]> = {
  2022: [21, 23],
  2023: [21, 23],
  2024: [20, 22],
  2025: [20, 23],
  2026: [20, 23],
  2027: [21, 23],
}
type Holiday = { kind: 'national' | 'substitute' | 'bridge'; name: string; basis: string }
function yearDays(year: number) {
  const days = new Map<string, Holiday>()
  const national = new Map<string, string>()
  const day = (m: number, d: number) =>
    year + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0')
  const monday = (month: number, n: number) => 1 + ((8 - weekday(day(month, 1))) % 7) + (n - 1) * 7
  const [spring, fall] = equinoxes[year]
  const list: [number, number, string][] = [
    [1, 1, '元日'],
    [1, monday(1, 2), '成人の日'],
    [2, 11, '建国記念の日'],
    [2, 23, '天皇誕生日'],
    [3, spring, '春分の日'],
    [4, 29, '昭和の日'],
    [5, 3, '憲法記念日'],
    [5, 4, 'みどりの日'],
    [5, 5, 'こどもの日'],
    [7, monday(7, 3), '海の日'],
    [8, 11, '山の日'],
    [9, monday(9, 3), '敬老の日'],
    [9, fall, '秋分の日'],
    [10, monday(10, 2), 'スポーツの日'],
    [11, 3, '文化の日'],
    [11, 23, '勤労感謝の日'],
  ]
  for (const [m, d, name] of list) {
    national.set(day(m, d), name)
    days.set(day(m, d), {
      kind: 'national',
      name,
      basis:
        m === 3 || name === '秋分の日'
          ? '国立天文台「暦要項」に掲載された日です。'
          : '祝日法に定める日です。',
    })
  }
  // Art. 3 refers to national holidays, not to other substitutes or bridge days.
  for (const [current, name] of national) {
    if (weekday(current) === 0) {
      let next = dayAfter(current)
      while (national.has(next)) next = dayAfter(next)
      days.set(next, {
        kind: 'substitute',
        name: '振替休日',
        basis: displayDate(current) + '（' + name + '）が日曜のため、その後で最初の国民の祝日でない日です。',
      })
    }
    const next = dayAfter(current)
    const other = national.get(dayAfter(current, 2))
    if (!national.has(next) && other)
      days.set(next, {
        kind: 'bridge',
        name: '国民の休日',
        basis: name + 'と' + other + 'に挟まれた日です。',
      })
  }
  return days
}
const calendar = new Map(Object.keys(equinoxes).map((key) => [Number(key), yearDays(Number(key))]))
export function holidayOn(value: string) {
  const year = calendar.get(Number(value.slice(0, 4)))
  return year ? (year.get(value) ?? null) : undefined
}
export const holiday = rule({
  id: 'holiday',
  area: '暮らし',
  name: '祝日と休日',
  primary: 'holiday.2.1',
  question: 'この日は祝日法上の休日？',
  scope:
    '2022〜2027年の国民の祝日、振替休日、国民の祝日に挟まれた休日を対象とします。会社の休業日や官公庁の閉庁日は別です。',
  reading: [
    { title: '国立天文台｜各年の暦要項', url: 'https://eco.mtk.nao.ac.jp/koyomi/yoko/' },
    { title: '内閣府｜国民の祝日について', url: 'https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html' },
  ],
  fields: { day: date('確認する日', '2022年から2027年までの暦に対応しています。') },
  run({ day }, step) {
    const found = holidayOn(day)
    if (found === undefined)
      return review('この年は、特例や春分日・秋分日を確認していないため収録していません。')
    step(
      '国民の祝日の照合',
      displayDate(day) +
        'は' +
        (found?.kind === 'national' ? found.name + 'です。' : '第2条の祝日には該当しません。'),
      'holiday.2.1',
    )
    if (found?.name === '建国記念の日')
      step('政令による日付', '建国記念の日は2月11日です。', 'foundation.body.1')
    if (found) {
      step(
        '休日となる根拠',
        found.basis,
        found.kind === 'national'
          ? 'holiday.3.1'
          : found.kind === 'substitute'
            ? 'holiday.3.2'
            : 'holiday.3.3',
      )
      return result('calculated', found.name + 'です', found.basis, { name: found.name, kind: found.kind })
    }
    step(
      '特別な休日の確認',
      '振替休日にも、両側を国民の祝日に挟まれた日にも該当しません。',
      'holiday.3.2',
      'holiday.3.3',
    )
    return result(
      'calculated',
      '祝日法上の休日ではありません',
      '土日でも、祝日法上は休日でない場合があります。',
      { name: 'なし', kind: 'ordinary' },
    )
  },
})
