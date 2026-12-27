import assert from 'node:assert/strict'
import test from 'node:test'
import { decide, getRule } from '../src/registry.ts'
import { swapIssuers, swapRegions } from '../src/rules/exchange.ts'
import { proposals, answer, start, progress } from '../src/consult/dialog.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { begin } from '../src/consult/plan/index.ts'
import { readReply } from '../src/consult/reply.ts'
import { exchangeExamples } from '../src/examples/exchange.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { exchangeExamples as pairs } from '../checks/compound.ts'
import { optionsFor } from '../src/consult/options.ts'
import { exchangeIds } from '../src/router/exchange.ts'
import type { Facts } from '../src/engine.ts'

const stay = getRule('swapstay')!,
  check = getRule('swapcheck')!,
  marks = getRule('swapmarks')!
const asked = (s: string) => {
  const r = begin(s)
  return r.kind === 'dialog'
    ? [r.session.rule.id]
    : r.kind === 'plan'
      ? r.plan.items.map((i) => i.session.rule.id)
      : []
}
const today = '2026-12-18'
const origin = (s: string) => proposals(check, s).swapIssuer
const ex = (id: string) => exchangeExamples.find((x) => x.id === id)!.facts
const selected = (s: string) => asked(s).filter((id) => exchangeIds.has(id))
const list = (s: string) => guidesFor(s).map((x) => x.id)
test('同じ免許でも日本で使う期間、現地滞在と切替、国外免許の申請を区別', () => {
  for (const q of [
    '日本の免許から外国の免許に切り替えたい。写真のサイズは？',
    '外国の免許で日本を走れるのは何日？',
    '海外出張するのでマイナ免許証に切替。費用は？',
    '国際免許証が日本で使える期限を知りたい',
    '外免切替後に初心者マークは何年必要？',
    '日本から海外へ行くための国際免許の写真の条件は？',
    '外国の医師免許から日本の医師免許への切替の条件は？',
    '外国の船舶免許を日本の免許に切替',
  ]) {
    assert.deepEqual(selected(q), [], q)
    assert.equal(
      list(q).some((id) => id.startsWith('swap-')),
      false,
      q,
    )
  }
  assert.deepEqual(list('フランス免許から日本の普通免許に書き換える時の写真のサイズは？'), ['swap-photo'])
  assert.deepEqual(list('外免切替で知識確認は二択ですか？'), ['swap-steps'])
  assert.deepEqual(list('外免切替の実技で落ちたら再申請は？'), ['swap-retry'])
  assert.deepEqual(list('観光客です。外免切替でホテルの住所が使える？'), ['swap-address'])
  assert.deepEqual(list('外免切替の日本語翻訳は自己翻訳できますか'), ['swap-translation'])
  assert.deepEqual(list('外国の免許証を日本の免許証に変更したいです。'), ['swap-start'])
  assert.deepEqual(
    asked('国際免許で日本でいつまで運転できる？外免切替で必要な滞在期間と知識確認の免除は？'),
    ['visitperiod', 'swapstay', 'swapcheck'],
  )
})
test('公表の発給元一覧全件、原産地の違いと日本語による選択を照合', () => {
  const both =
    'アイスランド アイルランド イギリス イタリア オーストラリア オーストリア オランダ カナダ 韓国 ギリシャ スイス スウェーデン スペイン スロベニア チェコ デンマーク ドイツ ニュージーランド ノルウェー ハンガリー フィンランド フランス ベルギー ポーランド ポルトガル モナコ ルクセンブルク 台湾 オハイオ州 オレゴン州 コロラド州 バージニア州 ハワイ州 メリーランド州 ワシントン州'.split(
      ' ',
    )
  const keys = swapRegions.flatMap(([, ids]) => [...ids])
  assert.equal(keys.length, 38)
  assert.deepEqual(new Set(keys), new Set(Object.keys(swapIssuers)))
  assert.deepEqual(
    new Set(keys.filter((k) => k !== 'other' && k !== 'unknown' && k !== 'in').map((k) => swapIssuers[k])),
    new Set(both),
  )
  for (const key of keys) {
    const label = swapIssuers[key]
    assert.deepEqual(readReply(check, 'swapIssuer', {}, label, today), { kind: 'answer', value: key }, label)
    if (key === 'unknown' || key === 'other') continue
    const q = label + 'の免許を持っています。外免切替の知識確認は免除？'
    assert.equal(origin(q), key, q)
    const d = decide(check.id, { swapIssuer: key, swapSpecial: 'general' })
    assert.deepEqual(d.values, { knowledgeNeeded: key === 'in' ? 1 : 0, skillNeeded: 0 }, q)
  }
  assert.equal(origin('外免切替でワシントンDCの免許なら免除？'), 'other')
  assert.equal(origin('外免切替でワシントン州の免許は免除？'), 'wa')
  assert.equal(origin('外免切替でインドネシアの免許は？'), 'other')
})
test('国籍、住所、米国名だけ、比較や否定から発給元を選択しない', () => {
  for (const q of [
    'アメリカの免許で外免切替。技能免除ですか？',
    '米国の運転免許で外免切替の免除は？',
    'イギリス人でドイツ在住ですが外免切替の技能確認は必要？',
    '外免切替。ワシントンの免許です。知識確認免除？',
    '外免切替でインディアナとオハイオ州の免許はそれぞれ免除？',
    '外免切替で台湾の免許ではない場合の特例は？',
    '外免切替で韓国と台湾の免許なら知識確認は省略？',
    'ドイツの免許かフランスの免許か不明です。外免切替で技能確認は必要？',
  ])
    assert.equal(origin(q), undefined, q)
  for (const s of ['アメリカ', '米国', 'ワシントン', 'USA'])
    assert.notEqual(readReply(check, 'swapIssuer', {}, s, today).kind, 'answer')
  const a = start(check, '', ex('swapcheck-indiana'))
  const b = answer(a, 'swapIssuer', 'wa')
  assert.deepEqual(b.facts, { swapIssuer: 'wa' })
  assert.equal(progress(answer(b, 'swapIssuer', 'other')).key, 'swapSpecial')
  assert.deepEqual(
    optionsFor(check, 'swapIssuer', {}, today).map((x) => x.value),
    ['tw', 'kr', 'de', 'hi', 'in', 'other', 'unknown'],
  )
})
test('発給国での取得後の滞在に限定。90日前後と、証明できない場合を区別', () => {
  for (const q of [
    '海外に90日いた',
    '日本に90日滞在した',
    '免許取得後90日が経った',
    '発給国に90日前到着',
    '取得後60日、取得前30日',
    '免許取得後の発給国に90日滞在したが証明できない',
    '取得後の有効期間中に発給国に約90日滞在し証明できる',
    '免許取得後の有効期間中に発給国に90日以上滞在したことは証明可能',
  ]) {
    const f = proposals(stay, '外免切替で' + q + '。この日数で足りますか？')
    assert.equal(f.stayDays, undefined, q)
    assert.equal(f.stayBasis, undefined, q)
  }
  const q = '免許取得後の有効期間中に発給国に通算89日滞在したことは証明できます。外免切替の期限は？'
  assert.deepEqual(proposals(stay, q), { stayDays: 89 })
  assert.deepEqual(proposals(stay, '神奈川で' + q), { stayDays: 89, stayBasis: 'count' })
  assert.deepEqual(proposals(stay, '神奈川で' + q.replace('89日', '8 9日')), {})
  const a = start(stay, '', ex('swapstay-shortage'))
  assert.deepEqual(progress(a).decision.values, {
    confirmedDays: 89,
    stayGap: 1,
    covers: 0,
    blockedAt: 'provenResidence',
  })
  const b = answer(a, 'stayDays', 90)
  assert.equal(progress(b).decision.status, 'met')
  const c = answer(b, 'swapClass', 'second')
  assert.deepEqual(c.facts, ex('swapstay-bus'))
  assert.equal(progress(c).decision.values.blockedAt, 'correspondingClass')
  const d = answer(c, 'swapPermit', 'expired')
  assert.deepEqual(d.facts, { swapPermit: 'expired' })
  assert.equal(progress(d).decision.values.blockedAt, 'foreignPermit')
})
test('知識の正解と技能点を分離。正答率・減点・旧方式・訂正・満点表記を本人の得点にしない', () => {
  for (const q of [
    '50問中44問間違い',
    '知識45点',
    '50問で90%正解',
    '実技70点減点',
    '実技で70点未満',
    '技能確認100点満点',
    '10問中7問正解',
    '50問中44問正解、45問正解に訂正',
    '知識確認は45問正解が必要？',
    '知識確認で44問正解ではなく45問正解',
    '実技で約70点',
    '45問正解と44問正解',
    '知識確認で51問正解',
  ]) {
    const f = proposals(marks, '外免切替の' + q)
    assert.equal(f.swapCorrect, undefined, q)
    assert.equal(f.swapScore, undefined, q)
  }
  assert.deepEqual(proposals(marks, '外免切替で４５問正解。実技は６９点。'), ex('swapmarks-failed'))
  const a = start(marks, '', ex('swapmarks-both'))
  const b = answer(a, 'swapCorrect', 44)
  assert.deepEqual(b.facts, ex('swapmarks-first'))
  assert.equal(progress(b).decision.status, 'unmet')
  assert.equal(progress(answer(b, 'swapCorrect', 45)).key, 'swapScore')
  for (const [key, text, n] of [
    ['swapScore', '100点中70点', 70],
    ['swapCorrect', '50問中45問正解', 45],
    ['swapScore', '70ポイント', 70],
  ] as const) {
    assert.deepEqual(readReply(marks, key, {}, text, today), { kind: 'answer', value: n }, text)
  }
  assert.deepEqual(readReply(stay, 'stayDays', {}, '通算89日間', today), { kind: 'answer', value: 89 })
})
test('3つの理由を区別。免許、希望車種、日数は後の条件を満たしても代用できない', () => {
  const full = ex('swapstay-year')
  for (const [why, override] of [
    ['foreignPermit', { swapPermit: 'ten' }],
    ['foreignPermit', { swapPermit: 'learner' }],
    ['foreignPermit', { swapPermit: 'expired' }],
    ['correspondingClass', { swapClass: 'different' }],
    ['correspondingClass', { swapClass: 'second' }],
    ['provenResidence', { stayDays: 0 }],
  ] as const) {
    const d = decide(stay.id, { ...full, ...override })
    assert.equal(d.status, 'unmet')
    assert.equal(d.values.blockedAt, why)
    if (why !== 'provenResidence') assert.equal(d.values.confirmedDays, undefined)
  }
  const invalid: Facts = { ...full, swapPermit: 'ten', stayDays: 40001 }
  assert.equal(decide(stay.id, invalid).status, 'invalid')
})
test('他の手続の日数や金額を使わず、複合28問で明示と空欄の両方を確認', () => {
  assert.equal(pairs.length, 28)
  for (const e of pairs) assert.ok(inspectQuestion(e).match, e.question)
  const q = '外免切替の技能確認70点は基準以上？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？'
  assert.deepEqual(asked(q), ['swapmarks', 'rejob'])
  assert.deepEqual(proposals(getRule('rejob')!, q), { jobDaily: 4000, benefitDays: 90, daysLeft: 90 })
  assert.deepEqual(proposals(getRule('rejob')!, q.replace('残り90日', '残り90日以下')), {})
})

test('項目名で伝えた証明済みの日数と正解数を拾い、範囲や否定のある値は残さない', () => {
  const days = '証明できる発給国での通算日数は60日です'
  assert.deepEqual(proposals(stay, days), { stayDays: 60 })
  for (const q of [
    '取得前を含む' + days,
    days.replace('60日', '約60日'),
    days.replace('60日', '60日以上'),
    days.replace('60日', '60日ではない'),
    days + '。実は70日です',
    days.replace('60日', '60日か61日'),
  ])
    assert.equal(proposals(stay, q).stayDays, undefined, q)
  const q = '50問中の正解数は44問です'
  assert.deepEqual(proposals(marks, q), { swapPart: 'knowledge', swapCorrect: 44 })
  assert.equal(proposals(marks, q.replace('50問', '10問')).swapCorrect, undefined)
  assert.equal(proposals(marks, q.replace('44問', '44問程度')).swapCorrect, undefined)
})
