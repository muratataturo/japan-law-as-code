import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule, decide } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { answer, start, progress, proposals } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { clarify } from '../src/consult/clarify.ts'
import { issue, replay } from '../src/receipt.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { journeys } from '../checks/compound-journeys.ts'
import { replayJourney } from '../checks/replay-journey.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'
import { observe } from '../checks/external/score.ts'
import { weekInputs } from '../src/consult/week-inputs.ts'
import { workdays, weekNames, clockWords } from '../src/rules/week-overtime.ts'

const rule = getRule('weekextra')!
const week = { mon: 540, tue: 540, wed: 540, thu: 540, fri: 540, sat: 180, sun: 240 }
const example = { applicability: 'standard', holiday: 'sun', ...week }
const cases = examples.filter((e) => e.rule === 'weekextra')
const question = '月〜金9時間ずつ、土曜3時間、法定休日の日曜4時間。今週の残業は何時間？'

test('労働局等の4例を含む全設例を再発行し、不適用と不足では時間を出さない', async () => {
  assert.equal(cases.length, 30)
  assert.equal(cases.filter((e) => e.kind === 'table').length, 4)
  assert.equal(cases.filter((e) => e.kind === 'official').length, 0)
  for (const e of cases) {
    const log = await issue(e.rule, e.facts, engineId, e.id)
    const d = log.record.decision
    assert.equal(d.status, e.status, e.id)
    assert.equal(await replay(log, engineId), 'match')
    if (e.status !== 'calculated') assert.deepEqual(d.values, {})
    else {
      const { normal, dayExtra, weekExtra, holidayWork, all, counted, legalExtra } = d.values
      assert.equal(Number(normal) + Number(legalExtra), counted)
      assert.equal(Number(counted) + Number(holidayWork), all)
      assert.equal(Math.max(Number(dayExtra), Number(counted) - 2400), legalExtra)
      assert.equal(Number(dayExtra) + Number(weekExtra), legalExtra)
    }
  }
})
test('曜日を巡回させても法定休日を外した52時間の分解は同じ', () => {
  for (let i = 0; i < 7; i++) {
    const facts = Object.fromEntries(workdays.map((k, j) => [k, week[workdays[(j + i) % 7]]]))
    const d = decide('weekextra', { ...facts, applicability: 'standard', holiday: workdays[6 - i] })
    assert.equal(d.status, 'calculated')
    assert.deepEqual(d.values, {
      all: 3120,
      counted: 2880,
      holidayWork: 240,
      dayExtra: 300,
      weekExtra: 180,
      legalExtra: 480,
      normal: 2400,
    })
    for (const ref of ['labor.32.1', 'labor.32.2', 'labor.35.1', 'labor.37.1'])
      assert.ok(d.refs.includes(ref))
  }
})
test('適用条件と法定休日の確認が先。矛盾・0分・保留の扱いを分ける', () => {
  const s = start(rule, question)
  assert.deepEqual(s.facts, { ...week, holiday: 'sun' })
  assert.equal(progress(s).key, 'applicability')
  const hold = progress(answer(s, 'applicability', 'review'))
  assert.equal(hold.stage, 'review')
  assert.deepEqual(hold.decision.values, {})
  for (const r of ['labor.32_2.1', 'labor.32_3.1', 'labor.32_4.1', 'labor.32_5.1', 'labor.38.1'])
    assert.ok(hold.decision.refs.includes(r))
  const ready = answer(s, 'applicability', 'standard')
  assert.equal(progress(ready).stage, 'ready')
  assert.deepEqual(ready.facts, example)
  const conflict = answer(ready, 'sun', 0)
  assert.equal(progress(conflict).decision.status, 'invalid')
  const correction = answer(conflict, 'holiday', 'none')
  assert.equal(progress(correction).decision.values.legalExtra, 480)
  const missing = answer(correction, 'sun')
  assert.equal(progress(missing).stage, 'paused')
  assert.equal(progress(missing).decision.values.all, undefined)
  assert.equal(decide('weekextra', { ...example, applicability: 'review', sat: -1 }).status, 'invalid')
  assert.equal(decide('weekextra', { holiday: 'review' }).status, 'review')
})
test('曜日の略記・時間と分・明記した休みを読み取り、法定休日や通常制は推測しない', () => {
  for (const q of [
    '今週は月曜日から金曜日まで毎日9時間、土曜日は3時間、日曜日は4時間',
    '月火水木金 各９時間、土曜３時間、日曜４時間',
    '平日9h、土曜180分、日曜240分',
    '月9時間、火9時間、水9時間、木9時間、金9時間、土3時間、日4時間',
    '月〜金が実働9時間、土曜実働3時間、日曜も4時間',
    '月・火・水曜日は9時間、木曜と金曜も9時間、土曜に3時間、日曜に4時間',
  ])
    assert.deepEqual(proposals(rule, q), week, q)
  assert.deepEqual(weekInputs('今週の月曜は8時間半、火曜は7.5時間、水曜日は7時間15分、土日が休み'), {
    mon: 510,
    tue: 450,
    wed: 435,
    sat: 0,
    sun: 0,
  })
  assert.deepEqual(weekInputs('法定休日は木曜。木曜8時間'), { thu: 480, holiday: 'thu' })
  assert.deepEqual(weekInputs('水曜が法定休日で休み。土曜は実働8時間'), { wed: 0, sat: 480, holiday: 'none' })
  assert.deepEqual(weekInputs('土日休み'), { sat: 0, sun: 0 })
  assert.deepEqual(weekInputs('日曜は所定休日で3時間'), { sun: 180 })
  assert.deepEqual(weekInputs('法定休日勤務なし。土曜のみ出勤'), { holiday: 'none' })
})
test('単位・月の所定時間・合計・拘束・日付・比較・食い違いからの誤抽出を防ぐ', () => {
  for (const q of [
    '日8時間、週40時間',
    '1日9時間を5日',
    '月9時間の時間外',
    '月30時間の残業と週40時間',
    '今週は日曜日が法定休日です',
    '週40時間のうち法定時間外5時間',
    '毎月の所定160時間、深夜2時間',
    '12月20日8時間',
    '月曜は9時間の残業',
    '月曜日に休憩60分',
    '月曜休業日',
    '木曜は9時間勤務の予定',
    '火曜は実働7時間から8時間',
    '先週月曜9時間、今週月曜8時間',
    '金曜9時間ではなく8時間',
    '月曜は9時間、月曜は10時間',
    '月曜7時間90分',
    '月曜24時間1分',
    '金曜は8時間程度',
    '火曜は9時間休憩込み',
    '妻は月曜10時間',
    '月曜は9時間。火曜は出勤予定',
    '日曜休日出勤',
    '法定休日かどうか不明、月曜8時間',
  ])
    assert.deepEqual(weekInputs(q), {}, q)
})
test('分単位と時間半の回答を往復。別曜日のラベルを移し替えない', () => {
  for (const k of workdays) {
    const name = weekNames[k]
    for (const [text, value] of [
      ['7時間半', 450],
      ['７．５時間', 450],
      ['休み', 0],
      ['0分', 0],
      ['1時間1分', 61],
      [name + '曜は8時間', 480],
      [name + '曜日の実労働時間は420分', 420],
    ] as const)
      assert.deepEqual(readReply(rule, k, {}, text), { kind: 'answer', value }, text)
    for (const n of [0, 1, 59, 60, 61, 449, 450, 479, 480, 481, 1439, 1440])
      assert.deepEqual(readReply(rule, k, {}, clockWords(n)), { kind: 'answer', value: n })
    for (const v of ['8:00〜17:00', '24時間1分', '-1分', '8時間60分', '8時間か9時間'])
      assert.notEqual(readReply(rule, k, {}, v).kind, 'answer', v)
    assert.deepEqual(readReply(rule, 'holiday', {}, name + '曜に働いた'), { kind: 'answer', value: k })
  }
  assert.notEqual(readReply(rule, 'tue', {}, '月曜は9時間').kind, 'answer')
})
test('週の集計・月給・上限・用語・外国の制度を分ける', () => {
  for (const q of [
    question,
    '週40時間と日8時間の重複分を除いた時間外労働',
    '月〜金は9時間勤務、土日休みです。残業は何時間？',
    '今週の勤務表で法定時間外を集計したいです',
    '今週の労働時間は合計45時間。残業代は何時間分もらえる？',
  ])
    assert.deepEqual(observe(q).selected, ['weekextra'], q)
  for (const q of [
    '今週の残業は何時間まで？',
    '週に何時間残業できる？',
    '一週間の時間外労働は何時間まで？',
    '月給29万で残業代を計算して',
    '残業代の計算方法は？',
    '週40時間の意味は？',
    '今週の残業時間を計算してを英訳',
    '海外の週の残業時間を計算',
    '今週の残業時間の計算は不要',
    '今週の残業代を計算して',
    '1週間のシフトを作って。残業は合計何時間？',
  ])
    assert.equal(observe(q).selected.includes('weekextra'), false, q)
  const choice = clarify('今週の残業代を計算して')!
  assert.equal(choice.options.length, 4)
  assert.deepEqual(
    choice.options.map((o) => observe(o.question).selected),
    [['weekextra'], ['paymonth'], ['premium'], ['overtime']],
  )
  assert.deepEqual(observe('労基法上の1日と1週間の労働時間は？').selected, ['hours'])
})
test('年収の範囲と曜日の範囲を区別する', () => {
  assert.equal(salaryFacts('年収5000万の税金と週の残業時間を計算。月〜金は9時間').gross, 50000000)
  for (const q of [
    '年収5000〜6000万の税金',
    '年収5000万円〜6000万円の税金。月〜金は9時間',
    '年収5000万-6000万の税金',
  ])
    assert.equal(salaryFacts(q).gross, undefined)
})

test('給与例への近道がある画面で、表示されない選択肢と保険料150万円を組み合わせない', async () => {
  const row = journeys.find((j) => j.id === 'week-triple')!
  const replay = await replayJourney(row, engineId, consultId)
  assert.equal(replay.record.inputs.find((x) => x.id === 'salary')?.facts?.insurance, 1500000)
  await assert.rejects(
    replayJourney({ ...row, cases: ['salary-50m-example', ...row.cases.slice(1)] }, engineId, consultId),
    /画面で選べる/,
  )
})
