import test from 'node:test'
import assert from 'node:assert/strict'
import { rules } from '../src/registry.ts'
import { salary } from '../src/consult/salary/model.ts'
import { comparison, overview, wantsExplanation } from '../src/consult/plan/overview.ts'
test('全テーマの概要から固定した版の条文を引ける。個別結果を確定しない', () => {
  for (const r of [...rules, salary]) {
    const note = overview(r.id)
    assert.equal(note.name, r.name)
    assert.ok(note.summary.length > 20)
    assert.ok(note.refs.length > 0)
    assert.equal(new Set(note.refs.map((c) => c.key)).size, note.refs.length)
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
