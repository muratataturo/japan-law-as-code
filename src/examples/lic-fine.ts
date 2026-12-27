import { example as e, type Example, type Source } from './types.ts'
import { scheduleRefs } from '../traffic-grid.ts'
const fee: Source = {
  title: '警視庁「反則行為の種別及び反則金一覧表」',
  url: scheduleRefs.fines,
  note: '免許証不携帯・免許条件違反の5車種を千円から円に換算。点数は警視庁の別表、法定刑は道路交通法を参照。',
}
const pts: Source = {
  title: '警視庁「交通違反の点数一覧表」',
  url: scheduleRefs.points,
  note: '無免許運転の基礎点数を参照。法定刑は道路交通法117条の2の2第1項第1号。',
}
const r = 'licfine'
const plain = { licenceCase: 'plain' }
const rates = [
  ['car', '普通車', 7000],
  ['large', '大型車', 9000],
  ['moto', '二輪車', 6000],
  ['special', '小型特殊車', 5000],
  ['moped', '一般原付', 5000],
] as const
export const licFineExamples: Example[] = [
  ...rates.flatMap(([licenceCar, label, conditionYen]) => {
    const base = { ...plain, licenceCar }
    const forgot = { forgotYen: 3000, forgotMax: 20000 }
    const condition = { conditionYen, conditionMax: 50000, conditionPoints: 2, conditionMonths: 3 }
    const absent = { absentMax: 500000, absentMonths: 36, absentPoints: 25 }
    const compare = { ...forgot, ...condition, ...absent }
    return [
      e(
        r,
        'forgot-' + licenceCar,
        label + 'の免許は有効で、免許証を不携帯',
        'table',
        { ...base, licenceIssue: 'forgot' },
        'calculated',
        forgot,
        fee,
      ),
      e(
        r,
        'condition-' + licenceCar,
        label + 'で免許条件違反',
        'table',
        { ...base, licenceIssue: 'condition' },
        'calculated',
        condition,
        fee,
      ),
      e(
        r,
        'absent-' + licenceCar,
        label + 'で無免許運転',
        'table',
        { ...base, licenceIssue: 'absent' },
        'calculated',
        absent,
        pts,
      ),
      e(
        r,
        'compare-' + licenceCar,
        label + 'で免許の3区分を別々に比較',
        'table',
        { ...base, licenceIssue: 'compare' },
        'calculated',
        compare,
        fee,
      ),
    ].map((row) => ({
      ...row,
      absent: [...Object.keys(compare), 'forgotPoints', 'absentYen', 'forgotMonths'].filter(
        (k) => !(k in row.expected),
      ),
    }))
  }),
  e(r, 'unknown', '必要な種類の免許が有効か不明', 'edge', { ...plain, licenceIssue: 'other' }, 'review'),
  e(
    r,
    'outside',
    '自転車など対象外の車種',
    'exception',
    { ...plain, licenceIssue: 'compare', licenceCar: 'other' },
    'review',
  ),
  e(r, 'injury', '事故を起こした', 'exception', { licenceCase: 'injury' }, 'review'),
  e(r, 'drink', '飲酒あり', 'exception', { licenceCase: 'drink' }, 'review'),
  e(r, 'minor', '16歳未満', 'exception', { licenceCase: 'minor' }, 'review'),
  e(r, 'foreign', '国際運転免許証の場合', 'exception', { licenceCase: 'foreign' }, 'review'),
  e(r, 'combined', '同時に他の違反もある', 'exception', { licenceCase: 'combined' }, 'review'),
  e(r, 'other', 'ほかの事情が不明', 'edge', { licenceCase: 'other' }, 'review'),
  e(r, 'blank', '状況を確認する前', 'edge', {}, 'missing'),
  e(r, 'issue', '違反名が未回答', 'edge', { ...plain, licenceCar: 'moto' }, 'missing'),
  e(r, 'vehicle', '車種が未回答', 'edge', { ...plain, licenceIssue: 'absent' }, 'missing'),
  e(
    r,
    'stale',
    '事故を選び直して車種・違反名を残した',
    'invalid',
    { licenceCase: 'injury', licenceIssue: 'forgot', licenceCar: 'car' },
    'invalid',
  ),
  e(
    r,
    'stale-car',
    '違反名を不明に変更して車種を残した',
    'invalid',
    { ...plain, licenceIssue: 'other', licenceCar: 'large' },
    'invalid',
  ),
  e(
    r,
    'wrong',
    '持ち物を違反名の代わりに送った',
    'invalid',
    { ...plain, licenceIssue: 'paper', licenceCar: 'car' },
    'invalid',
  ),
  e(
    r,
    'code',
    '自転車の内部コードを送った',
    'invalid',
    { ...plain, licenceIssue: 'forgot', licenceCar: 'bike' },
    'invalid',
  ),
  e(r, 'price', '金額を条件に使った', 'invalid', { licenceCase: 3000 }, 'invalid'),
]
