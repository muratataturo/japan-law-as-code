import assert from 'node:assert/strict'
import test from 'node:test'
import { decide } from '../src/registry.ts'
import { quick, quickTables } from '../checks/quick.ts'

test('相続人の順位、相続分の総和と半血きょうだいの比率を整数で検査', () => {
  for (const spouse of ['yes', 'no'])
    for (let children = 0; children <= 5; children++)
      for (let grandchildren = 0; grandchildren <= 5; grandchildren++)
        for (let ancestors = 0; ancestors <= 2; ancestors++)
          for (let full = 0; full <= 5; full++)
            for (let half = 0; half <= 5; half++) {
              const f = { spouse, children, grandchildren, ancestors, full, half, applicability: 'standard' }
              const outcome = decide('inheritance', f)
              const amounts = outcome.values
              if (spouse === 'no' && !children && !grandchildren && !ancestors && !full && !half) {
                assert.equal(outcome.status, 'review')
                continue
              }
              const counts = {
                spouse: Number(spouse === 'yes'),
                children,
                grandchildren,
                ancestors: children || grandchildren ? 0 : ancestors,
                full: children || grandchildren || ancestors ? 0 : full,
                half: children || grandchildren || ancestors ? 0 : half,
              }
              let sum = 0,
                den = 1
              for (const [key, count] of Object.entries(counts)) {
                assert.equal(Object.hasOwn(amounts, key), count > 0)
                if (!count) continue
                const [a, b = 1] = String(amounts[key]).split('/').map(Number)
                sum = sum * b + a * count * den
                den *= b
              }
              assert.equal(sum, den)
              if (counts.full && counts.half) {
                const [a, b = 1] = String(amounts.full).split('/').map(Number)
                const [c, d = 1] = String(amounts.half).split('/').map(Number)
                assert.equal(a * d, 2 * c * b)
              }
            }
})
test('速算表（定額控除）と条文の限界税率による積み上げを各境界で照合', () => {
  const applicability = 'standard'
  const heir = { spouse: 'yes', children: 0, grandchildren: 0, ancestors: 0, full: 0, half: 0 }
  for (const key of ['income', 'general', 'preferred', 'estate'] as const) {
    for (const [limit] of quickTables[key]) {
      for (const delta of [-1001, -1000, -1, 0, 1, 999, 1000, 1001]) {
        const taxable = (Number.isFinite(limit) ? limit : key === 'income' ? 100000000 : 800000000) + delta
        const d =
          key === 'income'
            ? decide(key, { taxable, applicability })
            : key === 'estate'
              ? decide(key, { taxable, applicability, ...heir })
              : decide('gift', { general: 0, preferred: 0, [key]: taxable + 1100000, applicability })
        assert.equal(d.values.tax, quick(key, taxable - (taxable % 1000)), key + ' ' + taxable)
      }
    }
  }
})
test('追加の営業貸付と利率の境界を1円、0.01ポイント単位で照合', () => {
  for (const [amount, cap] of [
    [99999, 2000],
    [100000, 1800],
    [999999, 1800],
    [1000000, 1500],
  ]) {
    for (let rate = 0; rate <= 3000; rate++) {
      const original = decide('interest', { kind: 'single', principal: amount, balance: 0, rate })
      const extra = decide('interest', { kind: 'additional', principal: 1, balance: amount - 1, rate })
      assert.deepEqual(original.values, extra.values)
      assert.equal(original.status, rate <= cap ? 'met' : 'unmet')
    }
  }
})
