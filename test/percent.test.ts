import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parsePercent, printPercent } from '../src/consult/percent.ts'
test('0から1000%までの全入力値が整数の0.01%単位と往復できる', () => {
  for (let n = 0; n <= 100000; n++) assert.equal(parsePercent(printPercent(n)), n)
  for (const [text, bp] of [
    ['１４．６％', 1460],
    [' 14.60 % ', 1460],
    ['0.07', 7],
    ['１．１５', 115],
    ['01.30', 130],
    ['16', 1600],
    ['0.01', 1],
    ['0', 0],
    ['2.', 200],
  ] as const)
    assert.equal(parsePercent(text), bp)
  for (const s of [
    '',
    ' ',
    '-1',
    '1,500',
    '1,3',
    '1e2',
    '14.601',
    '0.001%',
    '14.6%%',
    '1 4.6%',
    'NaN',
    '19ポイント',
    '9007199254740992',
  ])
    assert.equal(typeof parsePercent(s), 'string')
})
