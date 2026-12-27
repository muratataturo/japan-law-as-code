import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
const source = 'checks/lighting.ts'
const night = { lightTime: 'night' },
  day = { lightTime: 'dark' },
  street = { lightRoad: 'street' },
  fast = { lightRoad: 'fast' }
const clear = { lightTime: 'clear' },
  unknown = { lightTime: 'other' },
  unsure = { lightRoad: 'other' }
const calculated = 'calculated'
const range = (n: number, first = 0) => Array.from({ length: n - first + 1 }, (_, i) => i + first)
const edges = [0, 1, 49, 50, 51, 199, 200, 201, 9999, 10000]
const roads = [
  [street, 50],
  [fast, 200],
] as const

export const lightingSuites: Suite[] = [
  {
    source,
    rule: 'carlamp',
    method:
      '昼の視界と夜のトンネル照明を0〜1,000mの全整数と上限で比較。道路区分・けん引の向き・原付、不要になった入力も照合。',
    generate(check) {
      const vehicles = [
        ['car', 1, 1, 1, 1],
        ['pull', 1, 1, 0, 0],
        ['drawn', 0, 1, 1, 1],
        ['moped', 1, 0, 1, 0],
      ] as const
      function expect(f: Facts, on: boolean) {
        if (!on) {
          check(f, calculated, { lampDuty: 0 })
          check({ ...f, lampVehicle: 'car' }, 'invalid')
          return
        }
        check(f, 'missing')
        for (const [lampVehicle, head, side, tail, plate] of vehicles)
          check({ ...f, lampVehicle }, calculated, { lampDuty: 1, head, side, tail, plate })
        check({ ...f, lampVehicle: 'other' }, 'review')
      }
      const box = { ...night, lampTunnel: 'lit' }
      check(unknown, 'review')
      check({ ...unknown, lampVehicle: 'car' }, 'invalid')
      check({ ...night, lampTunnel: 'other' }, 'review')
      check({ ...box, ...unsure }, 'review')
      check({ ...day, ...unsure }, 'review')
      check({}, 'missing')
      expect(clear, false)
      expect({ ...night, lampTunnel: 'road' }, true)
      for (const [road, boundary] of roads) {
        check({ ...box, ...road }, 'missing')
        check({ ...day, ...road }, 'missing')
        for (const n of [...range(1000), 9999, 10000]) {
          expect({ ...day, ...road, darkRange: n }, n < boundary + 1)
          expect({ ...box, ...road, lampAhead: n }, n <= boundary - 1)
        }
        for (const n of [-1, 50.5, 10001]) {
          check({ ...day, ...road, darkRange: n }, 'invalid')
          check({ ...box, ...road, lampAhead: n }, 'invalid')
        }
        check({ ...day, ...road, darkRange: 400, lampAhead: 60 }, 'invalid')
        check({ ...box, ...road, darkRange: 50, lampAhead: 400 }, 'invalid')
      }
    },
  },
  {
    source,
    rule: 'parklamp',
    method:
      '幅員1〜1,000cmの全整数と上限、昼の視界と夜、点灯中の灯火・照明・停止表示器材。高速で一般道の例外を入力した場合を別に検査。',
    generate(check) {
      const car = { parkType: 'car' },
        skip = { parkLamp: 0 }
      check(clear, calculated, skip)
      check(unknown, 'review')
      check({ ...night, ...car }, 'missing')
      check({ ...night, parkType: 'other' }, 'review')
      check({ ...night, parkType: 'exempt' }, calculated, skip)
      check({ ...night, parkType: 'exempt', parkWidth: 650 }, 'invalid')
      for (const parkWidth of [0, -1, 5.5, 100001]) check({ ...night, ...car, parkWidth }, 'invalid')
      for (const parkWidth of [...range(1000, 1), 99999, 100000]) {
        const base = { ...car, parkWidth }
        if (parkWidth <= 549) {
          check({ ...night, ...base }, calculated, skip)
          check({ ...day, ...base }, calculated, skip)
          check({ ...night, ...base, ...street }, 'invalid')
          continue
        }
        check({ ...night, ...base, ...unsure }, 'review')
        for (const [road, boundary] of roads) {
          const d = { ...base, ...day, ...road }
          check(d, 'missing')
          for (const timing of [night, ...edges.map((darkRange) => ({ ...day, darkRange }))]) {
            const f = { ...base, ...road, ...timing }
            if (
              'darkRange' in timing &&
              typeof timing.darkRange === 'number' &&
              timing.darkRange >= boundary + 1
            ) {
              check(f, calculated, skip)
              check({ ...f, parkEquip: 'none' }, 'invalid')
              continue
            }
            check(f, 'missing')
            check(
              { ...f, parkEquip: 'hazard' },
              calculated,
              road === fast ? { parkLamp: 1, lit: 1 } : { lit: 1 },
            )
            check({ ...f, parkEquip: 'parking' }, calculated, skip)
            check({ ...f, parkEquip: 'other' }, 'review')
            check({ ...f, parkEquip: 'hazard', parkPlace: 'sign' }, 'invalid')
            const no = { ...f, parkEquip: 'none' }
            if (road === fast) {
              check(no, calculated, { parkLamp: 1, lit: 0 })
              for (const parkPlace of ['lit', 'sign', 'none', 'other']) check({ ...no, parkPlace }, 'invalid')
            } else {
              check(no, 'missing')
              check({ ...no, parkPlace: 'none' }, calculated, { parkLamp: 1, lit: 0 })
              check({ ...no, parkPlace: 'other' }, 'review')
              for (const parkPlace of ['lit', 'sign']) check({ ...no, parkPlace }, calculated, skip)
            }
          }
        }
      }
    },
  },
  {
    source,
    rule: 'lowbeam',
    method:
      '行き違い・直後と妨げ、装備ごとの光度1〜12,000cdと上限。トロリーバスは光度を使わない。暗い場所の2種類の視界条件も照合。',
    generate(check) {
      const no = { dimSituation: 0 },
        yes = { dimSituation: 1 }
      check(clear, calculated, no)
      check(unknown, 'review')
      check({ ...day, ...unsure }, 'review')
      for (const [road, boundary] of roads) {
        for (const darkRange of edges) {
          const f = { ...day, ...road, darkRange }
          if (darkRange >= boundary + 1) {
            check(f, calculated, no)
            check({ ...f, beamTraffic: 'none' }, 'invalid')
          } else {
            check(f, 'missing')
            check({ ...f, beamTraffic: 'meet', beamKit: 'high', beamCd: 10000 }, calculated, {
              ...yes,
              dimMethod: 'below',
            })
            check({ ...f, beamTraffic: 'behind', beamKit: 'high', beamCd: 10001 }, calculated, {
              ...yes,
              dimMethod: 'switch',
            })
          }
        }
      }
      for (const beamTraffic of ['none', 'safe']) {
        check({ ...night, beamTraffic }, calculated, no)
        check({ ...night, beamTraffic, beamKit: 'high' }, 'invalid')
      }
      check({ ...night, beamTraffic: 'other' }, 'review')
      for (const beamTraffic of ['meet', 'behind']) {
        const f = { ...night, beamTraffic }
        check(f, 'missing')
        check({ ...f, beamKit: 'other' }, 'review')
        check({ ...f, beamKit: 'trolley' }, calculated, { ...yes, dimMethod: 'dip' })
        check({ ...f, beamKit: 'trolley', beamCd: 9999 }, 'invalid')
        for (const beamKit of ['high', 'basic', 'moped']) {
          const target = { ...f, beamKit }
          check(target, 'missing')
          for (const beamCd of [-1, 0, 10000.1, 1000001]) check({ ...target, beamCd }, 'invalid')
          for (const beamCd of [...range(12000, 1), 999999, 1000000]) {
            const dimMethod = beamCd < 10001 ? 'below' : beamKit === 'high' ? 'switch' : 'dip'
            check({ ...target, beamCd }, calculated, { ...yes, dimMethod })
          }
        }
      }
    },
  },
  {
    source,
    rule: 'mudsplash',
    method: '路面4通りと対策・事後の相談。対策の例を違反の認定に変えず、不要な組み合わせは拒否。',
    generate(check) {
      check({}, 'missing')
      check({ spraySurface: 'dry' }, calculated, { sprayDuty: 0 })
      check({ spraySurface: 'other' }, 'review')
      for (const spraySurface of ['puddle', 'mud']) check({ spraySurface }, 'missing')
      for (const sprayWhen of ['before', 'slowed', 'happened', 'other']) {
        for (const spraySurface of ['puddle', 'mud']) {
          if (['before', 'slowed'].includes(sprayWhen))
            check({ spraySurface, sprayWhen }, calculated, { sprayDuty: 1 })
          else check({ spraySurface, sprayWhen }, 'review')
        }
        for (const spraySurface of ['dry', 'other']) check({ spraySurface, sprayWhen }, 'invalid')
      }
    },
  },
]
