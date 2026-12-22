import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getRule, decide } from '../src/registry.ts'
import { begin, confirm, focusTopic, itemFor, offers, respond, reuse } from '../src/consult/plan/index.ts'
import { progress, proposals, start, answer } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor, formatValue } from '../src/consult/options.ts'
import { metricValue } from '../web/measurements.ts'
import { residentIds } from '../src/router/resident.ts'
import { observe } from '../checks/external/score.ts'

const facts = (rule: string, q: string) => proposals(getRule(rule)!, q, '2026-12-18')
const selected = (q: string) => observe(q).selected
const standard = { applicability: 'standard' }

test('通知額と年収を区別し、普通徴収と特別徴収を比較する場合だけ本人確認を経て再利用する', () => {
  const salary = '年収5000万のそれぞれの税金について教えて'
  assert.deepEqual(selected(salary), ['salary'])
  for (const id of residentIds) assert.deepEqual(facts(id, salary), {})
  const q = '年収5000万円の各税と、住民税の年税額19万4500円を普通徴収の各期と給与天引きの月額で比較したい'
  const r = begin(q)
  assert.equal(r.kind, 'plan')
  assert.deepEqual(
    r.plan.items.map((a) => a.session.rule.id),
    ['salary', 'resbill', 'respay'],
  )
  assert.equal(itemFor(r.plan, 'salary').session.facts.gross, 50000000)
  assert.deepEqual(itemFor(r.plan, 'resbill').session.facts, { annual: 194500 })
  assert.deepEqual(itemFor(r.plan, 'respay').session.facts, {})
  const bill = confirm(respond(focusTopic(r.plan, 'resbill'), 'applicability', 'standard'))
  const target = focusTopic(bill, 'respay')
  assert.deepEqual(
    offers(target).map((o) => o.facts),
    [{ annual: 194500 }],
  )
  const copied = reuse(target, 'resbill')
  assert.deepEqual(itemFor(copied).session.facts, { annual: 194500 })
  assert.equal(progress(itemFor(copied).session).key, 'applicability')
  const both = confirm(respond(copied, 'applicability', 'standard'))
  assert.equal(progress(itemFor(both).session).decision.values.first, 16300)
  assert.equal(progress(itemFor(both, 'resbill').session).decision.values.first, 50500)
  const changed = respond(focusTopic(both, 'resbill'), 'annual', 119500)
  assert.equal(itemFor(changed, 'respay').session.facts.annual, undefined)
  assert.equal(itemFor(changed, 'respay').confirmed, false)
  assert.deepEqual(offers(focusTopic(both, 'salary')), [])
})

test('年税額・仮徴収合計・残額は金額の用途、時点、単位、複数候補を確認してから提案する', () => {
  const prefix = '住民税の普通徴収の各期額を知りたい。'
  for (const clause of [
    '年収5000万',
    '住宅ローンの残額は1200万円',
    '年税額は19,45円',
    '納付額は去年194,500円',
    '年税額が19万円か20万円',
    '年税額19万円〜20万円',
    '年税額19万円程度',
    '年税額19万円、20万円',
    '固定資産税の年税額は51000円',
    '昨年の住民税の年税額は194500円',
    '年税額は194500円ではなく119500円',
    '年税額は19万4500円。年税額は18万円',
    '年税額が14.5万円',
    '年税額はマイナス500円',
    '年税額20000円以上',
    '年税額は一人年額8万円',
  ])
    assert.deepEqual(facts('resbill', prefix + clause), {}, clause)
  assert.deepEqual(facts('resbill', prefix + '住民税の年税額は１９万４５００円'), { annual: 194500 })
  assert.deepEqual(facts('respay', '会社の給与天引きの住民税は月額いくら？年税額は194500円'), {
    annual: 194500,
  })
  assert.deepEqual(
    facts('respension', '公的年金の住民税は年税額54,000円、仮徴収は毎回8,000円。10月の本徴収は？'),
    { annual: 54000 },
  )
  assert.deepEqual(
    facts('respension', '年金分の住民税の年税額54,000円。仮徴収の合計2万4千円。10月の本徴収は？'),
    { annual: 54000, provisional: 24000 },
  )
  assert.deepEqual(facts('resexit', '住民税の一括徴収、住宅ローンの残額は1200万円です'), {})
  assert.deepEqual(facts('resexit', '住民税の一括徴収、5月の月給は35万円。残りの住民税は3万6千円'), {
    balance: 36000,
  })
  assert.deepEqual(facts('resexit', '12月に退職したときに申出するか迷ってる'), {})
  assert.deepEqual(
    facts('resexit', '住民税の一括徴収、12月退職で申出なしの場合と申出ありのときを比較したい'),
    {},
  )
  for (const q of [
    '2026年4月31日に退職',
    '2月30日に退職',
    '1月か12月に退職',
    '5月または6月に退職',
    '1月に退職、4月に退職',
    '1月退職予定',
  ])
    assert.equal(facts('resexit', q).timing, undefined, q)
})

test('退職月と申出を切り分け、除外が分かった場合は給与額を聞かない。残額との同額を除く', () => {
  const r = getRule('resexit')!
  for (let month = 1; month <= 12; month++) {
    const q = month + '月末に退職。残りの住民税を一括徴収？'
    const rule = month < 5 ? 'winter' : month === 5 ? 'last' : undefined
    assert.equal(facts('resexit', q).timing, rule, q)
    for (const requested of [false, true]) {
      const more = q + '一括徴収の申出' + (requested ? 'あり' : 'なし')
      const timing = rule ?? (requested ? 'requested' : 'absent')
      assert.equal(facts('resexit', more).timing, timing, more)
      const session = answer(start(r, more), 'applicability', 'standard')
      const blocked = timing === 'absent' || timing === 'last'
      assert.equal(progress(session).key, blocked ? undefined : 'balance', more)
      if (blocked) {
        assert.equal(progress(session).decision.status, 'unmet')
        assert.deepEqual(progress(session).decision.values, { covers: 0 })
        continue
      }
      for (const payable of [35999, 36000, 36001])
        assert.deepEqual(
          decide('resexit', { ...standard, timing, balance: 36000, payable }).values,
          payable > 36000 ? { required: 1, lump: 36000 } : { required: 0, lump: 0 },
        )
    }
  }
  assert.equal(readReply(r, 'timing', {}, '12月').kind, 'error')
  assert.deepEqual(readReply(r, 'timing', {}, '4月に退職'), { kind: 'answer', value: 'winter' })
})

test('転居日を他の事実と混同せず元日を含む。西暦・元号の年度を桁区切りなしで選べる', () => {
  const r = getRule('resplace')!
  const q = '令和八年一月二日に転居しました。令和8年度の住民税、前の市と今の市のどちらに払えばいい？'
  assert.deepEqual(selected(q), ['resplace'])
  assert.deepEqual(facts('resplace', q), { moved: '2026-01-02', fiscal: 2026 })
  assert.deepEqual(
    facts('resplace', '2026年1月2日に納付書が届いた。引越した年の住民税はどこに納めるの？'),
    {},
  )
  for (const date of ['2026-02-29', '2026-02-31', '2026年13月2日'])
    assert.equal(facts('resplace', date + 'に転居').moved, undefined)
  for (const fiscal of ['2026年度', '令和八年度', 'Ｒ８年度'])
    assert.deepEqual(readReply(r, 'fiscal', {}, fiscal), { kind: 'answer', value: 2026 })
  assert.equal(formatValue(r.fields.fiscal, 2026), '2026年度')
  assert.equal(metricValue('resplace', 'incomeYear', 2025), '2025年')
  assert.deepEqual(
    optionsFor(r, 'moved', { fiscal: 2026 }).map((x) => x.value),
    ['2025-12-31', '2026-01-01', '2026-01-02'],
  )
  for (const [moved, current] of [
    ['2025-12-31', 1],
    ['2026-01-01', 1],
    ['2026-01-02', 0],
  ] as const)
    assert.deepEqual(decide('resplace', { ...standard, moved, fiscal: 2026 }).values, {
      current,
      incomeYear: 2025,
      cutoff: '2026-01-01',
    })
})

test('一つ前の文の通知額とその次の質問を結ぶ。窓口・制度・別の金額では徴収計算を開かない', () => {
  const pos: [string, string][] = [
    ['住民税の年税額は194500円。普通徴収で4回に分けるといくら？', 'resbill'],
    ['住民税の通知書。年税額194,500円。給与天引きなら毎月いくら？', 'respay'],
    ['住民税は給与から6月だけ高い理由は？', 'respay'],
    ['給料から月に住民税をいくら天引きされますか？', 'respay'],
    ['2026年2月に転出しました。令和8年度の住民税の納付先は？', 'resplace'],
    ['年金から引かれる住民税の年税額が54000円、仮徴収合計24000円。10月の本徴収額は？', 'respension'],
    ['会社を辞めたら給与天引きの住民税は一括で払うの？', 'resexit'],
  ]
  for (const [q, id] of pos) assert.deepEqual(selected(q), [id], q)
  for (const q of [
    '退職金の住民税の税率は？',
    '転出後に所得証明書をどこに請求？',
    '住民税の第1期はいつ？',
    '住民税の特別徴収の額は年金でどう決まる？',
    '特別徴収票はどう提出する？',
    '普通徴収の住民税を4回に分割できないときの督促は？',
    '住民税を給与から毎月引かれています。ふるさと納税の上限は？',
    '給与から住民税を毎月引かれないのはなぜ？',
    '住民税は月額ではなく一括払いを希望。給与から選べますか',
    '法人市民税を4回に分けて払うといくら？',
    '住民税非課税世帯の給付金が毎月いくら？',
    '公的年金からの住民税は10月から中止？',
    '年金分割の月額と住民税の関係',
  ])
    assert.deepEqual(
      selected(q).filter((x) => residentIds.has(x)),
      [],
      q,
    )
})
