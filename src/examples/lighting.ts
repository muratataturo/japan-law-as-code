import { example, type Example, type Source } from './types.ts'
import type { Facts, Status } from '../engine.ts'
import { lightingReadings as source } from '../rules/lighting.ts'
function samples(rule: string, document: Omit<Source, 'note'>) {
  return (id: string, title: string, f: Facts, s: Status = 'calculated', values: Facts = {}) => {
    const normal = s === 'met' || s === 'unmet' || s === 'calculated'
    const e = example(
      rule,
      id,
      title,
      normal ? 'table' : s === 'missing' ? 'edge' : s === 'review' ? 'exception' : 'invalid',
      f,
      s,
      values,
      normal
        ? {
            ...document,
            note: '教則と条文の条件を確認するために設定した架空の事実です。実際の見通しや違反成立の認定は含みません。',
          }
        : undefined,
    )
    if (rule === 'parklamp' && values.lit === 1 && f.lightRoad === 'street') e.absent = ['parkLamp']
    return e
  }
}
const c = samples('carlamp', source.lamps),
  p = samples('parklamp', source.lamps),
  x = samples('parklamp', source.stop),
  b = samples('lowbeam', source.lamps),
  m = samples('mudsplash', source.splash)
const night = { lightTime: 'night' },
  clear = { lightTime: 'clear' },
  dark = { lightTime: 'dark' },
  street = { lightRoad: 'street' },
  fast = { lightRoad: 'fast' }
const general = { ...dark, ...street },
  express = { ...dark, ...fast },
  road = { ...night, lampTunnel: 'road' },
  tube = { ...night, lampTunnel: 'lit' }
const car = { lampVehicle: 'car' },
  drive = { lampDuty: 1, head: 1, side: 1, tail: 1, plate: 1 },
  off = { lampDuty: 0 }
const parked = { parkType: 'car', parkWidth: 550 },
  ordinary = { ...night, ...parked, ...street },
  highway = { ...night, ...parked, ...fast }
const no = { parkEquip: 'none' },
  need = { parkLamp: 1, lit: 0 },
  met = { lit: 1 },
  skip = { parkLamp: 0 },
  calc = 'calculated'
const meet = { ...night, beamTraffic: 'meet' },
  high = { ...meet, beamKit: 'high' },
  dip = { dimSituation: 1, dimMethod: 'dip' },
  change = { dimSituation: 1, dimMethod: 'switch' },
  below = { dimSituation: 1, dimMethod: 'below' },
  avoid = { dimSituation: 0 }
const puddle = { spraySurface: 'puddle' },
  mud = { spraySurface: 'mud' }
export const lightingExamples: Example[] = [
  c('night', '日没後は街灯があっても点灯', { ...road, ...car }, calc, drive),
  c('day', '日中で周囲は明るい', clear, calc, off),
  c('fifty', '昼の暗い一般道で視界50m', { ...general, darkRange: 50, ...car }, calc, drive),
  c('plus', '一般道の昼、視界51m', { ...general, darkRange: 51 }, calc, off),
  c('fast', '高速の昼、濃霧で視界200m', { ...express, darkRange: 200, ...car }, calc, drive),
  c('above', '自動車専用道路の昼に201m', { ...express, darkRange: 201 }, calc, off),
  c('pull', '他車をけん引する自動車の灯火', { ...road, lampVehicle: 'pull' }, calc, {
    ...drive,
    tail: 0,
    plate: 0,
  }),
  c('drawn', 'けん引される側の自動車', { ...general, darkRange: 49, lampVehicle: 'drawn' }, calc, {
    ...drive,
    head: 0,
  }),
  c('moped', '夜の一般道での原付', { ...road, lampVehicle: 'moped' }, calc, { ...drive, side: 0, plate: 0 }),
  c('tube', '夜間の照明で前方50mが明瞭', { ...tube, ...street, lampAhead: 50 }, calc, off),
  c('short', '夜の照明で前方49mまで', { ...tube, ...street, lampAhead: 49, ...car }, calc, drive),
  c('motor', '高速の夜、照明で前方200mまで明瞭', { ...tube, ...fast, lampAhead: 200 }, calc, off),
  c('dim', '高速の夜、照明で前方199mまで', { ...tube, ...fast, lampAhead: 199, ...car }, calc, drive),
  c('time', '夕方で日没前か不明', { lightTime: 'other' }, 'review'),
  c('where', '夜にトンネルの条件が不明', { ...night, lampTunnel: 'other' }, 'review'),
  c('unknown', '昼の暗い道で道路種別不明', { ...dark, lightRoad: 'other' }, 'review'),
  c('bus', '室内照明など別途確認する車両', { ...road, lampVehicle: 'other' }, 'review'),
  c('pending', '昼の暗い場所で距離が未回答', general, 'missing'),
  c('lamp', '点灯すべき車種が未回答', road, 'missing'),
  c('stale', '照明の例外で不要になった車種', { ...tube, ...street, lampAhead: 50, ...car }, 'invalid'),
  c(
    'cross',
    '昼間の視界に夜の前方距離を混入',
    { ...general, darkRange: 50, lampAhead: 50, ...car },
    'invalid',
  ),
  c('neg', '照明で見える距離が負', { ...tube, ...fast, lampAhead: -1, ...car }, 'invalid'),
  c('decimal', '視界が小数で整数欄に入力', { ...general, darkRange: 50.1 }, 'invalid'),
  c('over', '距離が入力範囲を超える', { ...express, darkRange: 10001 }, 'invalid'),

  p('boundary', '車道幅5.5mの夜間駐車で消灯', { ...ordinary, ...no, parkPlace: 'none' }, calc, need),
  p('narrow', '車道幅5.49mの道路に停車', { ...night, ...parked, parkWidth: 549 }, calc, skip),
  p('tail', '夜間、すでに尾灯を点灯', { ...ordinary, parkEquip: 'hazard' }, calc, met),
  p('parking', '適合する駐車灯を点灯中', { ...ordinary, parkEquip: 'parking' }, calc, skip),
  p('light', '後方50mから照明で車が明瞭', { ...ordinary, ...no, parkPlace: 'lit' }, calc, skip),
  p('sign', '規定の夜間用停止表示器材を設置', { ...ordinary, ...no, parkPlace: 'sign' }, calc, skip),
  x('motor', '高速の夜は表示器材にかかわらず点灯', { ...highway, ...no }, calc, need),
  x('day', '高速の昼、濃霧でちょうど200m', { ...express, ...parked, darkRange: 200, ...no }, calc, need),
  x('exceed', '高速の昼、視界は201m', { ...express, ...parked, darkRange: 201 }, calc, skip),
  x('blink', '高速の故障でハザードを点灯中', { ...highway, parkEquip: 'hazard' }, calc, {
    parkLamp: 1,
    lit: 1,
  }),
  p(
    'fifty',
    '昼の暗い一般道で50m、尾灯を点灯',
    { ...parked, ...general, darkRange: 50, parkEquip: 'hazard' },
    calc,
    met,
  ),
  p('clear', '明るい昼間の駐車', clear, calc, skip),
  p('two', '普通自動二輪車で夜間に駐車', { ...night, parkType: 'exempt' }, calc, skip),
  p('type', '車両の範囲が不明', { ...night, parkType: 'other' }, 'review'),
  p('road', '昼の濃霧で道路種別は不明', { ...parked, ...dark, lightRoad: 'other' }, 'review'),
  p('equipment', '点灯中の灯火の種類が不明', { ...ordinary, parkEquip: 'other' }, 'review'),
  p('place', '照明・器材の条件が不明', { ...ordinary, ...no, parkPlace: 'other' }, 'review'),
  p('width', '夜間の車道幅が未入力', { ...night, parkType: 'car' }, 'missing'),
  p('visibility', '昼の視界が未入力', { ...parked, ...general }, 'missing'),
  p('wrong', '高速の例外に一般道の器材を持ち込む', { ...highway, ...no, parkPlace: 'sign' }, 'invalid'),
  p('zero', '車道幅0cm', { ...night, ...parked, parkWidth: 0 }, 'invalid'),
  p('negative', '車道幅が負', { ...night, ...parked, parkWidth: -5 }, 'invalid'),
  p('metres', 'センチメートル欄に5.5を入力', { ...night, ...parked, parkWidth: 5.5 }, 'invalid'),
  p(
    'after',
    '点灯中に以前の照明の選択が残った',
    { ...ordinary, parkEquip: 'hazard', parkPlace: 'lit' },
    'invalid',
  ),

  b('switch', '対向車の妨げ、1万1カンデラの上向き', { ...high, beamCd: 10001 }, calc, change),
  b('equal', 'ちょうど1万カンデラ', { ...high, beamCd: 10000 }, calc, below),
  b('less', '1万カンデラの一つ下', { ...high, beamCd: 9999 }, calc, below),
  b(
    'follow',
    '前車のすぐ後ろで妨げのおそれ',
    { ...night, beamTraffic: 'behind', beamKit: 'high', beamCd: 18000 },
    calc,
    change,
  ),
  b('car', '1号の組み合わせ以外の自動車', { ...meet, beamKit: 'basic', beamCd: 10001 }, calc, dip),
  b('moped', '原付の前照灯で対向車を妨げるおそれ', { ...meet, beamKit: 'moped', beamCd: 12000 }, calc, dip),
  b('bus', 'トロリーバスは光度を問わない', { ...meet, beamKit: 'trolley' }, calc, dip),
  b(
    'fast',
    '昼間の濃霧で高速道路の視界が200m',
    { ...express, darkRange: 200, beamTraffic: 'behind', beamKit: 'high', beamCd: 24000 },
    calc,
    change,
  ),
  b('over', '昼の高速道路で視界201m', { ...express, darkRange: 201 }, calc, avoid),
  b('no', '他車と行き違わず直後でもない', { ...night, beamTraffic: 'none' }, calc, avoid),
  b('safe', '他車への妨げのおそれはない', { ...night, beamTraffic: 'safe' }, calc, avoid),
  b('clear', '昼間で暗い場所に当たらない', clear, calc, avoid),
  b('time', '日の出かどうか分からない', { lightTime: 'other' }, 'review'),
  b('risk', '対向車への妨げは分からない', { ...night, beamTraffic: 'other' }, 'review'),
  b('kit', '装備や光度が分からない', { ...meet, beamKit: 'other' }, 'review'),
  b('pending', '光度に未回答', high, 'missing'),
  b('traffic', '相手との位置関係に未回答', night, 'missing'),
  b('power', '点灯中の光度がゼロ', { ...high, beamCd: 0 }, 'invalid'),
  b('decimal', 'カンデラ欄の小数', { ...high, beamCd: 10000.1 }, 'invalid'),
  b('limit', '光度が入力範囲を超える', { ...high, beamCd: 1000001 }, 'invalid'),
  b('stale', 'トロリーバスに光度が残っている', { ...meet, beamKit: 'trolley', beamCd: 4000 }, 'invalid'),
  b('optional', '夜間に視界の距離を混入', { ...meet, beamKit: 'other', darkRange: 35 }, 'invalid'),

  m('puddle', '水たまりで歩行者に水をかけない対策', { ...puddle, sprayWhen: 'before' }, calc, {
    sprayDuty: 1,
  }),
  m('mud', 'ぬかるみを通過するときの配慮', { ...mud, sprayWhen: 'before' }, calc, { sprayDuty: 1 }),
  m('slow', '徐行だけで足りるか', { ...puddle, sprayWhen: 'slowed' }, calc, { sprayDuty: 1 }),
  m('guard', '泥よけがあれば足りるか', { ...mud, sprayWhen: 'slowed' }, calc, { sprayDuty: 1 }),
  m('dry', 'ぬかるみも水たまりもない道', { spraySurface: 'dry' }, calc, { sprayDuty: 0 }),
  m('happened', 'すでに人に水がかかった', { ...puddle, sprayWhen: 'happened' }, 'review'),
  m('other', '何をしたか不明', { ...mud, sprayWhen: 'other' }, 'review'),
  m('surface', '路面が分からない', { spraySurface: 'other' }, 'review'),
  m('incomplete', '場面が未回答', puddle, 'missing'),
  m('empty', '路面が未入力', {}, 'missing'),
  m('stale', '乾いた路面に対策が残る', { spraySurface: 'dry', sprayWhen: 'slowed' }, 'invalid'),
  m('unknown', '用意されていない対策を選択', { ...puddle, sprayWhen: 'sure' }, 'invalid'),
]
