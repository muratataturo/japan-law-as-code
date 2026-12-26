import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { begin } from '../src/consult/plan/index.ts'
import { proposals } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { sharing } from '../src/consult/plan/share.ts'
function selected(s: string) {
  const r = begin(s)
  return r.kind === 'dialog'
    ? [r.session.rule.id]
    : r.kind === 'plan'
      ? r.plan.items.map((p) => p.session.rule.id)
      : []
}
test('手続、特例、給付の日額や病気の相談に、月数や加入条件を当てはめない', () => {
  for (const q of [
    '雇用保険の加入に必要な書類は？',
    '雇用保険の加入履歴を照会したい',
    '失業給付の振込先の変更と入金日を教えて',
    '失業手当の受給資格者証をなくしました',
    '国民年金の保険料控除証明書の再発行',
    '厚生年金保険に加入中に障害が発生したら障害厚生年金をもらえますか',
    '老齢厚生年金を受け取りながら働いたら年金額は下がりますか',
    '老齢基礎年金の額を計算してください',
    '年金の振込先口座を変更する方法',
    '国民年金の加入記録の表示が違う',
    '国民年金の納付期限は未納分でも同じですか',
    '特別支給の老齢厚生年金の受給条件は？',
    '年金を繰上げた場合の減額率は何パーセント？',
  ])
    assert.deepEqual(selected(q), [], q)
  assert.deepEqual(selected('失業給付の金額と振込を教えて'), ['jobdaily'])
  assert.deepEqual(selected('失業保険の給付制限期間と給付日数は？'), ['jobdays'])
  assert.deepEqual(selected('国民年金の加入手続きを知りたい。それと給付日数は？失業手当の給付日数です。'), [
    'jobdays',
  ])
  assert.deepEqual(selected('会社都合退職で失業手当の対象になりますか'), ['jobqual'])
  assert.deepEqual(selected('失業手当と休業手当の違いは？'), ['jobqual', 'suspension'])
  assert.deepEqual(
    selected('国民年金と厚生年金の加入期間を合わせると10年ありますが、年金はいつから受けられますか').sort(),
    ['pensionbase', 'pensionwork'],
  )
})
test('年金の対象月と年度を区別し、対象外の年度には保険料を出さない', () => {
  const d = getRule('pensiondue')!,
    fee = getRule('pensionfee')!
  for (const [q, value] of [
    ['令和9年3月', '2027-03-01'],
    ['2026年4月分', '2026-04-01'],
  ]) {
    assert.deepEqual(readReply(d, 'coveredDay', {}, q), { kind: 'answer', value })
  }
  for (const [month, fiscal] of [
    ['令和9年3月', 'fy26'],
    ['2027年4月', 'fy27'],
    ['2026年4月', 'fy26'],
  ])
    assert.deepEqual(proposals(fee, month + '分の国民年金の保険料はいくら？'), { fiscal })
  for (const period of ['令和7年度', '2028年度', '2026年3月分', '2028年4月分', '2027年13月分'])
    assert.deepEqual(selected(period + 'の国民年金の保険料はいくら？'), [])
  assert.deepEqual(selected('2026年3月分の国民年金の保険料と納付期限は？'), ['pensiondue'])
  assert.deepEqual(proposals(d, '2026年4月分か2026年5月分の国民年金の納付期限'), {})
  assert.deepEqual(
    optionsFor(d, 'coveredDay', {}, '2027-01-01').map((o) => o.value),
    ['2027-01-01', '2026-12-01', '2026-11-01'],
  )
})
test('同一人と確認した年齢と通算期間だけを共有候補にし、加入月数や離職区分を推定しない', () => {
  assert.deepEqual(sharing('pensionbase', 'pensionwork')?.keys, ['age', 'qualified'])
  assert.equal(sharing('jobqual', 'jobdays'), undefined)
  assert.equal(sharing('jobcover', 'hours'), undefined)
  for (const id of ['pensionbase', 'pensionwork']) {
    assert.deepEqual(proposals(getRule(id)!, '64歳と66歳で老齢基礎年金と老齢厚生年金の受給資格は？'), {})
  }
  assert.deepEqual(proposals(getRule('jobdays')!, '会社都合で離職したので給付日数を知りたい'), {})
  assert.deepEqual(proposals(getRule('jobcover')!, '実働週20時間でした。雇用保険に入れる？'), {})
  assert.deepEqual(proposals(getRule('jobqual')!, '失業手当には被保険者期間が12か月必要？'), {})
})
test('受給資格の原則を先に比較し、年齢で給付を取り違えず、期限の残日数で上限を切る', () => {
  const d = decide('jobqual', { recentTwo: 12, recentOne: 1, applicability: 'special' })
  assert.equal(d.status, 'met')
  assert.equal(d.values.required, 12)
  assert.equal(decide('jobqual', { recentTwo: 13, recentOne: 0, applicability: 'special' }).status, 'invalid')
  assert.equal(
    decide('jobdays', { separation: 65, earnedYears: 20, applicability: 'ordinary' }).status,
    'review',
  )
  assert.equal(
    decide('jobsenior', { seniorMonths: 12, daysLeft: 1, applicability: 'standard' }).values.days,
    1,
  )
  assert.deepEqual(decide('jobdays', { applicability: 'review' }).values, {})
})
