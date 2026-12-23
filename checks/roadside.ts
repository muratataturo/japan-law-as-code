import type { Probe, Suite } from './scenarios.ts'
import table from '../data/garage-tables.json' with { type: 'json' }
const both = { registeredZone: 1, lightZone: 1, roadZone: 1 }
const reg = { ...both, lightZone: 0 }
function areas(p: Probe) {
  for (const [i, t] of table.tables.entries())
    for (const r of t.rows)
      for (const name of r.places) {
        p({ district: r.prefecture + r.county + name }, 'calculated', i === 0 ? reg : both)
        p({ district: name }, 'invalid')
        p({ district: r.prefecture + r.county + name + '（現在）' }, 'invalid')
      }
  p({ district: 'otherVillage' }, 'calculated', { registeredZone: 0, lightZone: 0, roadZone: 0 })
  for (const district of ['otherCity', 'town']) p({ district }, 'calculated', reg)
  p({ district: 'ward' }, 'calculated', both)
  p({ district: 'unknown' }, 'review')
  p({}, 'missing')
  for (const district of ['東京都', '大里村', '東京', '横浜市', 'constructor', '__proto__', 0, '0'])
    p({ district }, 'invalid')
}
const plain = { applicability: 'standard', zone: 'inside', exception: 'none', substitute: 'no' }
function time(p: Probe) {
  for (let minutes = 0; minutes < 480; minutes++)
    p({ ...plain, minutes }, 'unmet', { applies: 1, storage: 0, long: 0, prohibited: 0 })
  for (let minutes = 480; minutes < 720; minutes++) {
    p({ ...plain, minutes }, 'missing')
    for (let night = 0; night <= minutes + 1; night++) {
      if (night > minutes) p({ ...plain, minutes, night }, 'invalid')
      else {
        const dark = night >= 8 * 60 ? 1 : 0
        p({ ...plain, minutes, night }, dark ? 'met' : 'unmet', {
          applies: 1,
          storage: 0,
          long: 0,
          afterDark: dark,
          prohibited: dark,
        })
      }
    }
  }
  for (let minutes = 720; minutes <= 1440; minutes++)
    p({ ...plain, minutes }, 'met', { applies: 1, storage: 0, long: 1, prohibited: 1 })
  for (const minutes of [0, 479, 480, 719, 720, 721, 1440, 525600]) {
    p({ ...plain, minutes, substitute: 'yes' }, 'met', { storage: 1, applies: 1 })
    p({ ...plain, minutes, zone: 'unknown' }, 'review')
    p({ ...plain, minutes, zone: 'outside' }, 'unmet', { applies: 0 })
    p({ ...plain, minutes, exception: 'review' }, 'review')
    p({ ...plain, minutes, substitute: 'unknown' }, 'review')
    p({ ...plain, minutes, applicability: 'review' }, 'review')
  }
  for (const minutes of [-1, 1.5, 525601, '12時間', '0']) p({ ...plain, minutes }, 'invalid')
  for (const night of [-1, 1.5, 1441, '8時間', '0']) p({ ...plain, minutes: 720, night }, 'invalid')
}
export const roadsideSuites: Suite[] = [
  {
    rule: 'garagearea',
    method:
      '別表の31村・247市を都道府県と郡も含めて全件確認し、修飾を欠く地名、現在の表記、当時の町と特別区などを検査。',
    generate: areas,
  },
  {
    rule: 'roadtime',
    method:
      '8時間から12時間未満の連続駐車で、夜間0分から全体を1分超えるまでの全組合せを確認。適用地域・例外・車庫代わり・不明も検査。',
    generate: time,
  },
]
