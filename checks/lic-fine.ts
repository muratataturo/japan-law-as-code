import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
// Separate expected values taken from the police tables. Do not use the production lookups.
export const licFineSuites: Suite[] = [
  {
    rule: 'licfine',
    source: 'checks/lic-fine.ts',
    method:
      '免許の3区分、比較・不明・未回答、5車種と対象外・未回答、通常の1件と6つの除外を全交差。不要になった値も残して検査。',
    generate(check) {
      const condition: Record<string, number> = {
        large: 9000,
        car: 7000,
        moto: 6000,
        special: 5000,
        moped: 5000,
      }
      for (const licenceCase of ['plain', 'injury', 'drink', 'combined', 'minor', 'foreign', 'other']) {
        for (const issue of ['forgot', 'condition', 'absent', 'compare', 'other', '']) {
          for (const vehicle of [...Object.keys(condition), 'other', '']) {
            const f: Facts = { licenceCase }
            if (issue) f.licenceIssue = issue
            if (vehicle) f.licenceCar = vehicle
            if (licenceCase !== 'plain') check(f, issue || vehicle ? 'invalid' : 'review')
            else if (!issue) check(f, 'missing')
            else if (issue === 'other') check(f, vehicle ? 'invalid' : 'review')
            else if (!vehicle) check(f, 'missing')
            else if (vehicle === 'other') check(f, 'review')
            else {
              const v: Facts = {}
              if (issue === 'forgot' || issue === 'compare')
                Object.assign(v, { forgotYen: 3000, forgotMax: 20000 })
              if (issue === 'condition' || issue === 'compare')
                Object.assign(v, {
                  conditionYen: condition[vehicle],
                  conditionPoints: 2,
                  conditionMax: 50000,
                  conditionMonths: 3,
                })
              if (issue === 'absent' || issue === 'compare')
                Object.assign(v, { absentMax: 500000, absentMonths: 36, absentPoints: 25 })
              check(f, 'calculated', v)
            }
          }
        }
      }
    },
  },
]
