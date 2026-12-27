import type { Probe, Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
const group = (rule: string, method: string, generate: (p: Probe) => void): Suite => ({
  rule,
  method,
  source: 'checks/spacing.ts',
  generate,
})

const follow = group('followgap', '直後、別の進路、不明。メートルや時間で義務の有無を決めない。', (check) => {
  check({}, 'missing')
  check({ gapPath: 1 }, 'invalid')
  check({ gapPath: 'other' }, 'review')
  check({ gapPath: 'direct' }, 'calculated', { applies: 1 })
  check({ gapPath: 'another' }, 'calculated', { applies: 0 })
})
const highway = group(
  'highgap',
  '速度1～300km/hの全整数と路面・タイヤの組合せ。教則掲載の2速度4条件以外は数値を出さない。',
  (check) => {
    check({}, 'missing')
    for (const gapSpeed of [-1, 0, 79.5, 80.5, 100.01, 301, '80']) check({ gapSpeed }, 'invalid')
    for (let gapSpeed = 1; gapSpeed <= 300; gapSpeed++) {
      const speed = { gapSpeed }
      if (![80, 100].includes(gapSpeed)) {
        check(speed, 'review')
        for (const gapSurface of ['dry', 'rain', 'other']) {
          check({ ...speed, gapSurface }, 'invalid')
          for (const gapTyres of ['new', 'worn', 'other'])
            check({ ...speed, gapSurface, gapTyres }, 'invalid')
        }
        check({ ...speed, gapTyres: 'new' }, 'invalid')
        continue
      }
      const [dry, rain] = gapSpeed === 80 ? [80, 160] : [100, 200]
      check(speed, 'missing')
      check({ ...speed, gapSurface: 'other' }, 'review')
      for (const gapSurface of ['dry', 'rain', 'other']) {
        const road = { ...speed, gapSurface }
        if (gapSurface !== 'other') check(road, 'missing')
        for (const gapTyres of ['new', 'worn', 'other']) {
          const f = { ...road, gapTyres }
          if (gapSurface === 'other') check(f, 'invalid')
          else if (gapSurface === 'dry' && gapTyres === 'new')
            check(f, 'calculated', { approx: dry, basis: dry })
          else if (gapSurface === 'rain' && gapTyres === 'worn')
            check(f, 'calculated', { approx: rain, basis: dry })
          else check(f, 'review')
        }
      }
    }
  },
)
const platform = group(
  'tramstop',
  '左側の間隔0〜100mを1cm刻み。乗降中・安全地帯あり・理由不明などの不要になった入力を拒否。',
  (check) => {
    check({}, 'missing')
    for (const tramStop of ['signal', 'other']) {
      check({ tramStop }, 'review')
      check({ tramStop, tramZone: 'yes' }, 'invalid')
    }
    const a = { tramStop: 'passengers' }
    check(a, 'missing')
    check({ ...a, tramZone: 'yes' }, 'calculated', { action: 'slow' })
    check({ ...a, tramZone: 'other' }, 'review')
    const b = { ...a, tramZone: 'no' }
    check(b, 'missing')
    check({ ...b, tramPeople: 'yes' }, 'calculated', { action: 'stop' })
    check({ ...b, tramPeople: 'other' }, 'review')
    const c = { ...b, tramPeople: 'no' }
    check(c, 'missing')
    for (let tramGap = 0; tramGap <= 10000; tramGap++) {
      check({ ...c, tramGap }, 'calculated', { action: tramGap < 150 ? 'stop' : 'slow' })
      check({ ...a, tramZone: 'yes', tramGap }, 'invalid')
      check({ ...b, tramPeople: 'yes', tramGap }, 'invalid')
    }
    for (const tramGap of [-1, 149.9, 150.1, 10001, '150']) check({ ...c, tramGap }, 'invalid')
    for (const tramZone of ['yes', 'other'])
      for (const tramPeople of ['yes', 'no', 'other']) check({ ...a, tramZone, tramPeople }, 'invalid')
  },
)
const bus = group('busstart', '手・方向指示器と急な速度変更・方向変更をそれぞれ独立に確認。', (check) => {
  check({}, 'missing')
  for (const busPosition of ['another', 'other']) {
    check({ busPosition }, 'review')
    check({ busPosition, busSignal: 'none' }, 'invalid')
  }
  const b = { busPosition: 'behind' }
  check(b, 'missing')
  check({ ...b, busSignal: 'none' }, 'calculated', { departure: 'signal' })
  check({ ...b, busSignal: 'other' }, 'review')
  for (const busSignal of ['hand', 'light', 'none', 'other']) {
    const signal = { ...b, busSignal }
    if (['hand', 'light'].includes(busSignal)) check(signal, 'missing')
    for (const busAbrupt of ['normal', 'brake', 'steer', 'other']) {
      const f = { ...signal, busAbrupt }
      if (['none', 'other'].includes(busSignal)) check(f, 'invalid')
      else if (busAbrupt === 'other') check(f, 'review')
      else check(f, 'calculated', { departure: busAbrupt === 'normal' ? 'yield' : 'abrupt' })
    }
  }
})
const queue = group(
  'passcut',
  '停止の理由3種と後続の列、割込みと前の横切りの区別。不明な理由や動作は保留。',
  (check) => {
    check({}, 'missing')
    check({ queueCause: 'other' }, 'review')
    for (const queueCause of ['law', 'police', 'danger']) {
      check({ queueCause }, 'missing')
      check({ queueCause, queueState: 'other' }, 'review')
      for (const queueState of ['front', 'line']) {
        const f = { queueCause, queueState }
        check(f, 'missing')
        check({ ...f, queueMove: 'other' }, 'review')
        check({ ...f, queueMove: 'side' }, 'calculated', { cut: 'side' })
        for (const queueMove of ['insert', 'across']) check({ ...f, queueMove }, 'unmet', { cut: queueMove })
      }
    }
    for (const queueState of ['front', 'line', 'other']) check({ queueCause: 'other', queueState }, 'invalid')
    for (const queueMove of ['insert', 'across', 'side', 'other'])
      check({ queueCause: 'danger', queueState: 'other', queueMove }, 'invalid')
  },
)
const comparisons: [Facts, 'due' | 'no' | 'hold'][] = [
  [{ rearMaximum: 'higher' }, 'due'],
  [{ rearMaximum: 'same', rearSlower: 'yes' }, 'due'],
  [{ rearMaximum: 'same', rearSlower: 'no' }, 'no'],
  [{ rearMaximum: 'same', rearSlower: 'other' }, 'hold'],
  [{ rearMaximum: 'other', rearSlower: 'yes' }, 'due'],
  [{ rearMaximum: 'other', rearSlower: 'no' }, 'hold'],
  [{ rearMaximum: 'other', rearSlower: 'other' }, 'hold'],
]
const gain = group(
  'passgain',
  '法定最高速度と引き続き進む実際の速度を別に検査。法定最高速度が不明でも遅く進み続ける場合を含む。',
  (check) => {
    for (const [f, state] of comparisons) {
      if (state === 'hold') check(f, 'review')
      else if (state === 'due') check(f, 'unmet', { banAccel: 1 })
      else check(f, 'calculated', { banAccel: 0 })
    }
    check({}, 'missing')
    for (const rearMaximum of ['same', 'other']) check({ rearMaximum }, 'missing')
    for (const rearSlower of ['yes', 'no', 'other']) check({ rearMaximum: 'higher', rearSlower }, 'invalid')
  },
)
const yieldLeft = group(
  'yieldpass',
  '車両通行帯、道路中央等までの余地、追い付いた車との比較の順に確認。加速禁止とは異なる条件。',
  (check) => {
    check({}, 'missing')
    check({ yieldBands: 'other' }, 'review')
    check({ yieldBands: 'present' }, 'calculated', { yield: 'bands' })
    const b = { yieldBands: 'absent' }
    check(b, 'missing')
    check({ ...b, yieldRoom: 'other' }, 'review')
    check({ ...b, yieldRoom: 'room' }, 'calculated', { yield: 'room' })
    const tight = { ...b, yieldRoom: 'tight' }
    check(tight, 'missing')
    for (const rearMaximum of ['same', 'other']) check({ ...tight, rearMaximum }, 'missing')
    for (const rearSlower of ['yes', 'no', 'other'])
      check({ ...tight, rearMaximum: 'higher', rearSlower }, 'invalid')
    for (const [f, state] of comparisons) {
      if (state === 'hold') check({ ...tight, ...f }, 'review')
      else check({ ...tight, ...f }, 'calculated', { yield: state === 'due' ? 'left' : 'speed' })
      for (const yieldBands of ['present', 'other']) check({ yieldBands, ...f }, 'invalid')
      for (const yieldRoom of ['room', 'other']) check({ ...b, yieldRoom, ...f }, 'invalid')
    }
    for (const yieldRoom of ['room', 'tight', 'other']) check({ yieldBands: 'present', yieldRoom }, 'invalid')
  },
)
export const spacingSuites = [follow, highway, platform, bus, queue, gain, yieldLeft]
