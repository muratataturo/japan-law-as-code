import assert from 'node:assert/strict'
import test from 'node:test'
import { decide, getRule } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { answer, progress, proposals, start } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { basicRequest } from '../src/router/basic-benefit.ts'
import {
  begin,
  createPlan,
  focusTopic,
  respond,
  confirm,
  offers,
  reuse,
  itemFor,
  type Plan,
} from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'
import { checkSimulator } from '../checks/basic-simulator.ts'
import type { Facts } from '../src/engine.ts'

const id = 'jobdaily'
const rule = getRule(id)!
const propose = (q: string) => proposals(rule, q)
const calc = (facts: Facts) => decide(id, facts)
const daily = (basicAge: number, statedWage: number) => calc({ basis: 'daily', basicAge, statedWage })
function selected(q: string) {
  const result = begin(q)
  return result.kind === 'dialog'
    ? [result.session.rule.id]
    : result.kind === 'plan'
      ? result.plan.items.map((p) => p.session.rule.id)
      : []
}
test('兵庫労働局の試算画面で採取した各年齢帯18,222件の結果を連結して比較', () => {
  assert.equal(checkSimulator(), 72888)
})
test('厚労省が示す29歳・賃金日額17,000円の例。賃金の上限と給付額を別々に確認', () => {
  const ex = examples.find((e) => e.id === 'jobdaily-mhlw')!
  assert.equal(ex.kind, 'official')
  assert.equal(ex.source?.url, 'https://www.mhlw.go.jp/content/001726934.pdf#page=1')
  assert.deepEqual(calc(ex.facts).values, {
    rawWage: 17000,
    wageLimit: 14900,
    usedWage: 14900,
    jobDaily: 7450,
  })
  for (const [age, max] of [
    [29, 7450],
    [30, 8270],
    [44, 8270],
    [45, 9110],
    [59, 9110],
    [60, 7830],
    [64, 7830],
    [65, 7450],
  ]) {
    const field = age === 65 ? 'seniorDaily' : 'jobDaily'
    assert.equal(daily(age, 1000000).values[field], max)
    assert.equal(daily(age, 1).values[field], 2562)
  }
})
test('60歳台の式を円未満の切り捨て前に比較。7,588円と7,589円の見かけ上の同額を区別', () => {
  for (const [w, adopt] of [
    [7588, '①を採り'],
    [7589, '②を採り'],
    [12120, '同額のため'],
  ] as const) {
    const result = daily(60, w)
    assert.equal(result.values.firstDaily, result.values.secondDaily)
    assert.equal(result.values.jobDaily, w === 12120 ? 5454 : 5227)
    assert.ok(result.steps.at(-1)?.detail.includes(adopt))
    assert.ok(result.refs.includes('employmentRules.28_3.2'))
  }
  assert.equal(daily(59, 7589).values.firstDaily, undefined)
  assert.equal(daily(65, 7589).values.jobDaily, undefined)
})
test('日給等の最低保障は合計額で原則額と比較。月給部分と日給部分それぞれを銭まで丸める', () => {
  const f = { basicAge: 35, basis: 'mixed', fixedWages: 300465, sixWages: 1200000, basisDays: 100 }
  const result = calc(f)
  assert.equal(result.values.guaranteedWage, 7966)
  assert.equal(result.values.jobDaily, 5631)
  const step = result.steps.find((s) => s.label.includes('最低保障'))!
  assert.match(step.detail, /6,296\.75円/)
  assert.match(step.detail, /1,669\.25円/)
  assert.equal(calc({ ...f, fixedWages: 1200000 }).status, 'invalid')
  for (const [basisDays, expected] of [
    [125, 6720],
    [126, 6666],
    [127, 6666],
  ]) {
    assert.equal(calc({ basis: 'time', basisDays, basicAge: 45, sixWages: 1200000 }).values.rawWage, expected)
  }
  assert.equal(calc({ basis: 'time', basicAge: 65 }).status, 'review')
  assert.equal(calc({ basis: 'time', basicAge: 64 }).status, 'missing')
  assert.equal(calc({ ...f, basis: 'daily', statedWage: 7500 }).status, 'invalid')
  assert.equal(calc({ basis: 'review' }).status, 'review')
})
test('賃金日額・基本手当日額・6か月の賃金・日数を分ける。現年齢を離職時の年齢にしない', () => {
  for (const [q, v] of [
    ['基本手当日額4,000円、賃金日額5,000円、40歳で退職', { basis: 'daily', statedWage: 5000, basicAge: 40 }],
    ['離職時六十歳、月給３０万円', { basicAge: 60, monthlyWage: 300000 }],
    ['月給制。６か月の賃金総額１５０万円、４７歳で離職', { basis: 'six', sixWages: 1500000, basicAge: 47 }],
    ['対象の6ヶ月とも月給30万円。退職時35歳', { basis: 'month', monthlyWage: 300000, basicAge: 35 }],
    ['6か月の賃金総額120万円、労働日数100日、時給制、今60歳', { sixWages: 1200000, basisDays: 100 }],
    [
      'フルタイムで時給のみ。6か月の賃金総額120万円、労働日数100日',
      { basis: 'time', sixWages: 1200000, basisDays: 100 },
    ],
    [
      '短時間労働者に該当しない、時給だけで6か月の賃金総額120万円、基礎日数100日',
      { basis: 'time', sixWages: 1200000, basisDays: 100 },
    ],
    [
      'フルタイムで月給と日給、6か月の賃金総額120万円、うち月給部分60万円。労働日数100日',
      { basis: 'mixed', sixWages: 1200000, fixedWages: 600000, basisDays: 100 },
    ],
    ['短時間労働者に該当。対象6か月の賃金総額120万円', { basis: 'short', sixWages: 1200000 }],
    ['手取り20万円、60歳で退職', { basicAge: 60 }],
    ['現在61歳で退職時点は59歳、月収30万', { basicAge: 59, monthlyWage: 300000 }],
    ['2026年7月に退職、2026年8月の基本手当。賃金日額7,000円', { basis: 'daily', statedWage: 7000 }],
  ] as const)
    assert.deepEqual(propose(q), v, q)
  for (const s of [
    '月給30〜35万円',
    '月給30万円か35万円',
    '月給20万円ではなく30万円',
    '手取り月給25万円',
    '月給30万円程度',
    '額面月給20万円と月給30万円',
    '賃金日額4,00円',
    '月給2 0万円',
    '月給30.5ドル',
    '基本手当日額4000円',
    '再就職先の月給50万円',
    '今の年齢は65歳',
    '受給資格者証の19欄7000円',
    '年収5000万',
    '賃金日額5000円と新しい賃金日額6000円',
    '月給は20万、30万くらい',
    '妻の月給25万円',
    '年齢35歳、今の月給30万円',
    '日給1万円',
    '賞与込みの月給35万円',
    '賃金日額が不明、給付基礎日額5000円',
  ])
    assert.deepEqual(propose(s), {}, s)
  for (const q of [
    '令和7年の失業手当',
    '2026年7月の基本手当日額',
    '基本手当の計算に使う離職票が2枚',
    '休職期間あり。基本手当',
    '2027年の基本手当',
    '賃金形態の変更あり',
    '日給制から月給制に変更',
    '離職前の勤務5ヶ月しかない',
  ])
    assert.deepEqual(propose(q), { basis: 'review' }, q)
})
test('月額だけなら同額かを聞く。計算方法の変更後は未使用の金額を消す', () => {
  let d = start(rule, '月給30万円、離職時35歳。失業手当はいくら？')
  assert.equal(progress(d).key, 'basis')
  assert.deepEqual(
    optionsFor(rule, 'basis', d.facts)
      .slice(0, 2)
      .map((o) => o.value),
    ['month', 'six'],
  )
  assert.deepEqual(readReply(rule, 'basis', d.facts, 'はい'), { kind: 'answer', value: 'month' })
  assert.equal(readReply(rule, 'basis', {}, 'はい').kind, 'error')
  for (const [k, reply, value] of [
    ['basis', '14欄', 'daily'],
    ['basis', '時給だけ', 'time'],
    ['basis', '月給と日給', 'mixed'],
    ['basis', '短時間労働者', 'short'],
    ['basis', '別の時期', 'review'],
    ['basicAge', '退職時60才', 60],
    ['statedWage', '賃金日額は一万円', 10000],
    ['monthlyWage', '月給30万', 300000],
    ['sixWages', '6か月の合計120万円', 1200000],
    ['fixedWages', '月給部分60万円', 600000],
    ['basisDays', '労働日数120日', 120],
  ] as const)
    assert.deepEqual(readReply(rule, k, {}, reply), { kind: 'answer', value }, reply)
  for (const [k, reply] of [
    ['statedWage', '基本手当日額4000円'],
    ['basisDays', '給付日数90日'],
    ['monthlyWage', '手取り25万'],
    ['sixWages', '年収600万円'],
    ['basis', '月給制'],
    ['basicAge', '今は35歳'],
  ])
    assert.equal(readReply(rule, k, {}, reply).kind, 'error')
  const confirmed = answer(d, 'basis', 'month')
  assert.equal(progress(confirmed).decision.values.jobDaily, 6307)
  d = answer(d, 'basis', 'six')
  assert.equal(progress(d).key, 'sixWages')
  assert.deepEqual(d.facts, { basis: 'six', basicAge: 35 })
  assert.deepEqual(d.proposed, ['basicAge'])
  const mixed = answer(
    answer(answer(answer(d, 'basis', 'mixed'), 'sixWages', 1200000), 'basisDays', 100),
    'fixedWages',
    600000,
  )
  assert.deepEqual(answer(mixed, 'basis', 'short').facts, { basis: 'short', basicAge: 35, sixWages: 1200000 })
  assert.deepEqual(answer(mixed, 'basis', 'review').facts, { basis: 'review', basicAge: 35 })
  assert.deepEqual(answer(mixed, 'basis', 'daily').facts, { basis: 'daily', basicAge: 35 })
  assert.deepEqual(
    optionsFor(rule, 'fixedWages', { sixWages: 600000 }).map((o) => o.value),
    [300000, 450000],
  )
  assert.deepEqual(
    optionsFor(rule, 'statedWage', { basicAge: 61 }).map((o) => o.value),
    [5480, 7588, 7589, 10000, 12120, 17400],
  )
})
const approved = [
  '失業手当はいくら？',
  '基本手当は月額いくら？',
  '雇用保険で退職後にもらえる額はいくら？',
  '会社辞めたら失業保険って月どのくらい貰える？',
  '失業したらいくらもらえる？',
  '雇用保険の基本手当の給付率',
  '失業給付の計算方法を教えて',
  '私の基本手当日額を試算して',
  '失業手当で1日に貰える額は？',
  '会社都合で失業保険は月何円入る？',
  '給料は額面25万。失業給付は何割？',
  '基本手当の支給額と残りの日数について',
  '雇用保険で基本手当の受給資格者証を見ながら日額を計算',
  '退職前６か月は毎月２５万円。失業給付はいくら？',
  '離職時64歳の基本手当。1日いくら？',
  '失業手当はいくらで、いつ振り込まれる？',
  '退職時に38歳で月収25万。失業保険の見込み額を計算',
  '高年齢求職者給付金の一日分の金額は？',
  '1日いくらもらえるか失業保険を知りたい',
  '退職したら雇用保険の基本手当がどれくらい出る？',
]
const other = [
  '再就職手当の計算に使う基本手当日額の上限は？',
  '受給資格者証の14欄と19欄の違いは？',
  '基本手当日額はいくら以上だと健康保険の扶養から外れますか？',
  '再就職手当のために基本手当日額がわかる書類は？',
  '失業給付の待期は何日？',
  '失業手当は何日間もらえる？',
  '失業手当をもらいながらバイトしてもいくらまでなら減額なし？',
  '基本手当をもらいながらアルバイトしたときの減額はいくら？',
  '失業保険の不正受給による返還額はいくら？',
  '基本手当日額4000円。支給率70%なら再就職手当いくら？',
  '失業保険の給付制限期間の計算',
  '基本手当の申込先や必要書類は？',
  '失業手当の金額は不要。申請手続だけ調べたい',
  '失業手当の金額という語を英訳して',
  'アメリカの失業保険の給付額は？',
  '高年齢求職者給付金は何日分もらえる？',
  '雇用保険料の金額、育休の手当はいくら？',
  '賃金日額1万円、育児休業給付金の金額を教えて',
  '失業手当の振込と国民年金の保険料がいくらか知りたい',
  '基本手当日額の上限だけ教えて',
  '失業手当の受給中に住民税はいくら？',
  '月給30万円。基本手当はいつからもらえる？',
  '失業したら国民健康保険料はいくらになる？',
  '失業給付はいつ振り込まれますか',
  '基本手当日額を使って再就職手当を計算して',
  '失業手当を英語で説明する広告を作って',
  '失業手当で確定申告が必要になる金額は？',
  '基本手当の日額と賃金日額は同じですか？',
  '失業手当はいくらから課税？',
  '基本手当日額の変更はいつから？',
  '失業保険の再申請はできますか？',
  '基本手当は何歳まで受け取れる？',
]
test('20通りの金額の聞き方と32通りの手続・別の額・否定を区別', () => {
  for (const q of approved) {
    assert.ok(basicRequest(q), q)
    assert.ok(selected(q).includes('jobdaily'), q)
  }
  for (const q of other) {
    assert.equal(basicRequest(q), undefined, q)
    assert.ok(!selected(q).includes('jobdaily'), q)
  }
})
test('受給資格者証、年齢別の上限と振込の案内。個別の試算と同時に扱える', () => {
  for (const [q, r, g] of [
    ['受給資格者証の14欄と19欄って何？', '', 'job-card-pay'],
    ['賃金日額と基本手当日額は同じ額ですか？', '', 'job-card-pay'],
    ['再就職手当のために基本手当日額がわかる書類は？', '', 'job-card-pay'],
    ['基本手当日額の上限はいくらですか？', '', 'job-daily-limits'],
    ['再就職手当の計算に使う基本手当日額の上限は？', '', 'job-bonus-cap'],
    ['失業手当はいくらから課税？', '', 'job-tax'],
    ['失業手当はいくらから課税所得になりますか', '', 'resident-exempt-income untaxed-income'],
    ['失業給付は所得税の課税対象？確定申告は必要？', '', 'job-tax untaxed-income'],
    ['基本手当の変更前と変更後。日額の上限は？', '', 'job-daily-limits'],
    ['失業給付の金額と振込を教えて', 'jobdaily', 'job-deposit'],
    ['失業手当はいくらで、いつ振り込まれる？', 'jobdaily', 'job-deposit'],
    ['再就職手当の条件と基本手当はいくら', 'jobdaily', 'job-bonus'],
    ['基本手当日額4000円、所定90日、残り60日。再就職手当の金額は？', 'rejob', ''],
    ['年収5000万の税金と失業保険は1日いくら？', 'jobdaily salary', ''],
    ['再就職手当を受けた後退職。基本手当はあといくら？', '', 'job-return'],
  ]) {
    assert.equal(selected(q).sort().join(' '), r, q)
    assert.equal(
      guidesFor(q)
        .map((g) => g.id)
        .sort()
        .join(' '),
      g,
      q,
    )
  }
  const follow = clarify('失業保険について教えて')
  assert.ok(follow)
  assert.deepEqual(
    follow.options.map((o) => [...selected(o.question), ...guidesFor(o.question).map((g) => g.id)]),
    [['jobdaily'], ['jobdays'], ['jobqual'], ['apply-papers']],
  )
})
function prepared(question = '', basicAge = 40, statedWage = 5000) {
  let p = focusTopic(createPlan('', [id, 'rejob']), id)
  p = { ...p, items: p.items.map((t) => ({ ...t, session: { ...t.session, question } })) }
  p = respond(respond(respond(p, 'basis', 'daily'), 'basicAge', basicAge), 'statedWage', statedWage)
  p = focusTopic(confirm(p), 'rejob')
  p = respond(respond(p, 'benefitDays', 90), 'daysLeft', 90)
  return p
}
const ready = (...args: Parameters<typeof prepared>): Plan =>
  respond(prepared(...args), 'applicability', 'standard')
test('基本手当の金額は確認後にだけ再就職手当に引き継ぐ。元の訂正、人物と日付の相違も確認', () => {
  const start = prepared()
  assert.deepEqual(offers(start), [])
  assert.deepEqual(offers(respond(start, 'applicability', 'rate')), [])
  for (const q of [
    '別件で知りたい',
    '妻の再就職手当',
    '別の離職',
    '同僚と私の金額を別々に',
    '別の受給資格の話',
  ])
    assert.deepEqual(offers(ready(q)), [])
  assert.deepEqual(offers(ready('', 65)), [])
  assert.deepEqual(offers(respond(ready(), 'lossAge', 45)), [])
  assert.deepEqual(offers(respond(ready(), 'daysLeft', 29)), [])
  const p = ready()
  assert.equal(itemFor(p).session.facts.jobDaily, undefined)
  assert.match(offers(p)[0].condition, /19欄/)
  const used = reuse(p, id)
  assert.deepEqual(itemFor(used).origins, { jobDaily: { from: id, kind: 'result' } })
  assert.equal(progress(itemFor(used).session).decision.values.rejobYen, 252000)
  const before = focusTopic(confirm(used), id)
  const corrected = respond(before, 'statedWage', 7000)
  assert.equal(itemFor(corrected, 'rejob').session.facts.jobDaily, undefined)
  assert.equal(itemFor(corrected, 'rejob').confirmed, false)
  const high = reuse(ready('', 45, 10000), id)
  assert.equal(progress(itemFor(high).session).key, 'lossAge')
  assert.equal(itemFor(respond(high, 'lossAge', 46)).session.facts.jobDaily, undefined)
  assert.equal(itemFor(respond(high, 'lossAge', 45)).session.facts.jobDaily, 6307)
  assert.equal(itemFor(respond(high, 'applicability', 'rate')).session.facts.jobDaily, undefined)
  assert.equal(itemFor(respond(high, 'daysLeft', 1)).session.facts.jobDaily, undefined)
})
