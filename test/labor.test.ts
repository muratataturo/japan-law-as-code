import assert from 'node:assert/strict'
import test from 'node:test'
import { decide } from '../src/registry.ts'
import { leaveTable } from '../src/rules/labor.ts'

test('厚労省の年休表を勤務期間ごとの列から独立に照合', () => {
  // 厚労省 Q&A 表1、表2。各勤務期間ごとに、通常付与から週1日まで降順。
  const official = [
    [10, 7, 5, 3, 1],
    [11, 8, 6, 4, 2],
    [12, 9, 6, 4, 2],
    [14, 10, 8, 5, 2],
    [16, 12, 9, 6, 3],
    [18, 13, 10, 6, 3],
    [20, 15, 11, 7, 3],
  ]
  for (const [year, days] of official.entries()) {
    assert.deepEqual(
      [...leaveTable].reverse().map((row) => row[year]),
      days,
    )
    for (const [index, weekly] of [5, 4, 3, 2, 1].entries()) {
      for (const [period, count] of [
        ['weekly', weekly],
        ['annual', [217, 169, 121, 73, 48][index]],
        ['annual', [366, 216, 168, 120, 72][index]],
      ]) {
        const data = {
          months: 6 + 12 * year,
          total: 100,
          attended: 80,
          period,
          days: count,
          minutes: 480,
          applicability: 'standard',
        }
        assert.equal(decide('leave', data).values.grant, days[index])
      }
    }
  }
})
test('8割境界は四捨五入せず、分母1〜366の全組合せで検査', () => {
  for (let total = 1; total <= 366; total++) {
    for (let attended = 0; attended <= total; attended++) {
      const data = {
        months: 18,
        total,
        attended,
        period: 'weekly',
        days: 5,
        minutes: 2400,
        applicability: 'standard',
      }
      // 5日のうち欠勤できるのは最大1日。欠勤日数側から照合する。
      assert.equal(decide('leave', data).values.grant, total - attended <= Math.floor(total / 5) ? 11 : 0)
    }
  }
})
test('実労働0〜1440分と法定休憩の境界', () => {
  for (let work = 0; work <= 1440; work++) {
    const required = 45 * Number(work >= 361) + 15 * Number(work >= 481)
    for (const rest of [0, 44, 45, 46, 59, 60, 61]) {
      const d = decide('break', { work, rest, applicability: 'standard' })
      if (work + rest > 1440 || (work === 0 && rest > 0)) assert.equal(d.status, 'invalid')
      else {
        assert.equal(d.values.required, required)
        assert.equal(d.status, rest >= required ? 'met' : 'unmet')
      }
    }
  }
})
