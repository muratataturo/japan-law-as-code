import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
// Fix police table columns separately from the runtime's statutory lookups.
export const phoneFineSuites: Suite[] = [
  {
    rule: 'phonefine',
    source: 'checks/phone-fine.ts',
    method:
      '6車種と対象外、保持・交通の危険・比較・固定画面・不明、通常の1件と6つの除外をすべて交差。非表示になった回答も検査。',
    generate(check) {
      const table: Record<string, number> = {
        large: 25000,
        car: 18000,
        moto: 15000,
        special: 12000,
        moped: 12000,
        bike: 12000,
      }
      for (const mobileUse of ['plain', 'injury', 'drink', 'licence', 'minor', 'combined', 'other']) {
        for (const kind of ['holding', 'danger', 'compare', 'fixed', 'other', '']) {
          for (const vehicle of [...Object.keys(table), 'other', '']) {
            const f: Facts = { mobileUse }
            if (kind) f.mobileKind = kind
            if (vehicle) f.mobileCar = vehicle
            if (mobileUse !== 'plain') check(f, kind || vehicle ? 'invalid' : 'review')
            else if (!kind) check(f, 'missing')
            else if (['fixed', 'other'].includes(kind)) check(f, vehicle ? 'invalid' : 'review')
            else if (!vehicle) check(f, 'missing')
            else if (vehicle === 'other') check(f, 'review')
            else {
              const v: Facts = {}
              if (kind !== 'danger') {
                v.holdingYen = table[vehicle]
                v.holdingMonths = 6
                v.holdingMax = 100000
                if (vehicle !== 'bike') v.holdingPoints = 3
              }
              if (kind !== 'holding') {
                v.dangerMax = 300000
                v.dangerMonths = 12
                if (vehicle !== 'bike') v.dangerPoints = 6
              }
              check(f, 'calculated', v)
            }
          }
        }
      }
    },
  },
]
