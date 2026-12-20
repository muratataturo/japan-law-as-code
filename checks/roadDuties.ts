import type { Facts } from '../src/engine.ts'
import type { Suite } from './scenarios.ts'

// Tables are a second transcription of each legal condition. They deliberately
// do not read the registry or use the predicates implemented in the rules.
function table(rule: string, method: string, key: string, rows: Record<string, Facts | null>): Suite {
  return {
    rule,
    method,
    generate(p) {
      for (const [value, expected] of Object.entries({ ...rows, review: null })) {
        if (expected) p({ [key]: value }, 'calculated', expected)
        else p({ [key]: value }, 'review')
      }
    },
  }
}

export const roadDutySuites: Suite[] = [
  table('walkedge', '歩道等の有無、指定部分、工事と右端の危険を独立の行にした判定表', 'route', {
    path: { path: 1, right: 0, leftOption: 0, avoid: 0 },
    marked: { path: 1, right: 0, leftOption: 0, avoid: 1 },
    blocked: { path: 0, right: 0, leftOption: 0, avoid: 0 },
    none: { path: 0, right: 1, leftOption: 0, avoid: 0 },
    danger: { path: 0, right: 0, leftOption: 1, avoid: 0 },
  }),
  {
    rule: 'footcross',
    method: '横断場所5通り、斜め横断の指定4通り、車両の直前直後と信号4通りの直積',
    generate(p) {
      for (const place of ['on', 'near', 'far', 'forbidden', 'review'])
        for (const direction of ['straight', 'allowed', 'diagonal', 'review'])
          for (const position of ['apart', 'signal', 'close', 'review']) {
            const f = { place, direction, position }
            if (Object.values(f).includes('review')) {
              p(f, 'review')
              continue
            }
            const location = Number(!['on', 'far'].includes(place))
            const slant = Number(!['straight', 'allowed'].includes(direction))
            const close = Number(place === 'on' ? false : position === 'close')
            p(f, 'calculated', { location, slant, close, restricted: Math.max(location, slant, close) })
          }
    },
  },
  {
    rule: 'bikestrip',
    method: '路側帯の位置・禁止標示4通りと歩行者への影響3通りを総当たり',
    generate(p) {
      for (const strip of ['left', 'right', 'closed', 'review'])
        for (const crowd of ['clear', 'blocked', 'review']) {
          if (['closed', 'right'].includes(strip)) p({ strip, crowd }, 'calculated', { allowed: 0 })
          else if (strip === 'review' || crowd === 'review') p({ strip, crowd }, 'review')
          else p({ strip, crowd }, 'calculated', { allowed: Number(strip + '-' + crowd === 'left-clear') })
        }
    },
  },
  table('bikefoot', '通行指定部分、歩行者の通行と妨害について成立する組合せと保留', 'situation', {
    regular: { marked: 0, slow: 1, stop: 0 },
    blocked: { marked: 0, slow: 1, stop: 1 },
    marked: { marked: 1, slow: 1, stop: 0 },
    obstruct: { marked: 1, slow: 1, stop: 1 },
    empty: { marked: 1, slow: 0, stop: 0 },
  }),
  table('bikepass', '進路を変えて追い越す場面と間隔の異なる側方通過で両者の義務を比較', 'action', {
    short: { adjust: 1, left: 1, overtake: 0 },
    wide: { adjust: 0, left: 0, overtake: 0 },
    change: { adjust: 0, left: 0, overtake: 1 },
  }),
  table('crossyield', '横断中、横断意思あり、不明瞭、明らかに不在を比較し、対象違いを保留', 'state', {
    crossing: { ready: 1, stop: 1, yield: 1 },
    intent: { ready: 1, stop: 1, yield: 1 },
    hidden: { ready: 1, stop: 0, yield: 0 },
    clear: { ready: 0, stop: 0, yield: 0 },
  }),
  table('crossblind', '停止車の前に出る際の歩行者等への信号の違いを比較', 'signal', {
    open: { stop: 1 },
    closed: { stop: 0 },
  }),
  {
    rule: 'crosspass',
    method: '横断歩道上から手前1kmまで1cm刻みで、追越し・追抜き・横断禁止信号中の追抜き・保留を全比較',
    generate(p) {
      for (let distance = 0; distance <= 100000; distance++) {
        const banned = distance >= 3001 ? 0 : 1
        for (const action of ['change', 'straight'])
          p({ distance, action }, 'calculated', { limit: 30 * 100, banned })
        p({ distance, action: 'closed' }, 'calculated', { limit: 30 * 100, banned: 0 })
        p({ distance, action: 'review' }, 'review')
      }
    },
  },
  table('unmarked', '横断歩道のない交差点の内外と横断開始前後を比較', 'scene', {
    crossing: { protect: 1 },
    waiting: { protect: 0 },
    away: { protect: 0 },
  }),
  table('stopline', '停止線の有無と一時停止の指定なし・交通整理中を区別', 'sign', {
    line: { stop: 1, line: 1 },
    none: { stop: 1, line: 0 },
    undesignated: { stop: 0, line: 0 },
    controlled: { stop: 0, line: 0 },
  }),
  table('slowzone', '指定と道路形状、交差点の交通整理・優先道路の例外を比較', 'location', {
    sign: { slow: 1 },
    corner: { slow: 1 },
    crest: { slow: 1 },
    downhill: { slow: 1 },
    blind: { slow: 1 },
    priority: { slow: 0 },
    controlled: { slow: 0 },
    elsewhere: { slow: 0 },
  }),
  {
    rule: 'railstop',
    method: '警報・遮断、前方の詰まりと信号の全16組で進入禁止と停止を別に確認',
    generate(p) {
      for (const condition of ['alarm', 'jam', 'clear', 'review'])
        for (const signal of ['none', 'go', 'red', 'review']) {
          const f = { condition, signal }
          if (['alarm', 'jam'].includes(condition) || signal === 'red')
            p(f, 'calculated', { banned: 1, stop: 1 })
          else if (condition === 'review' || signal === 'review') p(f, 'review')
          else if (condition === 'clear' && signal === 'go') p(f, 'calculated', { stop: 0, banned: 0 })
          else if (condition === 'clear' && signal === 'none') p(f, 'calculated', { stop: 1, banned: 0 })
          else p(f, 'calculated', { stop: 1, banned: 1 })
        }
    },
  },
  {
    rule: 'emergency',
    method: '交差点付近かそれ以外かと一方通行の例外を含む12組で寄せる側と停止を比較',
    generate(p) {
      for (const place of ['junction', 'elsewhere', 'review'])
        for (const way of ['both', 'left', 'right', 'review']) {
          if (place === 'review' || way === 'review') p({ place, way }, 'review')
          else
            p({ place, way }, 'calculated', {
              stop: Number(place !== 'elsewhere'),
              right: Number(!['left', 'both'].includes(way)),
            })
        }
    },
  },
  table('horn', '指定地点・区間、別の義務、危険回避、単なる催促を区別', 'use', {
    point: { mandatory: 1, banned: 0 },
    zone: { mandatory: 1, banned: 0 },
    duty: { mandatory: 1, banned: 0 },
    danger: { mandatory: 0, banned: 0 },
    courtesy: { mandatory: 0, banned: 1 },
  }),
  table('jamblock', '交差交通を妨げるおそれと、横断歩道等で停止するおそれの違いを確認', 'scene', {
    junction: { banned: 1 },
    free: { banned: 0 },
    crossing: { banned: 1 },
    rail: { banned: 1 },
    marked: { banned: 1 },
    clear: { banned: 0 },
  }),
  table('schoolbus', '法定表示・乗降停車と点灯がそろう場合、他の停車・車種、確認不能を比較', 'bus', {
    boarding: { slow: 1, check: 1 },
    other: { slow: 0, check: 0 },
    route: { slow: 0, check: 0 },
    uncertain: null,
  }),
  {
    rule: 'junction',
    method: '優先道路・道幅と交差車両の方向の18組で進行妨害禁止と徐行を比較',
    generate(p) {
      for (const road of ['priority', 'other', 'wider', 'equal', 'own', 'review'])
        for (const side of ['left', 'right', 'review']) {
          if (['own', 'review'].includes(road) || side === 'review') p({ road, side }, 'review')
          else if (road === 'priority') p({ road, side }, 'calculated', { slow: 0, protect: 0 })
          else if (road === 'equal')
            p({ road, side }, 'calculated', { slow: 0, protect: Number(side !== 'right') })
          else p({ road, side }, 'calculated', { slow: 1, protect: 1 })
        }
    },
  },
]
