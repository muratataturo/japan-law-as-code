import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { digest } from '../src/receipt.ts'
import { verifyFile } from '../src/check-log.ts'
import type { WithFamily } from '../src/consult/plan/family-record.ts'
import { answerMemo } from '../src/consult/plan/memo.ts'
import { engineId, consultId } from '../scripts/engine-id.ts'
import published from '../docs/screenshots/ask-gallery.json' with { type: 'json' }

const dir = 'docs/screenshots/'
test('複合相談の公開画面を12場面と21種類の幅で記録し、ガイドと画像の内容を照合する', async () => {
  assert.equal(published.base, 'https://muratataturo.github.io/japan-law-as-code/')
  assert.match(published.commit, /^[0-9a-f]{40}$/)
  const guide = await readFile('docs/interface.md', 'utf8')
  assert.ok(guide.includes('/tree/' + published.commit))
  const { views, widths, checked } = published.layout
  assert.equal(new Set(views).size, 12)
  assert.equal(new Set(widths).size, 21)
  assert.equal(Math.min(...widths), 320)
  assert.equal(Math.max(...widths), 1920)
  assert.equal(checked, 252)
  assert.equal(checked, views.length * widths.length)
  assert.deepEqual(
    published.images.map((img) => img.file),
    views.map((view) => 'ask-' + view + '.png'),
  )
  for (const { file, width, height, sha256, route } of published.images) {
    assert.match(file, /^ask-[a-z-]+\.png$/)
    assert.equal(route, /ask-(leave|transfer)\./.test(file) ? '#results/compound/paid-days' : '#ask')
    assert.ok(guide.includes('(screenshots/' + file + ')'), file)
    const bytes = await readFile(dir + file)
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.equal(bytes.readUInt32BE(16), width, file)
    assert.equal(bytes.readUInt32BE(20), height, file)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, file)
  }
})

test('画面から保存した年収の比較と贈与のログを再計算し、回答メモの全文と照合する', async () => {
  const text = await readFile(dir + 'ask-example.json', 'utf8')
  const record: WithFamily = JSON.parse(text)
  assert.equal((await verifyFile(record, engineId, undefined, consultId)).result, 'match')
  const historical: WithFamily = JSON.parse(await readFile(dir + 'ask-captured-sum.json', 'utf8'))
  const { sha256, sum, ...original } = historical
  assert.equal(await digest({ ...original, sum }), sha256)
  assert.equal(await digest(original), published.example)
  assert.deepEqual(original.inputs, record.inputs)
  assert.deepEqual(original.comparison?.calculation, record.comparison?.calculation)
  assert.deepEqual(original.gift, record.gift)
  assert.deepEqual(
    record.inputs.map((x) => x.id),
    ['salary', 'gift'],
  )
  assert.equal(record.comparison?.calculation.annual.before, 50_000_000)
  assert.equal(record.comparison?.calculation.annual.after, 60_000_000)
  assert.equal(record.comparison?.calculation.tax.delta, 5_594_500)
  assert.equal(record.gift?.input.amount, 5_000_000)
  const memo = await readFile(dir + 'ask-example.txt', 'utf8')
  assert.equal(memo, answerMemo(record))
  assert.match(memo, /贈与税の算出額は485,000円/)
  assert.doesNotMatch(text + memo, /年収5000万のそれぞれ|では6000万なら|親から500万円もらった分も/)
})

test('年収・追質問・贈与の合計を公開した相談ログと回答メモから再計算する', async () => {
  const log: WithFamily = JSON.parse(await readFile(dir + 'ask-sum.json', 'utf8'))
  const note = await readFile(dir + 'ask-sum.txt', 'utf8')
  assert.equal((await verifyFile(log, engineId, undefined, consultId)).result, 'match')
  assert.equal(answerMemo(log), note)
  assert.deepEqual(log.sum?.input, { basis: 'salary', include: ['income', 'surtax', 'residence', 'forest'] })
  assert.equal(log.inputs.filter((entry) => entry.id === 'gift').length, 1)
  assert.match(note, /21,635,681円/)
  assert.match(note, /27,230,181円/)
  assert.doesNotMatch(JSON.stringify(log), /親から500万円もらった分も|では6000万なら|合わせるといくら/)
})
