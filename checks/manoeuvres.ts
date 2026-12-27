import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
const source = 'checks/manoeuvres.ts'
function outcomes(rule: string, key: string, method: string, expected: Record<string, Facts>): Suite {
  return {
    source,
    rule,
    method,
    generate(check) {
      for (const [value, result] of Object.entries(expected)) check({ [key]: value }, 'calculated', result)
      check({ [key]: 'other' }, 'review')
      check({}, 'missing')
      check({ [key]: 'invalid' }, 'invalid')
    },
  }
}
const turns = outcomes(
  'sigturn',
  'indicatorTurn',
  '動作ごとの合図の方向と起点、30mの組を令21条1項の表から列挙。',
  {
    left: { side: 'left', origin: 'edge', metres: 30 },
    right: { side: 'right', origin: 'edge', metres: 30 },
    outLeft: { side: 'left', origin: 'place', metres: 30 },
    outRight: { side: 'right', origin: 'place', metres: 30 },
    uturn: { side: 'right', origin: 'return', metres: 30 },
  },
)
const laterals = outcomes('siglane', 'signalLane', '進路変更する向きによらず3秒前。未確定と表外も確認。', {
  left: { side: 'left', seconds: 3 },
  right: { side: 'right', seconds: 3 },
  either: { side: 'either', seconds: 3 },
})
const exits = outcomes(
  'siground',
  'ringExit',
  '環状交差点の出口を第1、第2以降、比較の3通りと未確定・異常に分ける。',
  {
    first: { side: 'left', moment: 'first' },
    later: { side: 'left', moment: 'later' },
    both: { side: 'left', moment: 'both' },
  },
)
const lamps = outcomes(
  'siglamp',
  'signalTask',
  '令21条の2表の合図の方法を、通常時・環状交差点の出口・徐行・停止・後退で照合。',
  {
    left: { lamp: 'left', moment: 'turnOrLane' },
    right: { lamp: 'right', moment: 'turnOrLane' },
    exit: { lamp: 'left', moment: 'exit' },
    slow: { lamp: 'brake', moment: 'action' },
    stop: { lamp: 'brake', moment: 'action' },
    back: { lamp: 'reverse', moment: 'action' },
  },
)
const speed: Suite = {
  source,
  rule: 'sigscale',
  method: '速度を−5から125まで0.5刻み。距離と時間を実数の別式で四捨五入し、3秒間の距離の大小も確認。',
  generate(check) {
    for (let v = -5; v <= 125; v += 0.5) {
      const f = { signalSpeed: v }
      if (!Number.isInteger(v) || v <= 0 || v > 120) check(f, 'invalid')
      else {
        const metres = (v * 3000) / 3600
        const seconds = 108000 / (1000 * v)
        check(f, 'calculated', {
          distanceTenths: Math.round(metres * 10),
          timeTenths: Math.round(seconds * 10),
          relation: metres < 30 ? 'shorter' : metres > 30 ? 'longer' : 'equal',
        })
      }
    }
    check({}, 'missing')
  },
}
function inputs(items: Record<string, string>) {
  return Object.fromEntries(Object.entries(items).filter(([, value]) => value !== ''))
}
const lane: Suite = {
  source,
  rule: 'lanechange',
  method:
    '変更の必要性・急操作のおそれ・線の位置・理由の全組と空欄。禁止標示の例外で先に成立する禁止を消さない。不要になった情報が残る場合も検査。',
  generate(check) {
    for (const p of ['reason', 'idle', 'other', ''])
      for (const d of ['clear', 'danger', 'other', ''])
        for (const l of ['yellow', 'parallel', 'none', 'ahead', 'center', 'other', ''])
          for (const x of ['normal', 'blocked', 'yield', 'return', 'other', '']) {
            const f = inputs({ lanePurpose: p, laneDanger: d, laneLine: l, laneException: x })
            const signed = ['yellow', 'parallel'].includes(l)
            if (!p || (p === 'reason' && (!d || (d === 'clear' && (!l || (signed && !x))))))
              check(f, 'missing')
            else if ((p !== 'reason' && (d || l || x)) || (d !== 'clear' && (l || x)) || (!signed && x))
              check(f, 'invalid')
            else if (p === 'idle') check(f, 'unmet', { reason: 'idle' })
            else if (d === 'danger') check(f, 'unmet', { reason: 'danger' })
            else if (l === 'none') check(f, 'calculated', { reason: 'clear' })
            else if (!signed || x === 'other') check(f, 'review')
            else if (x === 'normal') check(f, 'unmet', { reason: 'line' })
            else check(f, 'calculated', { reason: x })
          }
  },
}
const path: Suite = {
  source,
  rule: 'turnpath',
  method: '場所と方向、指定通行区分、一方通行を未入力も含め直積。交差点の右折と敷地へ出る右折を区別。',
  generate(check) {
    for (const t of ['left', 'right', 'outLeft', 'outRight', 'circle', 'other', ''])
      for (const a of ['arrows', 'plain', 'other', ''])
        for (const s of ['one', 'two', 'other', '']) {
          const f = inputs({ turnPlace: t, turnArrows: a, turnStreet: s })
          const usesDirection = t === 'right' || t === 'left'
          const usesRoad = t === 'outRight' || (t === 'right' && a === 'plain')
          if (!t || (usesDirection && !a) || (usesRoad && !s)) check(f, 'missing')
          else if ((a && !usesDirection) || (s && !usesRoad)) check(f, 'invalid')
          else if ([t, a, s].includes('other')) check(f, 'review')
          else if (a === 'arrows') check(f, 'calculated', { approach: 'marked', path: 'marked' })
          else if (t === 'circle') check(f, 'calculated', { approach: 'left', path: 'circle' })
          else if (t === 'left') check(f, 'calculated', { approach: 'left', path: 'edge' })
          else if (t === 'outLeft') check(f, 'calculated', { approach: 'left', path: 'exit' })
          else {
            const pair: Record<string, [string, string]> = {
              'one-right': ['right', 'inside'],
              'two-right': ['middle', 'near'],
              'one-outRight': ['right', 'exit'],
              'two-outRight': ['middle', 'exit'],
            }
            const [approach, path] = pair[s + '-' + t]
            check(f, 'calculated', { approach, path })
          }
        }
  },
}
const behind: Suite = {
  source,
  rule: 'laneassist',
  method: '後続車の妨害禁止を前車の動作5通りと合図・急操作の有無、判断保留、空欄の組で検証。',
  generate(check) {
    for (const m of ['cross', 'exit', 'arrow', 'ordinary', 'other', ''])
      for (const s of ['seen', 'none', 'other', ''])
        for (const a of ['yes', 'no', 'other', '']) {
          const f = inputs({ followMove: m, followSign: s, followAbrupt: a })
          const scope = ['cross', 'exit', 'arrow'].includes(m)
          if (!m || (scope && (!s || (s === 'seen' && !a)))) check(f, 'missing')
          else if ((!scope && (s || a)) || (s !== 'seen' && a)) check(f, 'invalid')
          else if ([m, s, a].includes('other')) check(f, 'review')
          else if (!scope) check(f, 'calculated', { duty: 'ordinary' })
          else if (s === 'none') check(f, 'calculated', { duty: 'none' })
          else check(f, 'calculated', { duty: a === 'yes' ? 'abrupt' : 'protect' })
        }
  },
}
export const manoeuvreSuites = [turns, laterals, exits, lamps, speed, lane, path, behind]
