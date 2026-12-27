import type { Suite, Probe } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
// In thousands of yen, in the police table's column order. The engine
// uses the Cabinet Order instead. A null here means the route is barred.
const A = [12, 9, 7, 6, 6, 6]
const B = [9, 7, 6, 5, 5, 5]
const C = [7, 6, 6, 5, 5, 5]
const rows: Record<string, Record<string, [number, (number | null)[]]>> = {
  sigrate: { red: [2, A], flash: [2, B] },
  stoprate: { sign: [2, B], rail: [2, A], gate: [2, [15, 12, 9, 7, 7, 7]] },
  gaprate: { street: [1, C], express: [2, [12, 9, 7, 6, null, null]] },
  winkrate: { omitted: [1, C], misused: [1, C] },
  walkrate: { ped: [2, A] },
  passrate: { pass: [2, A] },
  cutrate: { cut: [1, C] },
  busrate: { bus: [1, C] },
  tramrate: { tram: [2, B] },
  giverate: { give: [1, C] },
  lanerate: { change: [1, C] },
  saferate: { safety: [2, A] },
  sectionrate: { section: [2, A] },
  bandrate: { lane: [1, C] },
  arrowrate: { arrow: [1, [7, 6, 6, 5, 5, null]] },
  priorityrate: { priority: [1, [7, 6, 6, 5, null, null]] },
  towrate: { tow: [1, [7, 6, null, null, null, null]] },
}
const vehicles = ['large', 'car', 'moto', 'special', 'moped', 'bike']
const conditions = ['plain', 'injury', 'drink', 'licence', 'minor', 'combined', 'other']
function exhaustive(id: string, check: Probe) {
  const table = rows[id],
    options = Object.keys(table),
    many = options.length > 1
  const scenes = many ? [...options, 'compare', 'other', undefined, '?'] : [undefined]
  for (const use of [...conditions, undefined, '?']) {
    for (const scene of scenes) {
      for (const car of [...vehicles, 'other', undefined, '?']) {
        const f: Facts = {}
        if (use !== undefined) f.rateUse = use
        if (scene !== undefined) f.rateScene = scene
        if (car !== undefined) f.rateCar = car
        if (use === '?' || scene === '?' || car === '?') check(f, 'invalid')
        else if (!use) check(f, 'missing')
        else if (use !== 'plain') check(f, scene || car ? 'invalid' : 'review')
        else if (many && !scene) check(f, 'missing')
        else if (scene === 'other') check(f, car ? 'invalid' : 'review')
        else if (!car) check(f, 'missing')
        else if (car === 'other') check(f, 'review')
        else {
          const out: Facts = {}
          let skip = false
          for (const name of scene === 'compare' || !scene ? options : [scene]) {
            const [points, col] = table[name]
            const yen = col[vehicles.indexOf(car)]
            if (yen === null) {
              skip = true
              break
            }
            const key = scene === 'compare' ? name : 'rate'
            out[key + 'Yen'] = yen * 1000
            if (car !== 'bike') out[key + 'Points'] = points
          }
          if (skip) check(f, 'review')
          else check(f, 'calculated', out)
        }
      }
    }
  }
  for (const f of [{ rateUse: 1 }, { rateCar: -1 }, { rateUse: 0, rateCar: 0 }]) check(f as Facts, 'invalid')
}
export const offenceSuites: Suite[] = Object.keys(rows).map((rule) => ({
  rule,
  source: 'checks/offences.ts',
  method:
    '車種、表を参照する条件、違反種別の選択肢に空欄と未定義の値を加えて全組合せを照合。金額は警視庁の列順で円換算し、点数・対象外・条件の変更で隠れる欄も確認。',
  generate: (check) => exhaustive(rule, check),
}))
