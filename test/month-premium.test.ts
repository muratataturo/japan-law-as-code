import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import type { Facts } from '../src/engine.ts'
import { examples } from '../src/examples/index.ts'
import { workTimeRequest } from '../src/router/work-time.ts'
import { observe } from '../checks/external/score.ts'
import { answer, progress, proposals, start } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { replaceFact } from '../src/consult/fields.ts'
import { issue, replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

const rule = getRule('paymonth')!
const monthly = {
  basis: 'month',
  work: 'extra',
  monthMinutes: 9600,
  basePay: 300000,
  overtimeMinutes: 960,
  nightMinutes: 0,
}
const calc = (f: Facts) => decide('paymonth', f)
const question = (q: string) => proposals(rule, q)
const cases = examples.filter((e) => e.rule === 'paymonth')

test('外部資料を使う三例。資料の式の検算を、公表額と一致した設例に数えない', async () => {
  assert.equal(cases.length, 29)
  const find = (id: string) => cases.find((e) => e.id === 'paymonth-' + id)!
  const expression = find('gifu-expression'),
    night = find('gifu-night'),
    kawasaki = find('kawasaki')
  assert.equal(expression.kind, 'table')
  assert.match(expression.source!.note, /10,000円.*12,500円.*2,500円/)
  assert.equal(expression.source?.url, night.source?.url)
  assert.equal(night.kind, 'official')
  assert.equal(calc(expression.facts).values.addition, (170000 / 170) * 1.25 * 10)
  assert.notEqual(calc(expression.facts).values.addition, 10000)
  const within = calc(night.facts)
  assert.equal(within.values.addition, (170000 / 170) * 0.25 * 10)
  assert.equal(within.values.grossPay, 12500)
  assert.equal(calc(kawasaki.facts).values.addition, (240000 / (((365 - 125) * 8) / 12)) * 1.5)
  for (const e of cases) {
    const log = await issue(e.rule, e.facts, engineId, e.id)
    assert.equal(await replay(log, engineId), 'match', e.id)
  }
})

test('60時間±1分、法定休日、所定内深夜、重なる深夜、分母と端数を別々に照合する', () => {
  const wage = { ...monthly, basePay: 192000 }
  for (const [m, amount] of [
    [3599, 89975],
    [3600, 90000],
    [3601, 90030],
    [3660, 91800],
  ]) {
    const result = calc({ ...wage, overtimeMinutes: m, nightMinutes: 0 })
    assert.equal(result.values.addition, amount)
    assert.equal(result.values.first, Math.min(m, 3600))
    assert.equal(result.values.over, Math.max(m - 3600, 0))
    const year = { ...wage, basis: 'year', overtimeMinutes: m, nightMinutes: 0, yearMinutes: 115200 } as Facts
    delete year.monthMinutes
    assert.deepEqual(calc(year).values, result.values)
  }
  const mix = calc({ ...wage, work: 'mixed', overtimeMinutes: 3601, holidayMinutes: 540, nightMinutes: 60 })
  assert.equal(mix.values.addition, 90030 + 9 * 1620 + 300)
  assert.equal(mix.values.duration, 4141)
  assert.equal(mix.values.premiumPay, 18010 + 9 * 420 + 300)
  assert.equal(mix.values.over, 1)
  assert.deepEqual(mix.refs.filter((r) => /^workrules\.20/.test(r)).sort(), [
    'workrules.20.1',
    'workrules.20.2',
  ])
  const uneven = calc({
    basis: 'year',
    yearMinutes: 115201,
    basePay: 240000,
    work: 'extra',
    overtimeMinutes: 60,
    nightMinutes: 0,
  })
  assert.equal(uneven.values.addition, undefined)
  assert.equal(uneven.values.additionRatio, '21600000000/11520100')
  assert.equal(uneven.values.hourlyRatio, '172800000/115201')
  const regular = calc(monthly)
  assert.equal(regular.values.addition, 37500)
  assert.equal(regular.values.premiumPay, 7500)
  assert.ok(regular.refs.includes('workrules.19.1'))
  assert.ok(regular.refs.includes('workrules.21.1'))
})

test('画面の排他制御に頼らず、直接渡された矛盾も検出。無回答はゼロにならない', () => {
  for (const changes of [
    { yearMinutes: 115200 },
    { basis: 'year', yearMinutes: 115200 },
    { holidayMinutes: 1 },
    { work: 'holiday', holidayMinutes: 1 },
    { work: 'night' },
    { nightMinutes: 961 },
    { nightMinutes: -1 },
    { work: 'mixed', holidayMinutes: 44640 },
    { overtimeMinutes: 1.2 },
    { basis: 'review', monthMinutes: 0 },
    { work: 'review', basePay: NaN },
    { basis: 'year', yearMinutes: 527041 },
    { work: 'night', overtimeMinutes: 0, nightMinutes: 9601 },
  ] as Facts[]) {
    const d = calc({ ...monthly, ...changes })
    assert.equal(d.status, 'invalid', JSON.stringify(changes))
    assert.deepEqual(d.values, {})
  }
  for (const key of Object.keys(monthly)) {
    const parts: Facts = { ...monthly }
    delete parts[key]
    assert.equal(calc(parts).status, 'missing', key)
  }
  for (const hold of [{ basis: 'review' }, { work: 'review' }] as Facts[]) {
    assert.equal(calc(hold).status, 'review')
    assert.deepEqual(calc(hold).values, {})
  }
})

test('月給の算入範囲と勤務の区分は利用者に確認する。月と年、法定休日と深夜を切り替える', () => {
  const q = '月給30万、所定160時間、法定時間外16時間、深夜なし。残業代はいくら？'
  const session = start(rule, q)
  assert.deepEqual(session.facts, {
    basePay: 300000,
    monthMinutes: 9600,
    overtimeMinutes: 960,
    nightMinutes: 0,
  })
  assert.equal(progress(session).key, 'basis')
  const b = answer(session, 'basis', 'month')
  assert.equal(progress(b).key, 'work')
  const a = answer(b, 'work', 'extra')
  assert.equal(progress(a).stage, 'ready')
  assert.deepEqual(a.facts, monthly)
  const changed = answer({ ...a, editing: 'basis' }, 'basis', 'year')
  assert.equal(changed.facts.monthMinutes, undefined)
  assert.equal(changed.proposed.includes('monthMinutes'), false)
  assert.equal(progress(changed).key, 'yearMinutes')
  const weekend = answer({ ...a, editing: 'work' }, 'work', 'holiday')
  assert.equal(weekend.facts.overtimeMinutes, undefined)
  assert.equal(weekend.facts.nightMinutes, undefined)
  assert.equal(weekend.proposed.includes('nightMinutes'), false)
  assert.equal(progress(weekend).key, 'holidayMinutes')
  assert.deepEqual(replaceFact(rule, monthly, 'work', 'extra').facts, monthly)
  const newScope = answer(b, 'work', 'night')
  assert.equal(newScope.facts.nightMinutes, undefined)
  assert.equal(newScope.facts.overtimeMinutes, undefined)
  assert.equal(progress(newScope).key, 'nightMinutes')
})

test('金額・時間の読み方。年収、日と週、所定休日、実働、法内残業を別の欄に移さない', () => {
  const cases: [string, Facts][] = [
    ['年収5000万の税金と月給制の残業代', {}],
    ['年収5000万の月給制です。残業代は？', {}],
    [
      '月給30万円。所定160時間、法定時間外20時間の残業代はいくら？',
      { basePay: 300000, monthMinutes: 9600, overtimeMinutes: 1200 },
    ],
    [
      '月給３０万円、毎月の所定労働時間１６０時間、法定時間外労働が月６５時間、法定休日労働８時間、うち深夜２時間の割増賃金を計算して',
      { basePay: 300000, monthMinutes: 9600, overtimeMinutes: 3900, holidayMinutes: 480, nightMinutes: 120 },
    ],
    [
      '月給は２８万５千円。年所定１９２０時間、法定時間外労働は３０．５時間。',
      { basePay: 285000, yearMinutes: 115200, overtimeMinutes: 1830 },
    ],
    [
      '月給は３０．１５万円。年間所定１１５，２００分。法定休日出勤８時間、うち深夜２時間半',
      { basePay: 301500, yearMinutes: 115200, holidayMinutes: 480, nightMinutes: 150 },
    ],
    [
      '240,000円の月給。法定外残業が60時間1分、深夜はなし',
      { basePay: 240000, overtimeMinutes: 3601, nightMinutes: 0 },
    ],
    ['月額給与は30万円。所定労働時間は年間1,920時間。残業20時間', { basePay: 300000, yearMinutes: 115200 }],
    ['月給30万円、週の所定労働時間40時間、1日残業1時間、所定休日出勤3時間', { basePay: 300000 }],
    ['月給30万、所定8時間で毎日勤務、法内残業1時間、休日出勤7時間', { basePay: 300000 }],
    ['月給30万、月の所定160時間、年間所定1920時間', { basePay: 300000 }],
    ['月給24万円、法定時間外20時間、法定時間外20時間', { basePay: 240000, overtimeMinutes: 1200 }],
    ['月給24万円、法定時間外20時間、法定時間外2時間', { basePay: 240000 }],
    ['月給24万円、深夜10時間、深夜はなし', { basePay: 240000 }],
    ['月給24万円、法定時間外1時間60分、深夜10時間半30分', { basePay: 240000 }],
    [
      '月給24万円、勤務160時間、休憩45分、通勤1時間、週40時間、所定外20時間、法定内残業5時間',
      { basePay: 240000 },
    ],
    ['月給24万円、法定時間外20時間分の賃金はいくら？', { basePay: 240000, overtimeMinutes: 1200 }],
    ['月給24万円、法定時間外20時間、深夜はないわけではない', { basePay: 240000, overtimeMinutes: 1200 }],
  ]
  for (const [q, want] of cases) assert.deepEqual(question(q), want, q)
})

test('訂正・別人・仮定・範囲・単位不正は聞き返す。万円の小数と年間の分数は桁を保つ', () => {
  for (const text of [
    '月給25万円→30万円',
    '父の月給は30万円、私の年収は500万円',
    '妻の月給24万円',
    '以前の月給22万円',
    '月給24万円ではなく26万円',
    '月給は25万円、いや26万円',
    '月給は25万円、訂正して24万円',
    '月給は22万円か25万円',
    '残業代込みの月給24万',
    '賞与込みの月給30万円',
    '手取りの月給25万円',
    '月給は約22万円、法定時間外は10時間前後',
    '仮に月給21万円の場合',
    '月給22万円。月給25万円',
    '月給５００１万円',
    '月給1.00001万円',
    '月給25,00円',
    '月給1 000円',
    '月給25万円から28万円',
    '月給25万円以上',
    '深夜5時間は嘘',
    '法定時間外5時間〜12時間',
    '深夜はないとは言えません',
    '週の所定時間40時間',
    '1日所定労働時間は8時間',
    '毎週の法定時間外労働3時間',
    '年間平均の所定労働時間160時間',
    '法定時間外1.01時間',
    '法定時間外0時間半30分',
    '法定休日労働2時間15分ずつ',
    '深夜はなしの場合',
  ])
    assert.deepEqual(question(text), {}, text)
  for (const [key, word, value] of [
    ['basis', '範囲確認済みで月固定', 'month'],
    ['work', '法定休日だけ', 'holiday'],
    ['work', '法定時間外と法定休日', 'mixed'],
    ['basePay', '月給25.53万円', 255300],
    ['yearMinutes', '年間1,920時間', 115200],
    ['yearMinutes', '年間115,200分', 115200],
    ['nightMinutes', '深夜なし', 0],
    ['overtimeMinutes', '法定時間外10時間半', 630],
  ] as const)
    assert.deepEqual(readReply(rule, key, {}, word), { kind: 'answer', value }, word)
})

test('割増の金額・計算方法・算入範囲・端数・勤務の定義を区別する', () => {
  const routes: [string, string[], string[]?][] = [
    ['一般に時間外労働といいますが、労働基準法ではどのような場合を言うのですか？', ['hours']],
    ['休日労働とはどのような場合ですか？', ['dayoff']],
    ['深夜労働とは何時から？', ['premium']],
    ['時間外労働と休日労働はどう違う？', ['hours', 'dayoff']],
    ['時間外労働、休日労働を含む割増賃金は？', ['premium']],
    ['年収5000万の税金、時間外労働、パワハラの定義を知りたい', ['salary', 'overtime', 'powercheck']],
    ['月給制で働いていますが、割増賃金の計算方法を教えてください。', [], ['pay-month']],
    ['月給制の残業代を試算。深夜勤務なし', ['paymonth']],
    ['家族手当が一律でも残業代の基礎に含める？', [], ['pay-items']],
    ['残業を毎日15分単位で切り捨てていい？', [], ['pay-rounding']],
    ['シフト制で有給休暇をとることはできますか', [], ['shift-leave']],
    ['退職後も業務上で被った負傷の療養を行う場合、労災保険給付は受けられるでしょうか？', ['accassist']],
  ]
  for (const [q, items, g = []] of routes) {
    assert.deepEqual(observe(q).selected.sort(), items.sort(), q)
    assert.deepEqual(
      guidesFor(q).map((t) => t.id),
      g,
      q,
    )
  }
  for (const q of ['今月の残業代を計算して', '残業代はいくら？', '残業代の計算方法を教えて']) {
    const c = clarify(q)!
    assert.equal(c.options.length, 4)
    assert.deepEqual(observe(c.options[0].question).selected, ['paymonth'])
    assert.deepEqual(observe(c.options[1].question).selected, ['premium'])
  }
})

test('固定残業、別の制度、否定、金額に無関係な文で試算を始めない', () => {
  for (const q of [
    '固定残業代込みの月給30万で残業代はいくら？',
    '年俸制ですが月給制と残業代の計算は同じ？',
    '月給制で未払いの残業代はいくら請求できますか',
    '月給制の残業代の税金はいくら？',
    '月給の残業代は不要。年収500万の税金は？',
    '月給制ではなく時給制の残業代を試算',
    '月給制の残業代はいくら？を英訳',
    '月給制で深夜手当がある外国法の計算',
    '月給から休業手当の金額を計算',
    '月給で夜勤の残業代。深夜の割増率だけ知りたい',
    '月給で残業代の時効を計算',
    '月給で管理監督者の休日手当を試算',
    'フレックスタイム制で月給の割増賃金を試算',
    '月給の給与所得控除はいくら',
    '月給制で法定内残業の割増賃金はいくら？',
    '時給制の残業代の試算',
    '年収で残業代を試算',
    '月給制です。年収の税金はいくら？',
  ]) {
    assert.equal(workTimeRequest(q).rules.has('paymonth'), false, q)
    assert.equal(observe(q).selected.includes('paymonth'), false, q)
  }
})
