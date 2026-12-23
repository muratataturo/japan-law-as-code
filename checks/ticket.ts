import type { Probe, Suite } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'

// 1 = compatible, 0 = excluded, ? = unknown. Columns are the *combined*
// effects of the first two grounds in art. 125(2). Type-specific exceptions
// are explicit, so sharing an erroneous predicate with the engine is harder.
const states = ['clear', 'alcohol', 'drunk', 'drugs', 'unsure']
const modes: [Facts, string][] = [
  [{ vehicle: 'cycle' }, '1000?'],
  [{ vehicle: 'small' }, '1000?'],
  [{ vehicle: 'light' }, '1100?'],
  [{ vehicle: 'other' }, '??00?'],
  [{ vehicle: 'car', permit: 'valid' }, '1000?'],
  [{ vehicle: 'car', permit: 'international' }, '1000?'],
  [{ vehicle: 'car', permit: 'restricted' }, '00000'],
  [{ vehicle: 'car', permit: 'none' }, '00000'],
  [{ vehicle: 'car', permit: 'suspended' }, '00000'],
  [{ vehicle: 'car', permit: 'unsure' }, '?000?'],
]
function persons(check: Probe) {
  for (const [facts, columns] of modes)
    for (const [pos, condition] of states.entries())
      for (const [basis, act] of Object.entries({ listed: '1', outside: '0', unsure: '?' }))
        for (const [cause, accident] of Object.entries({
          none: '1',
          separate: '1',
          caused: '0',
          unsure: '?',
        }))
          for (let age = 0; age <= 125; age++) {
            const flags = act + columns[pos] + accident + (age <= 15 ? '0' : '1')
            const input = { ...facts, condition, basis, cause, age }
            if (flags.includes('0')) check(input, 'unmet', { covers: 0 })
            else if (flags.includes('?')) check(input, 'review')
            else check(input, 'met', { covers: 1 })
          }
  for (let age = 0; age <= 125; age++)
    check({ age }, age <= 15 ? 'unmet' : 'missing', age <= 15 ? { covers: 0 } : {})
  check({ vehicle: 'car', permit: 'suspended' }, 'unmet', { covers: 0 })
  check({ cause: 'caused' }, 'unmet', { covers: 0 })
  check({ condition: 'alcohol' }, 'missing')
  check({ permit: 'none' }, 'missing')
  check({ vehicle: 'car', condition: 'alcohol' }, 'unmet', { covers: 0 })
  check({ age: 14, cause: '事故' }, 'invalid')
}
export const ticketSuites: Suite[] = [
  {
    rule: 'ticketperson',
    method:
      '車両・資格10区分と運転時の状態5区分を組み合わせた表に、反則行為3区分、事故との関係4区分、0〜125歳の全整数を掛け合わせ、欠落時の除外も検査',
    generate: persons,
  },
  {
    rule: 'ticketnotice',
    method: '居所と氏名の確認5区分、逃亡のおそれ3区分の全15通り。片方だけで除外が決まる例も検査',
    generate(p) {
      for (const [identity, columns] of Object.entries({
        both: '10?',
        name: '000',
        place: '000',
        neither: '000',
        unsure: '?0?',
      }))
        for (const [i, risk] of ['absent', 'present', 'unsure'].entries()) {
          const flag = columns[i]
          if (flag === '?') p({ identity, risk }, 'review')
          else p({ identity, risk }, flag === '1' ? 'met' : 'unmet', { covers: Number(flag) })
        }
      p({ identity: 'name' }, 'unmet', { covers: 0 })
      p({ risk: 'present' }, 'unmet', { covers: 0 })
    },
  },
  {
    rule: 'ticketsend',
    method: '警察本部長の判断4区分と出頭・仮納付4区分を交差。異なる種別への通告では同条1項の費用を加えない',
    generate(p) {
      for (const [origin, table] of Object.entries({
        same: '001?',
        other: '0000',
        none: '0000',
        unsure: '????',
      })) {
        for (const [i, appearance] of ['prepaid', 'attended', 'neither', 'unsure'].entries()) {
          const n = table[i]
          if (n === '?') p({ origin, appearance }, 'review')
          else p({ origin, appearance }, n === '1' ? 'met' : 'unmet', { charge: Number(n) })
        }
        if (origin === 'same') p({ origin }, 'missing')
        else if (origin === 'unsure') p({ origin }, 'review')
        else p({ origin }, 'unmet', { charge: 0 })
      }
    },
  },
  {
    rule: 'ticketcredit',
    method: '仮納付後の手続6区分を納付の効果・返還・別件の通告の3列と照合。未確定と効力の争いは保留',
    generate(p) {
      p({ after: 'same' }, 'calculated', { counts: 1, refund: 0, separate: 0 })
      p({ after: 'none' }, 'calculated', { counts: 0, refund: 1, separate: 0 })
      p({ after: 'other' }, 'calculated', { counts: 0, refund: 1, separate: 1 })
      for (const after of ['disputed', 'waiting', 'unsure']) p({ after }, 'review')
    },
  },
]
