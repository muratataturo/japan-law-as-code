import test from 'node:test'
import assert from 'node:assert/strict'
import { checkTaitoModel, taitoImages, checkTaitoFigure } from '../checks/taito-city.ts'
import { feeExamples } from '../checks/taito-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { decide, getRule } from '../src/registry.ts'
import type { Facts } from '../src/engine.ts'
import { instalments, earnings2025, feeAllowance, feeRates } from '../src/rules/taito.ts'
import { taitoExamples } from '../src/examples/taito.ts'
import { start, progress, answer, proposals } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { taitoRequest } from '../src/router/taito.ts'
import { salaryFacts, salaryWarnings } from '../src/consult/plan/salary-input.ts'
const fee = getRule('taitofee')!,
  pay = getRule('taitopay')!
const today = '2026-12-18'
const facts = (id: string) => taitoExamples.find((e) => e.id === 'taitofee-' + id)!.facts
const derived = (id: string, changes: Facts = {}) => decide('taitofee', { ...facts(id), ...changes })
const read = (q: string) => proposals(fee, q, today)

test('台東区の公表例の4区分と所得を独立に照合。画像の取り違えは拒む', () => {
  assert.equal(checkTaitoModel().annual, 675200)
  assert.equal(new Set(taitoImages.map((x) => x.sha256)).size, 5)
  for (const [i, r] of taitoImages.entries()) {
    assert.ok(r.url.endsWith('R8.' + (i + 1) + '.png'))
    assert.throws(() => checkTaitoFigure(i, Buffer.from('changed')), /公表図に差分/)
  }
  assert.equal(taitoExamples.length, 96)
  for (const e of taitoExamples) {
    const d = decide(e.rule, e.facts)
    assert.equal(d.status, e.status, e.id)
    if (d.status !== 'calculated') {
      assert.ok(d.values.annual === undefined, e.id)
      continue
    }
    for (const [k, x] of Object.entries(e.expected)) assert.equal(d.values[k], x, e.id + ' ' + k)
    const v = d.values
    assert.equal(Number(v.first) + 9 * Number(v.later), v.annual, e.id)
    assert.ok(Number(v.first) >= Number(v.later) && Number(v.first) - Number(v.later) <= 396, e.id)
    if (e.rule === 'taitofee') {
      assert.equal(
        feeRates.reduce((s, x) => s + Number(v[x.id]), 0),
        v.annual,
      )
      for (const row of feeRates) assert.ok(Number(v[row.id]) <= row.cap)
    }
  }
})

test('給与所得控除の切替と基礎控除の段差を別々に照合する', () => {
  for (const [gross, net] of [
    [0, 0],
    [650999, 0],
    [651000, 1000],
    [1899999, 1249999],
    [1900000, 1250000],
    [1903999, 1250000],
    [1904000, 1252800],
    [3599999, 2437200],
    [3600000, 2440000],
    [6599999, 4836800],
    [6600000, 4840000],
    [6600001, 4840000],
    [6600002, 4840001],
    [8499999, 6549999],
    [8500000, 6550000],
    [50000000, 48050000],
  ]) {
    assert.equal(earnings2025(gross), net, String(gross))
  }
  for (const [n, cut] of [
    [24000000, 430000],
    [24000001, 290000],
    [24500000, 290000],
    [24500001, 150000],
    [25000000, 150000],
    [25000001, 0],
  ])
    assert.equal(feeAllowance(n), cut)
  assert.equal(derived('max').values.annual, 1130000)
  assert.equal(derived('younger').values.annual, 960000)
  assert.equal(derived('older').values.care, 0)
  assert.equal(derived('none').values.child, 561)
  assert.equal(derived('max').values.annual, derived('net-high').values.annual)
})

test('稼得者人数の55万円、均等割の軽減境界、子ども、未就学児', () => {
  const a = derived('earner'),
    b = derived('earners')
  assert.equal(a.values.extra, 0)
  assert.equal(b.values.extra, 100000)
  assert.equal(a.values.combined, b.values.combined)
  for (const [value, level] of [
    [430000, 7],
    [430001, 5],
    [740000, 5],
    [740001, 2],
    [1000000, 2],
    [1000001, 0],
  ]) {
    assert.equal(derived('business', { feeHeadNet: value }).values.level, level)
  }
  const family = derived('kid-seven').values
  assert.equal(family.medicalFlat, 14280 + 7140)
  assert.equal(family.seniorFlat, 5280 + 2640)
  assert.equal(family.childFlat, 561)
  assert.equal(derived('kid-seven', { feeSmall: 0 }).values.medicalFlat, 14280 * 2)
  assert.equal(derived('kid-seven', { feeSmall: 2 }).status, 'invalid')
  assert.equal(derived('limit-kid').status, 'calculated')
  assert.equal(derived('adjust').status, 'review')
  for (const name of ['move', 'town', 'holder', 'special', 'birthday', 'mate', 'ask-wage', 'high-mate']) {
    assert.equal(derived(name).status, 'review', name)
    assert.equal(derived(name).values.first, undefined)
  }
})
test('納付額は区分ごとに処理。同じ年額でも各回の金額には差が出る', () => {
  const a = instalments([141050, 55150, 28050, 3750]),
    b = instalments([141100, 55200, 28000, 3700])
  assert.equal(a.annual, b.annual)
  assert.equal(a.first - b.first, 180)
  assert.equal(b.later - a.later, 20)
  assert.deepEqual(instalments([424605, 157867, 78851, 13877]), {
    annual: 675200,
    first: 67700,
    later: 67500,
  })
  const r = instalments([47699, 17699, 17899, 1899])
  assert.equal(r.first - r.later, 396)
})

test('初回・端数の計算方法は納期別の試算へ、年額の計算方法は説明へ', () => {
  for (const q of [
    '台東区で国保料の第1期の端数はどう計算する？',
    '台東区の国保料の初回の計算方法は？',
    '台東区の国民健康保険料を10回で払うときの計算方法',
  ])
    assert.equal(taitoRequest(q), 'taitopay', q)
  for (const q of ['台東区の国保料はどう計算する？', '台東区の国民健康保険料の計算方法は？'])
    assert.equal(taitoRequest(q), 'rates', q)
})
test('年収の年と人を特定し、年度途中と手続、転居と勤務先を区別する', () => {
  for (const q of [
    '新宿区在住で、勤務先は台東区の国保料。去年の給与収入500万円',
    '台東区の国保料いくら？横浜市に住んでる。去年の給与収入は600万',
    '台東区の国保料、令和7年度の年額を給与収入350万で試算したい。',
    '台東区を出て国保料はいくら？',
    '台東区以外の国保料を計算',
    '台東区の会社で働いていると国保料は？',
  ])
    assert.equal(taitoRequest(q), 'basis', q)
  for (const q of [
    '国保組合の保険料を試算',
    '台東区の国保料の還付額はいくら',
    '台東区で国保税の納付額',
    '台東区の国保料の通知が来た。脱退届は必要？',
    '台東区の国保料ではなく住民税について',
  ])
    assert.equal(taitoRequest(q), undefined, q)
  assert.equal(read('2025年の給与収入0円で台東区の国保料はいくら？').feeHeadPay, 0)
  assert.equal(read('2025年の給与所得0円で台東区の国保料はいくら？').feeHeadNet, 0)
  assert.deepEqual(read('もう1人の大人の2025年の給与収入は250万円です'), { feeMatePay: 2500000 })
  assert.deepEqual(read('配偶者の前年の所得は120万円です'), { feeMateNet: 1200000 })
  for (const q of [
    '年収5000万円',
    '2026年の給与収入5000万',
    '2025年度の給与収入5000万',
    '妻の2025年の年収500万',
    '2025年給与収入約500万',
    '2025年の給与収入-500万円',
    '2025年給与収入500万から600万',
    '2025年給与収入500万かもしれない',
    '昨年給与収入500万円、いや600万円',
    '昨年給与収入500万と給与収入100万',
    '前年の年収5000万で今年は年収が未定、もう一人の給料も合わせる',
    '2025年の給与収入500万と事業所得20万',
    '夫婦の合算で2025年の年収5000万円',
    'もう1人の2025年の給与収入600万円',
  ]) {
    const f = read('台東区の国保料はいくら？' + q)
    assert.equal(f.feeHeadPay, undefined, q)
    assert.equal(f.feeHeadNet, undefined, q)
  }
})
test('今年の税金に前年の給与や保険料を転用しない。年額の明示を区別', () => {
  for (const q of [
    '2025年は会社員。年収500万円の税金は？',
    '2025年度の給与年収500万の税金',
    '令和7年の年収5000万、社会保険料150万円、所得税は？',
    '昨年の年収500万と国保料と税金の内訳',
    '2025年、年収500万なら国保料と税金は？',
  ])
    assert.deepEqual(salaryFacts(q), {}, q)
  for (const q of [
    '2025年の給与収入500万円、台東区の国保料と2026年の給与収入5000万円の税金',
    '台東区の国保料を令和七年の給与収入500万円で試算。今年の給与年収5000万の税額も。',
  ]) {
    assert.equal(read(q).feeHeadPay, 5000000, q)
    assert.equal(salaryFacts(q).gross, 50000000, q)
    assert.ok(!salaryWarnings(q).some((w) => /年の指定|複数の候補/.test(w)), q)
  }
  const annual = '医療分の年額47600円、支援金分の年額17600円、介護分の年額0円、子育て支援金分の年額1873円'
  assert.deepEqual(proposals(pay, annual, today), {
    payMedical: 47600,
    paySenior: 17600,
    payCare: 0,
    payChild: 1873,
  })
  for (const q of ['月額', '変更前', '年金天引き', '約1万円', '納付済み'])
    assert.deepEqual(proposals(pay, q + '。' + annual, today), {}, q)
})
test('不足の聞き返し、年齢の境目と年度の訂正で不要な候補も消す', () => {
  const s = start(fee, '', facts('model'))
  const changed = answer(s, 'feeUnit', 'solo')
  for (const k of ['feeMatePay', 'feeMateBand', 'feeKids', 'feeSmall'])
    assert.equal(changed.facts[k], undefined)
  const net = answer(changed, 'feeBasis', 'net')
  assert.equal(net.facts.feeHeadPay, undefined)
  assert.equal(progress(net).key, 'feeHeadNet')
  const other = answer(net, 'feePeriod', 'outside')
  assert.deepEqual(other.facts, { feePeriod: 'outside' })
  for (const age of [19, 39, 40, 64, 65, 74, 75])
    assert.equal(readReply(fee, 'feeHeadBand', {}, age + '歳', today).kind, 'error')
  for (const [age, value] of [
    [38, 'younger'],
    [45, 'care'],
    [66, 'older'],
  ] as const)
    assert.deepEqual(readReply(fee, 'feeMateBand', {}, age + '歳', today), { kind: 'answer', value })
  for (const q of [
    '所得500万円',
    '2026年給与収入500万',
    '2025年度の年収500万円',
    '2024年の年収500万円',
    '今年の給与収入0円',
  ])
    assert.equal(readReply(fee, 'feeHeadPay', {}, q, today).kind, 'error', q)
  assert.equal(readReply(fee, 'feePeriod', {}, '台東区', today).kind, 'error')
  assert.deepEqual(readReply(fee, 'feeHeadPay', {}, '前年の給与収入４２３万円です', today), {
    kind: 'answer',
    value: 4230000,
  })
})
test('36の複合質問の383欄と、明示しなかった2つの給与額を確認する', () => {
  const rows = feeExamples.map(inspectQuestion)
  assert.equal(rows.length, 36)
  for (const r of rows) assert.ok(r.match, r.question)
  assert.equal(rows.flatMap((x) => x.fieldChecks).length, 383)
  assert.equal(rows.filter((x) => x.expectedGross === null).length, 2)
})
