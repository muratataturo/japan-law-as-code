import assert from 'node:assert/strict'
import test from 'node:test'
import { suggestions } from '../src/router/index.ts'
import { rules } from '../src/registry.ts'

test('金額は項目名と一続きのものだけを使い、億・万・円と桁区切りを全体で解釈する', () => {
  assert.deepEqual(suggestions('income', '課税所得７００万５０００円の所得税は？'), { taxable: 7005000 })
  assert.deepEqual(suggestions('income', '課税所得は1億2,345万6,789円'), { taxable: 123456789 })
  assert.deepEqual(suggestions('income', '所得控除後の総所得金額は1,000,000円です'), { taxable: 1000000 })
  assert.deepEqual(suggestions('interest', '元本100万円で年利は15.01%'), { principal: 1000000, rate: 1501 })
  assert.deepEqual(suggestions('damages', '元本が500万円で年29.2%'), { principal: 5000000, rate: 2920 })
  assert.deepEqual(suggestions('wage', '2026-10-01に時給1,226円'), { day: '2026-10-01', hourly: 1226 })
  assert.deepEqual(suggestions('break', '実働8時間なら休憩は何分？'), { work: 480 })
  for (let n = 0; n < 10000; n++) {
    const s = '課税所得は1億' + n + '万' + (9999 - n) + '円'
    assert.deepEqual(suggestions('income', s), { taxable: 100000000 + 10000 * n + 9999 - n }, s)
  }
})
test('全ての年率・予告日数・労働分数でラベルと単位を保つ', () => {
  for (let n = 0; n <= 100000; n++) {
    const s = '契約年率は' + Math.trunc(n / 100) + '.' + String(n % 100).padStart(2, '0') + '％'
    assert.deepEqual(suggestions('consumer-delay', s), { rate: n }, s)
  }
  for (let n = 0; n <= 3650; n++)
    assert.deepEqual(suggestions('notice', '解雇の' + n + '日前'), { notice: n })
  for (let n = 0; n <= 1440; n++) {
    const s = '実働' + Math.trunc(n / 60) + '時間' + (n % 60) + '分、休憩なし'
    assert.deepEqual(suggestions('break', s), { work: n, rest: 0 }, s)
  }
})
test('別の金額・末尾の数字・範囲外・曖昧な入力を提案しない', () => {
  for (const [id, items] of Object.entries({
    income: [
      '年収700万円',
      '非課税所得700万円',
      '課税所得700万円でなく800万円',
      '課税所得100、購入額500円',
      '課税所得700万と5000円',
      '課税所得1,23円',
      '課税所得1000,000円',
      '課税所得1,000,00円',
      '課税所得7.1万円',
      '課税所得7万10000円',
      '課税所得-1万円',
      '課税所得700 万円から800万円',
      '課税所得7 000円',
      '課税所得1000000000001円',
      '課税所得700円50銭',
      '課税所得は7万円かもしれない',
    ],
    wage: ['希望時給2000円', '最低時給1000円', '時給1000,00円', '時給１０００円以上'],
    break: [
      '実働8時間か9時間で休憩は不定',
      '実働8時間45.5分',
      '実働8時間30分15秒',
      '実働8時間、実労働9時間',
      '実働8時間60分',
      '実働8時間半10分',
      '実働25時間、休憩なし',
      '実働7時間〜8時間',
      '実働8時間ではなく6時間',
    ],
    holiday: [
      '2026年9月222日は休日？',
      '2026-9/22',
      '2026年9月22日か23日',
      '12026-09-22',
      '2026/02/29',
      '2026年9月22日と2026年9月23日',
    ],
    notice: [
      '解雇の1.5日前',
      '解雇の10001日前',
      '解雇予告3651日前',
      '2026年3月1日前',
      '20日前または30日前',
      '10日前か20日前',
    ],
    interest: [
      '元本の借入は50万円',
      '借金100万円',
      '元本0円',
      '年利-1%',
      '年利15.001%',
      '年利1000.01%',
      '年利15%と年利18%',
    ],
  })) {
    for (const text of items) assert.deepEqual(suggestions(id, text), {}, id + ' ' + text)
  }
  for (const r of rules) {
    const f = suggestions(r.id, '東京都の2026年10月1日の時給1,226円、通常の国民です')
    assert.ok(
      Object.keys(f).every((k) => r.fields[k].type !== 'choice'),
      r.id,
    )
  }
})
