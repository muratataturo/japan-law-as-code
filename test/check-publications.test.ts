import assert from 'node:assert/strict'
import test from 'node:test'
import { checkPublications } from '../scripts/check-publications.ts'

test('途中で複数の発行元に接続できなくても、残りも照合して失敗をまとめる', async () => {
  const done: string[] = []
  let active = 0,
    peak = 0,
    saved = false
  const pages = Array.from({ length: 10 }, (_, i) => String(i))
  await assert.rejects(
    async () => {
      await checkPublications(
        pages,
        async (key) => {
          active++
          peak = Math.max(peak, active)
          try {
            await Promise.resolve()
            done.push(key)
            if (key === '2') throw new Error('HTTP 503')
            if (key === '0') throw new Error('Timeout')
            if (key === '9') throw new Error('末尾タグの形')
          } finally {
            active--
          }
        },
        (key) => '資料' + key,
      )
      saved = true
    },
    (err: unknown) => {
      assert.ok(err instanceof AggregateError)
      assert.match(err.message, /全10件のうち3件/)
      assert.deepEqual(
        err.errors.map((e) => e.message),
        ['資料0　Timeout', '資料2　HTTP 503', '資料9　末尾タグの形'],
      )
      assert.equal(err.errors[1].cause.message, 'HTTP 503')
      return true
    },
  )
  assert.deepEqual(done.sort(), pages)
  assert.equal(peak, 3)
  assert.equal(saved, false)
})
test('空、端数、同期エラーも扱い、重複して検査しない', async () => {
  const done: string[] = []
  for (const size of [0, 1, 3, 4, 5, 6]) {
    done.length = 0
    const pages = Array.from({ length: size }, (_, i) => String(i))
    await checkPublications(
      pages,
      async (key) => {
        done.push(key)
      },
      String,
    )
    assert.deepEqual(done, pages)
  }
  done.length = 0
  await assert.rejects(
    checkPublications(
      ['A', 'B', 'C', 'D'],
      (key) => {
        done.push(key)
        if (key === 'B') throw Error('書式違い')
        return Promise.resolve()
      },
      String,
    ),
    /B　書式違い/,
  )
  assert.deepEqual(done, ['A', 'B', 'C', 'D'])
})
