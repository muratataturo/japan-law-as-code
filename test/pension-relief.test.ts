import test from 'node:test'
import assert from 'node:assert/strict'
import { pensionReliefExamples, receiptRows } from '../src/examples/pension-relief.ts'
import { reliefExamples } from '../checks/pension-relief-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { checkPeriods, periodPage } from '../checks/pension-table.ts'
import { decide, getRule } from '../src/registry.ts'
import { proposals, start, answer, progress } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { pensionReliefIds } from '../src/router/pension-relief.ts'
import { asOf } from '../src/source.ts'
const who = getRule('penrelief')!,
  deadline = getRule('penlimit')!,
  window = getRule('penwindow')!
const read = (q: string) => {
  const entry = begin(q)
  return entry.kind === 'dialog'
    ? [entry.session.rule.id]
    : entry.kind === 'plan'
      ? entry.plan.items.map((item) => item.session.rule.id)
      : []
}
const guide = (q: string) => guidesFor(q).map((g) => g.id)
test('失業と免除の97事例を再判定。入力範囲外は承認や期限を推測しない', () => {
  assert.equal(pensionReliefExamples.length, 97)
  for (const x of pensionReliefExamples) {
    const d = decide(x.rule, x.facts)
    assert.equal(d.status, x.status, x.id)
    for (const [k, v] of Object.entries(x.expected)) assert.equal(d.values[k], v, x.id)
    assert.notEqual(d.status, 'met')
  }
  for (const coveredDay of ['2024-02-29', '2025-03-01', '2026-04-01']) {
    const r = decide('penlimit', { coveredDay })
    assert.equal(r.status, 'review')
    assert.equal(r.values.receipt, undefined)
  }
})
test('日本年金機構の12行を対象月内のすべての日で照合。受理日を4回繰り上げる', () => {
  let days = 0
  assert.equal(receiptRows.length, 12)
  assert.equal(receiptRows.filter(([, , a, r]) => a !== r).length, 4)
  for (const [month, due, anniversary, receipt] of receiptRows) {
    for (let n = 1; n <= 31; n++) {
      const coveredDay = month + '-' + String(n).padStart(2, '0')
      if (!new Date(coveredDay).toISOString().startsWith(month)) continue
      days++
      assert.deepEqual(decide('penlimit', { coveredDay }).values, { due, anniversary, receipt }, coveredDay)
    }
  }
  assert.equal(days, 365)
  assert.throws(() => checkPeriods(new Uint8Array(periodPage.bytes)), /掲載内容/)
  assert.throws(() => checkPeriods(new Uint8Array(0)), /ファイルサイズ/)
})
test('大みそかの離職は失業年が変わる。年金・学生・国保の始期と終期を分離', () => {
  for (const [reliefLeft, lost, from, end, months, studentEnd, nhi] of [
    ['2026-12-30', '2026-12-31', '2026-11-01', '2028-06-30', 20, '2028-03-31', '2026-12-01'],
    ['2026-12-31', '2027-01-01', '2026-12-01', '2029-06-30', 31, '2029-03-31', '2027-01-01'],
    ['2024-02-28', '2024-02-29', '2024-01-01', '2026-06-30', 30, '2026-03-31', '2024-02-01'],
    ['2024-02-29', '2024-03-01', '2024-02-01', '2026-06-30', 29, '2026-03-31', '2024-03-01'],
  ] as const) {
    const a = decide('penwindow', { reliefScheme: 'regular', reliefLeft }).values
    const b = decide('penwindow', { reliefScheme: 'study', reliefLeft }).values
    assert.deepEqual([a.lost, a.from, a.until, a.months], [lost, from, end, months])
    assert.deepEqual([b.lost, b.from, b.until, b.months], [lost, from, studentEnd, months - 3])
    assert.equal(decide('nhispan', { lossDay: reliefLeft }).values.from, nhi)
  }
})
test('所属年度の始期の違い。一般と学生の所得年がずれるのは4月から6月だけ', () => {
  for (let y = 2024; y <= 2026; y++)
    for (let m = 1; m <= 12; m++) {
      if (y === 2024 && m < 3) continue
      const coveredDay = y + '-' + String(m).padStart(2, '0') + '-01'
      const a = decide('penyear', { reliefScheme: 'regular', coveredDay }).values
      const b = decide('penyear', { reliefScheme: 'study', coveredDay }).values
      assert.equal(a.incomeYear, y - (m < 7 ? 2 : 1))
      assert.equal(b.incomeYear, y - (m < 4 ? 2 : 1))
      assert.equal(a.incomeYear !== b.incomeYear, m >= 4 && m <= 6)
    }
})
test('同じ人が世帯主と配偶者を兼ねる場合と親が世帯主の場合。区分変更で不要な回答を破棄', () => {
  const base = { reliefClass: 'first', reliefAge: 'middle', reliefFamily: 'three', reliefJob: 'job' }
  const s = start(who, '', base)
  assert.deepEqual(progress(s).decision.values, {
    familyKey: 'three',
    waitKey: 'pair',
    path: 'both',
    evidence: 'job',
  })
  assert.equal(progress(answer(s, 'reliefFamily', 'head')).decision.values.waitKey, 'solo')
  assert.equal(progress(answer(s, 'reliefFamily', 'pair')).decision.values.waitKey, 'pair')
  assert.equal(progress(answer(s, 'reliefAge', 'senior')).decision.values.waitKey, 'off')
  const study = answer(s, 'reliefClass', 'study')
  assert.deepEqual(study.facts, { reliefClass: 'study', reliefJob: 'job' })
  assert.equal(progress(study).decision.values.familyKey, 'solo')
  for (const reliefClass of ['paid', 'voluntary', 'employee', 'other']) {
    const next = answer(s, 'reliefClass', reliefClass)
    assert.deepEqual(next.facts, { reliefClass })
    assert.equal(progress(next).decision.status, reliefClass === 'other' ? 'review' : 'unmet')
    assert.equal(decide('penrelief', { ...base, reliefClass }).status, 'invalid')
  }
  assert.equal(decide('penwindow', { reliefScheme: 'other', reliefLeft: '2026-01-01' }).status, 'invalid')
  assert.equal(decide('penyear', { reliefScheme: 'other', coveredDay: '2026-01-01' }).status, 'invalid')
})
test('現在と対象月の年齢を区別。離職時の日付や申請日を保険料の対象月として補わない', () => {
  for (const [age, value] of [
    [19, 'other'],
    [20, 'young'],
    [29, 'young'],
    [30, 'middle'],
    [49, 'middle'],
    [50, 'senior'],
    [59, 'senior'],
    [60, 'other'],
  ] as const)
    assert.deepEqual(readReply(who, 'reliefAge', { reliefClass: 'first' }, '月末は' + age + '歳', asOf), {
      kind: 'answer',
      value,
    })
  for (const text of ['現在49歳', '申請日50歳', '来月50歳', '４ ９歳', '49歳か50歳'])
    assert.equal(readReply(who, 'reliefAge', { reliefClass: 'first' }, text, asOf).kind, 'error', text)
  for (const text of [
    '令和8年3月31日に離職予定',
    '2026年3月31日に退職届を提出',
    '退職日は2026年3月31日か4月1日',
    '最終出勤日は2026年3月31日',
    '夫が2026年3月31日に退職',
  ])
    assert.equal(proposals(window, text, asOf).reliefLeft, undefined, text)
  for (const text of [
    '2024年11月分か12月分',
    '2024年11月分と2025年1月分',
    '2024年11月分以前',
    '2024年11月分じゃない',
    '2024年11月1日退職',
    '郵送した月は2024年11月分',
    '令和6年11月分の住民税',
    '2024年11月分の厚生年金',
    '2024年11月分の給料',
    '2025年13月分',
    '申請月は2024年11月分',
  ])
    assert.deepEqual(proposals(deadline, text, asOf), {}, text)
})
test('手続きの区別。支払い方法、特例の再申請、却下後の再申請、不服申立て、追納を混同しない', () => {
  for (const [q, expected] of [
    ['国民年金はスマホで払える？', 'pension-payment'],
    ['国民年金はカードで納められますか？', 'pension-payment'],
    ['国民年金の免除が却下。離婚したあと再申請できる？', 'pension-reapply'],
    ['国民年金の免除が却下されたことに不服。審査請求は？', 'pension-appeal'],
    ['国民年金の免除を受けました。あとで支払うには？', 'pension-impact'],
    ['国民年金の失業特例免除も翌年度は再申請が必要？', 'pension-repeat'],
    ['国民年金保険料の免除の手続きにマイナンバーは必要ですか？', 'pension-docs'],
  ]) {
    assert.deepEqual(guide(q), [expected], q)
    assert.deepEqual(
      read(q).filter((id) => pensionReliefIds.has(id)),
      [],
      q,
    )
  }
  for (const q of [
    '失業したけど国民年金保険料を納められません',
    '国民年金が支払えない',
    '失業したら年金の支払いを止められる？',
    '学生ですが国民年金は払わなくてもいいですか？',
  ])
    assert.ok(read(q).includes('penrelief'), q)
  for (const q of [
    '失業手当と年金の併給はできますか？',
    '育児休業中の年金保険料の免除はいつから？',
    '厚生年金は産前産後に免除される？',
    '障害年金の法定免除を受けたい',
    '国保料の軽減を受けたら国民年金の手続きも必要？',
    '医療費控除と国民年金の保険料控除を申告したい',
  ])
    assert.deepEqual(
      read(q).filter((id) => pensionReliefIds.has(id)),
      [],
      q,
    )
})
test('複合50問と257欄を再照合。年金と国保・税金・外国免許の同じ言葉を分ける', () => {
  const rows = reliefExamples.map((x) => inspectQuestion(x))
  assert.equal(rows.length, 50)
  for (const r of rows) assert.ok(r.match, r.question)
  const fields = rows.flatMap((r) => r.fieldChecks)
  assert.equal(fields.length, 257)
  assert.equal(fields.filter((f) => f.expected === null).length, 177)
  assert.deepEqual(guide('国保料と年金の免除に離職票は使える？').sort(), ['nhi-loss-paper', 'pension-docs'])
})
