import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import handout from '../checks/break-handout.json' with { type: 'json' }
import { version, bundleFiles } from './public-files.ts'
import { checkAll, receiptPath } from '../src/audit-public.ts'

const live = process.argv.includes('--online')
const json = process.argv.includes('--json')
const url = 'https://muratataturo.github.io/japan-law-as-code/'
const hash = (b: Buffer) => createHash('sha256').update(b).digest('hex')
async function get(path: string) {
  if (!live) return readFile('dist/' + path)
  for (let n = 0; ; n++) {
    try {
      const response = await fetch(url + path, {
        signal: AbortSignal.timeout(30000),
        redirect: 'error',
        cache: 'no-cache',
      })
      if (!response.ok) throw Error('HTTP ' + response.status + ' ' + path)
      const data = Buffer.from(await response.arrayBuffer())
      return data
    } catch (e) {
      if (n >= 2) throw e
      await delay(800 * (n + 1))
    }
  }
}
const files = []
const expectedFiles = bundleFiles()
const pdf = await readFile('public/' + handout.file)
if (hash(pdf) !== handout.sha256) throw Error('読み合わせ用 PDF のハッシュが検査記録と一致しません。')
expectedFiles.set(handout.file, pdf)
for (const [path, expected] of expectedFiles) {
  const sha256 = hash(expected)
  try {
    const actual = await get(path)
    files.push({ path, sha256, observed: hash(actual), ok: actual.equals(expected) })
  } catch {
    files.push({ path, sha256, observed: null, ok: false })
  }
}
const audit = await checkAll({
  engine: version.engine,
  read: async (e) => {
    const file = await get(receiptPath(e.id))
    return JSON.parse(file.toString('utf8'))
  },
})
const ok = audit.ok && files.every((x) => x.ok)
const source = live ? url : 'dist/'
if (json) console.log(JSON.stringify({ source, commit: version.commit, ok, files, audit }, null, 2))
else {
  console.log(source, ' 版 ' + version.commit)
  console.log(
    '配信データ ' +
      files.filter((x) => x.ok).length +
      ' / ' +
      files.length +
      ' 件、判定ログの再計算 ' +
      audit.matched +
      ' / ' +
      audit.total +
      ' 件',
  )
  for (const f of files.filter((x) => !x.ok))
    console.error(f.path, '取得値', f.observed ?? '取得失敗', '保存値', f.sha256)
  for (const row of audit.checks.filter((x) => x.result !== 'match')) console.error(row.id, row.result)
  console.log('全ログの SHA-256', audit.digest ?? '作成できません')
  if (!audit.ok) console.error('検証レポートの期待値', audit.expectedDigest)
  console.log(
    ok ? '公開データと判定ログが一致しました。' : '照合に失敗しました。配信と手元の版も確認してください。',
  )
}
if (!ok) process.exitCode = 1
