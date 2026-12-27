import { example as e, type Example, type Source, type ExampleKind } from './types.ts'
import { type Facts, type Status } from '../engine.ts'
import { scheduleRefs } from '../traffic-grid.ts'
const rates: Source = {
  title: '警視庁「反則行為の種別及び反則金一覧表」',
  url: scheduleRefs.fines,
  note: '速度超過の6行を千円単位から円単位へ換算。数値・車種を指定し、基礎点数は点数一覧表の通常欄と照合。事故・飲酒などは含めない。',
}
const basePoints: Source = {
  title: '警視庁「交通違反の点数一覧表」',
  url: scheduleRefs.points,
  note: '速度超過の通常の基礎点数の5区分。反則行為からの除外は道路交通法別表第二と照合。',
}
const key = 'speedfine'
const street = { paceUse: 'plain', paceRoad: 'street', paceCar: 'car' }
const express = { ...street, paceRoad: 'express' }
const direct = { ...street, paceMode: 'over' },
  fast = { ...express, paceMode: 'over' }
const compare = { ...direct, paceRoad: 'compare' }
const pair = { ...street, paceMode: 'pair' }
const bands = { ...street, paceMode: 'bands' }
const metrics = [
  'excess',
  'streetYen',
  'streetPoints',
  'expressYen',
  'expressPoints',
  'streetFrom',
  'expressFrom',
]
const example = (
  id: string,
  title: string,
  f: Facts,
  status: Status,
  expected: Facts = {},
  source?: Source,
): Example => {
  const kind: ExampleKind = source
    ? 'table'
    : status === 'invalid'
      ? 'invalid'
      : status === 'review'
        ? 'exception'
        : status === 'calculated'
          ? 'ordinary'
          : 'edge'
  return {
    ...e(key, id, title, kind, f, status, expected, source),
    absent: metrics.filter((k) => !(k in expected)),
  }
}
const rate = (id: string, title: string, facts: Facts, expected: Facts, source?: Source) =>
  example(id, title, facts, 'calculated', expected, source)
const hold = (id: string, title: string, facts: Facts) => example(id, title, facts, 'review')
const fail = (id: string, title: string, facts: Facts) => example(id, title, facts, 'invalid')
const need = (id: string, title: string, facts: Facts) => example(id, title, facts, 'missing')

const streetRates: [number, number | undefined, number][] = [
  [1, 9000, 1],
  [14, 9000, 1],
  [15, 12000, 1],
  [19, 12000, 1],
  [20, 15000, 2],
  [24, 15000, 2],
  [25, 18000, 3],
  [29, 18000, 3],
  [30, undefined, 6],
  [39, undefined, 6],
  [40, undefined, 6],
  [49, undefined, 6],
  [50, undefined, 12],
  [51, undefined, 12],
]
const highwayRates: [number, number | undefined, number][] = [
  [1, 9000, 1],
  [14, 9000, 1],
  [15, 12000, 1],
  [19, 12000, 1],
  [20, 15000, 2],
  [24, 15000, 2],
  [25, 18000, 3],
  [29, 18000, 3],
  [30, 25000, 3],
  [34, 25000, 3],
  [35, 35000, 3],
  [39, 35000, 3],
  [40, undefined, 6],
  [49, undefined, 6],
  [50, undefined, 12],
]
export const velocityExamples: Example[] = [
  ...streetRates.map(([excess, y, streetPoints]) =>
    rate(
      'road' + excess,
      '普通車・一般道路で時速' + excess + 'km超過',
      { ...direct, paceOver: excess },
      { excess, ...(y ? { streetYen: y } : {}), streetPoints },
      y ? rates : basePoints,
    ),
  ),
  ...highwayRates.map(([excess, y, expressPoints]) =>
    rate(
      'express' + excess,
      '普通車・高速道路で時速' + excess + 'km超過',
      { ...fast, paceOver: excess },
      { excess, ...(y ? { expressYen: y } : {}), expressPoints },
      y ? rates : basePoints,
    ),
  ),
  rate(
    'pair18',
    '一般道路で制限50、走行68',
    { ...pair, paceLimit: 50, paceActual: 68 },
    { excess: 18, streetYen: 12000, streetPoints: 1 },
  ),
  rate(
    'pair25',
    '一般道路で制限50、走行75',
    { ...pair, paceLimit: 50, paceActual: 75 },
    { excess: 25, streetYen: 18000, streetPoints: 3 },
  ),
  rate(
    'pair30',
    '自動車専用道路で制限80、走行110',
    { ...pair, paceRoad: 'express', paceLimit: 80, paceActual: 110 },
    { excess: 30, expressYen: 25000, expressPoints: 3 },
  ),
  rate(
    'pair40',
    '高速道路で制限80、走行120',
    { ...pair, paceRoad: 'express', paceLimit: 80, paceActual: 120 },
    { excess: 40, expressPoints: 6 },
  ),
  rate(
    'large',
    '準中型車の一般道路で20キロ超過',
    { ...direct, paceCar: 'large', paceOver: 20 },
    { excess: 20, streetYen: 20000, streetPoints: 2 },
    rates,
  ),
  rate(
    'moto',
    '大型二輪で高速道路の35キロ超過',
    { ...fast, paceCar: 'moto', paceOver: 35 },
    { excess: 35, expressYen: 30000, expressPoints: 3 },
    rates,
  ),
  rate(
    'light',
    '一般原付の15キロ超過',
    { ...direct, paceCar: 'moped', paceOver: 15 },
    { excess: 15, streetYen: 7000, streetPoints: 1 },
    rates,
  ),
  rate(
    'bike',
    '16歳以上の自転車、指定を10キロ超過',
    { ...direct, paceCar: 'bike', paceOver: 10 },
    { excess: 10, streetYen: 6000 },
    rates,
  ),
  rate(
    'bike30',
    '自転車の30キロ超過に車の基礎点数を付けない',
    { ...direct, paceCar: 'bike', paceOver: 30 },
    { excess: 30 },
  ),
  rate(
    'special',
    '小型特殊車に原付等の額を使用',
    { ...direct, paceCar: 'special', paceOver: 1 },
    { excess: 1, streetYen: 6000, streetPoints: 1 },
    rates,
  ),
  rate(
    'both20',
    '20キロ超過を同じ額でも合算しない',
    { ...compare, paceOver: 20 },
    { excess: 20, streetYen: 15000, streetPoints: 2, expressYen: 15000, expressPoints: 2 },
  ),
  rate(
    'both30',
    '30キロ超過は高速道路だけに反則金',
    { ...compare, paceOver: 30 },
    { excess: 30, streetPoints: 6, expressYen: 25000, expressPoints: 3 },
  ),
  rate(
    'both35',
    '35キロ超過は高速道路で額が上がる',
    { ...compare, paceOver: 35 },
    { excess: 35, streetPoints: 6, expressYen: 35000, expressPoints: 3 },
  ),
  rate(
    'both40',
    '40キロ超過で両方とも反則行為の範囲外',
    { ...compare, paceOver: 40 },
    { excess: 40, streetPoints: 6, expressPoints: 6 },
  ),
  rate(
    'both50',
    '50キロ超過を2件の24点としない',
    { ...compare, paceOver: 50 },
    { excess: 50, streetPoints: 12, expressPoints: 12 },
  ),
  rate('bands', '一般道路の超過幅を一覧で確認', bands, { streetFrom: 30 }),
  rate('bandsfast', '高速道路の超過幅を一覧で確認', { ...bands, paceRoad: 'express' }, { expressFrom: 40 }),
  rate(
    'bandsboth',
    '普通車の一般道路と高速道路の全区分',
    { ...bands, paceRoad: 'compare' },
    { streetFrom: 30, expressFrom: 40 },
  ),
  example(
    'equal',
    '上限と一致して終了',
    { paceUse: 'plain', paceMode: 'pair', paceLimit: 50, paceActual: 50 },
    'unmet',
    { excess: 0 },
  ),
  example(
    'below',
    '上限より低ければ料金や点数を出さない',
    { paceUse: 'plain', paceMode: 'pair', paceLimit: 100, paceActual: 75 },
    'unmet',
    { excess: 0 },
  ),
  example('zero', '超過幅ゼロ', { paceUse: 'plain', paceMode: 'over', paceOver: 0 }, 'unmet', { excess: 0 }),
  hold('age', '16歳未満のため保留', { paceUse: 'minor' }),
  hold('alcohol', '飲酒のため通常点数を案内しない', { paceUse: 'drink' }),
  hold('licence', '免許の効力停止中', { paceUse: 'licence' }),
  hold('injury', '事故の付加点数を単純計算しない', { paceUse: 'injury' }),
  hold('combined', '同時の違反の合計を出さない', { paceUse: 'combined' }),
  hold('unknown', '状況を確認できない', { paceUse: 'other' }),
  hold('mode', '数字が走行速度か超過幅か確認できない', { paceMode: 'other', paceUse: 'plain' }),
  hold('zone', '有料道路としか分からない', {
    paceUse: 'plain',
    paceMode: 'over',
    paceOver: 30,
    paceRoad: 'other',
  }),
  hold('car', '二輪か一般原付か不明', { ...fast, paceOver: 30, paceCar: 'other' }),
  hold('motor', '一般原付で高速道路を選択', { ...fast, paceOver: 20, paceCar: 'moped' }),
  hold('restricted', '自転車で高速道路の比較を保留', { ...compare, paceOver: 15, paceCar: 'bike' }),
  hold('restrictedlist', '自転車で高速道路の一覧を選択', { ...bands, paceRoad: 'express', paceCar: 'bike' }),
  need('empty', 'まだ条件は未入力', {}),
  need('source', 'どの数値が分かるか未回答', street),
  need('amount', '超過幅を聞く', direct),
  need('limit', '適用される最高速度を聞く', { ...pair, paceActual: 68 }),
  need('actual', '走行速度を聞く', { ...pair, paceLimit: 50 }),
  need('road', '道路を聞く', { paceUse: 'plain', paceMode: 'over', paceOver: 30, paceCar: 'car' }),
  need('vehicle', '車種を聞く', { paceUse: 'plain', paceMode: 'over', paceOver: 20, paceRoad: 'street' }),
  need('use', '事故の有無は数字から補完しない', {
    paceMode: 'over',
    paceOver: 20,
    paceCar: 'car',
    paceRoad: 'street',
  }),
  fail('fraction', '超過幅の小数を丸めない', { ...direct, paceOver: 29.9 }),
  fail('negative', '負数の超過幅を受け付けない', { ...direct, paceOver: -1 }),
  fail('max', '超過幅が入力範囲外', { ...direct, paceOver: 501 }),
  fail('text', '超過幅が概数の文字列', { ...direct, paceOver: '20km/h前後' }),
  fail('zero-limit', '最高速度0で割り当てない', { ...pair, paceActual: 68, paceLimit: 0 }),
  fail('decimal-limit', '最高速度の小数', { ...pair, paceLimit: 50.5, paceActual: 68 }),
  fail('decimal-actual', '走行速度の小数', { ...pair, paceLimit: 50, paceActual: 68.4 }),
  fail('road-enum', '有料という情報だけで高速道路扱いしない', { ...direct, paceOver: 30, paceRoad: 'toll' }),
  fail('type-enum', '原付の種類が不適切', { ...direct, paceOver: 12, paceCar: 'kick' }),
  fail('stale-over', '超過幅の回答に変更後も以前の最高速度を保持', {
    ...direct,
    paceOver: 20,
    paceLimit: 60,
  }),
  fail('stale-pair', '同じ差でも2つの算出方法を同時指定しない', {
    ...pair,
    paceLimit: 60,
    paceActual: 80,
    paceOver: 20,
  }),
  fail('stale-zero', '超過なしに変更後も車種と道路を保持', { ...fast, paceOver: 0 }),
  fail('stale-list', '一覧へ変更後も超過幅を保持', { ...bands, paceOver: 20 }),
  fail('stale-aged', '保留後も以前の車種を保持', { paceUse: 'minor', paceCar: 'car' }),
  fail('stale-road', '不明な道路に前の車種を残す', { ...fast, paceOver: 30, paceRoad: 'other' }),
  fail('stale-mode', '速度が不明なのに超過幅を保持', { paceUse: 'plain', paceMode: 'other', paceOver: 28 }),
]
