import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import published from '../docs/screenshots/consult.json' with { type: 'json' }

test('公開版の相談画面の記録と、操作ガイドに掲載した画像の寸法・SHA-256を照合する', async () => {
  assert.equal(published.base, 'https://muratataturo.github.io/japan-law-as-code/')
  assert.match(published.commit, /^[0-9a-f]{40}$/)
  const guide = await readFile('docs/interface.md', 'utf8')
  assert.ok(guide.includes('/tree/' + published.commit))
  const { widths, views, checked, flagged } = published.layout
  assert.equal(checked, new Set(widths).size * new Set(views).size)
  assert.ok(checked > 0)
  assert.equal(flagged, 0)
  const files = new Set(published.images.map(({ file }) => file))
  assert.equal(files.size, published.images.length)
  assert.ok(files.has('consult.png') && files.has('consult-result.png') && files.has('consult-options.png'))
  for (const { file, width, height, sha256 } of published.images) {
    assert.match(file, /^[a-z-]+\.png$/)
    assert.ok(guide.includes('(screenshots/' + file + ')'))
    const data = await readFile('docs/screenshots/' + file)
    assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.equal(data.readUInt32BE(16), width, file)
    assert.equal(data.readUInt32BE(20), height, file)
    assert.equal(createHash('sha256').update(data).digest('hex'), sha256, file)
  }
})
