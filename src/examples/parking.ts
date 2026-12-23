import { example as e } from './types.ts'
import { parkingSources as g } from '../rules/parking.ts'
const matrix = [
  ['standing', '駐停車禁止場所等の一般区分', 25000, 18000, 10000],
  ['parking', '駐車禁止場所等の一般区分', 21000, 15000, 9000],
  ['specialStop', '高齢運転者等専用の駐停車禁止場所等', 27000, 20000, 12000],
  ['specialPark', '高齢運転者等専用の駐車禁止場所等', 23000, 17000, 11000],
  ['timed', '指定枠内で指定方法に従った時間超過', 12000, 10000, 6000],
] as const
const cars = [
  ['large', '大型車'],
  ['car', '普通車'],
  ['bike', '二輪車'],
] as const
const standard = { applicability: 'standard' }
const hold = { applicability: 'review' }
const day = (markedOn: string) => ({ ...standard, markedOn })
const prior = (history: string, orders: number, vehicle?: string) => ({
  ...standard,
  history,
  orders,
  ...(vehicle ? { vehicle } : {}),
})
const max = (threshold: number, maxMonths: number) => ({ threshold, maxMonths })
const limited = {
  ...g.limit,
  note: '基準日の前6か月と前歴の表を使用。今回の命令分を過去の回数に足さず、対象の回数を確認済みとしました。',
}
const event = (stage: string, driverEvent?: string) => ({ stage, ...(driverEvent ? { driverEvent } : {}) })
const returned = { cancel: 1, repay: 1 }
export const parkingExamples = [
  ...matrix.flatMap(([violation, what, ...amounts]) =>
    cars.map(([vehicle, label], i) =>
      e(
        'parkamount',
        violation.toLowerCase() + '-' + vehicle,
        what + 'の' + label,
        'table',
        { violation, vehicle },
        'calculated',
        { yen: amounts[i] },
        {
          ...g.rates,
          note: '駐停車違反の表から放置の区分を選択し、千円単位を円に換算。放置違反金への対応は施行令別表第一と大阪府警の説明で確認。',
        },
      ),
    ),
  ),
  e('parkamount', 'unknown', '駐車禁止か駐停車禁止か不明', 'exception', { violation: 'unknown' }, 'review'),
  e(
    'parkamount',
    'vehicle',
    '車種の特定が必要',
    'exception',
    { violation: 'standing', vehicle: 'unknown' },
    'review',
  ),
  e('parkamount', 'missing', '場所は分かるが車種は空欄', 'invalid', { violation: 'standing' }, 'missing'),
  e(
    'parkamount',
    'invalid',
    '軽車両の自転車を二輪車にしない',
    'invalid',
    { violation: 'parking', vehicle: 'cycle' },
    'invalid',
  ),
  e(
    'parkamount',
    'wrong-row',
    '原則として放置以外の反則金を別表第一の区分に使えない',
    'invalid',
    { violation: 'fine', vehicle: 'car' },
    'invalid',
  ),
  e(
    'parkday',
    'middle',
    '月の初日の標章',
    'table',
    day('2026-10-01'),
    'calculated',
    {
      first: '2026-10-02',
      day30: '2026-10-31',
    },
    {
      ...g.term,
      note: '大阪府警の案内を基に、標章を取り付けた日の翌日を1日目として30日間を数えた例。日付はこちらで設定。休日調整前の暦日です。',
    },
  ),
  e('parkday', 'leap', 'うるう日の30日目', 'edge', day('2024-01-30'), 'calculated', {
    first: '2024-01-31',
    day30: '2024-02-29',
  }),
  e('parkday', 'century', '2100年の2月をまたぐ', 'edge', day('2100-01-30'), 'calculated', {
    first: '2100-01-31',
    day30: '2100-03-01',
  }),
  e('parkday', 'year', '元日が暦上の30日目', 'edge', day('2026-12-02'), 'calculated', {
    first: '2026-12-03',
    day30: '2027-01-01',
  }),
  e('parkday', 'min', '入力範囲の初日', 'edge', day('2024-01-01'), 'calculated', {
    first: '2024-01-02',
    day30: '2024-01-31',
  }),
  e('parkday', 'end', '入力範囲の末日', 'edge', day('2199-11-30'), 'calculated', {
    first: '2199-12-01',
    day30: '2199-12-30',
  }),
  e('parkday', 'old', 'この日付の取扱いは別途確認', 'exception', day('2023-12-31'), 'review'),
  e('parkday', 'future', '日付範囲の翌日', 'exception', day('2199-12-01'), 'review'),
  e('parkday', 'bill', '書面が届いた日しか分からない', 'exception', hold, 'review'),
  e('parkday', 'missing', '取付日を確認中', 'invalid', standard, 'missing'),
  e('parkday', 'invalid', '平年の2月29日', 'invalid', day('2026-02-29'), 'invalid'),
  e(
    'parkuse',
    'example',
    '4件目の違反、前歴なしで以前の命令3回',
    'table',
    prior('none', 3, 'car'),
    'met',
    max(3, 2),
    {
      ...g.limit,
      note: '表1の直前にある違反（4）の例に、前歴なし・普通車という条件を設定し、表2で上限を照合しました。',
    },
  ),
  e('parkuse', 'two', '前歴なしで以前の命令2回', 'edge', prior('none', 2), 'unmet', { threshold: 3 }),
  e('parkuse', 'one', '前歴1回で以前の命令1回', 'edge', prior('once', 1), 'unmet', { threshold: 2 }),
  e(
    'parkuse',
    'large',
    '前歴1回で以前の命令2回、大型',
    'table',
    prior('once', 2, 'large'),
    'met',
    max(2, 3),
    limited,
  ),
  e('parkuse', 'clean', '前歴2回以上でも以前の命令なし', 'edge', prior('repeated', 0), 'unmet', {
    threshold: 1,
  }),
  e(
    'parkuse',
    'bike',
    '前歴2回以上、以前の命令1回、原付',
    'table',
    prior('repeated', 1, 'bike'),
    'met',
    max(1, 1),
    limited,
  ),
  e('parkuse', 'over', '前歴なしで以前の命令5回', 'ordinary', prior('none', 5, 'car'), 'met', max(3, 2)),
  e('parkuse', 'unknown', '前歴か違反回数か不明', 'exception', { ...standard, history: 'unknown' }, 'review'),
  e('parkuse', 'unconfirmed', '標章の枚数しか分からない', 'exception', hold, 'review'),
  e('parkuse', 'vehicle', '回数は到達、車両区分が不明', 'exception', prior('once', 2, 'unknown'), 'review'),
  e('parkuse', 'missing', '基準到達後は車種を聞く', 'invalid', prior('none', 3), 'missing'),
  e('parkuse', 'negative', '回数が負数', 'invalid', prior('once', -1), 'invalid'),
  e('parkuse', 'fraction', '端数の回数', 'invalid', prior('none', 2.5), 'invalid'),
  e(
    'parkuse',
    'unsupported',
    '基準に達した後に入力した車種の誤りは検出',
    'invalid',
    prior('none', 3, 'none'),
    'invalid',
  ),
  e('parkcredit', 'prior', '仮納付後に命令しない旨の通知', 'ordinary', event('declined'), 'met', {
    cancel: 0,
    repay: 1,
  }),
  e('parkcredit', 'fine', '両方納付した同一の駐車違反', 'table', event('paid', 'fine'), 'met', returned, {
    ...g.refund,
    note: '両方を納入した場合の注記2。納付命令があり未還付、同じ違反と確認できる場合。',
  }),
  e(
    'parkcredit',
    'charged',
    '徴収後に同じ件で公訴提起',
    'ordinary',
    event('paid', 'charged'),
    'met',
    returned,
  ),
  e(
    'parkcredit',
    'family',
    '納付後に家裁の審判に付された',
    'ordinary',
    event('paid', 'family'),
    'met',
    returned,
  ),
  e('parkcredit', 'unpaid', '命令後まだ未納なら返す金額はない', 'edge', event('unpaid', 'fine'), 'met', {
    cancel: 1,
    repay: 0,
  }),
  e('parkcredit', 'wait', '仮納付したがまだ回答待ち', 'exception', event('wait'), 'review'),
  e(
    'parkcredit',
    'ticket',
    '出頭・告知だけでは納付としない',
    'exception',
    event('paid', 'unverified'),
    'review',
  ),
  e('parkcredit', 'missing', '運転者の手続を確認中', 'invalid', event('paid'), 'missing'),
  e('parkcredit', 'invalid', '別の違反に対する納付は選べない', 'invalid', event('paid', 'other'), 'invalid'),
  e('parkcredit', 'form', '命令の段階に未知の項目', 'invalid', event('processed'), 'invalid'),
]
