import assert from 'node:assert/strict'
import test from 'node:test'
import { decide } from '../src/registry.ts'
import { dayAfter, lastDay } from '../src/rules/dates.ts'
import fixture from '../data/cabinet-holidays.json' with { type: 'json' }

test('2022〜2027年の全2,191日を内閣府の祝日CSVと突合（平日を含む）', () => {
  const expected = new Map(Object.entries(fixture.days))
  let count = 0,
    hits = 0
  for (let d = '2022-01-01'; d < '2028-01-01'; d = dayAfter(d)) {
    const answer = decide('holiday', { day: d })
    assert.equal(answer.status, 'calculated', d)
    const name = answer.values.name
    const normalized = name === '振替休日' || name === '国民の休日' ? '休日' : name
    assert.equal(normalized, expected.get(d) ?? 'なし', d)
    count++
    if (name !== 'なし') hits++
  }
  assert.equal(count, 2191)
  assert.equal(hits, 108)
})
test('応当日がある場合は前日、ない場合は月末。世紀の例外を含む', () => {
  assert.equal(lastDay('2000-02-29', 12), '2001-02-28')
  assert.equal(lastDay('2096-02-29', 48), '2100-02-28')
  assert.equal(lastDay('1996-02-29', 48), '2000-02-28')
  assert.equal(lastDay('1999-01-31', 1), '1999-02-28')
  assert.equal(lastDay('2024-01-29', 1), '2024-02-28')
  assert.equal(lastDay('2024-12-01', 1), '2024-12-31')
})
test('同一の生年月日でも選挙期日と民法の午前0時の評価時点を分ける', () => {
  for (let birthday = '2005-01-01'; birthday < '2009-01-01'; birthday = dayAfter(birthday)) {
    const at18 = new Date(birthday + 'T00:00:00Z')
    at18.setUTCFullYear(at18.getUTCFullYear() + 18)
    const start = at18.toISOString().slice(0, 10)
    const eve = dayAfter(start, -1)
    assert.equal(decide('adult', { born: birthday, on: eve }).values.adult, 0)
    assert.equal(decide('adult', { born: birthday, on: start }).values.adult, 1)
    assert.equal(decide('election', { post: 'voter', born: birthday, on: eve }).values.met, 1)
    assert.equal(decide('election', { post: 'voter', born: birthday, on: dayAfter(eve, -1) }).values.met, 0)
  }
})
