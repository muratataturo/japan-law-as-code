import assert from 'node:assert/strict'
import test from 'node:test'
import { examples } from '../src/examples/index.ts'
import { decide, rules } from '../src/registry.ts'
import { metricLabel, metricUnit, metricValue, compareAmount } from '../web/measurements.ts'

test('全公開事例で判定した値に単位と日本語の見出しがあり、区分の内部コードを表示しない', () => {
  const registered = new Set<string>(),
    fields = new Set<string>()
  for (const e of examples) {
    const actual = decide(e.rule, e.facts).values
    for (const [key, value] of Object.entries(actual)) {
      registered.add(e.rule)
      const id = e.rule + '.' + key
      fields.add(id)
      assert.ok(metricUnit(e.rule, key), id)
      assert.match(metricLabel(e.rule, key), /[一-龠あ-んァ-ヶ]/u, id)
      const display = metricValue(e.rule, key, value)
      assert.doesNotMatch(display, /^(?:[a-z]+|[\d,]+)$|undefined|NaN/i, id + ' ' + display)
      if (metricUnit(e.rule, key) === '条件') {
        assert.equal(compareAmount(e.rule, key), false)
        assert.ok(display === 'はい' || display === 'いいえ', id)
      }
    }
  }
  assert.deepEqual(registered, new Set(rules.map((r) => r.id)))
  assert.ok(fields.size >= 203)
})
test('同名の出力でも制度の量に合う単位を保つ。不明な項目に人数などを付けない', () => {
  const samples: [string, string, number | string, string][] = [
    ['break', 'required', 45, '45分'],
    ['jobqual', 'required', 12, '12か月'],
    ['childseat', 'required', 1, 'はい'],
    ['regulations', 'required', 0, 'いいえ'],
    ['regulations', 'minimum', 10, '10人'],
    ['blueticket', 'minimum', 16, '16歳'],
    ['land', 'minimum', 30, '30年'],
    ['stock', 'minimum', 500, '500個'],
    ['interest', 'excess', 135, '1.35ポイント'],
    ['cancellation', 'excess', 135, '135円'],
    ['suspension', 'thresholdTenths', 60006, '6,000.6円'],
    ['pensionfee', 'annual', 215040, '215,040円'],
    ['helmet', 'role', 'guardian', '保護責任者'],
    ['seniorrate', 'percent', 20, '20%'],
    ['voluntary', 'qualified', 0, 'いいえ'],
    ['pensionstart', 'startMonth', '2027-02', '2027年2月'],
    ['childrequest', 'first', '2026-04-01', '2026年4月'],
    ['period', 'first', '2026-04-01', '2026-04-01'],
    ['unlisted', 'ref', 125, '125'],
  ]
  for (const [id, key, val, display] of samples)
    assert.equal(metricValue(id, key, val), display, id + '.' + key)
  assert.notEqual(metricLabel('allowance', 'amount'), metricLabel('childamount', 'amount'))
  assert.equal(metricLabel('childamount', 'amount'), '児童手当の月額')
})
