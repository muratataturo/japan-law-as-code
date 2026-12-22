import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

test(
  'ブラウザー検査用のAPT設定は既定のAzure配布先だけを変更し、署名と対象版を保つ',
  { skip: process.platform === 'win32' },
  () => {
    const verify = readFileSync('.github/workflows/verify.yml', 'utf8')
    const browser = verify.split('\n  browser:\n')[1].split('\n  pages:\n')[0]
    const pattern = browser.match(/azure='([^']+)'/)![1]
    const substitution = browser.match(/sed -E -i "([^"]+)"/)![1].replace('$azure', () => pattern)
    const mirror = 'mirror+file:/etc/apt/browser-mirrors.txt'
    const a = 'http://azure.archive.ubuntu.com/ubuntu'
    const b = 'https://azure.archive.ubuntu.com/ubuntu/'
    const input = [
      'Types: deb',
      'URIs: ' + a,
      'Suites: resolute resolute-updates resolute-backports',
      'Components: main restricted universe multiverse',
      'Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg',
      '',
      'Types: deb',
      ' URIs:   ' + b + '  ',
      'Suites: resolute-security',
      'Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg',
      '',
      'URIs: https://security.ubuntu.com/ubuntu',
      'URIs: https://azure.archive.ubuntu.com/ubuntu-other',
      'URIs: https://archive.ubuntu.com/ubuntu',
      'URIs: ' + a + ' https://archive.ubuntu.com/ubuntu',
      '# URIs: ' + a,
      'URIs: http://azure-archive-ubuntu-com/ubuntu',
      '',
    ].join('\n')
    const transformed = spawnSync('sed', ['-E', substitution], { input, encoding: 'utf8' })
    assert.equal(transformed.status, 0, transformed.stderr)
    assert.equal(transformed.stdout, input.replace(a, mirror).replace(b, mirror))
    assert.match(browser, /https:\/\/archive\.ubuntu\.com\/ubuntu 1/)
    assert.match(browser, /https:\/\/azure\.archive\.ubuntu\.com\/ubuntu 2/)
    assert.match(browser, /npx playwright install --with-deps/)
    assert.match(browser, /apt-get install -y fonts-noto-cjk poppler-utils/)
    assert.ok(!/allow-unauthenticated|trusted=yes|AllowInsecure/i.test(browser))
  },
)

test(
  'GitHubの既存のミラー一覧を使う構成でも公式配布先を優先し、他の設定は触らない',
  { skip: process.platform === 'win32' },
  () => {
    const verify = readFileSync('.github/workflows/verify.yml', 'utf8')
    const setup = verify
      .split('      - name: Prefer the Ubuntu archive for browser dependencies')[1]
      .split('        run: |\n')[1]
      .split('\n      - run:')[0]
    const run = setup.replaceAll('/etc/apt/', './').replaceAll('sudo ', '')
    assert.doesNotMatch(run, /sudo|\/etc\/apt\//)
    const tmp = mkdtempSync(join(tmpdir(), 'browser-packages-'))
    const mirrors = join(tmp, 'apt-mirrors.txt')
    try {
      const azure = 'http://azure.archive.ubuntu.com/ubuntu/\tpriority:1\n'
      const custom = 'http://archive.ubuntu.com/ubuntu/\tpriority:2\n'
      const preferred =
        'https://archive.ubuntu.com/ubuntu\tpriority:1\nhttps://azure.archive.ubuntu.com/ubuntu\tpriority:2\n'
      for (const [before, after] of [
        [azure + custom, preferred],
        [preferred, preferred],
        [custom, custom],
        ['# ' + azure, '# ' + azure],
        [azure.replace('/ubuntu/', '/ubuntu-other/'), azure.replace('/ubuntu/', '/ubuntu-other/')],
      ]) {
        writeFileSync(mirrors, before)
        const result = spawnSync('bash', ['-c', run], { cwd: tmp, encoding: 'utf8' })
        assert.equal(result.status, 0, result.stderr)
        assert.equal(readFileSync(mirrors, 'utf8'), after)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  },
)
