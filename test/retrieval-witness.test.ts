import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { sha } from '../checks/retrieval/material.ts'
import { windows } from '../checks/retrieval/gold.ts'
import { witnesses, type WitnessRow } from '../checks/retrieval/witness.ts'
import type { LookupRow } from '../checks/retrieval/report.ts'
import { characters, checkedPart, checkSource, passagePart } from '../web/external/retrieval-data.ts'
import { parseVolume, type ArticleText } from '../src/law-volume.ts'
import plan from '../checks/retrieval/plan.json' with { type: 'json' }
const data = <T>(name: string) =>
  readFileSync('checks/retrieval/' + name + '.jsonl', 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as T)
const rows = data<LookupRow>('first'),
  positions = data<WitnessRow>('witness')
test('初回の照合先204条の全位置をブラウザと同じ処理で再取得する', async () => {
  assert.equal(positions.length, rows.length)
  const cache = new Map<string, ArticleText[]>()
  let count = 0
  for (const [i, item] of positions.entries()) {
    assert.equal(item.id, rows[i].id)
    assert.deepEqual(
      item.matches.map((m) => m.ref),
      rows[i].references,
    )
    for (const w of item.matches) {
      const key = w.ref.split('/')[0]
      if (!cache.has(key))
        cache.set(key, parseVolume(readFileSync('data/articles/' + key + '.jsonl', 'utf8')))
      const list = cache.get(key)!
      const part = await checkedPart(w, list)
      assert.equal(Array.from(part.match).length, plan.window)
      await assert.rejects(checkedPart({ ...w, sha256: '0'.repeat(64) }, list))
      count++
    }
  }
  assert.equal(count, 204)
})
test('他の条と重複する48文字を避け、最も早い一致を符号位置で復元する', () => {
  const common = 'ア'.repeat(48)
  const shared = '人'.repeat(47) + '𠮷'
  const input = 'Ａ、' + common + '、' + shared
  const corpus = [
    { key: 'item', num: '1', paragraphs: [{ text: common }, { text: '☆１' + shared }, { text: shared }] },
    { key: 'other', num: '1', paragraphs: [{ text: common }] },
  ]
  const list = [{ ...rows[0], references: ['item/1'] }]
  const out = witnesses(list, [input], corpus)
  assert.deepEqual(out[0].matches, [
    { ref: 'item/1', paragraph: 2, offset: 1, contextOffset: 49, sha256: sha(shared) },
  ])
  assert.deepEqual(out, witnesses(list, [input], corpus.reverse()))
  assert.equal(passagePart(input, 49).match, shared)
  assert.equal(characters(input).length, 97)
  assert.equal([...windows(input)].at(-1), shared)
  assert.throws(() => passagePart(input, 50))
  assert.throws(() => passagePart(input, -1))
})
test('指定した版と異なる設問は長さが同じでも表示しない', async () => {
  await assert.rejects(checkSource(new ArrayBuffer(381345), rows, positions))
  await assert.rejects(checkSource(new ArrayBuffer(1), rows, positions))
})
test(
  '配布原本の指紋と全設問・参照文の位置を再照合する',
  { skip: process.env.VERIFY_RETRIEVAL !== '1' },
  async () => {
    const original = Uint8Array.from(readFileSync('.local/lawqa/selection.json')).buffer
    const checked = await checkSource(original, rows, positions)
    assert.equal(checked.size, 140)
    const wrong = structuredClone(positions)
    wrong[0].matches[0].contextOffset++
    await assert.rejects(checkSource(original, rows, wrong))
  },
)
