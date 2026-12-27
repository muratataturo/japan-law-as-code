import { example as e, type Example, type Source } from './types.ts'
import { travelSources } from '../rules/travel.ts'
import { scheduleRefs } from '../traffic-grid.ts'
const source: Source = {
  ...travelSources.phone,
  note: '携帯電話使用等の2つの区分と法定刑、反則金、通常の基礎点数を参照。自転車は免許の点数を除いて比較した。',
}
const fee: Source = {
  title: '警視庁「反則行為の種別及び反則金一覧表」',
  url: scheduleRefs.fines,
  note: '携帯電話使用等（保持）違反の小型特殊車欄の12千円を参照。刑の上限と点数は警察庁の案内と照合。',
}
const r = 'phonefine'
const plain = { mobileUse: 'plain' }
const holding = { ...plain, mobileKind: 'holding' }
const danger = { ...plain, mobileKind: 'danger' }
const compare = { ...plain, mobileKind: 'compare' }
const rates = [
  ['car', '普通車', 18000],
  ['large', '大型車', 25000],
  ['moto', '二輪車', 15000],
  ['special', '小型特殊車', 12000],
  ['moped', '一般原付', 12000],
  ['bike', '自転車（16歳以上）', 12000],
] as const
export const phoneFineExamples: Example[] = [
  ...rates.flatMap(([mobileCar, label, holdingYen]) => {
    const cycle = mobileCar === 'bike'
    const held = { holdingYen, holdingMax: 100000, holdingMonths: 6, ...(cycle ? {} : { holdingPoints: 3 }) }
    const risk = { dangerMax: 300000, dangerMonths: 12, ...(cycle ? {} : { dangerPoints: 6 }) }
    const cite = mobileCar === 'special' ? fee : source
    return [
      e(
        r,
        'holding-' + mobileCar,
        label + 'で携帯電話使用等（保持）',
        'table',
        { ...holding, mobileCar },
        'calculated',
        held,
        cite,
      ),
      e(
        r,
        'danger-' + mobileCar,
        label + 'で交通の危険を生じさせた違反',
        'table',
        { ...danger, mobileCar },
        'calculated',
        risk,
        source,
      ),
      e(
        r,
        'compare-' + mobileCar,
        label + 'で保持と交通の危険を別々に比較',
        'table',
        { ...compare, mobileCar },
        'calculated',
        { ...held, ...risk },
        cite,
      ),
    ].map((row) => ({
      ...row,
      absent: [
        'holdingYen',
        'holdingMax',
        'holdingMonths',
        'holdingPoints',
        'dangerMax',
        'dangerMonths',
        'dangerPoints',
      ].filter((k) => !(k in row.expected)),
    }))
  }),
  e(r, 'fixed', '固定ナビの注視のみで交通の危険なし', 'edge', { ...plain, mobileKind: 'fixed' }, 'review'),
  e(r, 'unknown', '手で持ったことしか分からない', 'edge', { ...plain, mobileKind: 'other' }, 'review'),
  e(r, 'car', '特定小型原付など車種の範囲外', 'exception', { ...holding, mobileCar: 'other' }, 'review'),
  e(r, 'injury', '事故を起こした', 'exception', { mobileUse: 'injury' }, 'review'),
  e(r, 'drink', '飲酒もある', 'exception', { mobileUse: 'drink' }, 'review'),
  e(r, 'licence', '無免許の運転', 'exception', { mobileUse: 'licence' }, 'review'),
  e(r, 'minor', '自転車で15歳', 'edge', { mobileUse: 'minor' }, 'review'),
  e(r, 'combined', '他の違反と同時', 'exception', { mobileUse: 'combined' }, 'review'),
  e(r, 'other', '通常の1件か不明', 'edge', { mobileUse: 'other' }, 'review'),
  e(r, 'blank', '確認前', 'edge', {}, 'missing'),
  e(r, 'unread', '車種だけ分かった', 'edge', { ...plain, mobileCar: 'car' }, 'missing'),
  e(r, 'vehicle', '交通の危険で車種は未確定', 'edge', danger, 'missing'),
  e(
    r,
    'stale',
    '事故の後も選択内容が残った',
    'invalid',
    { mobileUse: 'injury', mobileKind: 'holding', mobileCar: 'car' },
    'invalid',
  ),
  e(
    r,
    'stale-car',
    '区分が不明で車種を残した',
    'invalid',
    { ...plain, mobileKind: 'other', mobileCar: 'bike' },
    'invalid',
  ),
  e(
    r,
    'kind',
    '登録していない区分',
    'invalid',
    { ...plain, mobileKind: 'screen', mobileCar: 'car' },
    'invalid',
  ),
  e(r, 'code', '金額を車種として入力', 'invalid', { ...holding, mobileCar: 18000 }, 'invalid'),
  e(r, 'age', '数字を年齢区分に使った', 'invalid', { mobileUse: 15 }, 'invalid'),
]
