import test from 'node:test'
import assert from 'node:assert/strict'
import { lossExamples } from '../src/examples/nhi-loss.ts'
import { lossExamples as pairs } from '../checks/loss-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { decide, getRule } from '../src/registry.ts'
import { lossGroup, lossIncomeText } from '../src/rules/nhi-loss.ts'
import { lossIds } from '../src/router/nhi-loss.ts'
import { proposals, start, answer, progress } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
const check = getRule('nhiloss')!,
  span = getRule('nhispan')!,
  earned = getRule('nhiincome')!
const today = '2026-12-18'
const member = { lossPaper: 'regular', lossAge: 64, lossCode: 11, lossCover: 'member' }
const raw = (q: string) => proposals(check, q, today)
const picked = (q: string) => {
  const entry = begin(q)
  return (
    entry.kind === 'dialog'
      ? [entry.session.rule.id]
      : entry.kind === 'plan'
        ? entry.plan.items.map((x) => x.session.rule.id)
        : []
  ).filter((s) => lossIds.has(s))
}
test('離職日の翌日と年度境界を江東区の2例、月末とうるう年で照合', () => {
  assert.equal(lossExamples.length, 74)
  for (const x of lossExamples) {
    const d = decide(x.rule, x.facts)
    assert.equal(d.status, x.status, x.id)
    for (const [k, v] of Object.entries(x.expected)) assert.equal(d.values[k], v, x.id)
  }
  for (const [lossDay, from, until, months] of [
    ['2026-01-14', '2026-01-01', '2027-03-31', 15],
    ['2026-01-31', '2026-02-01', '2027-03-31', 14],
    ['2026-03-30', '2026-03-01', '2027-03-31', 13],
    ['2026-03-31', '2026-04-01', '2028-03-31', 24],
    ['2028-02-28', '2028-02-01', '2029-03-31', 14],
    ['2028-02-29', '2028-03-01', '2029-03-31', 13],
    ['2028-12-31', '2029-01-01', '2030-03-31', 15],
  ] as const) {
    const d = decide('nhispan', { lossDay })
    assert.deepEqual(d.values, { from, until, months })
    assert.match(d.detail, /加入した月分だけ/)
  }
})
test('9つの対象コードと対象に含まれない6種、資料外の番号を区別する', () => {
  for (let n = 10; n < 100; n++) {
    const group = [11, 12, 21, 22, 31, 32].includes(n)
      ? 'specific'
      : [23, 33, 34].includes(n)
        ? 'justified'
        : [24, 25, 40, 45, 50, 55].includes(n)
          ? 'outside'
          : 'unknown'
    assert.equal(lossGroup(n), group)
    const d = decide(
      'nhiloss',
      group === 'outside' || group === 'unknown'
        ? { lossPaper: 'regular', lossAge: 64, lossCode: n }
        : { ...member, lossCode: n },
    )
    assert.equal(d.status, group === 'outside' ? 'unmet' : group === 'unknown' ? 'review' : 'met', String(n))
  }
  assert.equal(decide('nhiloss', { lossAge: 65 }).status, 'unmet')
  assert.equal(decide('nhiloss', { lossAge: 14 }).status, 'review')
  assert.equal(decide('nhiloss', { lossPaper: 'waiting' }).status, 'review')
  assert.equal(decide('nhiloss', { ...member, lossCover: 'back' }).status, 'review')
  assert.equal(decide('nhiloss', { ...member, lossCover: 'work' }).status, 'unmet')
})
test('給与所得にだけ100分の30を掛け、円未満を丸めず、保険料を確定しない', () => {
  const gross = decide('nhiincome', { lossBasis: 'gross', lossWage: 3200000 })
  assert.deepEqual(gross.values, { salary: 2160000, adjustedSen: 64800000 })
  assert.deepEqual(gross.values, decide('nhiincome', { lossBasis: 'net', lossSalary: 2160000 }).values)
  assert.equal(decide('nhiincome', { lossBasis: 'gross', lossWage: 8500001 }).status, 'review')
  assert.equal(
    decide('nhiincome', { lossBasis: 'net', lossSalary: 330000000 }).values.adjustedSen,
    9900000000,
  )
  for (let n = 0; n < 10; n++) {
    const d = decide('nhiincome', { lossBasis: 'net', lossSalary: 1000000 + n })
    assert.equal(d.values.adjustedSen, 30000000 + 30 * n)
    assert.ok(d.headline.includes(lossIncomeText(1000000 + n)))
    assert.match(d.detail, /保険料そのもの/)
  }
  assert.equal(lossIncomeText(1000003), '300,000.9円')
})
test('離職票と受給資格者証、欄番号と理由の数字を分離し、訂正や推測を確認に戻す', () => {
  assert.deepEqual(raw('会社都合で失業。今は65歳。国保料は軽減できる？'), {})
  assert.deepEqual(
    raw(
      '通常の雇用保険受給資格通知、離職時６４歳、現在６５歳、離職理由は１１、今は国保加入中。前年の給与所得3000000円',
    ),
    member,
  )
  assert.deepEqual(raw('離職票だけです。離職理由は11'), { lossPaper: 'waiting' })
  assert.deepEqual(raw('雇用保険受給資格者証の右上に「高」の表示があります'), { lossPaper: 'excluded' })
  for (const q of [
    '1面の12.離職理由',
    '証書番号は11',
    '離職理由は11か12',
    '離職理由11.5',
    '離職理由:110',
    '離職理由11ではなく24',
    '離職理由11番目',
    '夫の離職理由は11',
    '離職理由11から24に訂正',
    '離職理由は11と離職理由12',
    '雇用保険番号、離職理由11',
    '離職時64歳以上',
    '現在65歳',
    'たぶん64歳で退職',
  ]) {
    assert.deepEqual(raw(q), {}, q)
  }
  for (const q of ['11', 'コード11', '理由コード１１', '離職理由欄は11です'])
    assert.deepEqual(readReply(check, 'lossCode', {}, q, today), { kind: 'answer', value: 11 }, q)
  for (const q of [
    '011',
    '0011',
    '0',
    '１１歳',
    '11.0',
    '11〜24',
    '12. 離職理由',
    '12の欄',
    '証書番号は11',
    '1 1',
    '1面12',
    '11か12',
    '11番目',
  ])
    assert.equal(readReply(check, 'lossCode', {}, q, today).kind, 'error', q)
  for (const q of ['今は65歳', '申請日現在65歳', '退職後に65歳になった'])
    assert.equal(readReply(check, 'lossAge', {}, q, today).kind, 'error', q)
  assert.equal(readReply(check, 'lossPaper', {}, '受給資格者証', today).kind, 'error')
})
test('範囲外の文脈から日付・給与額を拾わず、条件を変更したら不要な入力を消す', () => {
  for (const q of [
    '2026年1月14日が最終出勤日',
    '2026年1月14日の翌日に退職',
    '2026年1月14日に退職予定',
    '2026-01-14に離職。2026-04-01加入',
    '退職届を2026年1月14日に提出',
    '2026年1月14日に再離職',
    '妻が2026年1月14日に離職',
    '2026年2月29日に退職',
  ]) {
    assert.deepEqual(proposals(span, q, today), {}, q)
  }
  for (const q of [
    '前年の年収300万円',
    '月給40万円',
    '前年の給与所得300万円と前年の給与所得200万円',
    '今年の給与所得300万円',
    '前年の給与所得が300万円未満',
    '前年の給与所得は約300万円',
    '2024年の給与収入320万円',
    '妻の前年の給与所得は300万円',
  ]) {
    assert.deepEqual(proposals(earned, q, today), {}, q)
  }
  assert.equal(
    readReply(earned, 'lossSalary', { lossBasis: 'net' }, '前年の年収320万円', today).kind,
    'error',
  )
  assert.equal(readReply(earned, 'lossWage', { lossBasis: 'gross' }, '給与所得216万円', today).kind, 'error')
  assert.deepEqual(readReply(earned, 'lossWage', { lossBasis: 'gross' }, '2025年の給与収入320万円', today), {
    kind: 'answer',
    value: 3200000,
  })
  let p = start(check, '', member)
  const denied = answer(p, 'lossAge', 65)
  assert.equal(denied.facts.lossCode, undefined)
  assert.equal(denied.facts.lossCover, undefined)
  p = answer(p, 'lossPaper', 'waiting')
  assert.deepEqual(p.facts, { lossPaper: 'waiting' })
  const changed = answer(start(earned, '', { lossBasis: 'gross', lossWage: 3200000 }), 'lossBasis', 'net')
  assert.deepEqual(changed.facts, { lossBasis: 'net' })
  assert.equal(progress(changed).key, 'lossSalary')
})
test('手続・再加入・割合の説明と試算を区別し、他の制度に国保料の特例を当てない', () => {
  for (const [q, id] of [
    ['雇い止めで国保料の軽減に必要な書類は？', 'nhi-loss-paper'],
    ['非自発的失業で再就職してから国保に再加入したら軽減はどうなる？', 'nhi-loss-back'],
    ['非自発的失業で国保料が3割になるの？', 'nhi-loss-amount'],
  ]) {
    assert.deepEqual(picked(q), [], q)
    assert.deepEqual(
      guidesFor(q).map((g) => g.id),
      [id],
      q,
    )
  }
  for (const q of [
    '国保の失業以外の減免は？',
    '退職後に国保税を軽減したい',
    '国保組合での失業軽減は？',
    '退職後に国保の医療費の窓口負担は3割？',
    '失業したので国民年金保険料の免除を受けたい',
  ]) {
    assert.deepEqual(picked(q), [], q)
    assert.ok(!guidesFor(q).some((g) => g.id.startsWith('nhi-loss-')), q)
  }
})
test('40件の複合相談で別の所得、日付、雇用保険の項目への混入を防ぐ', () => {
  assert.deepEqual(picked('退職後は国保と任意継続のどちらが安い？'), [])
  assert.deepEqual(picked('退職で国保の離職軽減を受けられる？任意継続と比較したい'), ['nhiloss'])
  assert.equal(begin('雇い止めで国民健康保険の減免は受けられますか？').kind, 'dialog')
  assert.ok(guidesFor('雇い止めは違法？国保料の離職軽減は対象？').some((g) => g.id === 'work-renewal'))
  assert.equal(pairs.length, 40)
  const fields = pairs.flatMap((x) => {
    const result = inspectQuestion(x)
    assert.ok(result.match, x.question)
    return result.fieldChecks
  })
  assert.equal(fields.length, 198)
  assert.equal(fields.filter((x) => x.expected !== null).length, 65)
})
