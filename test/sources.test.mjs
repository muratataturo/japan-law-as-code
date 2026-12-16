import assert from 'node:assert/strict'
import test from 'node:test'
import sources from '../data/provisions.json' with { type: 'json' }

const text = (act, num, p = 1) => sources.laws[act].articles[num].paragraphs[p].text

test('本則のみを抽出し項・号・ただし書を失わない', () => {
  assert.match(text('labor', 34), /六時間を超える.*四十五分.*八時間を超える.*一時間/)
  assert.match(text('labor', 34, 2), /ただし、当該事業場/)
  assert.match(text('civil', 900), /父母の一方のみ/)
  assert.match(text('civil', 4), /十八歳/)
})
test('条番号なし、枝番号、表、旧字体の法令を扱う', () => {
  assert.match(text('age', 'body'), /出生ノ日/)
  assert.match(text('workrules', '24_3', 3), /四日 ｜ 百六十九日から二百十六日まで ｜ 七日/)
  assert.match(text('holiday', 2), /成人の日 ｜ 一月の第二月曜日/)
  assert.match(text('special', '70_2_4'), /百十万円/)
})
