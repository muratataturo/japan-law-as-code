import type { Probe, Suite } from './scenarios.ts'
const answer = (ok: boolean) => (ok ? 'met' : 'unmet')
function dimensions(wide: boolean, p: Probe) {
  // Multiplication and integer inequalities serve as an independent oracle
  // for the implementation using floors and millimetre limits.
  for (const base of [
    1, 9, 10, 99, 100, 300, 400, 1000, 1479, 1480, 1681, 1700, 1799, 1800, 1999, 2000, 2490, 3350, 3400, 4490,
    5000, 5500, 5999, 6000, 11999, 12000, 12001,
  ]) {
    const limits = { sizeLimit: base + Math.trunc(base / 5), protrusionLimit: Math.trunc(base / 10) }
    p({ vehicle: 'car', mode: 'limit', base }, 'calculated', limits)
    for (let first = 0; first <= limits.protrusionLimit + 2; first++) {
      const edge = limits.protrusionLimit
      for (const second of new Set([0, Math.max(0, edge - 1), edge, edge + 1, edge + 2])) {
        const extent = base + first + second
        const whole = 5 * extent <= 6 * base,
          a = 10 * first <= base,
          b = 10 * second <= base
        p({ vehicle: 'car', mode: 'check', base, extent, first, second }, answer(whole && a && b), {
          ...limits,
          withinSize: +whole,
          withinFirst: +a,
          withinSecond: +b,
        })
      }
    }
  }
  for (const vehicle of ['bike', 'moped']) {
    const base = 500,
      side = wide ? 150 : 300
    for (const first of [0, 1, 100, 149, 150, 151, 299, 300, 301]) {
      for (let second = 0; second <= 302; second++) {
        const extent = base + first + second,
          whole = first + second <= 300,
          a = first <= side,
          b = second <= side
        p({ vehicle, mode: 'check', base, extent, first, second }, answer(whole && a && b), {
          sizeLimit: 800,
          protrusionLimit: side,
          withinSize: +whole,
          withinFirst: +a,
          withinSecond: +b,
        })
      }
    }
  }
  for (let n = 1; n <= 60; n++) {
    const f = { vehicle: 'car', mode: 'check', base: 1000, first: n, second: n }
    p({ ...f, extent: 1000 + 2 * n + 1 }, 'invalid')
    p({ ...f, extent: 1000 + 2 * n - 1 }, 'invalid')
    p({ ...f, extent: 1000, first: 0 }, 'met')
    p({ ...f, extent: 1000, first: -1 }, 'invalid')
  }
  p({ vehicle: 'review' }, 'review')
  p({ vehicle: 'car', base: 4900, mode: 'check' }, 'missing')
}
function heights(p: Probe) {
  for (const [vehicle, totalLimit] of [
    ['car', 3800],
    ['bike', 2000],
    ['moped', 2000],
    ['mini', 2500],
  ] as const) {
    for (let bed = 0; bed <= totalLimit; bed++) {
      const loadLimit = totalLimit - bed
      for (const height of [loadLimit - 1, loadLimit, loadLimit + 1]) {
        if (height < 1) continue
        const overall = height + bed
        p({ vehicle, mode: 'check', bed, height }, answer(height <= loadLimit), {
          totalLimit,
          loadLimit,
          overall,
        })
      }
    }
  }
  for (let designated = 3799; designated <= 4101; designated++) {
    const f = { vehicle: 'designated', designated, bed: 1350 }
    const loadLimit = designated - 1350,
      valid = designated >= 3800 && designated <= 4100
    const limits = { totalLimit: designated, loadLimit }
    if (valid) {
      p({ ...f, mode: 'limit' }, 'calculated', limits)
      for (const d of [-1, 0, 1])
        p({ ...f, mode: 'check', height: loadLimit + d }, answer(d <= 0), {
          ...limits,
          overall: designated + d,
        })
    } else p({ ...f, mode: 'limit' }, 'invalid')
  }
  p({ vehicle: 'review' }, 'review')
  p({ vehicle: 'designated', bed: 900, mode: 'limit' }, 'missing')
  p({ vehicle: 'bike', bed: 2001, mode: 'limit' }, 'invalid')
}
function weights(p: Probe) {
  for (const [vehicle, weightLimit] of [
    ['bike', 60000],
    ['moped', 30000],
    ['trailer', 120000],
    ['small', 700000],
    ['micro', 90000],
  ] as const) {
    p({ vehicle, mode: 'limit' }, 'calculated', { weightLimit })
    for (let d = -1000; d <= 1000; d++) {
      p({ vehicle, mode: 'check', weight: weightLimit + d }, answer(d <= 0), {
        weightLimit,
        excessWeight: d > 0 ? d : 0,
      })
    }
  }
  for (let capacity = 1; capacity <= 5000; capacity++) {
    for (const d of [-1, 0, 1]) {
      const weight = capacity * 1000 + d
      p({ vehicle: 'car', mode: 'check', capacity, weight }, answer(weight / 1000 <= capacity), {
        weightLimit: capacity * 1000,
        excessWeight: d > 0 ? 1 : 0,
      })
    }
  }
  p({ vehicle: 'car', mode: 'check', weight: 100 }, 'missing')
  p({ vehicle: 'review' }, 'review')
  p({ vehicle: 'car', capacity: 0, mode: 'limit' }, 'invalid')
}
export const cargoSuites: Suite[] = [
  {
    rule: 'loadlength',
    method:
      '四輪車の長さと前後のはみ出しを整数の不等式で照合。自動二輪と原付で装置長と前後300mm、合計300mmを別に検査。',
    generate: (p) => dimensions(false, p),
  },
  {
    rule: 'loadwidth',
    method: '車幅の1.2倍と左右各1割を比較。自動二輪と原付で左右150mm、全体300mmの両側と測り方の矛盾を検査。',
    generate: (p) => dimensions(true, p),
  },
  {
    rule: 'loadheight',
    method: '車両区分ごとの地上高から積載面を1mmずつ動かし、荷物の上限の前後と指定値3,800〜4,100mmを網羅。',
    generate: heights,
  },
  {
    rule: 'loadmass',
    method: '検査証の1〜5,000kgの1g境界と、車両別の政令上限の前後各1,000gを照合。',
    generate: weights,
  },
]
