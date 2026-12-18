import { example } from './types.ts'
import type { Facts } from '../engine.ts'

// Each invalid or incomplete record is intentionally small enough to repair in the workbench.
function absent(rule: string, title: string, facts: Facts) {
  return example(rule, 'unspecified', title, 'invalid', facts, 'missing')
}
function wrong(rule: string, title: string, facts: Facts) {
  return example(rule, 'malformed', title, 'invalid', facts, 'invalid')
}
const basic = { applicability: 'standard' }
const siblings = { ...basic, spouse: 'yes', children: 0, grandchildren: 0, ancestors: 0, full: 1 }
const family = { ...siblings, children: 2, full: 0, half: 0 }
const money = { kind: 'private', principal: 500000 }
const calendar = { start: 'later', amount: 1, unit: 'months', custom: 'none' }
export const validationExamples = [
  absent('leave', '年休の出勤率を調べたいが全労働日数が未記入', {
    ...basic,
    months: 12,
    attended: 120,
    period: 'weekly',
    days: 5,
    minutes: 2400,
  }),
  absent('designation', '10日付与されたが既に取った日数が不明', { ...basic, grant: 10 }),
  wrong('designation', '繰越分を含めて今回の付与日数を30日と入力', { ...basic, grant: 30, credited: 2 }),
  absent('notice', '予告から解雇までの日数をまだ数えていない', basic),
  wrong('notice', '解雇予告の日数にマイナス1日を入力', { ...basic, notice: -1 }),
  absent('conversion', '通算66か月だが始期が来た契約の件数が不明', { ...basic, months: 66 }),
  wrong('conversion', '通算72か月のはずが契約件数は0件', { ...basic, contracts: 0, months: 72 }),
  absent('postpartum', '本人は請求済みだが医師の確認欄が空欄', { day: 47, request: 'yes' }),
  wrong('postpartum', '出産当日を産後0日目として入力', { day: 0, request: 'yes', doctor: 'yes' }),
  absent('wage-conversion', '月給の換算に必要な年間所定労働日数が未入力', {
    ...basic,
    daily: 0,
    monthly: 202000,
    excluded: 2000,
    minutes: 480,
    requiredRate: 1200,
  }),
  absent('wage-commission', '歩合給の期間に実際に働いた分数が不明', {
    ...basic,
    fixed: 100000,
    variable: 80000,
    scheduled: 9600,
    requiredRate: 1200,
  }),
  absent('holiday', '祝日か確認する日が未指定', {}),
  absent('adult', '生年月日のみで判定日が未指定', { born: '2008-12-18' }),
  absent('election', '選挙日と生年月日が分かり、対象の選挙は未指定', {
    born: '2007-11-05',
    on: '2026-11-05',
  }),
  wrong('election', '選挙日を誤ってうるう年でない年の2月29日に設定', {
    post: 'voter',
    born: '2002-02-28',
    on: '2026-02-29',
  }),
  absent('period', '1か月と指定したが期間の始まりが未入力', calendar),
  wrong('period', '期間の長さに0か月を指定', { ...calendar, event: '2026-09-28', amount: 0 }),
  absent('registry', '国外か国内か不明の出生届', { event: 'birth', on: '2026-06-28' }),
  wrong('registry', '死亡を知った日が存在しない6月31日', {
    event: 'death',
    location: 'jp',
    on: '2026-06-31',
  }),
  absent('appeal', '通知の日付だけで、処分を知った日は未入力', { ...basic, made: '2026-07-15' }),
  absent('suit', '処分を知った日だけで、処分日は未入力', { ...basic, learned: '2026-07-15' }),
  wrong('suit', '処分日より前の日付を処分を知った日として指定', {
    ...basic,
    made: '2026-07-16',
    learned: '2026-07-15',
  }),
  absent('court-day', '休日調整の前の末日が未入力', basic),
  wrong('court-day', '民事訴訟の末日を11月31日と入力', { ...basic, end: '2026-11-31' }),
  absent('inheritance', '兄弟姉妹のうち片親のみ同じ人の数が未確認', siblings),
  wrong('inheritance', '兄弟姉妹の人数を取り消すつもりで負の数を入力', { ...siblings, half: -1 }),
  absent('allowance', '相続人の数え方で普通養子の人数が不明', { ...basic, others: 1, natural: 'yes' }),
  wrong('allowance', '養子の人数を誤って負の数で入力', { ...basic, others: 2, natural: 'no', adopted: -2 }),
  absent('estate', '相続人は分かっているが課税遺産総額が未入力', family),
  wrong('estate', '基礎控除でマイナスになった値をそのまま課税遺産総額に入力', {
    ...family,
    taxable: -1200000,
  }),
  absent('income', '所得税の計算条件だけ確認し、課税所得は未記入', basic),
  absent('gift', '一般贈与分のみ入力し、特例贈与分の確認が未了', { ...basic, general: 1200000 }),
  wrong('gift', '贈与の返金分を特例贈与財産にマイナスで入力', {
    ...basic,
    general: 2500000,
    preferred: -100000,
  }),
  absent('interest', '元本が未確定で利率だけが分かっている', { kind: 'single', balance: 0, rate: 1600 }),
  absent('damages', '遅延損害金の予定年率が分からない', money),
  wrong('damages', '元本0円の貸付に遅延損害金の年率を指定', { ...money, principal: 0, rate: 2400 }),
  absent('cancellation', '請求された解約料だけ判明し平均的な損害が未入力', { ...basic, fee: 150000 }),
  wrong('cancellation', '解約料と返還額を取り違え負の金額を入力', { ...basic, fee: -50000, average: 45000 }),
  absent('consumer-delay', '遅延損害金の契約年率が記載されていない', basic),
  wrong('consumer-delay', '契約年率を0.01%単位に直さず14.6と入力', { ...basic, rate: 14.6 }),
  absent('cooling', '訪問販売で書面受領日は判明、通知発信日が未入力', {
    ...basic,
    method: 'door',
    start: '2026-09-01',
  }),
  wrong('cooling', '通知の発信日が存在しない9月31日', {
    ...basic,
    method: 'door',
    start: '2026-09-25',
    sent: '2026-09-31',
  }),
  absent('mail-return', '返品特約はないが商品の受領日が不明', { terms: 'none' }),
  wrong('mail-return', '通信販売で4月31日を受領日に指定', { terms: 'none', received: '2026-04-31' }),
  absent('minor', '未成年者の行為の種類が未選択', {}),
  wrong('minor', '選択肢にない行為コードを指定', { action: 'other-code' }),
  absent('land', '更新する年数は分かるが何回目の更新か未確認', { ...basic, years: 10 }),
  wrong('land', '初回更新の契約年数をマイナスで入力', { ...basic, stage: 'renew', years: -1 }),
  absent('building', '普通建物賃貸借で合意した月数が未入力', { kind: 'standard' }),
  wrong('building', '期間の定めなしのつもりで契約月数を0と指定', { kind: 'standard', months: 0 }),
  absent('marriage', '一方の年齢だけが分かっている', { second: 25 }),
  absent('quorum', '議員総数だけが分かり、出席人数が未集計', { seats: 248 }),
  absent('repass', '出席人数まで判明し、再議決の賛成数は未集計', { seats: 465, present: 460 }),
  wrong('repass', '出席人数を上回る賛成数', { seats: 465, present: 450, yes: 451 }),
  absent('amendment', '衆院の賛成数だけ集計が済んでいる', { lower: 465, lowerYes: 310, upper: 248 }),
]
