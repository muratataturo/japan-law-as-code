import assert from 'node:assert/strict'
import test from 'node:test'
import { decide } from '../src/registry.ts'
import { cite } from '../src/source.ts'

test('議決の比率を除算せず整数の不等式で突合する', () => {
  for (let total = 1; total <= 60; total++)
    for (let attending = 0; attending <= total; attending++)
      for (let votes = 0; votes <= attending; votes++) {
        const repass = decide('repass', { seats: total, present: attending, yes: votes })
        assert.equal(repass.status, 3 * attending >= total && 3 * votes >= 2 * attending ? 'met' : 'unmet')
        for (const kind of ['ordinary', 'special']) {
          const stock = decide('stock', { kind, total, attending, votes, applicability: 'standard' })
          assert.equal(
            stock.status,
            attending * 2 > total &&
              (kind === 'ordinary' ? votes * 2 > attending : votes * 3 >= attending * 2)
              ? 'met'
              : 'unmet',
          )
        }
      }
})
test('通信販売の分岐で訪問販売の期間を適用しない', () => {
  const d = decide('cooling', {
    applicability: 'standard',
    method: 'online',
    start: '2026-07-01',
    sent: '2026-07-02',
  })
  assert.equal(d.status, 'review')
  assert.deepEqual(d.refs, ['sale.15_3.1'])
  assert.equal(d.values.end, undefined)
})
test('各類型の書面受領日を含め、通知を発した時の正しい項を参照する', () => {
  for (const [method, days] of Object.entries({
    door: 8,
    phone: 8,
    service: 8,
    purchase: 8,
    chain: 20,
    work: 20,
  })) {
    for (let day = 1; day <= 31; day++) {
      const d = decide('cooling', {
        applicability: 'standard',
        method,
        start: '2026-07-01',
        sent: '2026-07-' + String(day).padStart(2, '0'),
      })
      assert.equal(d.status, day <= days ? 'met' : 'unmet')
      assert.match(cite(d.refs.at(-1)!).text, /発した時/)
    }
  }
})
