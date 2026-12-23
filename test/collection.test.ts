import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getRule, decide } from '../src/registry.ts'
import { begin, confirm, focusTopic, itemFor, offers, respond, reuse } from '../src/consult/plan/index.ts'
import { progress, proposals } from '../src/consult/dialog.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'
import { collectionIds } from '../src/router/collection.ts'

const facts = (rule: string, q: string) => proposals(getRule(rule)!, q, '2026-12-18')
const expected: [string, string][] = [
  ['住民税の年税額と3種類の内訳は合う？', 'resmatch'],
  ['個人住民税の納付書と年金、給与の額を照合したい', 'resmatch'],
  ['市県民税の通知の年額と内訳を突き合わせてください', 'resmatch'],
  ['年金天引きの初年度の住民税を5回に分けた金額は？', 'resstart'],
  ['住民税の公的年金特別徴収が初めて。6月から2月はいくらずつ？', 'resstart'],
  ['初年度の年金特別徴収額を計算して', 'resstart'],
  ['年金の住民税で仮徴収はいくらずつ？', 'resprior'],
  ['4月からの住民税の仮特別徴収額を計算したい', 'resprior'],
  ['前年度の年税額から年金の仮徴収各回分を知りたい', 'resprior'],
  ['住民税は何歳から年金天引きの対象になりますか', 'resqual'],
  ['住民税が年金から特別徴収される条件は何？', 'resqual'],
  ['公的年金から市県民税が差し引かれる対象者は？', 'resqual'],
  ['引っ越し後も住民税の年金天引きは続く？', 'resmove'],
  ['他の市に転出したら市民税の年金特別徴収はいつ止まる？', 'resmove'],
  ['年金からの住民税の天引きは市外への転居後いつまで？', 'resmove'],
  ['年金天引きの住民税の税額変更は何月から反映される？', 'resadjust'],
  ['公的年金からの特別徴収の本徴収額が変わった。12月は？', 'resadjust'],
  ['年金の本徴収の税額変更後の2月の天引き額を見たい', 'resadjust'],
]
const nearMisses = [
  '住民税を給与から引く特別徴収の対象は何歳まで？',
  '給料明細の厚生年金の天引き額を計算したい。住民税の明細もある',
  '年金からの所得税の天引きは何歳から？',
  '介護保険料の年金天引きは何歳から？',
  '年金からの特別徴収で住民税と介護保険料の変更手続は？',
  '住民税は年金天引きではなく納付書で払いたい',
  '住民税は転居後も年金から引かれる。年金天引きの話ではなく住所変更届の手続を教えて',
  '法人住民税を確認したい。年金天引き初年度はいくら？',
  '年金天引きについて住民税以外の何歳からが対象か知りたい',
  '障害年金の受給資格は何歳から？住民税は天引きになる？',
  '住民税非課税になる条件は何歳から？年金天引きになっています',
  '住民税の年税額に所得税を加えた合計の照合',
  '所得税と住民税の合計を照合したい',
  '年金天引きの住民税が増えたのはなぜ',
  '年金の住民税額が変更になった理由は？',
  '住民税の年金天引きが変わるのはなぜ？',
  '4月1日に転居届を出しました。住民税を年金から天引きするのをやめたい',
  '他県に引っ越したら年金の受給額はいつ止まる？住民税はどこに払う？',
  '年金天引きの住民税は今年度も引かれるの？',
  '年金特別徴収の変更申請の提出方法は？',
  '給与所得者異動届出書。年金天引きの住民税の対象者の転職の届出方法は？',
  '私の住民税の特別徴収で選択できる方法は？母の年金は何歳からもらえる？',
  '住民税の天引きについて。転居して介護保険料の年金天引きはいつまで？',
  '住民税の仮徴収はいくらですか。給与所得のみです。',
  '給与天引きと年金天引き、住民税の納付書も来た。二重払いになる？',
  '国民年金基金の仮徴収額を計算して',
  '住民税の年金特別徴収は転出後も海外の銀行で引き落とせますか？',
  '住民税の年金天引きはしないでほしい。誰が手続きできる？',
  '市民税の年金からの天引きは初年度ではなく継続です。いくら？',
  '住民税の年金からの天引きの話は不要。対象者は何歳？',
  '所得税の年金からの源泉徴収額の変更で、12月と2月の税金はどうなる？',
  '年金の天引きが始まった。引越しをしたら住民税の納付書はいつまで届く？',
  '住民税の年金天引きの徴収方法の変更はできる？',
  '年金天引きは無関係。住民税の普通徴収に変更する対象は誰？',
  '4月から8月までの介護保険料は仮徴収。市民税の年額と合算すると合う？',
  '住民税の年税額が10万円。仮徴収と本徴収の合計は合う？',
  '住民税の年税額を前年度と照合したい。',
  '年金天引きで住民税を払っています。マイナンバーカードの変更日はいつですか？',
  '特別徴収の住民税の納付書を紛失。年金からの所得税はいつから天引き？',
  '住民税と年金、給与の額を足すと年収になる？',
  '年金から住民税が天引きされる給与所得者に年末調整は何歳から必要？',
]
const forms = (q: string) => [
  q,
  '教えてください。' + q,
  q.replace(/[0-9]/g, (n) => String.fromCharCode(n.charCodeAt(0) + 0xfee0)).replace(/。/g, '。\n') +
    ' よろしくお願いします。',
]
test('住民税の納め方、給与の税額と周辺の手続を混同しない。肯定18文・近接する別の質問41文を各3形式で確認', () => {
  for (const [q, id] of expected)
    for (const text of forms(q)) {
      assert.deepEqual(observe(text).selected, [id], text)
    }
  for (const q of nearMisses)
    for (const text of forms(q)) {
      assert.deepEqual(
        observe(text).selected.filter((id) => collectionIds.has(id)),
        [],
        text,
      )
      assert.notEqual(clarify(text)?.subject, 'pension-period', text)
    }
})

test('年金天引きの時期が曖昧なら先に確認し、選択した時期だけを開く', () => {
  for (const q of [
    '住民税の年金天引き額は？',
    '年金から天引きされる住民税はいくら？',
    '住民税の年金特別徴収はどう計算する？',
    '年金天引きの住民税の金額を知りたい',
  ]) {
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(guidesFor(q), [], q)
    const check = clarify(q)
    assert.equal(check?.subject, 'pension-period', q)
    assert.deepEqual(
      check?.options.map((x) => observe(x.question).selected),
      [['resstart'], ['resprior'], ['respension'], ['resadjust'], ['resqual']],
    )
  }
})

test('通知の年額だけを区分ごとに読み、0円・不明・月額・収入・他人の通知を区別する', () => {
  const expected = { billed: 250000, payrollTax: 150000, pensionTax: 30000, directTax: 70000 }
  for (const text of [
    '住民税の年税額25万円、給与天引き15万円、普通徴収7万円、年金天引き3万円。合計は合ってる？',
    '市県民税の通知を照合したい。通知の年税額は２５０，０００円、給与からの特別徴収の年額１５万円、納付書の合計７万円、年金天引きは３万円',
    '普通徴収は年額7万円、年金からの特別徴収は年額3万円、給与の特別徴収年額15万、住民税の年税額は25万',
    '住民税の年税額は二十五万円、給与天引き十五万円、年金天引き三万円、普通徴収七万円を照合',
  ])
    assert.deepEqual(facts('resmatch', text), expected, text)
  assert.deepEqual(facts('resmatch', '給与天引き0円、普通徴収は年額7万円'), {
    payrollTax: 0,
    directTax: 70000,
  })
  assert.deepEqual(facts('resmatch', '住民税の年税額25万円。給与天引きは15万円か16万円。普通徴収7万円。'), {
    billed: 250000,
    directTax: 70000,
  })
  for (const text of [
    '年収5000万円のそれぞれの税金について。住民税の通知を照合したい。',
    '給与収入15万円、年金年額3万円、納付書の1期分7万円。',
    '年金からの天引きの月額2万円。年税額24万円。',
    '住民税の年税額は25万円前後。給与天引き15万〜17万円。',
    '年度の合算で住民税の年税額25万円。',
    '住民税の年税額が25万,000円。',
    '給与天引きの住民税の年税額は15万円です。',
    '普通徴収年額07,00円',
    '住民税の年税額は25万円と26万円。',
    '住民税の年税額25万円。住民税の年税額18万円。',
    '住民税の年税額5万円が2件。',
    '年金天引き3万円ではありません。',
    '妻の住民税の年税額25万円。',
    '住民税の年税額25万円。変更前の年金天引き3万円。',
  ])
    assert.deepEqual(facts('resmatch', text), {}, text)
})

test('4月1日の年齢と給付年額。現在の年齢、全体の受給額、閾値の質問や否定を提案しない', () => {
  assert.deepEqual(
    facts('resqual', '4月1日時点で65歳、老齢基礎年金の年額18万円。介護保険料の特別徴収の対象と確認済み。'),
    { ageApril: 65, benefitYear: 180000, careTarget: 'yes' },
  )
  for (const text of [
    '今年65歳、年金は月額18万円。',
    '4月1日時点で65歳ではありません。',
    '2025年4月1日で65歳',
    '4月1日65歳以上が条件？',
    '4月10日に65歳になった',
    '対象の年金年額が18万円未満の場合',
    '年金年額18万円以上で対象？',
    '4月1日に65歳になる人',
    '4月1日で65歳と64歳の夫婦',
    '障害年金の年額は18万円',
    '介護保険料の特別徴収の対象か不明',
  ])
    assert.deepEqual(facts('resqual', text), {}, text)
  for (const text of [
    '4月1日に転出。',
    '4月1日に旧住所で転出届を出した。',
    '4月1日は旧住所に住んでいません。',
    '住民票だけ4月1日は新住所。',
    '4月1日は旧住所か不明。',
  ])
    assert.deepEqual(facts('resmove', text), {}, text)
  assert.deepEqual(facts('resmove', '4月1日の住所は転出先です。'), { residenceApril: 'new' })
})

test('年金の仮徴収を前年分から試算。通知を照合してから再利用し、前年分を変えると連動を解除する', () => {
  const text =
    '年金の住民税、前年度の年税額90,400円、今年度の年税額120,000円。仮徴収と本徴収はそれぞれいくら？'
  const r = begin(text)
  if (r.kind !== 'plan') throw Error(text)
  assert.deepEqual(itemFor(r.plan, 'respension').session.facts, { annual: 120000 })
  const early = confirm(respond(focusTopic(r.plan, 'resprior'), 'applicability', 'standard'))
  const later = focusTopic(early, 'respension')
  assert.deepEqual(offers(later), [])
  const checked = respond(later, 'applicability', 'standard')
  assert.deepEqual(
    offers(checked).map((o) => o.facts),
    [{ provisional: 45200 }],
  )
  assert.equal(itemFor(checked).session.facts.provisional, undefined)
  assert.deepEqual(offers(respond(later, 'applicability', 'review')), [])
  const both = confirm(reuse(checked, 'resprior'))
  assert.deepEqual(itemFor(both, 'respension').origins, { provisional: { from: 'resprior', kind: 'result' } })
  assert.deepEqual(progress(itemFor(both, 'respension').session).decision.values, {
    first: 25000,
    later: 24900,
    total: 74800,
    periods: 3,
  })
  const fix = respond(focusTopic(both, 'resprior'), 'priorAnnual', 100000)
  assert.equal(itemFor(fix, 'respension').confirmed, false)
  assert.deepEqual(itemFor(fix, 'respension').session.facts, { annual: 120000, applicability: 'standard' })
  for (const s of [
    '今年度の年税額90,400円',
    '年金の年額90,400円',
    '前年度の最後の2月分90,400円',
    '4月の仮徴収15,200円',
    '前年の年税額90,400円から100,000円',
  ])
    assert.deepEqual(facts('resprior', s), {}, s)
  assert.deepEqual(facts('resstart', '前年度の年金分の年税額5万円。'), {})
  assert.deepEqual(
    facts('respension', '住民税の年金天引き。前年度の年金分の年税額90,400円、仮徴収と本徴収はいくら？'),
    {},
  )
})

test('届いた日、当初の1回分、変更後の総額を区別する', () => {
  const original = {
    applicability: 'standard',
    oldOct: 10000,
    oldDec: 10000,
    oldFeb: 10000,
    newAutumn: 32100,
  }
  for (const text of [
    '年金の住民税の本徴収税額変更。変更日は令和8年10月10日。当初の10月分は1万円、当初の12月分1万円、当初の翌2月分1万円、変更後の本徴収の合計32,100円。12月はいくら？',
    '変更日は2026年10月10日、変更前の10月分1万円、12月分1万円、翌2月分1万円、変更後の本徴収の総額は32100円です。',
  ]) {
    const values = facts('resadjust', text)
    assert.deepEqual({ applicability: 'standard', ...values }, { ...original, revisedOn: '2026-10-10' })
  }
  for (const text of [
    '変更通知を受け取った日は2026年10月10日。',
    '変更日は10月10日。',
    '本徴収税額の変更日は2026年10月10日から12月10日のどこか。',
    '変更日は令和8年2月30日。',
    '変更日が2026年10月10日の翌日だそうです。',
    '変更後の年税額32,100円、12月は11,100円',
    '当初の12月分は約10,000円。増額は2,100円。',
  ])
    assert.deepEqual(facts('resadjust', text), {}, text)
  for (const [day, oct, dec, feb, ordinary] of [
    ['10-10', 10000, 11100, 11000, 0],
    ['10-11', 10000, 10000, 12100, 0],
    ['12-10', 10000, 10000, 12100, 0],
    ['12-11', 10000, 10000, 10000, 2100],
  ]) {
    const d = decide('resadjust', { ...original, revisedOn: '2026-' + day })
    assert.deepEqual(
      [d.values.october, d.values.december, d.values.february, d.values.ordinary],
      [oct, dec, feb, ordinary],
    )
  }
})
