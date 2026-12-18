import test from 'node:test'
import assert from 'node:assert/strict'
import {
  begin,
  confirm,
  focusTopic,
  itemFor,
  offers,
  planNotices,
  removeTopic,
  respond,
} from '../src/consult/plan/index.ts'
import { calendarNotice, incompleteStart, yearOptions, yearReply } from '../src/consult/plan/calendar.ts'
import { progress } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { getRule } from '../src/registry.ts'

const target = '4月1日から3か月後って何日？締め日が休日なら期限はいつ？民事訴訟の期間も確認したい'
const civil = getRule('period')!
const intake = (q: string) => {
  const result = begin(q)
  assert.equal(result.kind, 'plan', q)
  return result.plan
}
test('自動で年や開始時刻を決めず、月日と長さが一意なら年を聞く。裁判の調整前の末日は別に聞く', () => {
  const plan = intake(target)
  assert.deepEqual(
    plan.items.map((p) => p.session.rule.id),
    ['period', 'court-day'],
  )
  assert.deepEqual(planNotices(plan), [calendarNotice])
  assert.deepEqual(planNotices(removeTopic(plan, 'period')), [])
  let p = focusTopic(plan, 'period')
  assert.deepEqual(itemFor(p).session.facts, { amount: 3, unit: 'months' })
  assert.equal(progress(itemFor(p).session).key, 'event')
  p = respond(p, 'event', '2026-04-01')
  assert.equal(progress(itemFor(p).session).key, 'start')
  for (const [start, expected] of [
    ['midnight', '2026-06-30'],
    ['later', '2026-07-01'],
  ]) {
    const ready = confirm(respond(respond(p, 'start', start), 'custom', 'none'))
    assert.equal(progress(itemFor(ready).session).decision.values.end, expected)
    const court = focusTopic(ready, 'court-day')
    assert.deepEqual(itemFor(court).session.facts, {})
    assert.deepEqual(offers(court), [])
    assert.equal(progress(itemFor(court).session).key, 'end')
  }
  const single = begin('4月1日から三か月後はいつ？')
  assert.equal(single.kind, 'dialog')
  assert.equal(single.session.rule.id, 'period')
  assert.deepEqual(single.session.facts, { amount: 3, unit: 'months' })
})

test('年の候補は前後の実在日。うるう年、日付ごとの訂正、範囲、年の指定、誤入力を区別', () => {
  const today = '2026-12-18'
  const source = incompleteStart('２月２９日から１年後はいつ？')
  assert.ok(source)
  assert.equal(source.prompt, '期間が始まる2月29日は何年ですか？')
  assert.deepEqual(
    yearOptions('-04-01', today).map((o) => o.value),
    ['2026-04-01', '2025-04-01', '2027-04-01'],
  )
  assert.deepEqual(yearOptions(source.suffix, today), [])
  assert.deepEqual(yearOptions(source.suffix, '2027-05-07'), [{ label: '2028年', value: '2028-02-29' }])
  for (let year = 1900; year <= 2100; year++) {
    const raw = yearReply(source.suffix, year + '年です')
    const valid = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
    const parsed = readReply(civil, 'event', {}, raw, today)
    assert.equal(parsed.kind, valid ? 'answer' : 'error', String(year))
    if (parsed.kind === 'answer') assert.equal(parsed.value, year + '-02-29')
  }
  assert.equal(yearReply(source.suffix, '2026年3月1日'), '2026年3月1日')
  assert.equal(yearReply(source.suffix, '2028年度'), '2028年度')
  for (const bad of [
    '2月30日から3か月後',
    '4月1日から3日まで',
    '2026年4月1日から3か月後',
    '今年の4月1日から3か月後',
    '4月1日から三週間か四週間後',
    '4月1日から0日後',
    '4月1日から999日後',
    '4月1日から2か月後ではなく3か月後',
    '4月1日から2か月、5月2日から3か月後、いつ？',
    '2月3日から5営業日後は？',
    '4月1日から実働3時間',
    '04月１ ２日から3か月後',
  ]) {
    assert.equal(incompleteStart(bad), undefined, bad)
  }
})

test('具体的な日付の比較は民法の期間だけに付ける。固有の手続や給与の締め日に拡張しない', () => {
  const q = '2026年9月18日から3日間、契約の期限と民事裁判の締切はどう違う？'
  const p = intake(q)
  assert.deepEqual(itemFor(p, 'period').session.facts, { event: '2026-09-18', amount: 3, unit: 'days' })
  assert.equal(itemFor(p, 'period').session.question, q)
  assert.deepEqual(itemFor(p, 'court-day').session.facts, {})
  for (const example of [
    '審査請求と取消訴訟の期限。4月1日から3か月後は？',
    '4月1日から1年の労働契約。契約の期限と無期転換、年休は？',
    '産後いつから出勤？4月1日から8週間の期限は？出生届も',
    '4月1日から3か月分の給料の締め日と所得税はいくら？',
    '4月1日から3日で出勤。休憩は何日？',
    '4月1日から1か月勤務、給料日はいつ？',
    '4月1日から1週間後、旅行の締切は？',
  ]) {
    assert.ok(!topicsFor(example).topics.some((t) => t.id === 'period'), example)
  }
})
