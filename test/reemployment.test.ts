import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule, decide } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { answer, start, progress, proposals } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { clarify } from '../src/consult/clarify.ts'
import { issue, replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { rejobRequest } from '../src/router/reemployment.ts'
import { jobTiming } from '../src/consult/job-timing.ts'
import { readFileSync } from 'node:fs'

const r = getRule('rejob')!
const plain = { applicability: 'standard', benefitDays: 90, daysLeft: 60 }
const q = '基本手当日額4000円。所定270日のうち残り178日なら再就職手当いくら？'
const candidates = (text: string) => proposals(r, text, '2026-12-18')
const ids = (text: string) => [...observe(text).selected, ...guidesFor(text).map((g) => g.id)].sort()
test('再就職手当44例の判定を再発行。公表例3件は残日数・給付率・支給額を独立に照合する', async () => {
  const rows = examples.filter((e) => e.rule === 'rejob')
  assert.equal(rows.length, 44)
  const official = []
  for (const row of rows) {
    const log = await issue(row.rule, row.facts, engineId, row.id)
    const d = log.record.decision
    assert.equal(d.status, row.status, row.id)
    assert.equal(await replay(log, engineId), 'match')
    if (row.kind === 'official')
      official.push([
        row.facts.benefitDays,
        row.facts.daysLeft,
        row.facts.jobDaily,
        d.values.rejobRate,
        d.values.rejobYen,
      ])
    if (d.status !== 'calculated' || row.facts.applicability === 'rate')
      assert.equal(d.values.rejobYen, undefined, row.id)
    if (d.status !== 'calculated') assert.equal(d.values.rejobRate, undefined, row.id)
    if (d.status === 'calculated') assert.ok(d.refs.includes('employment.56_3.3'))
  }
  assert.deepEqual(official, [
    [90, 90, 4000, 70, 252000],
    [270, 228, 4000, 70, 638400],
    [270, 178, 4000, 60, 427200],
  ])
})
test('日数区分ごとに各境界の両側を提示。0を未回答にせず、入力例では値を確定しない', () => {
  for (let total = 90; total <= 360; total += 30) {
    const third = total / 3
    const facts = { applicability: 'rate', benefitDays: total }
    const opts = optionsFor(r, 'daysLeft', facts)
    assert.deepEqual(
      opts.map((o) => o.value),
      [0, third - 1, third, 2 * third - 1, 2 * third, total],
    )
    assert.equal(progress(start(r, '', facts)).key, 'daysLeft')
    for (const [i, op] of opts.entries()) {
      const d = decide(r.id, { ...facts, daysLeft: op.value })
      assert.equal(d.status, i < 2 ? 'unmet' : 'calculated')
      assert.equal(d.values.rejobRate, [undefined, undefined, 60, 60, 70, 70][i])
      assert.equal(d.values.rejobYen, undefined)
      assert.deepEqual(readReply(r, 'daysLeft', facts, op.label), { kind: 'answer', value: op.value })
    }
  }
})
test('上限が同額になる範囲で年齢を省略。低い上限の1円上は離職時年齢を要求し、65歳以上は数値を保留', () => {
  const s = start(r, '', plain)
  assert.equal(progress(s).key, 'jobDaily')
  const at = answer(s, 'jobDaily', 5454)
  assert.equal(progress(at).stage, 'ready')
  assert.equal(progress(at).decision.values.rejobYen, 229068)
  const more = answer(at, 'jobDaily', 5455)
  assert.equal(progress(more).key, 'lossAge')
  assert.equal(progress(more).decision.values.rejobYen, undefined)
  for (const [age, amount] of [
    [59, 229110],
    [60, 229068],
    [64, 229068],
  ]) {
    const d = progress(answer(more, 'lossAge', age)).decision
    assert.equal(d.values.rejobYen, amount)
    assert.equal(d.refs.includes('employment.18.1'), true)
  }
  assert.equal(progress(answer(more, 'lossAge', 65)).stage, 'review')
  const younger = answer(more, 'lossAge', 59)
  assert.equal(progress(answer(younger, 'daysLeft', 29)).decision.status, 'unmet')
  assert.equal(progress(answer(younger, 'applicability', 'rate')).decision.values.rejobYen, undefined)
  for (const [age, cap] of [
    [29, 7450],
    [30, 8270],
    [44, 8270],
    [45, 9110],
    [59, 9110],
    [60, 7830],
    [64, 7830],
  ]) {
    assert.equal(decide(r.id, { ...plain, lossAge: age, jobDaily: cap }).status, 'calculated')
    assert.equal(decide(r.id, { ...plain, lossAge: age, jobDaily: cap + 1 }).status, 'invalid')
  }
})
test('選んだ条件で日額の上限を先に適用し、円未満は積の最後で切り捨てる', () => {
  const example = { ...plain, benefitDays: 180, daysLeft: 90, lossAge: 60, jobDaily: 7000 }
  assert.equal(decide(r.id, example).values.rejobYen, 294516)
  for (let left = 30; left <= 90; left++)
    for (const pay of [2562, 4001, 5454, 5455, 6745, 6746, 7000])
      for (const age of [59, 60]) {
        const daily = Math.min(age < 60 ? 6745 : 5454, pay)
        const expected = Number((BigInt(daily) * BigInt(left) * BigInt(left >= 60 ? 7 : 6)) / 10n)
        assert.equal(
          decide(r.id, { ...plain, daysLeft: left, lossAge: age, jobDaily: pay }).values.rejobYen,
          expected,
        )
      }
})
test('質問と短い返答。数字の役割にラベルを要求し、支給条件を同意済みとして読み込まない', () => {
  assert.deepEqual(candidates(q), { jobDaily: 4000, daysLeft: 178, benefitDays: 270 })
  assert.deepEqual(
    candidates(
      '退職時60歳で基本手当日額７，０００円。所定給付日数１８０日で、支給残日数は９０日。再就職手当を試算して',
    ),
    { benefitDays: 180, daysLeft: 90, jobDaily: 7000, lossAge: 60 },
  )
  assert.deepEqual(
    candidates('所定給付日数270日、受給資格決定日から50日目に就職、基本手当日額4000円、再就職手当は？'),
    { benefitDays: 270, jobDaily: 4000 },
  )
  assert.deepEqual(
    candidates('離職時40歳、基本手当日額5,000円、所定90日、残り60日。再就職手当の支給率だけ知りたい'),
    { applicability: 'rate', benefitDays: 90, daysLeft: 60 },
  )
  for (const [key, text, value] of [
    ['benefitDays', '所定は１２０日です', 120],
    ['jobDaily', '基本手当の日額は５，４５４円です', 5454],
    ['daysLeft', '６０日残っています', 60],
    ['daysLeft', 'あと59日', 59],
    ['daysLeft', '残りは0日です', 0],
    ['lossAge', '離職時の年齢は６０歳でした', 60],
    ['lossAge', '退職したときは59才', 59],
    ['applicability', '支給率だけ', 'rate'],
    ['applicability', 'ほかの条件は満たす', 'standard'],
    ['applicability', '起業', 'review'],
  ] as const)
    assert.deepEqual(readReply(r, key, {}, text), { kind: 'answer', value }, text)
  for (const [key, text] of [
    ['benefitDays', '残り120日'],
    ['jobDaily', '賃金日額6000円'],
    ['daysLeft', '就職して90日'],
    ['daysLeft', '30日か60日'],
    ['lossAge', '今は60歳'],
    ['applicability', '金額'],
  ])
    assert.notEqual(readReply(r, key, {}, text).kind, 'answer', text)
})
test('取違え、修正、経過日数、現在の年齢は採用しない。別時期や起業で当年の金額を表示しない', () => {
  for (const text of [
    '残り60〜65日',
    '残り60日ではなく50日',
    '残り60日か59日',
    '友人は残り60日',
    '残り60日。残り61日。',
    '所定90日または120日',
    '基本手当日額4000円から5000円',
    '基本手当日額4 000円',
    '年収5000万',
    '就職日まであと60日で再就職',
    '基本手当日額-5000円',
    '失業認定から90日',
    '賃金日額6000円',
    '給付基礎日額6000円',
    '現在60歳',
    '再就職時60歳',
    '支給済みは30日',
    '給付制限の残りは30日',
    '受給期間の残り90日',
    '有給休暇の残り15日',
    '所定労働日数は120日',
  ])
    assert.deepEqual(candidates(text + '。再就職手当はいくら？'), {}, text)
  for (const t of [
    '2026年7月に再就職',
    '令和7年に再就職',
    '2025年に再就職',
    '2027年の再就職',
    '昨年再就職',
    '起業',
    '延長給付',
    '離職時65歳以上',
    '受給資格決定前に内定',
  ]) {
    const question = t + 'で再就職手当はいくら？所定90日、残り60日、基本手当日額4000円'
    const d = progress(start(r, question)).decision
    assert.equal(d.status, 'review', t)
    assert.equal(d.values.rejobYen, undefined, t)
  }
})

test('申請と支給・残日数の確認・上限と計算・判定外の返還額を混同しない', () => {
  for (const [text, want] of [
    ['再就職手当の支給額はいくら？', 'rejob'],
    ['再就職手当は何％？', 'rejob'],
    ['早く就職したら再就職手当は何割？', 'rejob'],
    ['所定給付日数は90日、支給残日数は60日。再就職手当の率は？', 'rejob'],
    ['再就職手当の計算と申請期限を確認したい', 'rejob job-bonus-file'],
    ['再就職手当はいくら？申請には何が必要？', 'rejob job-bonus-file'],
    ['再就職手当の支給条件・必要書類と金額は？', 'rejob job-bonus-file job-bonus'],
    ['再就職手当の申請方法といくらもらえるかを教えて', 'rejob job-bonus-file'],
    ['再就職手当の受給条件だけを知りたい', 'job-bonus'],
    ['再就職手当の申請先と提出書類は？', 'job-bonus-file'],
    ['再就職手当の日額上限はいくらですか？', 'job-bonus-cap'],
    ['再就職手当をもらったら所得税はかかる？', 'job-tax'],
    ['再就職手当の支給残日数はどう計算する？', 'job-bonus-days'],
    ['再就職手当の残日数の調べ方を教えて', 'job-bonus-days'],
    ['再就職手当を申請してから何日くらいで振込ですか', 'job-bonus-paid'],
    ['再就職手当はいつ、いくら振り込まれる？', 'rejob job-bonus-paid'],
    ['再就職手当の試算と申請期限と入金時期を聞きたい', 'rejob job-bonus-file job-bonus-paid'],
    ['再就職手当の金額ではなく申請先と提出期限だけ教えて', 'job-bonus-file'],
    ['再就職手当ではなく就業促進定着手当はいくらもらえる？', 'job-stay'],
    ['再就職手当を受けた後退職しました。残り40日、基本手当はあといくら？', 'job-return'],
    ['再就職手当を貰ってから再度退職した場合の基本手当は？', 'job-return'],
    ['再就職手当と残りの失業手当は同時にもらえる？', 'job-return'],
    [
      '再就職手当の支給率・要件・申請先と就業促進定着手当の期限は？',
      'rejob job-bonus job-bonus-file job-stay',
    ],
    ['年収5000万の税金と再就職手当の申請期限は？', 'salary job-bonus-file'],
    ['失業手当の受給条件と待期期間と再就職手当の金額を教えて', 'jobqual jobwait rejob'],
    ['再就職手当の金額と国民健康保険の加入期限を教えて', 'rejob nhi'],
  ])
    assert.deepEqual(ids(text), want.split(' ').sort(), text)
  for (const t of [
    '再就職手当を申請できるまでどのくらいかかる？',
    '再就職手当の不正受給で返還額はいくら？',
    '再就職手当の過払いがいくらか計算して',
    '再就職手当の計算は不要',
    '「再就職手当の金額」を翻訳して',
    '再就職手当の金額を小説に書いて',
    '就業促進定着手当だけ計算して',
    '再就職手当ではなく年収の税金はいくら？',
    '再就職手当の要件と失業手当はいくら？',
    '再就職手当を貰った後に転職、就業促進定着手当はいくら？',
    '会社からの就職支度金はいくら？',
    '再就職手当の申請を忘れた。退職金の税金は？',
    '再就職手当はいくら？' + '長'.repeat(421),
  ]) {
    assert.equal(rejobRequest(t), undefined, t)
    assert.equal(observe(t).selected.includes('rejob'), false, t)
  }
  assert.deepEqual(
    clarify('再就職手当')!.options.map((o) => ids(o.question)),
    [['rejob'], ['rejob'], ['job-bonus'], ['job-bonus-file']],
  )
})
test('支給決定は申請と起点が異なる。上限を引用した計算と案内は同一資料の同じファイルに結び付く', () => {
  const g = guidesFor('再就職手当はいつ振り込まれますか？')[0]
  assert.equal(g.id, 'job-bonus-paid')
  assert.ok(g.refs.includes('employmentRules.83.1'))
  assert.equal(jobTiming(g.id)?.[2], '支給を決めた日の翌日から')
  assert.equal(jobTiming('job-bonus-file')?.[2], '安定した職業に就いた日の翌日から')
  const refs = JSON.parse(readFileSync('data/references.lock.json', 'utf8')).documents
  const guides = JSON.parse(readFileSync('data/guide-links.lock.json', 'utf8'))
  for (const id of ['jobNara', 'jobIndex']) {
    const ref = refs.find((r: { url: string }) => r.url === guides[id].url.split('#')[0])
    assert.equal(guides[id].sha256, ref.sha256, id)
    assert.equal(guides[id].bytes, ref.bytes, id)
    assert.ok(ref.rules.includes('rejob'))
  }
})

test('率だけの経路で画面が求めない日額を直接渡した場合も、不正値を無視しない', async () => {
  const entry = { applicability: 'rate', benefitDays: 90, daysLeft: 60, jobDaily: 0 }
  assert.equal(progress(start(r, '', { ...plain, applicability: 'rate' })).stage, 'ready')
  const d = decide('rejob', entry)
  assert.equal(d.status, 'invalid')
  assert.deepEqual(d.values, {})
  const receipt = await issue('rejob', entry, engineId)
  assert.equal(receipt.record.decision.status, 'invalid')
  assert.equal(await replay(receipt, engineId), 'match')
})
