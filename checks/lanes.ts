import type { Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'
const extras = (...rows: Facts[]) => rows
const source = 'checks/lanes.ts'
// Decision tables transcribed independently from the legal conditions.
// Keep unknown (review) separate from an unanswered question (missing).
export const laneSuites: Suite[] = [
  {
    source,
    rule: 'buslane',
    method:
      '時間外・専用・優先、対象5区分、例外と混雑・接近を組み合わせて確認。後から不要になった入力を拒否する。',
    generate(check) {
      for (const busSign of ['off', 'other']) {
        const f = { busSign }
        if (busSign === 'off') check(f, 'calculated', { busApplies: 0 })
        else check(f, 'review')
        for (const extra of extras({ busKind: 'regular' }, { busReason: 'plain' }, { busFlow: 'blocked' }))
          check({ ...f, ...extra }, 'invalid')
      }
      for (const busSign of ['priority', 'only']) {
        check({ busSign }, 'missing')
        for (const busKind of ['regular', 'light', 'small', 'eligible', 'other']) {
          const base = { busSign, busKind }
          if (!(busKind === 'regular' || (busKind === 'small' && busSign === 'priority'))) {
            if (busKind === 'other') check(base, 'review')
            else check(base, 'calculated', { busApplies: 0 })
            check({ ...base, busFlow: 'clear' }, 'invalid')
            check({ ...base, busReason: 'plain' }, 'invalid')
            continue
          }
          check(base, 'missing')
          for (const busReason of ['plain', 'required', 'forced', 'other']) {
            const f = { ...base, busReason }
            if (busSign === 'priority' && busReason === 'plain') {
              check(f, 'missing')
              check({ ...f, busFlow: 'blocked' }, 'calculated', { busApplies: 1, busAvoid: 1 })
              check({ ...f, busFlow: 'coming' }, 'calculated', { busApplies: 1, busExit: 1 })
              check({ ...f, busFlow: 'clear' }, 'calculated', { busApplies: 1, busAvoid: 0 })
              check({ ...f, busFlow: 'other' }, 'review')
            } else {
              if (busReason === 'other') check(f, 'review')
              else if (busReason === 'plain') check(f, 'calculated', { busApplies: 1, busAvoid: 1 })
              else check(f, 'calculated', { busApplies: 1, busException: 1 })
              for (const busFlow of ['coming', 'blocked', 'clear', 'other'])
                check({ ...f, busFlow }, 'invalid')
            }
          }
        }
      }
    },
  },
  {
    source,
    rule: 'arrowlane',
    method:
      '方向別の指定、一般原付の直進と左右折、二段階の場所、緊急車両・工事と指定方向を交差。未回答・古い入力も検査。',
    generate(check) {
      const excluded = { arrowApplies: 0 }
      check({ arrowSign: 'no' }, 'calculated', excluded)
      check({ arrowSign: 'other' }, 'review')
      for (const arrowSign of ['no', 'other']) {
        for (const extra of extras(
          { arrowVehicle: 'motor' },
          { arrowWhy: 'none' },
          { arrowMatch: 'rule' },
          { arrowTwo: 'no' },
        ))
          check({ arrowSign, ...extra }, 'invalid')
      }
      const arrowSign = 'yes'
      check({ arrowSign }, 'missing')
      for (const arrowVehicle of ['motor', 'straight', 'turn', 'cycle', 'other']) {
        const base = { arrowSign, arrowVehicle }
        if (arrowVehicle === 'cycle' || arrowVehicle === 'other') {
          if (arrowVehicle === 'cycle') check(base, 'calculated', excluded)
          else check(base, 'review')
          for (const extra of extras({ arrowWhy: 'none' }, { arrowMatch: 'rule' }, { arrowTwo: 'yes' }))
            check({ ...base, ...extra }, 'invalid')
          continue
        }
        const apply: Facts = { ...base }
        if (arrowVehicle === 'turn') {
          check(base, 'missing')
          check({ ...base, arrowTwo: 'yes' }, 'calculated', excluded)
          check({ ...base, arrowTwo: 'other' }, 'review')
          for (const arrowTwo of ['yes', 'other']) {
            check({ ...base, arrowTwo, arrowWhy: 'none' }, 'invalid')
            check({ ...base, arrowTwo, arrowMatch: 'aligned' }, 'invalid')
          }
          apply.arrowTwo = 'no'
        }
        check(apply, 'missing')
        for (const arrowWhy of ['works', 'emergency', 'none', 'other']) {
          const f = { ...apply, arrowWhy }
          if (arrowWhy === 'none') {
            check(f, 'missing')
            check({ ...f, arrowMatch: 'rule' }, 'calculated', { arrowApplies: 1 })
            check({ ...f, arrowMatch: 'different' }, 'unmet', { arrowApplies: 1, arrowFollows: 0 })
            check({ ...f, arrowMatch: 'aligned' }, 'met', { arrowApplies: 1, arrowFollows: 1 })
            check({ ...f, arrowMatch: 'other' }, 'review')
          } else {
            if (arrowWhy === 'other') check(f, 'review')
            else check(f, 'calculated', { arrowApplies: 1, arrowException: 1 })
            for (const arrowMatch of ['rule', 'aligned', 'different', 'other'])
              check({ ...f, arrowMatch }, 'invalid')
          }
        }
        if (arrowVehicle !== 'turn')
          for (const arrowTwo of ['yes', 'no', 'other'])
            check({ ...base, arrowTwo, arrowWhy: 'none', arrowMatch: 'aligned' }, 'invalid')
      }
    },
  },
  {
    source,
    rule: 'towlane',
    method:
      'けん引の構造、総重量1～3,000kgの全整数と上限、道路区分と例外全種。重い被けん引車の判定と追越し位置を別々に照合。',
    generate(check) {
      for (const towUnit of ['different', 'other']) {
        check({ towUnit }, 'review')
        for (const extra of extras({ trailerGross: 751 }, { towRoad: 'other' }, { towCase: 'slow' }))
          check({ towUnit, ...extra }, 'invalid')
      }
      const towUnit = 'equipped'
      check({ towUnit }, 'missing')
      for (const trailerGross of [0, -1, 750.1, 200001, 1e9, '750kg'])
        check({ towUnit, trailerGross }, 'invalid')
      const over = { towHeavy: 1, towSpecial: 1 }
      for (const trailerGross of [...Array.from({ length: 3000 }, (_, i) => i + 1), 199999, 200000]) {
        const base = { towUnit, trailerGross }
        if (trailerGross < 751) {
          check(base, 'calculated', { towHeavy: 0 })
          check({ ...base, towRoad: 'express' }, 'invalid')
          check({ ...base, towCase: 'plain' }, 'invalid')
          continue
        }
        check(base, 'missing')
        for (const towRoad of ['outside', 'other', 'express', 'marked', 'dedicated']) {
          const f = { ...base, towRoad }
          if (towRoad === 'other' || towRoad === 'outside') {
            if (towRoad === 'other') check(f, 'review')
            else check(f, 'calculated', { towHeavy: 1, towSpecial: 0 })
            check({ ...f, towCase: 'plain' }, 'invalid')
            continue
          }
          check(f, 'missing')
          check({ ...f, towCase: 'other' }, 'review')
          check(
            { ...f, towCase: 'plain' },
            'calculated',
            towRoad === 'marked' ? { ...over, towDesignated: 1 } : { ...over, towFirst: 1 },
          )
          check({ ...f, towCase: 'slow' }, 'calculated', { ...over, towRight: 1 })
          for (const towCase of ['yield', 'keep', 'forced'])
            check({ ...f, towCase }, 'calculated', { ...over, towException: 1 })
        }
      }
    },
  },
]
