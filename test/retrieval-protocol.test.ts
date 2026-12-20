import { test } from 'node:test'
import assert from 'node:assert/strict'
import { articleId, literal, referenceSet, scoreMatches, windows } from '../checks/retrieval/gold.ts'
import { bigramBaseline, queryText } from '../checks/retrieval/baseline.ts'
import { sha, verifyInput, urlFor } from '../checks/retrieval/material.ts'
import plan from '../checks/retrieval/plan.json' with { type: 'json' }

function article(key: string, ...texts: string[]) {
  return { key, num: '1', paragraphs: texts.map((text) => ({ text })) }
}
const fact = '課'.repeat(47) + '𠮷'
const shared = '共同'.repeat(24)
test('参照文の48文字は符号位置で数え、項をまたがず、複数の条で見つかる常套句を除外', () => {
  assert.equal(literal('東・Ａ１ Ｂ、。𠮷'), '東a1b𠮷')
  assert.deepEqual([...windows(fact)], [fact])
  assert.deepEqual([...windows('𠮷' + fact)], ['𠮷' + '課'.repeat(47), fact])
  assert.deepEqual([...windows('課'.repeat(47))], [])
  const corpus = [
    article('one', shared, fact, fact),
    article('two', shared, 'Ａ'.repeat(34), 'Ｂ'.repeat(20)),
    article('three', 'Ｐ'.repeat(48)),
  ]
  const gold = referenceSet(
    [shared, fact, 'a'.repeat(34) + 'b'.repeat(20), 'p'.repeat(48) + '、' + fact, ''],
    corpus,
  )
  assert.deepEqual(gold, [[], ['one/1'], [], ['one/1', 'three/1'], []])
  assert.deepEqual(referenceSet([fact], [...corpus].reverse()), [['one/1']])
  assert.throws(() => referenceSet([fact], [...corpus, corpus[0]]), /重複/)
})
test('入力と順序を固定し、比較手法は資料名や正解候補の有無に依存しない', () => {
  assert.equal(queryText('𠮷'.repeat(301)), '𠮷'.repeat(300))
  const corpus = [
    article('z', '東京'),
    article('a', '東京'),
    article('東京', '大阪'),
    article('q', '練馬', '区画'),
  ]
  assert.deepEqual(bigramBaseline(['東京', '大阪', '馬区', '？'], corpus), [
    ['a/1', 'z/1'],
    ['東京/1'],
    [],
    [],
  ])
  assert.deepEqual(bigramBaseline(['東京'], [...corpus].reverse()), [['a/1', 'z/1']])
  assert.equal(articleId(corpus[2]), '東京/1')
  assert.deepEqual(bigramBaseline(['東京'.repeat(3)], [article('a', '東京大阪'), article('z', '東京東京')]), [
    ['z/1', 'a/1'],
  ])
  assert.deepEqual(bigramBaseline(['沖縄'], []), [[]])
})
test('照合不能も全問の分母に残す。上位5件で正解の重複や行抜けを防ぐ', () => {
  assert.deepEqual(scoreMatches([['a', 'b'], [], ['a'], ['c']], [['x', 'b', 'a'], ['x'], [], ['c']]), {
    all: 4,
    covered: 3,
    returned: 3,
    top1: 1,
    top5: 2,
    available: 4,
    retrieved: 5,
    matched: 3,
  })
  assert.throws(() => scoreMatches([['a']], []))
  assert.throws(() => scoreMatches([['a']], [['a', 'a']]))
  assert.throws(() => scoreMatches([['a']], [['1', '2', '3', '4', '5', '6']]))
  assert.throws(() => scoreMatches([['a', 'a']], [['a']]))
  assert.equal(plan.dataset.count, 140)
  assert.equal(plan.window, 48)
  assert.equal(Object.keys(plan.newLaws).length, 12)
  assert.ok(urlFor('selection.json').includes(plan.dataset.revision))
  assert.equal(sha('日本').length, 64)
  assert.throws(() => verifyInput('selection.json', Buffer.from('[]')), /原本/)
})
