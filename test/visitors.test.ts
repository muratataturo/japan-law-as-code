import assert from 'node:assert/strict'
import test from 'node:test'
import { decide, getRule } from '../src/registry.ts'
import type { Facts } from '../src/engine.ts'
import { proposals, answer, start, progress } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { guidesFor } from '../src/consult/guides.ts'
import {
  begin,
  createPlan,
  confirm,
  focusTopic,
  itemFor,
  respond,
  offers,
  reuse,
  editFact,
} from '../src/consult/plan/index.ts'
import { salaryScopeWarnings } from '../src/consult/plan/salary-input.ts'
import { issueConsult, verifyConsult, confirmedInputs } from '../src/consult/plan/record.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import { visitorIds } from '../src/router/visitors.ts'
import { visitorExamples } from '../src/examples/visitors.ts'
import { visitorLabels } from '../src/consult/plan/visitor-summary.ts'

const docs = getRule('visitdocs')!,
  term = getRule('visitperiod')!,
  use = getRule('visituse')!
const today = '2026-12-18'
const select = (q: string) => {
  const r = begin(q)
  return (
    r.kind === 'dialog'
      ? [r.session.rule.id]
      : r.kind === 'plan'
        ? r.plan.items.map((i) => i.session.rule.id)
        : []
  ).filter((x) => visitorIds.has(x))
}
const ex = (id: string) => visitorExamples.find((e) => e.id === id)!.facts
const area = (s: string) => proposals(docs, s)
const date = (s: string) => proposals(term, s)
test('日本で使う発給元と翻訳者。所属、出身国、複数候補を事実に置き換えない', () => {
  assert.deepEqual(
    area('台湾人で米国の免許を持っています。台湾日本関係協会の翻訳文で日本を走れる？'),
    ex('visitdocs-other'),
  )
  assert.deepEqual(
    area('私はフランス人でベルギーの運転免許証を持っています。ADACの訳でも日本で運転できる？'),
    { visitorPaper: 'foreign', visitorState: 'belgian', translator: 'adac' },
  )
  assert.deepEqual(
    area('台湾で発行された免許を日本で使う時に台湾日本関係協会の日本語訳でいいですか？'),
    ex('visitdocs-taiwan'),
  )
  for (const x of [
    'JAFの会員で',
    'JAFに払う会費と',
    'JAFに相談した。',
    'JAFに問い合わせた。',
    'JAFやジップラスの',
    'JAFとADACの',
    'JAF以外の',
  ]) {
    const f = area(x + '台湾の免許と日本語訳で日本で運転できますか？')
    assert.equal(f.translator, undefined, x)
  }
  assert.equal(area('JAFの会員。台湾の免許を自己翻訳したら日本で使える？').translator, 'unlisted')
  assert.equal(area('夫婦で台湾とスイスの免許を持っています。日本で使えますか？').visitorState, undefined)
  assert.equal(area('台湾の免許とスイスの免許がある。日本で翻訳文だけで使える？').visitorState, undefined)
  assert.equal(
    area('ドイツ人で外国免許を持っています。日本語訳を添えて運転は可能ですか？').visitorState,
    undefined,
  )
})
test('日本発給は日本での期限計算に送らず、外国の国名だけで条約の様式は決めない', () => {
  for (const q of [
    '日本発給の国際免許で日本で運転できる期間は？',
    '日本発給の国外免許証を日本でも使える？',
    '国外運転免許証は日本でも運転できる？',
  ]) {
    assert.deepEqual(select(q), [docs.id])
    assert.equal(decide(docs.id, area(q)).status, 'unmet')
  }
  const form = '国際免許証はジュネーヴ条約の締約国で附属書10の様式を確認済み。日本で車を運転できる？'
  assert.deepEqual(area(form), ex('visitdocs-geneva'))
  for (const q of [
    form.replace('附属書10', '同条約'),
    '英国の国際免許は日本で使える？',
    '国際免許証を日本で使える？ジュネーブ条約の締約国です。',
  ]) {
    assert.deepEqual(select(q), [docs.id])
    assert.deepEqual(area(q), { visitorPaper: 'international' })
    assert.equal(progress(start(docs, q)).key, 'visitorForm')
  }
  for (const q of [
    'フランスで日本の運転免許証を翻訳して使えるのはいつまで？',
    '台湾で日本の免許と翻訳文だけで運転できる？',
    '外国免許で日本を運転中、車検証の携帯を忘れた',
    '外国の免許を日本の免許に切り替える方法と住所確認は？',
    '国際免許の申請には何を用意すれば良い？',
  ])
    assert.deepEqual(select(q), [], q)
  const passport = '日本で国際免許で運転するときパスポートの画像だけでもいいですか？'
  assert.deepEqual(select(passport), [])
  assert.deepEqual(
    guidesFor(passport).map((g) => g.id),
    ['visitor-carry'],
  )
})
test('制度説明・期限・書類・用途を区別。3つの条件を選んでも証書は決めない', () => {
  const question =
    '現地の免許か国際免許で日本を運転するとき、証書の種類と上陸後の運転期間と携帯の条件を確認したい'
  const opened = begin(question)
  assert.equal(opened.kind, 'plan')
  assert.deepEqual(new Set(select(question)), visitorIds)
  for (const part of opened.plan.items) assert.deepEqual(part.session.facts, {})
  assert.deepEqual(select('国際免許の発給日は2026年4月1日、日本でいつまで運転できる？'), [term.id])
  assert.deepEqual(select('国際免許で日本のタクシーで乗客を乗せていい？'), [use.id])
  assert.deepEqual(
    guidesFor('国際免許で日本を運転するための3か月ルールとは？').map((g) => g.id),
    ['visitor-reentry'],
  )
})
test('3か月ルールの境界は出国単位。日数、合算、未確認の登録・出国は質問に残す', () => {
  const route = (q: string) => date(q + '。国際免許で日本でいつまで運転できますか？')
  assert.equal(route('出国時に住民登録はない').landingKind, 'unlisted')
  assert.equal(route('住民票があり、2ヶ月で帰国').landingKind, undefined)
  assert.equal(route('住民票があり再入国許可で3か月で帰国').continuousAway, 'long')
  assert.equal(route('住民登録ありで出国確認を受けて2ヶ月で再入国').continuousAway, 'short')
  for (const text of [
    '90日で帰国',
    '約3か月で帰国',
    '2か月と2か月の出国を合算',
    '2か月で帰国後1か月で帰国',
    '2か月以上',
    '4か月未満',
  ]) {
    const f = route('住民登録ありで再入国許可を得て' + text)
    assert.equal(f.landingKind, 'listed', text)
    assert.equal(f.continuousAway, undefined, text)
  }
  const official = visitorExamples.find((e) => e.id === 'visitperiod-none')!
  assert.equal(official.kind, 'official')
  assert.match(official.source!.url, /HP3monthpicture\.pdf$/)
  const none = decide(term.id, official.facts)
  assert.equal(none.status, 'unmet')
  assert.equal(none.values.through, undefined)
  assert.ok(none.refs.includes('traffic.107_2.1'))
  assert.equal(decide(term.id, { ...official.facts, priorLanding: 'unknown' }).status, 'review')
})
test('今回の上陸と以前の起算日を区別、他の書類の日付は使わず、複数の日を一つに絞らない', () => {
  assert.deepEqual(
    date(
      '住民登録ありで出国確認を受けて2か月で帰国。前の起算日は2025年8月5日。今回の上陸日は2026年4月1日、附属書10の国際免許の発給日は2026年3月10日。日本を運転できるのはいつまで？',
    ),
    ex('visitperiod-earlier'),
  )
  assert.deepEqual(
    date(
      '附属書10の国際運転免許証の発給日が2026年3月10日、初めて日本に上陸したのが2026年4月1日。いつまで運転できますか？',
    ),
    ex('visitperiod-arrival'),
  )
  assert.deepEqual(
    date(
      '台湾の免許と日本語訳で2026年5月2日に初めて日本に上陸。免許の有効期限は2026年11月30日。いつまで運転できる？',
    ),
    ex('visitperiod-local'),
  )
  for (const text of [
    'ビザの発給日は2026年4月1日',
    '旅券の発給日は2026年4月1日',
    'パスポートの発給日は2026年4月1日',
    '発給日は2026年2月29日',
    '発給日は2026年4月1日または2026年4月2日',
    '発給日は2026年4月1日、発給日は2026年4月2日',
  ]) {
    const f = date(text + '。国際免許で日本で運転できる期間は？')
    assert.equal(f.issuedAbroad, undefined, text)
  }
  assert.equal(
    date('台湾の免許と日本語訳で日本を運転する期限は？旅券の有効期限は2026年5月1日。').printedEnd,
    undefined,
  )
  const q = '国際免許の発給日は2024年2月29日。'
  assert.deepEqual(salaryScopeWarnings(q + '日本で運転できる期間は？年収5000万の税金は？'), [])
  for (const prefix of ['同年の', '2024年の', '2025年の', '昨年の', '当時の'])
    assert.ok(salaryScopeWarnings(q + prefix + '年収5000万の税金は？').length, prefix)
})

test('発給日からの期限と上陸日からの期限。うるう日、前の起算日、入国日の前後1日', () => {
  for (const [id, through] of Object.entries({
    arrival: '2027-03-09',
    same: '2027-03-31',
    earlier: '2026-08-04',
    local: '2026-11-30',
    'long-local': '2027-05-01',
    'one-day': '2026-04-01',
    leap: '2025-02-28',
    'leap-arrival': '2025-02-28',
    'post-entry': '2027-03-31',
    'post-last': '2027-03-31',
    annex9: '2026-11-30',
    'annex9-long': '2027-05-01',
  })) {
    const d = decide(term.id, ex('visitperiod-' + id))
    assert.equal(d.status, 'calculated', id)
    assert.equal(d.values.through, through, id)
    assert.ok(d.refs.includes('civil.143.2'))
  }
  const past = decide(term.id, ex('visitperiod-past'))
  assert.equal(past.status, 'unmet')
  assert.equal(past.values.through, '2026-03-31')
  for (const [field, x, status] of [
    ['lastEffective', '2026-04-01', 'invalid'],
    ['issuedAbroad', '2026-02-29', 'invalid'],
    ['arrived', '2201-01-01', 'review'],
  ] as const) {
    const d = decide(term.id, { ...ex('visitperiod-earlier'), [field]: x })
    assert.equal(d.status, status, field)
    assert.deepEqual(d.values, {})
  }
})
test('申告した上陸日の前後を日付候補に使い、文字入力とボタンで同じ事実を得る', () => {
  for (const arrived of ['2024-03-01', '2026-04-01', '2026-12-31', '2026-02-28'])
    for (const key of ['issuedAbroad', 'lastEffective', 'printedEnd']) {
      const rows = optionsFor(term, key, { arrived }, today)
      assert.equal(rows.length, new Set(rows.map((r) => r.value)).size)
      assert.ok(rows.length >= 2)
      for (const { value, label } of rows) {
        assert.deepEqual(readReply(term, key, { arrived }, label, today), { kind: 'answer', value })
        if (key === 'issuedAbroad') assert.ok(value <= arrived)
        if (key === 'lastEffective') assert.ok(value < arrived)
        if (key === 'printedEnd') assert.ok(value >= arrived)
      }
    }
  assert.deepEqual(readReply(docs, 'translator', {}, 'ＪＡＦ', today), { kind: 'answer', value: 'jaf' })
  assert.deepEqual(readReply(term, 'continuousAway', {}, '3ヶ月', today), { kind: 'answer', value: 'long' })
  assert.notEqual(readReply(term, 'continuousAway', {}, '90日', today).kind, 'answer')
  assert.deepEqual(readReply(use, 'accessBan', {}, '免停中', today), { kind: 'answer', value: 'other' })
})
test('変更した条件で使えなくなった事実は取り除き、用途による除外は携帯義務や無免許の結論に広げない', () => {
  const a = answer(start(term, '', ex('visitperiod-earlier')), 'continuousAway', 'long')
  assert.deepEqual(a.facts, ex('visitperiod-three'))
  assert.equal(progress(a).decision.values.through, '2027-03-09')
  const b = answer(a, 'termPaper', 'local')
  assert.equal(b.facts.issuedAbroad, undefined)
  assert.equal(progress(b).key, 'printedEnd')
  const c = answer(start(docs, '', ex('visitdocs-taiwan')), 'visitorPaper', 'international')
  assert.deepEqual(c.facts, { visitorPaper: 'international' })
  const d = answer(start(use, '', ex('visituse-rent')), 'drivePurpose', 'passenger')
  assert.deepEqual(d.facts, { drivePurpose: 'passenger' })
  assert.equal(progress(d).decision.status, 'unmet')
  const image = decide(use.id, ex('visituse-image'))
  assert.ok(image.refs.includes('traffic.107_3.1'))
  assert.doesNotMatch(image.headline, /無免許/)
  assert.equal(decide(use.id, ex('visituse-sanctions')).status, 'review')
  assert.equal(decide(use.id, ex('visituse-bar')).status, 'unmet')
})
test('同じ証書であることを確認して種類だけ引き継ぐ。元の訂正、異なる人、使えない証書は連動しない', () => {
  const ready = (facts: Facts, question = '') => {
    let plan = focusTopic(createPlan(question, [docs.id, term.id]), docs.id)
    for (const [key, value] of Object.entries(facts)) plan = respond(plan, key, value)
    return focusTopic(confirm(plan), term.id)
  }
  const initial = ready(ex('visitdocs-taiwan'))
  assert.deepEqual(
    offers(initial).map((x) => x.facts),
    [{ termPaper: 'local' }],
  )
  assert.equal(itemFor(initial).session.facts.termPaper, undefined)
  const linked = reuse(initial, docs.id)
  assert.deepEqual(itemFor(linked).origins, { termPaper: { from: docs.id, kind: 'result' } })
  assert.deepEqual(itemFor(linked).session.facts, { termPaper: 'local' })
  const changed = respond(editFact(focusTopic(linked, docs.id), 'visitorState'), 'visitorState', 'french')
  assert.deepEqual(itemFor(changed, term.id).origins, {})
  assert.deepEqual(itemFor(changed, term.id).session.facts, {})
  const short = respond(
    respond(respond(linked, 'landingKind', 'listed'), 'continuousAway', 'short'),
    'priorLanding',
    'none',
  )
  assert.deepEqual(itemFor(short).origins, {})
  assert.equal(itemFor(short).session.facts.termPaper, undefined)
  assert.deepEqual(offers(ready(ex('visitdocs-vienna'))), [])
  assert.deepEqual(offers(ready(ex('visitdocs-geneva'), '夫婦で別の証書を使います')), [])
})
test('3項目の整合性を画面・回答メモ・再検証可能な記録で共有し、未確認や条件外の期間を許可扱いしない', async () => {
  const documents = { id: docs.id, facts: ex('visitdocs-taiwan') }
  const dates = { id: term.id, facts: ex('visitperiod-local') }
  const carry = { id: use.id, facts: ex('visituse-rent') }
  for (const [kind, entries] of [
    ['checked', [documents, dates, carry]],
    ['mismatch', [documents, { id: term.id, facts: ex('visitperiod-arrival') }, carry]],
    ['excluded', [documents, dates, { id: use.id, facts: ex('visituse-taxi') }]],
    ['excluded', [{ id: docs.id, facts: ex('visitdocs-other') }, dates]],
    [
      'excluded',
      [{ id: docs.id, facts: ex('visitdocs-geneva') }, { id: term.id, facts: ex('visitperiod-past') }, carry],
    ],
    ['partial', [documents, dates]],
    ['open', [documents, { id: term.id }, carry]],
    ['review', [documents, dates, { id: use.id, facts: ex('visituse-sanctions') }]],
  ] as const) {
    const r = await issueConsult(entries, engineId, consultId)
    assert.equal(r.visitor?.state, kind)
    assert.deepEqual(
      r.visitor.checks.map((c) => c.id),
      Object.keys(visitorLabels),
    )
    assert.equal(answerMemo(r).includes(r.visitor.note), true)
    assert.equal(r.visitor.note.includes('2026年11月30日'), kind === 'checked')
    assert.equal(await verifyConsult(r, engineId, consultId), 'match')
    assert.notEqual(
      await verifyConsult({ ...r, visitor: { ...r.visitor, state: 'approved' } }, engineId, consultId),
      'match',
    )
  }
  const q = begin('外国免許で日本を運転するとき、証書の種類と上陸後の運転期間と携帯の条件を確認したい')
  assert.equal(q.kind, 'plan')
  assert.ok(confirmedInputs(q.plan).every((row) => !row.facts))
  await assert.rejects(
    issueConsult(
      [
        documents,
        {
          id: term.id,
          facts: ex('visitperiod-arrival'),
          origins: { termPaper: { kind: 'result', from: docs.id } },
        },
      ],
      engineId,
      consultId,
    ),
  )
})

test('様式の確認前に発給日を期限へ変換しない。附属書9では発給国の期限を確認', () => {
  const generic =
    '国際免許の発給日は2026年3月10日、初めて日本に上陸したのが2026年4月1日。いつまで運転できる？'
  assert.deepEqual(date(generic), { landingKind: 'first', arrived: '2026-04-01', issuedAbroad: '2026-03-10' })
  for (const prefix of ['', '附属書9か10の', '附属書10と附属書9の', '附属書100の']) {
    assert.equal(date(prefix + generic).termPaper, undefined)
  }
  const initial = start(term, '', date(generic))
  assert.equal(progress(initial).key, 'termPaper')
  assert.equal(progress(initial).decision.values.through, undefined)
  const nine = answer(initial, 'termPaper', 'annex9')
  assert.equal(nine.facts.issuedAbroad, undefined)
  assert.equal(progress(nine).key, 'printedEnd')
  assert.equal(progress(answer(nine, 'printedEnd', '2026-12-29')).decision.values.through, '2026-12-29')
  assert.equal(progress(answer(initial, 'termPaper', 'idp')).decision.values.through, '2027-03-09')
  assert.equal(decide(term.id, ex('visitperiod-post-limit')).status, 'unmet')
  const today = '2026-04-01'
  assert.notEqual(readReply(term, 'termPaper', {}, '国際免許', today).kind, 'answer')
  for (const [text, value] of [
    ['附属書九', 'annex9'],
    ['附属書10', 'idp'],
  ])
    assert.deepEqual(readReply(term, 'termPaper', {}, text, today), { kind: 'answer', value })
})
