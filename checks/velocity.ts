import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
// Transcribed from the six numeric columns of the police schedule, in
// thousands of yen. The engine instead chooses rows in the Cabinet Order.
const rates = {
  car: [9, 12, 15, 18, 25, 35],
  large: [12, 15, 20, 25, 30, 40],
  moto: [7, 9, 12, 15, 20, 30],
  special: [6, 7, 10, 12, 15, 20],
  moped: [6, 7, 10, 12],
  bike: [6, 7, 10, 12],
}
type Vehicle = keyof typeof rates
const vehicles = Object.keys(rates) as Vehicle[]
const zones = ['street', 'express', 'compare'] as const
function reference(km: number, car: Vehicle, road: (typeof zones)[number]) {
  const out: Facts = { excess: km }
  const i = [14, 19, 24, 29, 34, 39].findIndex((end) => end >= km)
  if (road !== 'express') {
    if (i >= 0 && i <= 3) out.streetYen = 1000 * rates[car][i]
    if (car !== 'bike') out.streetPoints = km > 49 ? 12 : km > 29 ? 6 : km > 24 ? 3 : km > 19 ? 2 : 1
  }
  if (road !== 'street') {
    if (i >= 0) out.expressYen = 1000 * rates[car][i]
    out.expressPoints = km > 49 ? 12 : km > 39 ? 6 : km > 24 ? 3 : km > 19 ? 2 : 1
  }
  return out
}
export const velocitySuites: Suite[] = [
  {
    rule: 'speedfine',
    source: 'checks/velocity.ts',
    method:
      '超過幅1〜500km/hの全整数と6車種・道路3通り、最高速度1〜300と走行速度0〜500の全組合せ、金額・点数表の境界、保留、途中で不要になった値を照合する。',
    generate(check) {
      const paceUse = 'plain'
      const pair = { paceUse, paceMode: 'pair' }
      const direct = { paceUse, paceMode: 'over' }
      for (const paceCar of vehicles)
        for (const paceRoad of zones) {
          const restricted = ['bike', 'moped'].includes(paceCar) && paceRoad !== 'street'
          const condition = { paceCar, paceRoad }
          const chart = { ...condition, paceUse, paceMode: 'bands' }
          if (restricted) check(chart, 'review')
          else
            check(
              chart,
              'calculated',
              paceRoad === 'street'
                ? { streetFrom: 30 }
                : paceRoad === 'express'
                  ? { expressFrom: 40 }
                  : { streetFrom: 30, expressFrom: 40 },
            )
          for (const key of ['paceActual', 'paceLimit', 'paceOver']) check({ ...chart, [key]: 25 }, 'invalid')
          for (let paceOver = 1; paceOver <= 500; paceOver++) {
            const f = { ...direct, ...condition, paceOver }
            if (restricted) check(f, 'review')
            else check(f, 'calculated', reference(paceOver, paceCar, paceRoad))
          }
          for (const n of [1, 14, 15, 19, 20, 24, 25, 29, 30, 34, 35, 39, 40, 49, 50]) {
            const f = { ...pair, ...condition, paceLimit: 50, paceActual: 50 + n }
            if (restricted) check(f, 'review')
            else check(f, 'calculated', reference(n, paceCar, paceRoad))
            check({ ...f, paceOver: n }, 'invalid')
          }
        }
      for (let paceLimit = 1; paceLimit <= 300; paceLimit++)
        for (let paceActual = 0; paceActual <= 500; paceActual++) {
          const f = { ...pair, paceActual, paceLimit }
          if (paceLimit >= paceActual) check(f, 'unmet', { excess: 0 })
          else
            check(
              { ...f, paceRoad: 'compare', paceCar: 'car' },
              'calculated',
              reference(paceActual - paceLimit, 'car', 'compare'),
            )
        }
      for (const use of ['drink', 'injury', 'licence', 'minor', 'combined', 'other']) {
        check({ paceUse: use }, 'review')
        const staleFields: Facts[] = [
          { paceMode: 'over' },
          { paceCar: 'large' },
          { paceLimit: 1 },
          { paceActual: 300 },
          { paceOver: 50 },
          { paceRoad: 'street' },
        ]
        for (const other of staleFields) check({ paceUse: use, ...other }, 'invalid')
      }
      for (const paceOver of [0, -1, 1.5, 19.9, 29.99, 30.01, 501, '35'])
        check({ ...direct, paceOver }, paceOver === 0 ? 'unmet' : 'invalid')
      for (const paceLimit of [0, 300.1, 301, '50']) check({ ...pair, paceLimit }, 'invalid')
      for (const paceActual of [-1, 17.3, 501, '60']) check({ ...pair, paceActual }, 'invalid')
      check({ paceUse, paceMode: 'other' }, 'review')
      check({ ...direct, paceOver: 30, paceRoad: 'other' }, 'review')
      check({ ...direct, paceOver: 30, paceRoad: 'street', paceCar: 'other' }, 'review')
      check({ paceUse }, 'missing')
      check({ ...pair, paceActual: 0 }, 'missing')
      check({ ...pair, paceLimit: 80 }, 'missing')
    },
  },
]
