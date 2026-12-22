import assert from 'node:assert/strict'
import test from 'node:test'
import { getRule, decide } from '../src/registry.ts'
import { progress, answer, start, proposals } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { filingIds } from '../src/router/filing.ts'
import { filingReplies } from '../src/consult/filing-inputs.ts'
import { filingRules } from '../src/rules/filing.ts'
import { observe } from '../checks/external/score.ts'
import { single } from '../checks/questions.ts'
import { filingExamples } from '../checks/compound.ts'
import { inspectQuestion } from '../checks/compound-report.ts'

const today = '2026-12-18'
const pay = getRule('payfile')!
test('7制度それぞれの題名・質問と21件の複合相談を照合する', () => {
  assert.deepEqual(new Set(filingRules.map((r) => r.id)), filingIds)
  for (const { id, name, question } of filingRules)
    for (const s of [name, question, ...single.filter((e) => e.id === id).map((e) => e.question)])
      assert.deepEqual(observe(s).selected, [id], s)
  assert.equal(filingExamples.length, 21)
  for (const ex of filingExamples) assert.ok(inspectQuestion(ex).match, ex.question)
})
test('申告の要否だけでは給与所得を仮定しない。年金や住民税申告も選べる', () => {
  for (const [q, choices] of [
    ['確定申告は必要？', ['payfile', 'pensionfile']],
    ['申告はいる？', ['payfile', 'pensionfile', 'townfile']],
    ['所得税の申告が必要か教えてください', ['payfile', 'pensionfile']],
  ] as const) {
    const x = begin(q)
    assert.equal(x.kind, 'choose', q)
    assert.deepEqual(
      x.matches.map((m) => m.id),
      choices,
      q,
    )
    assert.ok('notices' in x)
    assert.match(x.notices.join(''), /どの収入/)
  }
  for (const q of ['給与収入がある。確定申告は不要ですか？', '年末調整をしたので確定申告は不要でしょうか？'])
    assert.deepEqual(observe(q).selected, ['payfile'])
  assert.deepEqual(observe('年金だけの場合も確定申告が必要ですか？').selected, ['pensionfile'])
  assert.deepEqual(observe('確定申告を済ませたが、住民税申告も必要？').selected, ['townfile'])
  assert.deepEqual(observe('2026年分の年収5000万、その税金と手取りを知りたい').selected, ['salary'])
})
test('手続の方法や別の税、対象外の年に別人・別制度の計算を始めない', () => {
  for (const q of [
    '本業は正社員。実家を売った税金の確定申告は必要？',
    'ふるさと納税ワンストップ特例の申請期限はいつまで？',
    '確定申告の還付金はいつ振込ですか',
    '年収5000万で配偶者の扶養控除は年末調整でどうすれば良いですか？',
    '青色申告のメリットは？',
    'バイトの確定申告のやり方を教えて',
    '新卒で5月から勤務しています。年末調整と確定申告の違いは何？',
    '住民税申告の受付期間と場所を教えて',
    '個人事業主の年収500万なら確定申告が必要？',
    '副業の住民税を普通徴収にするには確定申告が必要？',
    '確定申告で源泉徴収票を提出する必要はありますか？',
    '給与の源泉徴収票をなくしたが確定申告できるか',
    '給与の年末調整と生命保険料控除の申告方法は？',
    '2社から給与を貰っているけど確定申告が面倒でサボった場合の罰則は？',
    'FXで所得20万円を会社に知られずに、確定申告は？',
    '年収500万円、所得税と住民税の申告先はそれぞれどこ？',
    '年金控除額はどのくらい？',
    '2027年に受け取った給与年収500万。確定申告が必要？',
    '昨年の雑所得20万円。給与もあるので申告が必要？',
    '確定申告をする目的は何？',
    '確定申告用紙を取りに行く場所は？',
    '令和3年分の所得税の確定申告の納期限は？',
    '2027年分の給与の確定申告の申告期限は？',
    '贈与税の確定申告が必要ですか？',
    '有価証券の配当所得だけで住民税申告は必要？',
    'どこで住民税申告をすればよいですか',
    '住民税の申告の期間は？',
    '給与500万円。青色申告の書き方を教えてください',
    '個人住民税の確定申告はいつまで？',
  ]) {
    const picked = observe(q).selected
    assert.ok(!picked.some((id) => filingIds.has(id)), q + ' ' + picked.join(','))
  }
  assert.ok(
    guidesFor('副業の住民税を普通徴収にするには確定申告が必要？').some((g) => g.view === 'side-collection'),
  )
  assert.deepEqual(observe('令和6年分の確定申告の提出期限は？').selected, ['fileday'])
})
test('月額・売上・世帯の収入・曖昧な金額と寄附回数・質問文を入力と取り違えない', () => {
  const inputs: Record<string, string[]> = {
    payfile: [
      '主な勤務先は給与年収500万円。2社目もある',
      '妻の年収600万と私の副業の所得10万',
      '事業の年収3000万、バイトの給与もある',
      '妻が年収2000万円で、私の年収は500万',
      '月給200万円',
      '去年は年収600万円、今年は年収700万円',
      '給与収入50万円と給与収入30万円',
      '転職前の給与収入が600万円です',
      '給与の支払金額500万円から600万円',
      '給与収入500万円と年収600万円',
      '副業の売上が20万円、必要経費が10万円',
      '副業の収入は20万円ある',
      '年収500万だが副業の売上50万円。',
      '副業の所得20万と雑所得15万円の合計',
      '昨年の副業の所得20万円がある',
      '確定申告で配偶者の年収100万円を入れる',
      '赤字20万',
      '年収１，２３，４５６円',
      '年収500万くらい',
      '月の給与収入が40万です',
      '年金が500万円出る',
      'ふるさと納税20万円',
      '給与の源泉徴収税額は100万円',
      '副業の所得20万円以上です',
      '年収は5千万にしたい',
      '年収が5000万円ではない',
      '1000万円の支給額と、副業20万がある',
    ],
    pensionfile: [
      '公的年金は毎月20万円です',
      '公的年金の年額400万、手取りです',
      '公的年金の年額400万円と年金収入300万円',
      '毎月の年金収入25万円',
      '私の年金収入は毎月30万円',
      '個人年金収入は600万円',
      '年金以外の収入20万円',
      '年金以外の所得が二十万以下',
      '月の年金収入20万円',
    ],
    onestop: [
      'ふるさと納税を5回した',
      'ワンストップ特例で同じ自治体に６団体分',
      '5自治体から6自治体に増やす',
      '3つの自治体に追加で1団体',
      '6自治体以内ですか',
      '寄附先が6自治体になるかもしれない',
      '確定申告をしたらどうなる？',
      '所得税の確定申告しましたか？',
      'どちらかに申告済み',
      'ワンストップの申請を5回しました',
      '3自治体に寄付する予定',
      '確定申告したか分からない',
      '申告済みですか',
      '申告したときは？',
    ],
    sideprofit: [
      '副業の売上は月15万円',
      '月の売上20万円',
      '副業の所得20万円',
      '売上一部20万円、経費未確認',
      '副業で手取り30万円',
      '副業で雑所得の赤字10万円',
      '売上は10万か15万',
      '副業で毎月売上20万、経費月3万円',
    ],
    fileday: [
      '2026年に所得税の確定申告をします',
      '来年の所得税の申告期限',
      '令和8年度の申告期限',
      '2025年分と2026年分の申告',
      '2028年分の期限',
      '2026年に提出する申告書',
    ],
  }
  for (const [id, qs] of Object.entries(inputs))
    for (const q of qs) assert.deepEqual(proposals(getRule(id)!, q, today), {}, q)
  assert.deepEqual(proposals(pay, '給与年収600万円、月の副業所得20万円'), { filingPay: 6000000 })
  assert.deepEqual(proposals(pay, '従たる給与収入16万円です'), { secondPay: 160000 })
  assert.deepEqual(proposals(pay, '給与収入は六百万円、副業の所得が二十万円'), {
    filingPay: 6000000,
    filingOther: 200000,
  })
  assert.deepEqual(proposals(getRule('onestop')!, 'ふるさと納税は六自治体です'), { recipients: 6 })
  assert.deepEqual(proposals(getRule('fileday')!, '令和八年分の申告はいつまで？'), { incomeYear: 2026 })
  assert.deepEqual(proposals(getRule('townfile')!, '副業も確定申告済みです。住民税も申告が必要？'), {
    localReturn: 'sent',
  })
})
test('1社・複数社の切替時に前の従たる給与を残さず、空欄の控除をゼロとして扱わない', () => {
  let x = start(pay, '', { filingPay: 6000000, filingCase: 'many', filingOther: 150000 })
  assert.equal(progress(x).key, 'secondPay')
  x = answer(x, 'secondPay', 50000)
  assert.equal(progress(x).decision.values.combined, 200000)
  assert.equal(progress(x).stage, 'ready')
  x = answer(x, 'secondPay', 50001)
  assert.equal(progress(x).key, 'filingCredits')
  assert.equal(progress(answer(x, 'filingCredits')).stage, 'paused')
  x = answer(x, 'filingCase', 'one')
  assert.equal(progress(x).stage, 'ready')
  assert.ok(!Object.hasOwn(x.facts, 'secondPay'))
  assert.equal(progress(answer(x, 'filingCase', 'many')).key, 'secondPay')
  assert.equal(progress(answer(x, 'filingOther')).stage, 'paused')
  assert.deepEqual(progress(start(pay, '年収20000001円で確定申告は？')).decision.values, { eligible: 0 })
  assert.deepEqual(progress(start(pay)).decision.fieldsToCheck, ['filingPay', 'filingCase', 'filingOther'])
  assert.equal(progress(start(pay)).key, 'filingCase')
})
test('入力済みの型と矛盾は短絡判定の前に確認し、未確認の情報では通常の結論を出さない', () => {
  for (const [id, values] of [
    ['payfile', { filingPay: 20000001, filingOther: -1 }],
    ['pensionfile', { pensionKind: 'abroad', filePension: -1 }],
    ['onestop', { filingRoute: 'income', recipients: 0 }],
    ['yearadjust', { adjustPay: 50000000, adjustForm: 'oops' }],
    ['sideprofit', { sideKind: 'mixed', sideCosts: 0.5 }],
    ['townfile', { localReturn: 'sent', localIncome: 'else' }],
  ] as const)
    assert.equal(decide(id, values).status, 'invalid', id)
  assert.equal(
    decide('payfile', { filingPay: 5000000, filingCase: 'one', filingOther: 0, secondPay: 1 }).status,
    'invalid',
  )
  for (const [id, key] of [
    ['payfile', 'filingCase'],
    ['pensionfile', 'pensionKind'],
    ['townfile', 'localReturn'],
    ['onestop', 'filingRoute'],
    ['sideprofit', 'sideKind'],
    ['yearadjust', 'adjustSituation'],
    ['fileday', 'returnKind'],
  ]) {
    const d = progress(answer(start(getRule(id)!), key, 'review'))
    assert.equal(d.stage, 'review', id)
    assert.deepEqual(d.decision.values, {}, id)
  }
})
test('選択肢の短い返答と年分・自治体数を照合する', () => {
  for (const [path, choices] of Object.entries(filingReplies)) {
    const [id, key] = path.split('.'),
      rule = getRule(id)!
    for (const [value, words] of Object.entries(choices))
      for (const q of words)
        assert.deepEqual(readReply(rule, key, {}, q, today), { kind: 'answer', value }, q)
  }
  const day = getRule('fileday')!,
    one = getRule('onestop')!
  for (const q of ['令和八年分', '令和8年', 'R8', '2026年', '2026', '2026年分'])
    assert.deepEqual(readReply(day, 'incomeYear', {}, q, today), { kind: 'answer', value: 2026 }, q)
  for (const q of ['2026年度', '2027年分', '2025年か2026年', '令和8年3月'])
    assert.equal(readReply(day, 'incomeYear', {}, q, today).kind, 'error', q)
  for (const q of ['5団体', '5市町村', '5つの自治体', '五自治体'])
    assert.deepEqual(readReply(one, 'recipients', {}, q, today), { kind: 'answer', value: 5 }, q)
  assert.equal(readReply(one, 'recipients', {}, '5回', today).kind, 'error')
  assert.deepEqual(
    optionsFor(day, 'incomeYear', {}, today).map((x) => x.label),
    ['2026年分', '2025年分', '2024年分', '2023年分', '2022年分'],
  )
})
