import assert from 'node:assert/strict'
import test from 'node:test'
import { billingExamples } from '../src/examples/billing.ts'
import { billingIds } from '../src/router/billing.ts'
import { billingRules, fiscalMonths, premiumMonths } from '../src/rules/billing.ts'
import { decide, getRule } from '../src/registry.ts'
import { answer, start, proposals, progress } from '../src/consult/dialog.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { missingSubject, subjectJoin } from '../src/consult/subject-details.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { begin } from '../src/consult/plan/index.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { billingExamples as pairs } from '../checks/compound.ts'

const span = getRule('nhimonths')!,
  bill = getRule('nhibill')!,
  balance = getRule('nhibalance')!
const row = (id: string) => billingExamples.find((x) => x.id === id)!
const picked = (q: string) => {
  const entry = begin(q)
  return entry.kind === 'dialog'
    ? [entry.session.rule.id]
    : entry.kind === 'plan'
      ? entry.plan.items.map((x) => x.session.rule.id)
      : []
}
const selected = (q: string) => picked(q).filter((id) => billingIds.has(id))
const guides = (q: string) => guidesFor(q).map((x) => x.id)
const today = '2026-12-18'
test('江東区と世田谷区の公表例、対象月と納付回数を分離する', () => {
  const expected = [
    ['koto-retire', 6, 10, 3],
    ['koto-april', 0, undefined, undefined],
    ['seta-week', 1, 7, 7],
    ['seta-nine', 9, 7, 3],
  ] as const
  assert.equal(billingExamples.filter((x) => x.kind === 'official').length, expected.length)
  for (const [id, n, a, b] of expected) {
    const r = row('nhimonths-' + id)
    assert.equal(r.kind, 'official')
    assert.ok(r.source?.url.includes(id.startsWith('koto') ? 'city.koto.lg.jp' : 'city.setagaya.lg.jp'))
    const d = decide(r.rule, r.facts)
    assert.deepEqual(d.values, n ? { chargedMonths: n, firstMonth: a, lastMonth: b } : { chargedMonths: 0 })
    assert.ok(d.refs.includes('nationalHealth.81.1'))
  }
})
test('同年度の全開始月、全切替月と半角・全角の表記。保険料の月を資格喪失日から計算しない', () => {
  for (const [i, k] of fiscalMonths.entries())
    for (const [j, m] of fiscalMonths.entries()) {
      for (const key of ['chargeStart', 'chargeStop']) {
        for (const q of [
          premiumMonths[m],
          premiumMonths[m].replace(/\d/g, (v) => String.fromCharCode(v.charCodeAt(0) + 65248)) + 'です',
        ]) {
          assert.deepEqual(readReply(span, key, {}, q, today), { kind: 'answer', value: m }, q)
        }
      }
      const base = { chargeTown: 'koto', chargeStart: k, chargeReason: 'employed', chargeStop: m }
      const d = decide(span.id, base)
      if (i > j) {
        assert.equal(d.status, 'invalid')
        assert.deepEqual(d.fieldsToCheck, ['chargeStart', 'chargeStop'])
        continue
      }
      const due = fiscalMonths.slice(i, j)
      assert.equal(d.values.chargedMonths, due.length)
      if (!due.length) {
        assert.equal(d.values.firstMonth, undefined)
        assert.equal(d.values.lastMonth, undefined)
      } else assert.equal(d.values.lastMonth, parseInt(premiumMonths[due[due.length - 1]]))
    }
  const use = decide('nhiexit', { applicability: 'standard', joinedOn: '2026-12-31' })
  assert.ok(Object.values(use.values).includes('2026-12-30'))
  const end = decide(span.id, {
    chargeTown: 'taito',
    chargeStart: 'apr',
    chargeReason: 'employed',
    chargeStop: 'dec',
  })
  assert.equal(end.values.lastMonth, 11)
})
test('切替条件の変更で不要な月、家族、充当額の回答を消す。別の自治体に値を持ち越さない', () => {
  const from = (id: string) => start(getRule(row(id).rule)!, '', row(id).facts)
  const full = answer(from('nhimonths-seta-week'), 'chargeReason', 'full')
  assert.equal(full.facts.chargeStop, undefined)
  assert.equal(progress(full).decision.values.chargedMonths, 9)
  const other = answer(from('nhimonths-seta-week'), 'chargeTown', 'other')
  assert.deepEqual(other.facts, { chargeTown: 'other' })
  const file = answer(from('nhibill-head'), 'filedExit', 'pending')
  assert.equal(file.facts.familyNhi, undefined)
  assert.equal(progress(file).decision.values.action, 'fileExit')
  const updated = answer(from('nhibalance-koto'), 'receivedFee', 50000)
  assert.equal(updated.facts.oldDebt, undefined)
  assert.equal(progress(updated).decision.values.owing, 10000)
  const unset = answer(updated, 'receivedFee', 80000)
  assert.equal(progress(unset).key, 'oldDebt')
  const changed = answer(from('nhibalance-koto'), 'balanceScope', 'other')
  assert.deepEqual(changed.facts, { balanceScope: 'other' })
  assert.equal(progress(changed).decision.status, 'review')
  assert.equal(decide(balance.id, { ...changed.facts, oldDebt: -1 }).status, 'invalid')
})
test('国保の精算では未納額を暗黙に0円と置かない。納付前の差額と滞納を区別する', () => {
  const f = row('nhibalance-koto').facts
  const blank = { balanceScope: 'koto', adjustedFee: 60000, receivedFee: 80000 }
  assert.equal(decide(balance.id, blank).status, 'missing')
  assert.equal(decide(balance.id, { ...blank, oldDebt: 0 }).values.refund, 20000)
  assert.equal(decide(balance.id, { ...blank, balanceScope: 'other' }).status, 'review')
  for (const oldDebt of [0, 1, 19999, 20000, 20001, 10000000]) {
    const d = decide(balance.id, { ...f, oldDebt })
    const { applied, refund, remaining } = d.values
    assert.equal(Number(applied) + Number(remaining), oldDebt)
    assert.equal(Number(applied) + Number(refund), 20000)
    assert.ok(!remaining || !refund)
    assert.ok(d.refs.includes('localTax.17_2.1'))
  }
  const d = decide(balance.id, { ...f, receivedFee: 40000 })
  assert.deepEqual(d.values, { excess: 0, owing: 20000 })
  assert.ok(!d.refs.includes('localTax.17_2.1'))
  assert.match(d.detail, /納期限前/)
})

test('請求の保険名を先に確認し、国保を選んだときだけ国保の案内に進む', () => {
  const qs = [
    '10月1日から勤務先の健康保険に加入した場合、10月末期限の保険料は必要？',
    '職場の健康保険に加入しているのに保険料の通知が届くのはなぜ？',
    '保険料が上がったのはなぜですか？',
    '失業以外の保険料の減免はありますか？',
  ]
  for (const [i, q] of qs.entries()) {
    assert.equal(missingSubject(q)?.title, 'どの保険料についてですか？')
    assert.deepEqual(selected(q), [])
    assert.deepEqual(guides(q), [])
    assert.deepEqual(selected('国民年金保険料' + subjectJoin + q), [])
    const detailed = '国民健康保険料' + subjectJoin + q
    if (i < 2) assert.deepEqual(selected(detailed), ['nhibill'])
    else assert.deepEqual(guides(detailed), [i === 2 ? 'nhi-change' : 'nhi-waive'])
  }
  const when = '10月1日から会社の健康保険に加入。精算前の10月末納期の国保料は？'
  assert.equal(proposals(bill, when).noticeFor, undefined)
  assert.equal(proposals(bill, '奈良市の' + when).noticeFor, 'nara')
  assert.notEqual(proposals(bill, '奈良市の' + when.replace('精算前', '納付済み')).noticeFor, 'nara')
  assert.notEqual(
    proposals(
      bill,
      '奈良市で9月から勤務先の健康保険に加入。10月1日に国保を脱退。精算前の10月末納期の国保料は？',
    ).noticeFor,
    'nara',
  )
})
test('保険料の案内と医療費の請求、国保税、組合を混同しない', () => {
  for (const q of [
    '国保税の還付額と未納への充当は？',
    '国民健康保険組合を脱退した後の保険料は何月分？',
    '国保の療養費はいつまでに請求？',
    '国保をやめた後に受診した医療費の精算は？',
    '年末調整で国保の社会保険料控除はどうする？',
    '民間の医療保険料を払ったら国保の窓口負担は？',
    '国保の被保険者証の更新はいつ？',
    '手取りや給与の税金と国保料控除は？',
  ]) {
    assert.deepEqual(selected(q), [], q)
  }
  assert.deepEqual(guides('江東区で国保の還付金があると電話がありATMを操作するよう言われた'), [
    'fraud-refund',
  ])
  assert.deepEqual(guides('国保の還付金があると言われた。口座番号を教えてもいいの？'), ['nhi-call'])
  assert.deepEqual(guides('国保料の還付請求が時効になるのは？'), ['nhi-refund'])
  assert.deepEqual(guides('国保料は何年さかのぼって変更できますか？'), ['nhi-assessment'])
})
test('別人・雇用先・手続日・年度の射程を超えた値を補わない', () => {
  const cases = [
    '江東区に勤務しています。国保の保険料は何月まで？',
    '勤務先は台東区です。年収5000万で国保料は何か月分払いますか？',
    '江東区役所で働く。国保料の対象月は？',
    '勤務先が奈良市。国保料は何月分まで？',
    '引っ越しで世田谷区を転出。国保の保険料は何月まで？',
    '7月に国保の加入手続き、8月に国保脱退の申請。国保の保険料は何月分からいつまで？',
    '4月に国保に加入した妻、6月に勤務先の健康保険に入った私。国保料は何月分まで？',
  ]
  for (const q of cases) assert.deepEqual(proposals(span, q), {}, q)
  for (const q of [
    '会社の健康保険に加入していない。',
    '職場の健保へ加入予定。',
    '社保には加入しない。',
    '職場の健康保険に入る予定です。',
    '会社の保険を脱退して国保へ加入。',
  ]) {
    assert.equal(proposals(span, q).chargeReason, undefined, q)
  }
  for (const q of [
    '7月に国保の加入届を提出',
    '7月に国保加入の手続き',
    '2025年2月29日に国保加入',
    '2月30日に国保に加入',
    '国保加入は2025年7月、職場の健康保険の加入は2026年10月',
    '世田谷区へ転入して3月に国保加入',
  ]) {
    assert.equal(proposals(span, q).chargeStart, undefined, q)
  }
  const facts = proposals(span, '江東区の国保。7月に国保加入、8月に職場の健康保険に加入。国保料は？')
  assert.deepEqual(facts, {
    chargeTown: 'koto',
    chargeReason: 'employed',
    chargeStart: 'jul',
    chargeStop: 'aug',
  })
})
test('金額を他の制度・不等号・複数候補から移さず、未納の有無や控除を勝手に決めない', () => {
  for (const q of [
    '年収5000万',
    '住民税の変更後の年額5万円',
    '国保料、未納5000円は介護保険料',
    '変更後の年額60,00円',
    '支払い済み5千円または3千円',
    '納付済み6.5万円',
    '納付済みは6万円未満',
    '申告した変更後の年額6万円と8万円',
    '国保料の変更後年額6万円、変更後年額7万円',
    '未納分は分からない',
    '納付済み4 000円',
    '払いすぎた額が1万円',
    '未納ゼロかどうか不明',
    '未納8円は納期限前',
    '介護保険料と国保料で納付済み5万円',
    '国保の変更後の年額10000001円',
  ])
    assert.deepEqual(proposals(balance, q), {}, q)
  const q =
    '国保料は変更後の年額六万円、納付済み８０，０００円、別の未納5千円。還付の見込みと年収5000万の税金は？'
  assert.deepEqual(proposals(balance, q), { adjustedFee: 60000, receivedFee: 80000, oldDebt: 5000 })
  assert.equal(salaryFacts(q).gross, 50000000)
  assert.deepEqual(salaryFacts(q.replace('年収5000万', '見込年収5000万')), {})
})
test('複合28問で176欄を確認し、条件が不明なときは確認を残す', () => {
  const outcomes = pairs.map(inspectQuestion)
  assert.equal(outcomes.length, 28)
  for (const c of outcomes) assert.ok(c.match, c.question)
  const checks = outcomes.flatMap((x) => x.fieldChecks)
  assert.equal(checks.length, 176)
  assert.equal(checks.filter((x) => x.expected === null).length, 63)
  for (const r of billingRules) {
    for (const k of Object.keys(r.fields)) {
      const options = optionsFor(r, k, {}, today)
      assert.ok(options.length >= 2)
      for (const o of options)
        assert.deepEqual(
          readReply(r, k, {}, o.label, today),
          { kind: 'answer', value: o.value },
          k + ' ' + o.label,
        )
    }
  }
})

test('脱退届と世帯の不明は確認へ。後回しと区別し、他の設問には広げない', () => {
  for (const k of ['filedExit', 'familyNhi']) {
    for (const a of ['わからない', '分からない', 'わかりません。', '分かりません', '不明です'])
      assert.deepEqual(readReply(bill, k, {}, a, today), { kind: 'answer', value: 'unknown' })
    for (const a of ['あとで', 'スキップ'])
      assert.deepEqual(readReply(bill, k, {}, a, today), { kind: 'skip' })
  }
  assert.deepEqual(readReply(span, 'chargeStop', {}, '分からない', today), { kind: 'skip' })
  assert.deepEqual(readReply(bill, 'noticeFor', {}, '不明', today), { kind: 'skip' })
})
test('本人の情報がある質問と条件を提示していない例を区別する', () => {
  for (const r of billingRules) assert.deepEqual(proposals(r, r.question), {}, r.id)
  for (const q of [
    '国保の脱退後に通知書が来る理由を教えて',
    '医療保険が変わったのに国保料の納付書が届いたのはどうして？',
  ]) {
    assert.deepEqual(selected(q), ['nhibill'])
    assert.deepEqual(proposals(bill, q), {})
  }
  assert.deepEqual(proposals(bill, '職場の保険に入ったのに国保の納付書が届いた。どうして？'), {
    noticeFor: 'job',
  })
  assert.deepEqual(
    proposals(span, '年度途中に国保に入ったり職場の保険に切り替えたりしたら国保料は何月分まで？'),
    {},
  )
  assert.deepEqual(
    proposals(
      balance,
      '江東区の国保料で変更後の年額は6万円、納付済みは8万円。ほかに未納が5000円なら還付はいくら？',
    ),
    { adjustedFee: 60000, receivedFee: 80000, oldDebt: 5000 },
  )
})
