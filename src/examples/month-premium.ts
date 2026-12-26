import { example as e } from './types.ts'
import { payReading } from '../rules/month-premium.ts'

const id = 'paymonth'
const month = { basis: 'month', monthMinutes: 9_600, basePay: 240_000 }
const extra = (overtimeMinutes: number, nightMinutes = 0) => ({
  ...month,
  work: 'extra',
  overtimeMinutes,
  nightMinutes,
})
const border = (minutes: number) => ({ ...extra(minutes), basePay: 192000 })
const holiday = (holidayMinutes: number, nightMinutes = 0) => ({
  ...month,
  work: 'holiday',
  holidayMinutes,
  nightMinutes,
})
const year = {
  basis: 'year',
  yearMinutes: 115_200,
  basePay: 240000,
  work: 'extra',
  overtimeMinutes: 60,
  nightMinutes: 60,
}
const ordinary = { basis: 'month', monthMinutes: 10_200, basePay: 170000 }
const gifu = {
  title: '岐阜労働局掲載　大垣労働基準監督署「割増賃金の計算（月給制）」印刷頁33',
  url: 'https://jsite.mhlw.go.jp/gifu-roudoukyoku/content/contents/001321035.pdf#page=34',
}
const both = {
  ...month,
  basePay: 320000,
  work: 'mixed',
  overtimeMinutes: 3900,
  holidayMinutes: 480,
  nightMinutes: 180,
}
export const monthPayExamples = [
  e(
    id,
    'gifu-expression',
    '資料の式と掲載額が異なる例　月給17万円・時間外10時間',
    'table',
    { ...ordinary, work: 'extra', overtimeMinutes: 600, nightMinutes: 0 },
    'calculated',
    { hourly: 1000, addition: 12500, premiumPay: 2500, grossPay: 12500 },
    {
      ...gifu,
      note: '例1の表示額10,000円と式の再計算12,500円に2,500円の差があります。通常の法定時間外10時間、深夜なしと置き、17万円 ÷ 170 × 1.25 × 10の結果を検証。公表額との一致例には含めません。',
    },
  ),
  e(
    id,
    'gifu-night',
    '所定時間の中で深夜に10時間　通常分は月給に含む',
    'official',
    { ...ordinary, work: 'night', nightMinutes: 600 },
    'calculated',
    { hourly: 1000, addition: 2500, premiumPay: 2500, grossPay: 12500 },
    {
      ...gifu,
      note: '例2。月給17万円、所定170時間のうち深夜10時間。月給に加わる深夜労働手当2,500円と照合。最低賃金の適否は別問題です。',
    },
  ),
  e(
    id,
    'kawasaki',
    '年の所定1,920時間、時間外と深夜が1時間重なる',
    'table',
    year,
    'calculated',
    { hourly: 1500, addition: 2250, premiumPay: 750, grossPay: 2250 },
    {
      ...payReading.midnight,
      note: '1頁の年間休日125日・1日8時間・月給24万円の例と、2頁の時間給1,500円で22〜23時が時間外となる例を組み合わせた。月平均160時間で合計2,250円。',
    },
  ),
  e(
    id,
    'average',
    '月の所定時間が異なるときは年の所定時間で計算',
    'table',
    { ...year, nightMinutes: 0, overtimeMinutes: 600 },
    'calculated',
    { hourly: 1500, addition: 18750, premiumPay: 3750 },
    {
      ...payReading.levels,
      note: '365日から年間休日125日を除き1日8時間。月給24万円から月平均160時間と時間単価1,500円を再現し、時間外を10時間と仮定。',
    },
  ),
  e(
    id,
    'monthly',
    '月給30万円、月160時間、時間外16時間',
    'ordinary',
    { ...extra(960), basePay: 300000 },
    'calculated',
    { addition: 37500, hourly: 1875, premiumPay: 7500 },
  ),
  e(id, 'mixed', '時間外65時間と法定休日8時間、うち深夜3時間', 'ordinary', both, 'calculated', {
    duration: 4380,
    over: 300,
    addition: 188100,
    premiumPay: 42100,
    hourly: 2000,
  }),
  e(id, 'below', '月60時間の1分前', 'edge', border(3599), 'calculated', {
    first: 3599,
    over: 0,
    addition: 89975,
  }),
  e(id, 'exact', '月60時間ちょうど', 'edge', border(3600), 'calculated', {
    first: 3600,
    over: 0,
    addition: 90000,
  }),
  e(id, 'above', '超えた1分にだけ50％を加算', 'edge', border(3601), 'calculated', {
    first: 3600,
    over: 1,
    addition: 90030,
  }),
  e(
    id,
    'midnight',
    '月60時間超の1分と深夜1分が重なる',
    'edge',
    { ...border(3601), nightMinutes: 1 },
    'calculated',
    { addition: 90035 },
  ),
  e(id, 'rest', '法定休日に8時間、うち2時間は深夜', 'ordinary', holiday(480, 120), 'calculated', {
    addition: 16950,
    premiumPay: 4950,
  }),
  e(
    id,
    'longrest',
    '法定休日に9時間　8時間を超えても時間外の率を重ねない',
    'edge',
    holiday(540),
    'calculated',
    { addition: 18225, premiumPay: 4725 },
  ),
  e(id, 'overlap', '法定休日と深夜が1時間重なる', 'ordinary', holiday(60, 60), 'calculated', {
    addition: 2400,
    premiumPay: 900,
  }),
  e(
    id,
    'holidaylimit',
    '法定休日8時間を60時間の境界に含めない',
    'edge',
    { ...both, overtimeMinutes: 3600, nightMinutes: 0 },
    'calculated',
    { over: 0, addition: 171600, premiumPay: 35600 },
  ),
  e(id, 'zero', '法定時間外がない月', 'edge', extra(0), 'calculated', { addition: 0, premiumPay: 0 }),
  {
    ...e(id, 'minute', '時間外1分　端数を分数で残す', 'edge', extra(1), 'calculated', {
      additionRatio: '30000000/960000',
      premiumPayRatio: '6000000/960000',
    }),
    absent: ['addition', 'grossPay', 'premiumPay'],
  },
  {
    ...e(
      id,
      'fraction',
      '年間の所定時間を12で割り切れない場合',
      'edge',
      { ...year, yearMinutes: 115201, nightMinutes: 0 },
      'calculated',
      { hourlyRatio: '172800000/115201', additionRatio: '21600000000/11520100' },
    ),
    absent: ['hourly', 'addition'],
  },
  e(id, 'unknown', '固定残業代や支給条件に不明点がある', 'exception', { basis: 'review' }, 'review'),
  e(id, 'review', '法定休日か確認できない', 'exception', { basis: 'month', work: 'review' }, 'review'),
  e(
    id,
    'missing',
    '算入できる月給をまだ確認していない',
    'exception',
    { basis: 'month', monthMinutes: 9600, work: 'extra', overtimeMinutes: 600, nightMinutes: 0 },
    'missing',
  ),
  e(
    id,
    'missing-night',
    '深夜の分は無回答　0分とは扱わない',
    'exception',
    { ...month, work: 'holiday', holidayMinutes: 480 },
    'missing',
  ),
  e(id, 'excess', '深夜分が対象の時間外労働より長い', 'invalid', extra(60, 61), 'invalid'),
  e(id, 'period', '年間所定時間の合計が0分', 'invalid', { ...year, yearMinutes: 0 }, 'invalid'),
  e(id, 'zero-divisor', '月の所定時間が0分', 'invalid', { ...extra(60), monthMinutes: 0 }, 'invalid'),
  e(id, 'negative', '時間外が負の値', 'invalid', extra(-1), 'invalid'),
  e(id, 'non-integer', '時間を小数の分で入力', 'invalid', holiday(1.5), 'invalid'),
  e(id, 'double', '対象の合計が31日を超える', 'invalid', { ...both, overtimeMinutes: 44640 }, 'invalid'),
  e(
    id,
    'other',
    '深夜分が1か月の入力上限を1分超える',
    'invalid',
    { ...extra(13021), nightMinutes: 13021 },
    'invalid',
  ),
  e(
    id,
    'schedule',
    '所定内の深夜分が月の所定時間を超える',
    'invalid',
    { ...ordinary, work: 'night', nightMinutes: 10201 },
    'invalid',
  ),
]
