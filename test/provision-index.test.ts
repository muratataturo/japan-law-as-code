import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseCatalog } from '../src/catalog.ts'
import { provisionIndex, paragraphMatcher } from '../src/provision-index.ts'
import { decide, rules } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import lock from '../data/sources.lock.json' with { type: 'json' }
import matrix from '../checks/matrix.json' with { type: 'json' }

const { laws, paragraphs } = provisionIndex()
const catalog = parseCatalog(readFileSync('data/catalog.jsonl', 'utf8'))
const keys = (q: string) =>
  [...paragraphs.values()].filter(paragraphMatcher(q, catalog)).map((p) => p.citation.key)

test('制定附則の枝番号を本則・改正附則と分離し、第1項と複数桁の条を引ける', () => {
  for (const [name, key] of [
    ['第七条の四第1項', 'root_7_4.1'],
    ['第11条の5第1項', 'root_11_5.1'],
    ['第13条の6第3項', 'root_13_6.3'],
  ]) {
    assert.deepEqual(keys('厚生年金保険法 附則' + name), ['employeePension.' + key])
    assert.ok(!keys('厚生年金保険法 ' + name).includes('employeePension.' + key))
  }
})
test('地方税法本則と制定時の附則を分ける', () => {
  assert.deepEqual(keys('地方税法 附則第7条第13項'), ['localTax.root_7.13'])
  assert.ok(!keys('地方税法第7条').includes('localTax.root_7.13'))
})

test('索引は版・項・ルールを逆引きでき、本文を収録しただけの項を判定済みと数えない', () => {
  assert.equal(laws.size, lock.laws)
  assert.equal(paragraphs.size, lock.paragraphs)
  assert.deepEqual(new Set([...laws.values()].flatMap((l) => l.rules)), new Set(rules.map((r) => r.id)))
  for (const law of laws.values()) {
    const row = catalog.find((r) => r[0] === law.lawId)!
    assert.ok(law.paragraphs.length)
    for (const entry of law.paragraphs) {
      assert.equal(entry.citation.revision, row[5])
      assert.equal(entry.citation.lawId, row[0])
      assert.equal(entry.citation.law, row[1])
      assert.equal(paragraphs.get(entry.citation.key), entry)
      assert.equal(new Set(entry.rules).size, entry.rules.length)
      assert.deepEqual(
        entry.matrixRules,
        matrix.results.filter((r) => r.refs.includes(entry.citation.key)).map((r) => r.rule),
      )
    }
  }
  const links = examples.flatMap((e) =>
    [...new Set(decide(e.rule, e.facts).refs)].map((key) => key + '/' + e.id),
  )
  assert.deepEqual(
    [...paragraphs.values()].flatMap((p) => p.examples.map((e) => p.citation.key + '/' + e.id)).sort(),
    links.sort(),
  )
  assert.equal(paragraphs.get('labor.34.2')!.rules.length, 0)
  assert.ok(paragraphs.get('labor.41.1')!.examples.some((e) => e.id === 'break-nap'))
  assert.deepEqual(paragraphs.get('labor.41.1')!.matrixRules, ['hours', 'weekextra'])
})

test('条番号・枝番号・2桁の項・略称と本文を区別する', () => {
  for (const s of [
    '労基法第３４条第１項',
    '労働基準法 第三十四条 第一項',
    '労基法 34条 1項',
    '労働基準法 四十五分 休憩時間',
    'labor.34.1',
  ]) {
    assert.deepEqual(keys(s), ['labor.34.1'], s)
  }
  assert.deepEqual(keys('不動産登記法 附則 第五条 第六項'), ['property.r3n24_5.6'])
  assert.deepEqual(keys('不動産登記法第5条第6項'), [])
  assert.deepEqual(keys('不動産登記法附則（令和3年法律第24号）第5条第7項'), ['property.r3n24_5.7'])
  assert.deepEqual(keys('労基法41条'), ['labor.41.1'])
  assert.deepEqual(keys('労基法第四十一条の二第五項'), ['labor.41_2.5'])
  assert.deepEqual(keys('特定商取引法 第26条第10項'), ['sale.26.10'])
  assert.ok(keys('年齢計算 本則第1項').includes('age.body.1'))
  assert.deepEqual(
    keys('労働基準法第三十七条第一項の時間外及び休日の割増賃金に係る率の最低限度を定める政令 本則第1項'),
    ['premium.body.1'],
  )
  assert.deepEqual(keys('労基法 第37条第1項'), ['labor.37.1'])
  assert.equal(keys('存在しない法令 第34条').length, 0)
  assert.equal(keys('   ').length, lock.paragraphs)
  for (const { citation: c } of paragraphs.values()) assert.ok(keys(c.label).includes(c.key), c.label)
})

test('道路交通法施行規則の8t・5tの経過措置をそれぞれ改正時の附則で引ける', () => {
  assert.deepEqual(keys('道路交通法施行規則附則（平成18年内閣府令第4号）第15項'), [
    'trafficRules.h18co4_body.15',
  ])
  assert.deepEqual(keys('道路交通法施行規則附則（平成28年内閣府令第49号）第16条第1項'), [
    'trafficRules.h28co49_16.1',
  ])
  assert.ok(!keys('道路交通法施行規則第16条第1項').includes('trafficRules.h28co49_16.1'))
})
