import { choice, integer, invalid, result, rule, scope } from '../engine.ts'
import { gate } from './applicability.ts'

export const weekNames = {
  mon: '月',
  tue: '火',
  wed: '水',
  thu: '木',
  fri: '金',
  sat: '土',
  sun: '日',
} as const
export type WeekKey = keyof typeof weekNames
export const workdays = Object.keys(weekNames) as WeekKey[]
export const weekReading = {
  hours: {
    title: '大阪労働局　労働時間と休日の原則',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/hourei_seido_tetsuzuki/roudoukijun_keiyaku/hourei_seido/jikan2/kihon.html',
  },
  start: {
    title: '厚生労働省　改正労働基準法の施行について（週と日の起点）',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=00tb1899&dataType=1&pageNo=1',
  },
  rest: {
    title: '厚生労働省　土曜日と日曜日で手当が違う場合',
    url: 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/roudoujikan/q7.html',
  },
  swap: {
    title: '沖縄労働局　休日を翌週に振り替えた場合',
    url: 'https://jsite.mhlw.go.jp/okinawa-roudoukyoku/yokuaru_goshitsumon/jigyounushi/question_1_kyujitu.html',
  },
  example: {
    title: '厚生労働省　雇用調整助成金ガイドブック（所定外と法定外の区別）',
    url: 'https://www.mhlw.go.jp/content/001195139.pdf#page=14',
  },
  calculation: {
    title: '厚生労働省委託事業　労働時間判定表②・B、D、G、H欄の関係（計算の照合用）',
    url: 'https://www.mhlw.go.jp/content/001684461.pdf#page=38',
  },
}
const dayRef = 'labor.32.2',
  weekRef = 'labor.32.1',
  holidayRef = 'labor.35.1',
  payRef = 'labor.37.1'
const check = gate(
  '通常の1日8時間・週40時間制で、1つの勤務先の同じ1週間と法定休日を確認してください。変形労働、フレックス、週44時間の特例、複数の勤務先、日をまたぐ勤務などはこの計算の対象外です。',
  weekRef,
  dayRef,
  holidayRef,
  'labor.35.2',
  'labor.32_2.1',
  'labor.32_3.1',
  'labor.32_4.1',
  'labor.32_5.1',
  'labor.38.1',
  'labor.40.1',
  'workrules.25_2.1',
  'labor.41.1',
  'labor.41_2.1',
)
export const clockWords = (n: number) =>
  n < 60 ? n + '分' : Math.floor(n / 60) + '時間' + (n % 60 ? (n % 60) + '分' : '')
const shift = (name: string) =>
  integer(
    name + '曜日の実労働時間',
    '分',
    0,
    1440,
    '休憩を引いた実働です。勤務なしは0分。法定休日に働いた日もその日の実働を入力します。',
  )
const add = (a: number[]) => a.reduce((sum, x) => sum + x, 0)
export const weekOvertime = rule({
  id: 'weekextra',
  area: '労働',
  name: '曜日別の実働と週の法定時間外労働',
  question: '日と週で重複する残業を除くと、この1週間の法定時間外は何時間？',
  primary: weekRef,
  reading: [weekReading.hours, weekReading.start, weekReading.rest, weekReading.calculation],
  scope:
    '一般の1日8時間・週40時間制、毎週1日の法定休日、1つの勤務先で、確定した同じ週の実働を集計します。休憩は除き、日をまたぐ勤務、複数の勤務先、変形制・特例は個別確認です。残業の可否や1か月の割増額は判定しません。',
  fields: {
    applicability: scope(
      '通常の労働時間制で同じ週の記録か',
      '通常の1日8時間・週40時間制、同じ週の7日分',
      '変形制・週44時間・複数勤務先・日をまたぐ勤務など、または不明',
    ),
    holiday: choice(
      '働いた法定休日',
      {
        none: '法定休日には働いていない',
        mon: '月曜が法定休日で勤務',
        tue: '火曜が法定休日で勤務',
        wed: '水曜が法定休日で勤務',
        thu: '木曜が法定休日で勤務',
        fri: '金曜が法定休日で勤務',
        sat: '土曜が法定休日で勤務',
        sun: '日曜が法定休日で勤務',
        review: '法定休日の指定が不明・4週4日の制度など',
      },
      '会社の休日すべてが法定休日とは限りません。法定休日以外の休日出勤は週の集計に加えます。',
    ),
    mon: shift('月'),
    tue: shift('火'),
    wed: shift('水'),
    thu: shift('木'),
    fri: shift('金'),
    sat: shift('土'),
    sun: shift('日'),
  },
  inputRefs() {
    return [weekRef, dayRef, holidayRef, 'labor.34.1']
  },
  incompleteReview({ applicability, holiday }) {
    return check.hold({ applicability: holiday === 'review' ? 'review' : applicability })
  },
  run(f, step) {
    if (f.applicability === 'review' || f.holiday === 'review') return check.stop(step)
    const holiday = f.holiday
    if (holiday === 'none' && workdays.every((k) => f[k] > 0))
      return invalid(
        '7日とも実働があります。法定休日に働いたか、週の範囲と各日の実働を確認してください。',
        'holiday',
        ...workdays,
      )
    if (holiday !== 'none' && f[holiday] === 0)
      return invalid(
        weekNames[holiday] + '曜を法定休日に働いた日としていますが、実働が0分です。',
        'holiday',
        holiday,
      )
    const all = add(workdays.map((k) => f[k]))
    const holidayWork = holiday === 'none' ? 0 : f[holiday]
    const counted = all - holidayWork
    const daily = workdays.filter((k) => k !== holiday && f[k] > 480)
    const dayExtra = add(daily.map((k) => f[k] - 480))
    const net = counted - dayExtra
    const weekExtra = Math.max(0, net - 2400)
    const legalExtra = dayExtra + weekExtra
    const normal = net - weekExtra
    const show = clockWords
    step(
      '法定休日を分ける',
      '7日分の実働' +
        show(all) +
        'から' +
        (holiday === 'none'
          ? '法定休日の勤務0分'
          : weekNames[holiday] + '曜の法定休日労働' + show(holidayWork)) +
        'を分けます。日と週の計算に入るのは' +
        show(counted) +
        'です。',
      holidayRef,
      weekRef,
      payRef,
    )
    step(
      '1日8時間を超えた分',
      daily.length
        ? daily.map((k) => weekNames[k] + '曜 ' + show(f[k]) + ' − 8時間 ＝ ' + show(f[k] - 480)).join('、') +
            '。合計' +
            show(dayExtra) +
            'です。'
        : '法定休日を除く各日の実働は、8時間以内です。',
      dayRef,
    )
    step(
      '週40時間を超え、まだ数えていない分',
      show(counted) +
        ' − ' +
        show(dayExtra) +
        ' ＝ ' +
        show(net) +
        '。日ごとの超過を除いた後、週40時間を超える' +
        show(weekExtra) +
        'を加えます。',
      weekRef,
      dayRef,
    )
    step(
      '重複を除いた法定時間外',
      show(dayExtra) + ' ＋ ' + show(weekExtra) + ' ＝ ' + show(legalExtra) + '。法定休日労働は別枠です。',
      weekRef,
      dayRef,
      payRef,
    )
    return result(
      'calculated',
      'この週の法定時間外は' + show(legalExtra) + 'です',
      '日ごとの8時間超が' +
        show(dayExtra) +
        '、週の計算で新たに加える分が' +
        show(weekExtra) +
        'です。法定休日労働' +
        show(holidayWork) +
        'は別に扱います。所定外の全時間や残業の適法性、未払額はこの結果からは分かりません。',
      { all, counted, holidayWork, dayExtra, weekExtra, legalExtra, normal },
    )
  },
})
