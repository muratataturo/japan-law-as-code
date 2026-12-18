import assert from 'node:assert/strict'
import test from 'node:test'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import version from '../checks/versions-2026-12-18.json' with { type: 'json' }
import raw from '../checks/archive/wage-4a63f55.json' with { type: 'json' }

test('一括比較は事例名が同じでも保存時の事実を使う。欠落・混在・改変は検証失敗とする', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'jp-law-compare-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  mkdirSync(join(directory, 'receipts'))
  const write = (file: string, value: unknown) =>
    writeFileSync(join(directory, file + '.json'), JSON.stringify(value))
  const run = () =>
    spawnSync(process.execPath, ['scripts/compare-release.ts', directory], { encoding: 'utf8' })
  const { example } = raw.record
  const single = {
    format: 'jp-law-site/v1',
    ...version.previous,
    examples: 1,
    exampleDigest: createHash('sha256')
      .update(example.id + ' ' + raw.sha256 + '\n')
      .digest('hex'),
  }
  write('version', single)
  write('examples', [example])
  const filename = 'receipts/' + example.id
  write(filename, raw)
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  const data = JSON.parse(result.stdout)
  assert.equal(data.compared, 1)
  assert.deepEqual(data.outcomes, version.outcomes)
  assert.deepEqual(data.changedInputs, ['wage-future'])
  for (const [file, original, changed] of [
    ['examples', [example], []],
    ['version', single, { ...single, exampleDigest: '0'.repeat(64) }],
    ['version', single, { ...single, engine: '1'.repeat(64) }],
    [filename, raw, { ...raw, sha256: '2'.repeat(64) }],
  ] as const) {
    write(file, changed)
    const invalid = run()
    assert.notEqual(invalid.status, 0)
    assert.equal(invalid.stdout, '')
    write(file, original)
  }
})
