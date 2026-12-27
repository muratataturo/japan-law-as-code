import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
const source = 'checks/passing.ts'
const cases = (rule: string, key: string, method: string, rows: Record<string, Facts | null>): Suite => ({
  source,
  rule,
  method,
  generate(check) {
    for (const [v, r] of Object.entries(rows))
      if (r) check({ [key]: v }, 'calculated', r)
      else check({ [key]: v }, 'review')
    check({}, 'missing')
    check({ [key]: 'invalid' }, 'invalid')
  },
})
const kind = cases('passkind', 'passAction', '法2条の追越しの定義。進路の変更と前方に出る動作を区別。', {
  move: { kind: 'pass' },
  along: { kind: 'along' },
  beside: { kind: 'beside' },
  other: null,
})
const zone: Suite = {
  rule: 'passzone',
  source,
  method:
    '交差点・踏切・横断歩道等の0〜1,000mを全て1cm刻みで照合。優先道路の根拠、車種の除外、トンネルの車両通行帯、古い条件を別に検査。',
  generate(check) {
    const near = ['junction', 'rail', 'cross']
    const immediate = ['corner', 'crest', 'down', 'sign']
    for (const passPlace of [...near, ...immediate, 'tunnel']) {
      const m = { passPlace, passTarget: 'motor' }
      check({ passPlace }, 'missing')
      check({ ...m, passTarget: 'small' }, 'calculated', { zone: 'small' })
      check({ ...m, passTarget: 'other' }, 'review')
      check({ ...m, passTarget: 'small', passDistance: 0 }, 'invalid')
      if (immediate.includes(passPlace)) {
        check(m, 'unmet', { zone: passPlace })
        check({ ...m, passDistance: 3001 }, 'invalid')
      } else if (passPlace === 'tunnel') {
        check(m, 'missing')
        check({ ...m, tunnelBands: 'present' }, 'calculated', { zone: 'bands' })
        check({ ...m, tunnelBands: 'absent' }, 'unmet', { zone: 'tunnel' })
        check({ ...m, tunnelBands: 'other' }, 'review')
        check({ ...m, tunnelBands: 'present', passPriority: 'through' }, 'invalid')
      } else {
        check(m, 'missing')
        for (let cm = -1; cm <= 100001; cm++) {
          const f = { ...m, passDistance: cm }
          if (cm < 0 || cm > 100000) {
            check(f, 'invalid')
            continue
          }
          // Full 30 m interval, including both ends. No priority test for
          // rail crossings, pedestrian crossings or bicycle crossings.
          if (cm / 100 > 30) check(f, 'calculated', { zone: 'far' })
          else if (passPlace === 'junction') {
            check(f, 'missing')
            check({ ...f, passPriority: 'ordinary' }, 'unmet', { zone: 'junction' })
            for (const passPriority of ['through', 'designated'])
              check({ ...f, passPriority }, 'calculated', { zone: 'priority' })
            check({ ...f, passPriority: 'other' }, 'review')
          } else check(f, 'unmet', { zone: passPlace })
        }
        for (const d of [0, 1000, 2999, 3000, 3001, 100000]) {
          const f = { ...m, passDistance: d }
          if (passPlace !== 'junction' || d > 3000) check({ ...f, passPriority: 'designated' }, 'invalid')
          check(
            {
              ...f,
              tunnelBands: 'present',
              ...(passPlace === 'junction' && d <= 3000 ? { passPriority: 'through' } : {}),
            },
            'invalid',
          )
        }
      }
    }
    check({ passPlace: 'other' }, 'review')
    check({ passPlace: 'other', passTarget: 'motor' }, 'invalid')
    check({}, 'missing')
  },
}
const boundary: Suite = {
  rule: 'passcentre',
  source,
  method:
    '左側部分1〜10,000cmで法17条5項4号を照合。自分側の規制、6m未満、見通し、反対方向の交通、無関係な追加入力の扱い。',
  generate(check) {
    check({}, 'missing')
    check({ centreMark: 'other' }, 'review')
    check({ centreMark: 'forbid' }, 'unmet', { centre: 'mark' })
    check({ centreMark: 'free' }, 'missing')
    for (let w = 0; w <= 10001; w++) {
      const a = { centreMark: 'free', leftWidth: w }
      check({ ...a, centreMark: 'forbid' }, 'invalid')
      if (w < 1 || w > 10000) {
        check(a, 'invalid')
        continue
      }
      const b = { ...a, passView: 'visible' }
      if (w / 100 < 6) {
        check(a, 'missing')
        check({ ...a, passView: 'hidden' }, 'unmet', { centre: 'view' })
        check({ ...a, passView: 'hidden', passConflict: 'clear' }, 'invalid')
        check({ ...a, passView: 'other' }, 'review')
        check(b, 'missing')
        check({ ...b, passConflict: 'other' }, 'review')
        check({ ...b, passConflict: 'risk' }, 'unmet', { centre: 'risk' })
        check({ ...b, passConflict: 'clear' }, 'calculated', { centre: 'narrow' })
      } else {
        check(a, 'unmet', { centre: 'width' })
        check({ ...b, passConflict: 'clear' }, 'invalid')
      }
    }
  },
}
const direction = cases(
  'passside',
  'frontPosition',
  '前車が右折のため寄った後と移動前を区別。路面電車の左端の軌道の例外だけから逆側を許可しない。',
  {
    ordinary: { side: 'right' },
    positioned: { side: 'left' },
    moving: null,
    tram: { side: 'left' },
    edge: { side: 'exception' },
    other: null,
  },
)
const double: Suite = {
  rule: 'passdouble',
  source,
  method: '前車が追い越す相手で二重追越しの開始禁止を照合。前車の相手が原付・軽車両のときと不明を区別。',
  generate(check) {
    for (const doubleTarget of ['car', 'trolley']) check({ doubleTarget }, 'unmet', { double: 'blocked' })
    for (const doubleTarget of ['cycle', 'moped']) check({ doubleTarget }, 'calculated', { double: 'type' })
    check({ doubleTarget: 'none' }, 'calculated', { double: 'none' })
    check({ doubleTarget: 'other' }, 'review')
    check({ doubleTarget: 'unknown' }, 'invalid')
    check({}, 'missing')
  },
}
const lanes: Suite = {
  rule: 'passkeep',
  source,
  method:
    '通行帯数・指定、追越しの前後、遅い速度による妨害と未確定の組合せ。通行帯の条件を変えた際に無効となる欄も検査。',
  generate(check) {
    check({}, 'missing')
    for (const passBands of ['two', 'many', 'special', 'other']) {
      const f = { passBands }
      if (['other', 'special'].includes(passBands)) {
        check(f, 'review')
        check({ ...f, bandAction: 'finish' }, 'invalid')
        check({ ...f, slowBlock: 'yes' }, 'invalid')
        continue
      }
      check(f, 'missing')
      check({ ...f, bandAction: 'start' }, 'calculated', { band: 'next' })
      check({ ...f, bandAction: 'other' }, 'review')
      for (const slowBlock of ['yes', 'no', 'other']) {
        check({ ...f, bandAction: 'start', slowBlock }, 'invalid')
        check({ ...f, bandAction: 'other', slowBlock }, 'invalid')
      }
      for (const bandAction of ['finish', 'cruise']) {
        const b = { ...f, bandAction }
        if (passBands === 'two') {
          check(b, 'calculated', { band: 'left' })
          for (const slowBlock of ['yes', 'no', 'other']) check({ ...b, slowBlock }, 'invalid')
        } else {
          check(b, 'missing')
          check({ ...b, slowBlock: 'yes' }, 'calculated', { band: 'slow' })
          check({ ...b, slowBlock: 'no' }, 'calculated', { band: 'except' })
          check({ ...b, slowBlock: 'other' }, 'review')
        }
      }
    }
  },
}
export const passingSuites = [kind, zone, boundary, direction, double, lanes]
