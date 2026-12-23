import assert from 'node:assert/strict'
import test from 'node:test'
import { averageRules } from '../src/rules/average.ts'
import { averageExamples } from '../src/examples/average.ts'
import { averageIds } from '../src/router/average.ts'
import { decide, getRule } from '../src/registry.ts'
import { observe } from '../checks/external/score.ts'
import { averageReplies } from '../src/consult/average-inputs.ts'
import { proposals } from '../src/consult/extract.ts'
import { acceptsText, replaceFact } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { createPlan, focusTopic, respond, offers, reuse, confirm } from '../src/consult/plan/index.ts'
import { articleIntent } from '../src/consult/articles.ts'
const facts = (id: string, q: string) => proposals(getRule(id)!, q)

test('平均賃金・休業・予告・非常時払いの表現と近接分野。開発中に確認した93問', () => {
  const byTopic = {
    avgwage: [
      '平均賃金はいくらですか',
      '半日勤務のパート。平均賃金の出し方は？',
      '過去3カ月の給与総額を使った平均賃金の算出方法を教えて',
      '労基法12条の平均賃金って何？',
      '日雇いの場合の平均賃金は？',
      '看護師です。平均賃金の計算方法を教えて',
      '正社員の平均賃金を計算してほしい',
      '月給制の平均賃金が知りたい',
      '日給・時給で最低保障額ってある？平均賃金の話',
      '平均賃金の算定に納得が行かない',
      '平均賃金を求めて',
      '時給だけの平均賃金、時給部分の合計30万円、暦日数90日、実働日数30日。計算して',
      '平均賃金の計算に必要な情報は何ですか',
    ],
    avgspan: [
      '平均賃金はいつから数えるの',
      '平均賃金を出す対象期間は',
      '労基法第12条では何か月分の賃金を使う？',
      '今日が解雇通知日で給料の締め日です。平均賃金の日数は？',
      '平均賃金はカレンダーの日数？ 労働日数？',
      '給与の締切日がある場合に平均賃金の計算はどこから？',
      '平均賃金の算定で休業初日を含めるんですか',
    ],
    wageitem: [
      '平均賃金の計算に通勤手当は含まれますか',
      '平均賃金に年2回のボーナスも入れるの？',
      '育児休業中の給料も平均賃金に含めていいの？',
      '残業代は平均賃金に入りますか',
      '試用期間の給与は平均賃金から除外？',
      '産休・育休を取った期間の平均賃金の扱い',
      '3か月ごとの賞与は平均賃金に算入しますか',
      '平均賃金には何を入れればいい？',
      '平均賃金で除く期間は？',
    ],
    offamount: [
      '会社に2日間休まされた。休業手当を計算したい',
      '平均賃金は1万円。会社都合で3日間休まされたらいくら出ますか',
      '３日分の休業手当はいくらになりますか',
      '休業手当の計算例が見たい',
      '店舗の都合で1日休業。補償額はいくらですか',
      '大雪で仕事が休み。休業手当はいくらになる？',
      '月給30万で会社都合の休業4日。手当はどれくらい？',
      '休業手当を2日分で試算して',
      '日給だけ、暦日数90日で実働日数が30日、日給部分の合計30万円。会社の都合で3日間の休業手当はいくら？',
      '休業手当の金額がわからない',
      '派遣先が休業で自宅待機。休業手当の計算は？',
    ],
    fireamount: [
      '解雇予告手当はいくら？',
      '即日クビになった。予告手当はいくら貰える？',
      '解雇の予告手当は何円になる？',
      '解雇予告手当の支払額の計算は',
      '今日で解雇と言われた。給料の代わりの手当はいくらもらえるの？',
      '解雇された。10日前に予告されていたら手当の額は？',
      '予告手当を計算したい',
      '1万円の平均賃金で20日前の解雇予告、いくら？',
      '解雇予告手当の額を教えてほしい',
      '解雇予告手当はどのくらいになりますか？',
    ],
    advancepay: [
      '給料日前に賃金をもらうことはできますか',
      '病気になってしまいました。お給料を前借りできますか',
      '災害を受けたので既に働いた分の賃金の前払いを頼めますか',
      '賃金の非常時払を教えて',
      '結婚費用で給与を前倒しできますか',
      '出産費用のため給料日前に請求したい',
      '私が養う家族が病気です。賃金を前払いしてもらえますか？',
      '急な帰省の費用のため給料日よりも早く働いた分を受け取れる？',
      '葬儀代のために給料を前もってもらいたい',
      '労働基準法第25条の非常時払いとは',
    ],
    outside: [
      '平均賃金が高い国はどこ？',
      '東京の平均賃金は？',
      '米国の平均賃金はどうですか',
      '日本の会社員の平均賃金はいくら？',
      '平均賃金を英語で言うと？',
      '福岡県の平均賃金を調べて',
      '平均賃金の国際比較レポートを英訳して',
      '全国の時給の平均賃金は',
      '業界の平均賃金ランキングを教えて',
      '休業補償給付はいくら',
      '休業手当は課税されますか',
      '解雇予告手当に所得税はかかるの？',
      '休業手当の請求は何年で時効になりますか',
      '雇用調整助成金の休業手当の計算は？',
      '育児休業手当はいくら？',
      '休業手当金の計算方法',
      '会社都合で休業したが、緊急雇用安定助成金はいくら？',
      '即日解雇って有効？',
      '解雇予告手当の支払いの期限はいつですか',
      '退職手当の計算方法は',
      '違約金は平均賃金で計算するの？',
      '懲戒による減給は平均賃金の何分の一まで？',
      '有給休暇中の賃金は平均賃金ですか',
      '社会保険料も平均賃金を基準に計算しますか',
      '家賃の前払いが必要ですか',
      '給与の前払いサービスに手数料はかかる？',
      '出産手当金が給料日より前に振り込まれますか',
      '給料日前に会社を辞めたら未払い分はどうなる？',
      '時給の最低賃金を知りたい',
      '親に仕送りをしているので給料の振込み口座を変更したい',
      '平均賃金1万円でその日の休業手当6000円。足りてますか',
      '免許更新の講習はいつ受けるの',
      '年収5000万の手取りはいくら？',
    ],
  }
  for (const [id, qs] of Object.entries(byTopic))
    for (const q of qs) {
      const selected = observe(q).selected
      if (id === 'outside')
        assert.deepEqual(
          selected.filter((i) => averageIds.has(i)),
          [],
          q,
        )
      else assert.deepEqual(selected, [id], q)
    }
  for (const q of ['労働基準法12条の全文が読みたい', '労基法25条を表示', '労働基準法第12条第1項を引用して'])
    assert.equal(articleIntent(q)?.lookup, true)
})

test('範囲、否定、銭・月日・第三者・郵送の別。労働日や本人の金額を補わない', () => {
  const qs = [
    '平均賃金は9000円から12000円。2日から3日休業した。休業手当はいくら？',
    '平均賃金が1万円ではなく9000円で、3日間の休業手当の計算',
    '昨日は平均賃金が10001円。先月は平均賃金9125円で休業手当の額はいくら？',
    '同僚の平均賃金は1万円。私の休業手当は？',
    '平均賃金は1万円か2万円です。休業手当はいくら？',
    '平均賃金9,999円99銭あるいは1万円。休業手当は？',
    '本人の平均賃金9500円？妻は9000円。休業手当を試算したい',
    '月給30万円で暦日数91日。平均賃金はいくらですか',
    '平均賃金は1万23456円、休業手当はいくら？',
    '先月の1日休業しました。休業手当はいくら？',
    '休業初日は5月31日。休業手当は2日分いくらですか？',
    '会社の都合で12月3日休業しました。休業手当の計算方法',
    '会社は2月15日から17日まで休業。休業手当はいくら？',
    '会社が2日休業、3日休業手当の対象ならいくら？',
    '解雇予告手当はいくら？前の職場では即日解雇だった。',
    '解雇予告手当の額は？解雇の書面は15日前に通知、届いたのは昨日。',
    '10日前に予告され、別の人は20日前に予告されました。解雇予告手当はいくら？',
    '11日前に予告されたわけではない。解雇予告手当はいくら？',
    '給与年収5000万の税金と解雇予告手当、休業手当を計算して。私の平均賃金は12000円',
    '平均賃金を計算して。時給だけで実働日数80日。固定部分の総額は40万円',
    '過去の3か月の平均賃金を計算して。固定給の総額は1.5万円',
    '給料が支払われていない。病気や出産ではないけど給料日前に請求できますか',
    '給料の前払を拒否されました。既に働いた分と来月の分の両方。',
  ]
  for (const [i, q] of qs.entries()) {
    const id = /給料日前|前払/.test(q)
      ? 'advancepay'
      : q.includes('解雇')
        ? 'fireamount'
        : q.includes('休業')
          ? 'offamount'
          : 'avgwage'
    assert.deepEqual(facts(id, q), i === 7 ? { spanDays: 91 } : i === 10 ? { offDays: 2 } : {}, q)
  }
  assert.deepEqual(
    facts(
      'offamount',
      '日給と月額の通勤手当、固定部分合計2万1000円、日給部分合計39万3600円、暦日数91日、実働日数41日。2日分の休業手当はいくら？',
    ),
    { payKind: 'mixed', offDays: 2, spanDays: 91, workDays: 41, fixedPay: 21000, earnedPay: 393600 },
  )
  assert.deepEqual(facts('fireamount', '30日前に予告された。平均賃金は10000円。解雇予告手当はいくら？'), {
    notice: 30,
  })
  assert.deepEqual(facts('offamount', '平均賃金1万円で部分休業。2日分の休業手当の金額は？'), {
    offScope: 'partial',
  })
  assert.deepEqual(facts('avgspan', '休業初日は令和8年2月29日。平均賃金の算定期間は？'), {})
})
test('各選択肢の短い返答を照合し、複数の答えや曖昧な返答は聞き直す', () => {
  assert.deepEqual(new Set(averageRules.map((r) => r.id)), averageIds)
  for (const r of averageRules) {
    assert.deepEqual(facts(r.id, r.name), {})
    for (const [k, f] of Object.entries(r.fields)) {
      if (f.type !== 'choice') continue
      const key = r.id + '.' + k,
        mapped = averageReplies[key]
      assert.ok(acceptsText(f, k, r))
      assert.deepEqual(Object.keys(mapped).sort(), Object.keys(f.choices).sort(), key)
      for (const [value, words] of Object.entries(mapped))
        for (const word of words)
          assert.deepEqual(readReply(r, k, {}, word), { kind: 'answer', value }, key + ' ' + word)
      for (const word of ['いいえ', 'たぶん', '本人か家族', '月給のみか時給のみ'])
        assert.equal(readReply(r, k, {}, word).kind, 'error', key + ' ' + word)
    }
  }
})
test('締め日と基準日の一致、うるう年、3か月前に該当日がない場合', () => {
  const period = (event: string, closing: string, cutDay?: number) =>
    decide('avgspan', { event, closing, ...(cutDay ? { cutDay } : {}), history: 'full' })
  assert.deepEqual(period('2024-02-29', 'end').values, {
    start: '2023-11-01',
    through: '2024-01-31',
    spanDays: 92,
  })
  assert.deepEqual(period('2024-03-01', 'end').values, {
    start: '2023-12-01',
    through: '2024-02-29',
    spanDays: 91,
  })
  assert.equal(period('2026-06-20', 'fixed', 20).values.through, '2026-05-20')
  assert.equal(period('2026-06-21', 'fixed', 20).values.through, '2026-06-20')
  assert.equal(period('2025-05-30', 'none').status, 'review')
})
test('銭未満切捨て、一括の四捨五入、部分休業は保留、予告不足ゼロなら給与入力不要', () => {
  const known = { payKind: 'fraction', dailyYen: 5990, dailySen: 76 }
  const both = { offScope: 'full', ...known }
  assert.equal(decide('offamount', { ...both, offDays: 2 }).values.payment, 7189)
  assert.equal(decide('offamount', { ...both, offDays: 1 }).values.payment, 3594)
  assert.equal(decide('offamount', { offScope: 'partial' }).status, 'review')
  assert.equal(decide('fireamount', { applicability: 'standard', notice: 30 }).values.payment, 0)
  assert.equal(decide('fireamount', { applicability: 'standard', notice: 29 }).status, 'missing')
  assert.equal(
    decide('fireamount', { applicability: 'standard', notice: 30, dailySen: 100 }).status,
    'invalid',
  )
  for (const e of averageExamples.filter((e) => e.kind === 'official'))
    assert.deepEqual(decide(e.rule, e.facts).values, e.expected)
})
test('賃金種別や期間の変更で不要な金額を外す。合算の根拠が変わったら依存する結果と出典も解除する', () => {
  const m = averageExamples.find((e) => e.id === 'avgwage-mixed')!.facts
  const avg = getRule('avgwage')!
  assert.deepEqual(replaceFact(avg, m, 'check', 'review').facts, { payKind: 'mixed', check: 'review' })
  assert.deepEqual(replaceFact(avg, m, 'spanDays', 89).facts, { payKind: 'mixed', spanDays: 89 })
  let p = focusTopic(createPlan('平均賃金と休業手当はいくら？', ['avgwage', 'offamount']), 'avgwage')
  for (const [k, v] of Object.entries(m)) p = respond(p, k, v)
  p = focusTopic(confirm(p), 'offamount')
  assert.deepEqual(offers(p)[0]?.facts, m)
  p = reuse(p, 'avgwage')
  const changed = respond(p, 'payKind', 'fixed')
  assert.deepEqual(changed.items[1].session.facts, { check: 'standard', spanDays: 91, payKind: 'fixed' })
  assert.deepEqual(Object.keys(changed.items[1].origins).sort(), ['check', 'spanDays'])
  p = respond(focusTopic(p, 'avgwage'), 'earnedPay', 400000)
  assert.deepEqual(p.items[1].session.facts, {})
  assert.deepEqual(p.items[1].origins, {})
  assert.equal(p.items[1].confirmed, false)
})
test('本人の非常時払と他人の費用、これから働く分、帰郷要件の境界を分離', () => {
  const request = { wages: 'earned', person: 'supported', purpose: 'return' }
  assert.equal(decide('advancepay', { ...request, returnDays: 6 }).status, 'unmet')
  assert.equal(decide('advancepay', { ...request, returnDays: 7 }).status, 'met')
  assert.equal(decide('advancepay', { ...request, person: 'outside' }).status, 'unmet')
  assert.equal(decide('advancepay', { wages: 'future' }).status, 'unmet')
  assert.equal(decide('advancepay', { wages: 'earned', person: 'self', purpose: 'death' }).status, 'review')
})
