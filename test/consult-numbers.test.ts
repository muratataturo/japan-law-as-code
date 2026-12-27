import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule, rules } from '../src/registry.ts'
import { readReply } from '../src/consult/reply.ts'
import { optionsFor } from '../src/consult/options.ts'
import { quantityWords, smallNumbers } from '../src/consult/numbers.ts'
import { proposals, ask, progress } from '../src/consult/dialog.ts'
import { type Facts } from '../src/engine.ts'

const today = '2026-12-18'
const values = (id: string, q: string) => proposals(getRule(id)!, q, today)

// Generate words by decimal positions rather than by the input parser's grammar.
function digits(n: number) {
  return [...String(n)]
    .map((d, i, all) => {
      const unit = ['', '十', '百', '千'][all.length - 1 - i]
      if (d === '0') return ''
      return (d === '1' && unit ? '' : '〇一二三四五六七八九'[Number(d)]) + unit
    })
    .join('')
}

test('一から九千九百九十九と万・億の組合せを整数へ復元する', () => {
  for (let n = 1; n < 10000; n++) {
    const group = digits(n)
    const alt = digits(10000 - n)
    assert.equal(smallNumbers(group), String(n), group)
    const yen = group + '億' + alt + '万' + group + '円'
    assert.equal(quantityWords(yen), String(n * 1e8 + (10000 - n) * 1e4 + n) + '円', yen)
  }
  for (const q of [
    '千葉県',
    '三重で勤務',
    '一般贈与財産',
    '一昨日',
    '前後を含む',
    '第十一条',
    '三番目',
    '万一のとき',
  ])
    assert.equal(quantityWords(q), q)
  for (const q of [
    '十百',
    '一億万',
    '一万一億',
    '十7',
    '〇一',
    '五、六',
    '一千千',
    '百十十',
    '千百百一',
    '百二三',
    '一,二百',
    '3万五千',
    '万二千',
    '一億一億',
    '零万',
    '二億一万十百',
  ]) {
    assert.equal(readReply(getRule('income')!, 'taxable', {}, q + '円', today).kind, 'error', q)
    assert.deepEqual(values('income', '課税所得は' + q + '円'), {}, q)
  }
})

test('全テーマの数値欄に項目名と単位つきの入力例を伝えて、正しい欄と整数だけが仮入力される', () => {
  let fields = 0,
    coverage = 0
  for (const rule of rules) {
    for (const [key, f] of Object.entries(rule.fields)) {
      if (f.type !== 'integer') continue
      fields++
      const period = rule.id === 'period' && key === 'amount'
      const days = rule.id === 'leave' && key === 'days'
      const context: Facts = period ? { unit: 'months' } : days ? { period: 'weekly' } : {}
      const examples = optionsFor(rule, key, context, today)
      assert.ok(examples.length)
      for (const { value, label } of examples) {
        let prefix = days ? '週の' : ''
        if (rule.id === 'termnotice') context.termMode = 'days'
        if (rule.id === 'pointcarry') context.creditGoal = key === 'creditNew' ? 'pair' : 'prior'
        if (rule.id === 'pointnotice') context.creditNotice = 'case'
        if (rule.id === 'speedfine') context.paceMode = key === 'paceOver' ? 'over' : 'pair'
        if (rule.id === 'nhiincome') context.lossBasis = key === 'lossWage' ? 'gross' : 'net'
        if (rule.id === 'fundsize' && key === 'capital') {
          prefix = '法人の'
          context.organization = 'corporation'
        }
        if (rule.id === 'fundsum' && key !== 'ageAtExit')
          context.accounting = key === 'arrears' ? 'total' : 'parts'
        if (rule.id === 'wardencareer') {
          prefix = '交通違反の取締り事務。'
          context.route = 'control'
        }
        if (rule.id === 'swapmarks') context.swapPart = key === 'swapCorrect' ? 'knowledge' : 'skill'
        if (rule.id === 'paylate') context.kind = 'wage'
        if (rule.id === 'jobletter') {
          prefix = '本人が離職票を希望しない。'
          context.request = 'decline'
        }
        if (rule.id === 'fundtax') {
          prefix = '国の立替払。受給申告書は未提出。'
          context.payment = 'fund'
          context.declaration = 'absent'
        }
        const q: string = period
          ? '2026年9月1日から' + label + 'です'
          : prefix + f.label + 'は' + label + 'です'
        const expected: Facts = { ...context, [key]: value }
        if (period) expected.event = '2026-09-01'
        assert.deepEqual(values(rule.id, q), expected, rule.id + ' ' + q)
        assert.deepEqual(readReply(rule, key, context, label, today), { kind: 'answer', value }, q)
        coverage++
      }
    }
  }
  assert.equal(fields, 360)
  assert.ok(coverage >= 364)
})

test('漢数字を含む日常の質問を分類し、明記した値と残りの条件を切り分ける', () => {
  const rows: [string, string, Facts, string?][] = [
    ['千葉で時給千二百円です。大丈夫？', 'wage', { prefecture: '千葉県', hourly: 1200 }, 'day'],
    ['課税所得が五百万円。所得税はいくら？', 'income', { taxable: 5000000 }, 'applicability'],
    ['相続する子は二人です。法定相続分は？', 'inheritance', { children: 2 }, 'spouse'],
    ['十八歳と十七歳で結婚できる？', 'marriage', { first: 18, second: 17 }],
    [
      '贈与税の計算。一般贈与財産は三百万円、特例贈与財産は二百万円。',
      'gift',
      { general: 3000000, preferred: 2000000 },
      'applicability',
    ],
    ['国会の定足数、総議員数は四百六十五人、出席議員数は二百人', 'quorum', { seats: 465, present: 200 }],
    [
      '無期転換の申込み、開始済みの契約数は二件、満了までの通算契約期間は六年',
      'conversion',
      { contracts: 2, months: 72 },
      'applicability',
    ],
    ['元本十万円で年利十八パーセントは高い？', 'interest', { principal: 100000, rate: 1800 }, 'kind'],
    ['解雇予告は二十日前', 'notice', { notice: 20 }, 'applicability'],
  ]
  for (const [q, id, facts, next] of rows) {
    const a = ask(q)
    assert.equal(a.kind, 'dialog', q)
    assert.equal(a.session.rule.id, id, q)
    assert.deepEqual(a.session.facts, facts, q)
    assert.equal(progress(a.session).key, next, q)
  }
  assert.deepEqual(values('estate', '課税遺産総額は一億二千万円、相続する子は二人'), {
    taxable: 120000000,
    children: 2,
  })
  assert.deepEqual(values('interest', '同じ営業貸主の他の対象元本は十万円で年利18%'), {
    balance: 100000,
    rate: 1800,
  })
  assert.deepEqual(values('leave', '勤続六か月、週三日で週二十時間です'), {
    months: 6,
    days: 3,
    period: 'weekly',
    minutes: 1200,
  })
  assert.deepEqual(values('leave', '年間の所定労働日数は百五十日です'), { period: 'annual', days: 150 })
  assert.deepEqual(values('wage-conversion', '日給は八千円、月給二十万円で、月給から除く額は五千円'), {
    daily: 8000,
    monthly: 200000,
    excluded: 5000,
  })
  assert.deepEqual(
    values('wage-commission', '固定月給十万円、歩合給五万円、その月の総労働時間は百二十時間'),
    { fixed: 100000, variable: 50000, actual: 7200 },
  )
  for (const [id, key, s, n] of [
    ['inheritance', 'children', '相続する子はふたりです', 2],
    ['inheritance', 'children', '三名', 3],
    ['inheritance', 'children', 'いません', 0],
    ['interest', 'principal', '元本は五十万円です', 500000],
    ['interest', 'rate', '契約年率は十八パーセント', 1800],
    ['income', 'taxable', '一億二千三百四十五万六千七百八十九円', 123456789],
    ['stock', 'votes', '賛成の議決権数は三百二十個', 320],
    ['break', 'work', '四百八十一分', 481],
  ] as const)
    assert.deepEqual(readReply(getRule(id)!, key, {}, s, today), { kind: 'answer', value: n }, s)
})

test('他の契約・数え方・条件を取り違えやすい値を補わない', () => {
  for (const [id, q] of [
    ['interest', '他の貸付の元本は30万円です'],
    ['interest', '他社のローンの元本は三十万円です'],
    ['interest', '別の貸付の元本50万円を除いて'],
    ['interest', '借りたい金額は三十万円'],
    ['gift', '一般贈与財産は三百万円か二百万円'],
    ['gift', '特例贈与財産は希望額の百万円です'],
    ['income', '年収は五百万円'],
    ['income', '課税所得は約五百万円'],
    ['inheritance', '子供は二人います'],
    ['inheritance', '相続する子は二人か三人です'],
    ['land', '契約期間は一年半です'],
    ['building', '契約期間は一年から二年'],
    ['marriage', '十7歳と18歳は結婚できる？'],
    ['marriage', '17歳か18歳か分からない'],
    ['marriage', '17歳と18歳と19歳です'],
    ['leave', '所定労働日数は四日です'],
    ['period', '期間の長さは二です'],
    ['break', '休憩込みで八時間働いた'],
    ['wage-conversion', '求人の月給は二十万円'],
    ['wage-conversion', '月給は二十万円。月給は三十万円'],
    ['wage-conversion', '平均月給は二十万円'],
    ['stock', '出席株主は百人'],
    ['amendment', '衆議院の賛成議員は三百人以上'],
    ['postpartum', '産後42日間休む'],
    ['cancellation', '予定損害賠償額と違約金の合計は50,00円'],
  ])
    assert.deepEqual(values(id, q), {}, q)
})
