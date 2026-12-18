import test from 'node:test'
import assert from 'node:assert/strict'
import { dayAfter, displayDate } from '../src/rules/dates.ts'
import data from '../data/wages.json' with { type: 'json' }
import { asOf } from '../src/source.ts'
import { wageExamples } from '../src/examples/wages.ts'
import { decide, getRule } from '../src/registry.ts'
import { published } from '../checks/wage-2026.ts'
import { suggestions } from '../src/router/index.ts'
import { atLeast } from '../src/rules/wages.ts'

test('収録期間の表示と判定が一致し、前日と翌日は全地域で保留する', () => {
  assert.equal(data.lastDay, asOf)
  assert.equal(wageExamples.find((e) => e.id === 'wage-future')!.facts.day, dayAfter(asOf))
  assert.ok(getRule('wage')!.scope.startsWith(displayDate(data.firstDay) + '〜' + displayDate(data.lastDay)))
  for (const prefecture of Object.keys(data.regions)) {
    const base = { prefecture, applicability: 'standard', hourly: 0 }
    for (const day of [data.firstDay, data.lastDay])
      assert.equal(decide('wage', { ...base, day }).status, 'unmet')
    for (const day of [dayAfter(data.firstDay, -1), dayAfter(data.lastDay)]) {
      const result = decide('wage', { ...base, day })
      assert.equal(result.status, 'review')
      assert.deepEqual(result.values, {})
    }
  }
})

test('別資料の令和8年度改定日と前日を47都道府県で検証', () => {
  const prefixes = new Set(['京都', '大阪'])
  for (const [short, previous, floor, day] of published) {
    const prefecture =
      short === '北海道' ? short : short + (short === '東京' ? '都' : prefixes.has(short) ? '府' : '県')
    const yesterday = new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10)
    const base = { applicability: 'standard', prefecture, hourly: previous }
    const before = decide('wage', { ...base, day: yesterday })
    const after = decide('wage', { ...base, day })
    assert.equal(before.status, 'met', prefecture)
    assert.equal(before.values.floor, previous, prefecture)
    assert.equal(after.status, 'unmet', prefecture)
    assert.deepEqual(after.values, { floor, deficit: floor - previous, effective: day }, prefecture)
  }
})
test('質問の時給と日付を候補にする。勤務地・適用関係の推測はしない', () => {
  assert.deepEqual(suggestions('wage', '大阪府に住み、2026年10月1日に東京都で時給1,226円'), {
    hourly: 1226,
    day: '2026-10-01',
  })
  assert.deepEqual(suggestions('wage', '最低時給が1,200円ですか？'), {})
  assert.deepEqual(suggestions('wage', '時給1,226円と時給1,280円'), {})
})
test('時間額の最大入力でも分母を掛けた比較をBigIntの結果と照合', () => {
  const max = 44640
  for (const fixed of [0, 100000000])
    for (const variable of [0, 100000000])
      for (const scheduled of [1, max - 1, max])
        for (const actual of [1, max - 1, max]) {
          const n = (BigInt(fixed) * BigInt(actual) + BigInt(variable) * BigInt(scheduled)) * 60n
          const d = BigInt(scheduled) * BigInt(actual)
          const result = decide('wage-commission', {
            fixed,
            variable,
            scheduled,
            actual,
            requiredRate: 1000000,
            applicability: 'standard',
          })
          assert.equal(result.status, n >= 1000000n * d ? 'met' : 'unmet')
          const upper = 1000000n * d
          for (const k of [upper - 1n, upper, upper + 1n])
            assert.equal(atLeast(Number(k), Number(d), 1000000), k >= upper)
        }
})
