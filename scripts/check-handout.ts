import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { digest, replay } from '../src/receipt.ts'
import lock from '../data/sources.lock.json' with { type: 'json' }
import { engineId } from './engine-id.ts'
import handout from '../checks/break-handout.json' with { type: 'json' }

const path = resolve(process.argv[2] ?? 'public/' + handout.file)
const sha256 = createHash('sha256').update(readFileSync(path)).digest('hex')
assert.equal(sha256, handout.sha256, '配布した PDF とファイル全体が一致しません。')
const dir = mkdtempSync(join(tmpdir(), 'law-handout-'))
try {
  const text = execFileSync('pdftotext', ['-layout', path, '-'], { encoding: 'utf8' }).split('\f')
  if (!text.at(-1)?.trim()) text.pop()
  assert.equal(text.length, handout.pages.length, 'PDF のページ数が異なります。')
  const listing = execFileSync('pdfdetach', ['-list', path], { encoding: 'utf8' })
  assert.deepEqual(
    listing
      .trim()
      .split('\n')
      .slice(1)
      .map((x) => x.replace(/^\s*\d+:\s*/, ''))
      .sort(),
    handout.pages.map((e) => e.id + '.json').sort(),
    '添付ファイルの一覧が異なります。',
  )
  for (const [i, expected] of handout.pages.entries()) {
    const file = expected.id + '.json'
    const temp = join(dir, file)
    execFileSync('pdfdetach', ['-savefile', file, '-o', temp, path])
    const row = JSON.parse(readFileSync(temp, 'utf8'))
    const visible = text[i].replace(/\s/g, '')
    assert.equal(row.record.example.id, expected.id)
    assert.equal(row.record.decision.asOf, handout.asOf)
    assert.equal(await digest(row.record), expected.sha256)
    assert.equal(row.sha256, expected.sha256)
    for (const label of [
      expected.id,
      expected.sha256,
      handout.commit.slice(0, 7),
      row.record.decision.headline,
    ])
      assert.ok(visible.includes(label.replace(/\s/g, '')), file + ' と紙面の記載に差があります。')
    const result = await replay(row, engineId)
    if (row.record.engine !== engineId || row.record.ledger !== lock.provisionsSha256) {
      assert.equal(result, 'version')
      console.log(i + 1, file, '紙面と添付が一致。再計算には作成時の版を使ってください。', handout.commit)
      continue
    }
    assert.equal(result, 'match', file + ' の再計算に失敗しました。')
    console.log(i + 1, file, '判定・根拠・ハッシュが一致')
  }
  console.log('PDF SHA-256', sha256)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
