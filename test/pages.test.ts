import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test(
  'Pages の排他区間で main を確認し、遅れて完了した過去の版と API の失敗を公開しない',
  { skip: process.platform === 'win32' },
  () => {
    const pages = readFileSync('.github/workflows/verify.yml', 'utf8').split('\n  pages:\n')[1]
    assert.match(pages, /group: pages\s+cancel-in-progress: false\s+queue: max/)
    assert.match(pages, /if: steps\.revision\.outputs\.current == 'true'\s+uses: actions\/deploy-pages@/)
    assert.match(pages, /contents: read/)
    const body = pages.split('        run: |\n')[1].split('\n      - name:')[0]
    const dir = mkdtempSync(join(tmpdir(), 'pages-check-'))
    const output = join(dir, 'output')
    const current = 'a'.repeat(40)
    function check(head: string, code = 0) {
      writeFileSync(output, '')
      const result = spawnSync(
        'bash',
        [
          '-c',
          `gh() {
 [[ "$*" == 'api repos/user/project/git/ref/heads/main --jq .object.sha' ]] || return 2
 echo "$HEAD_REPLY"
 return "$REPLY_STATUS"
}
${body}`,
        ],
        {
          env: {
            GITHUB_SHA: current,
            GITHUB_REPOSITORY: 'user/project',
            GITHUB_OUTPUT: output,
            HEAD_REPLY: head,
            REPLY_STATUS: String(code),
          },
          encoding: 'utf8',
        },
      )
      return { ok: result.status === 0, value: readFileSync(output, 'utf8') }
    }
    try {
      assert.deepEqual(check(current), { ok: true, value: 'current=true\n' })
      assert.deepEqual(check('b'.repeat(40)), { ok: true, value: '' })
      for (const invalid of ['', current + '\nother', 'null', 'short'])
        assert.deepEqual(check(invalid), { ok: false, value: '' })
      assert.deepEqual(check(current, 1), { ok: false, value: '' })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  },
)
