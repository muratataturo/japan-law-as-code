import test from 'node:test'
import assert from 'node:assert/strict'
import { rules } from '../src/registry.ts'
import { salary } from '../src/consult/salary/model.ts'
import { comparison, overview, showPrinciple, wantsExplanation } from '../src/consult/plan/overview.ts'
test('全テーマの概要から固定した版の条文を引ける。個別結果を確定しない', () => {
  for (const r of [...rules, salary]) {
    const note = overview(r.id)
    assert.equal(note.name, r.name)
    assert.ok(note.summary.length > 20)
    assert.ok(note.refs.length > 0)
    assert.equal(new Set(note.refs.map((c) => c.key)).size, note.refs.length)
    assert.equal(new Set(note.guides.map((s) => s.url)).size, note.guides.length)
    for (const s of note.guides) {
      assert.ok(s.title.trim())
      assert.ok(s.url.startsWith('https://'))
    }
    for (const c of note.refs) {
      assert.match(c.sha256, /^[a-f0-9]{64}$/)
      assert.ok(c.text.trim())
      assert.ok(c.url.startsWith('https://laws.e-gov.go.jp/'))
    }
  }
  assert.throws(() => overview('missing'))
  assert.ok(comparison(['suit', 'appeal'])?.includes('裁判所'))
  assert.equal(comparison(['appeal', 'suit']), comparison(['suit', 'appeal']))
  assert.equal(comparison(['gift', 'estate', 'salary']), undefined)
  for (const q of ['相続税と贈与税の違い', '時給と月給で比べたい', 'クーリングオフと商品の返品はどう違う？'])
    assert.equal(wantsExplanation(q), true)
  assert.equal(wantsExplanation('相続分と相続税を知りたい'), false)
})

test('金額・日数・要件を聞かれたら原則を先に、額面からの給与試算ならすぐ条件を案内する', () => {
  for (const text of [
    '国民年金の保険料はいくら？',
    '付加保険料って何',
    '何割負担？',
    '転入から何日以内',
    '条件は？',
    '対象年齢を教えて',
  ])
    assert.ok(showPrinciple(text, 'pensionfee'), text)
  assert.ok(!showPrinciple('年収5000万のそれぞれの税金について教えて', 'salary'))
  assert.ok(!showPrinciple('', 'pensiondue'))
  assert.ok(showPrinciple('給与年収と課税所得の違い', 'salary'))
})
