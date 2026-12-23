import { example as e } from './types.ts'
import { cargoSources as s } from '../rules/cargo.ts'
const edge = { ...s.cargoMeasure, note: '奈良県警の自動車の大きさ・積載方法の表に基づく自作の境界例。' }
const balance = { ...s.cargoNpa, note: '警察庁の積載物の1.2倍と片側の制限について、寸法を設定した自作例。' }
const headroom = { ...s.cargoMeasure, note: '奈良県警が案内する積載後の高さから積載面の高さを引いた自作例。' }
const check = { vehicle: 'car', mode: 'check' }
const limit = { vehicle: 'car', mode: 'limit' }
const good = { withinSize: 1, withinFirst: 1, withinSecond: 1 }
function axis(wide: boolean) {
  const r = wide ? 'loadwidth' : 'loadlength'
  const l = wide ? '左' : '前',
    h = wide ? '右' : '後',
    what = wide ? '幅' : '長さ'
  const base = wide ? 1800 : 5000
  const sizeLimit = wide ? 2160 : 6000
  const protrusionLimit = wide ? 180 : 500
  const limits = { sizeLimit, protrusionLimit }
  const pass = { ...limits, ...good }
  const exact = { ...check, base, extent: sizeLimit, first: protrusionLimit, second: protrusionLimit }
  const both = { vehicle: 'bike', mode: 'check', base: 400, extent: 700, first: 150, second: 150 }
  const bike = { sizeLimit: 700, protrusionLimit: wide ? 150 : 300 }
  return [
    e(
      r,
      'limit',
      '四輪車で' + what + 'の上限だけを確認',
      'table',
      { ...limit, base },
      'calculated',
      limits,
      edge,
    ),
    e(
      r,
      'flat',
      '車体と同じ' + what + 'で両端とも収まる',
      'ordinary',
      { ...check, base, extent: base, first: 0, second: 0 },
      'met',
      pass,
    ),
    e(r, 'both', what + 'も両側も上限ちょうど', 'table', exact, 'met', pass, edge),
    e(
      r,
      'shift',
      what + 'は上限ちょうど、' + h + '側だけ1mm超過',
      'table',
      { ...exact, first: protrusionLimit - 1, second: protrusionLimit + 1 },
      'unmet',
      { ...pass, withinSecond: 0 },
      balance,
    ),
    e(
      r,
      'over',
      what + 'と' + l + '側が1mmずつ超過',
      'edge',
      { ...exact, extent: sizeLimit + 1, first: protrusionLimit + 1 },
      'unmet',
      { ...pass, withinSize: 0, withinFirst: 0 },
    ),
    e(
      r,
      'single',
      '車体の' + h + '側だけ上限ちょうど',
      'table',
      { ...exact, extent: base + protrusionLimit, first: 0 },
      'met',
      pass,
      balance,
    ),
    e(
      r,
      'fraction',
      '基準を整数mm未満で切り上げない',
      'edge',
      { ...check, base: 1999, extent: 2199, first: 200, second: 0 },
      'unmet',
      { sizeLimit: 2398, protrusionLimit: 199, withinSize: 1, withinFirst: 0, withinSecond: 1 },
    ),
    e(r, 'bike', '自動二輪車の装置に両側150mm', 'edge', both, 'met', { ...bike, ...good }),
    e(
      r,
      'moped',
      '原付の装置から' + h + '側へ300mm',
      'edge',
      { ...both, vehicle: 'moped', first: 0, second: 300 },
      wide ? 'unmet' : 'met',
      { ...bike, ...good, withinSecond: wide ? 0 : 1 },
    ),
    e(
      r,
      'sum',
      '二輪車の両端は合うが合計301mm',
      'edge',
      { ...both, extent: 701, first: 150, second: 151 },
      'unmet',
      { ...bike, withinSize: 0, withinFirst: 1, withinSecond: wide ? 0 : 1 },
    ),
    e(r, 'unknown', '車両または装置を未確認', 'exception', { vehicle: 'review' }, 'review'),
    e(
      r,
      'missing',
      h + '側のはみ出しを未確認',
      'exception',
      { ...check, base, extent: base, first: 0 },
      'missing',
    ),
    e(r, 'wrong', '両側にはみ出すのに車体より短い', 'invalid', { ...exact, extent: base - 1 }, 'invalid'),
    e(r, 'zero', '基準となる寸法が0', 'invalid', { ...limit, base: 0 }, 'invalid'),
    e(r, 'negative', 'はみ出しに負数を入力', 'invalid', { ...exact, first: -1 }, 'invalid'),
    e(
      r,
      'extent',
      'はみ出しが荷物全体を超える',
      'invalid',
      { ...check, base, extent: 100, first: 101, second: 0 },
      'invalid',
    ),
  ]
}
const tall = { ...check, bed: 1200, height: 2600 }
const standard = { totalLimit: 3800, loadLimit: 2600 }
const small = { totalLimit: 2500, loadLimit: 1300 }
export const cargoExamples = [
  ...axis(false),
  ...axis(true),
  e(
    'loadheight',
    'limit',
    '積載面が1.2mのときの残り',
    'table',
    { ...limit, bed: 1200 },
    'calculated',
    standard,
    headroom,
  ),
  e(
    'loadheight',
    'exact',
    '荷物の上端が地上から3.8m',
    'table',
    tall,
    'met',
    { ...standard, overall: 3800 },
    headroom,
  ),
  e('loadheight', 'over', '地上からの高さが1mm超過', 'edge', { ...tall, height: 2601 }, 'unmet', {
    ...standard,
    overall: 3801,
  }),
  e(
    'loadheight',
    'mini',
    '府令該当の軽四輪で上端が2.5m',
    'table',
    { ...tall, vehicle: 'mini', height: 1300 },
    'met',
    { ...small, overall: 2500 },
    headroom,
  ),
  e(
    'loadheight',
    'miniover',
    '三輪の普通車で2.5mを1mm超過',
    'edge',
    { ...tall, vehicle: 'mini', height: 1301 },
    'unmet',
    { ...small, overall: 2501 },
  ),
  e('loadheight', 'motor', '自動二輪車の上端が2m', 'edge', { ...tall, vehicle: 'bike', height: 800 }, 'met', {
    totalLimit: 2000,
    loadLimit: 800,
    overall: 2000,
  }),
  e(
    'loadheight',
    'moped',
    '原付の上端が2mを超える',
    'edge',
    { ...tall, vehicle: 'moped', height: 801 },
    'unmet',
    { totalLimit: 2000, loadLimit: 800, overall: 2001 },
  ),
  e(
    'loadheight',
    'route',
    '指定の4.1mをこの区間と車両で確認',
    'table',
    { ...tall, vehicle: 'designated', designated: 4100, height: 2900 },
    'met',
    { totalLimit: 4100, loadLimit: 2900, overall: 4100 },
    headroom,
  ),
  e(
    'loadheight',
    'shorter',
    '確認した指定が4mなら4.1mにしない',
    'edge',
    { ...tall, vehicle: 'designated', designated: 4000, height: 2801 },
    'unmet',
    { totalLimit: 4000, loadLimit: 2800, overall: 4001 },
  ),
  e('loadheight', 'unknown', '車両と指定の種類は未確認', 'exception', { vehicle: 'review' }, 'review'),
  e(
    'loadheight',
    'missing',
    '指定の高さが未回答',
    'exception',
    { ...limit, vehicle: 'designated', bed: 800 },
    'missing',
  ),
  e(
    'loadheight',
    'outside',
    '指定の上限を超える入力',
    'invalid',
    { ...limit, vehicle: 'designated', designated: 4101, bed: 800 },
    'invalid',
  ),
  e(
    'loadheight',
    'lower',
    '指定の下限より低い値を入力',
    'invalid',
    { ...tall, vehicle: 'designated', designated: 3799 },
    'invalid',
  ),
  e('loadheight', 'bed', '座面だけで高さを超える', 'invalid', { ...limit, bed: 3900 }, 'invalid'),
  e('loadheight', 'bad', '1mm未満の測定値を切り捨てない', 'invalid', { ...tall, bed: 999.5 }, 'invalid'),
  e('loadmass', 'limit', '車検証に最大積載量2000kg', 'ordinary', { ...limit, capacity: 2000 }, 'calculated', {
    weightLimit: 2000000,
  }),
  e(
    'loadmass',
    'full',
    '検査証の上限ちょうど',
    'table',
    { ...check, capacity: 350, weight: 350000 },
    'met',
    {
      weightLimit: 350000,
      excessWeight: 0,
    },
    {
      ...s.cargoMeasure,
      note: '奈良県警の検査証等に記された最大積載量の説明から、350kgの境界を設定した自作例。',
    },
  ),
  e('loadmass', 'over', '車検証を1グラム超過', 'edge', { ...check, capacity: 350, weight: 350001 }, 'unmet', {
    weightLimit: 350000,
    excessWeight: 1,
  }),
  ...(
    [
      ['bike', '自動二輪', 60000],
      ['moped', '原付', 30000],
      ['trailer', '原付に牽引されるリヤカー', 120000],
      ['micro', 'ミニカー', 90000],
      ['small', '小型特殊', 700000],
    ] as const
  ).flatMap(([vehicle, label, weight]) => [
    e('loadmass', vehicle, label + 'の上限ちょうど', 'edge', { vehicle, mode: 'check', weight }, 'met', {
      weightLimit: weight,
      excessWeight: 0,
    }),
    e(
      'loadmass',
      vehicle + 'over',
      label + 'で1グラム超過',
      'edge',
      { vehicle, mode: 'check', weight: weight + 1 },
      'unmet',
      { weightLimit: weight, excessWeight: 1 },
    ),
  ]),
  e('loadmass', 'review', '検査証の最大積載量が未記載', 'exception', { vehicle: 'review' }, 'review'),
  e('loadmass', 'missing', '車両総重量しか分からない', 'exception', limit, 'missing'),
  e(
    'loadmass',
    'empty',
    '原付に積む荷物の重さを0と入力',
    'invalid',
    { vehicle: 'moped', weight: 0, mode: 'check' },
    'invalid',
  ),
  e('loadmass', 'zero', '積載量欄が0', 'invalid', { ...limit, capacity: 0 }, 'invalid'),
  e('loadmass', 'minus', '荷物の重さが負', 'invalid', { ...check, capacity: 2000, weight: -1 }, 'invalid'),
]
