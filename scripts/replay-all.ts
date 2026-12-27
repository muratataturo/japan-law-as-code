import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { parseArgs } from 'node:util'
import { version } from './public-files.ts'
import { consultId, engineId } from './engine-id.ts'
import { examples } from '../src/examples/index.ts'
import { journeys } from '../checks/compound-journeys.ts'
import { base, browserName, browseConsult, launchConsult } from './consult-browser.ts'
import { playCompound, playConsult } from './play-replay.ts'
import {
  assemble,
  batches,
  batchKey,
  compareRecords,
  persist,
  recover,
  writeOnce,
  type Batch,
  type Settings,
} from './replay-cache.ts'

const { values } = parseArgs({
  options: {
    online: { type: 'boolean' },
    compare: { type: 'boolean' },
    jobs: { type: 'string', default: '2' },
    resume: { type: 'string' },
    commit: { type: 'string' },
  },
})
assert.match(values.jobs, /^[1-4]$/, '--jobs は1～4です。')
if (values.resume !== undefined)
  assert.match(
    values.resume,
    /^full-[a-f0-9]{7}-[a-zA-Z0-9]{6}$/,
    '--resume には表示された実行IDを指定してください。',
  )
if (values.commit !== undefined) assert.match(values.commit, /^[0-9a-f]{40}$/)
const compare = !!(values.compare || values.online)
async function release() {
  const response = await fetch(base + 'data/version.json', {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(45000),
  })
  assert.equal(response.status, 200)
  const current = (await response.json()) as typeof version
  assert.match(current.commit, /^[0-9a-f]{40}$/)
  assert.deepEqual(
    current,
    { ...version, commit: values.commit ?? current.commit },
    'サイトの判定、条文、設例または指定の版と一致しません。',
  )
  return current.commit
}
function runner() {
  const hash = createHash('sha256')
  hash.update(JSON.stringify([process.version, process.platform, process.arch]))
  const paths = [
    'package-lock.json',
    ...['src', 'web', 'data', 'checks', 'scripts'].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .filter((file) => /\.(tsx?|css|jsonl?)$/.test(file))
        .map((file) => dir + '/' + file),
    ),
    ...(compare ? ['docs/consult-replay.json', 'docs/compound-replay.json'] : []),
  ]
  for (const file of paths.sort()) {
    const data = readFileSync(file)
    hash.update(JSON.stringify([file, data.length])).update(data)
  }
  return hash.digest('hex')
}
const commit = await release()
const groups = [batches('compound', journeys), batches('consult', examples)]
const all = groups.flat()
const source = runner()
mkdirSync('.local', { recursive: true })
const folder = values.resume
  ? join('.local', values.resume)
  : mkdtempSync('.local/full-' + commit.slice(0, 7) + '-')
const config = join(folder, 'settings.json')
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
const initial = await launchConsult()
const settings: Settings = {
  format: 'jp-law-replay-batches/v1',
  commit,
  base,
  engine: engineId,
  consult: consultId,
  browserName,
  browser: initial.version(),
  runner: source,
  compare,
}
console.log('実行ID', basename(folder), base, commit, browserName, settings.browser)
console.log('再開時は同じオプションに --resume=' + basename(folder) + ' を追加してください。')
try {
  if (values.resume)
    assert.deepEqual(read(config), settings, '再開元の環境、出典、実装または照合先と一致しません。')
  else writeOnce(config, settings)
  const queue = all.filter((batch) => !recover(folder, settings, batch))
  let completed = all.length - queue.length
  console.log(completed + '/' + all.length, '組を確認済み')
  const failures: Error[] = []
  async function worker(first = false) {
    const browser = first ? initial : await launchConsult()
    try {
      assert.equal(browser.version(), settings.browser)
      while (!failures.length) {
        const batch = queue.shift()
        if (!batch) break
        try {
          await replay(browser, batch)
          console.log(++completed + '/' + all.length, batchKey(batch), batch.ids.length)
        } catch (cause) {
          failures.push(new Error(batchKey(batch) + ' で停止。対象 ' + batch.ids.join('、'), { cause }))
        }
      }
    } finally {
      if (!first) await browser.close()
    }
  }
  async function replay(browser: typeof initial, batch: Batch) {
    const end = batch.start + batch.ids.length
    const result = await browseConsult<
      Awaited<ReturnType<typeof playConsult>> | Awaited<ReturnType<typeof playCompound>>
    >(
      null,
      async (run) => {
        assert.equal(run.commit, commit, '検査中にサイトの版が変わりました。')
        return batch.kind === 'compound'
          ? playCompound(run, journeys.slice(batch.start, end))
          : playConsult(run, examples.slice(batch.start, end))
      },
      browser,
    )
    persist(folder, settings, batch, result)
  }
  const jobs = Array.from({ length: Math.min(Number(values.jobs), queue.length) }, (_, i) => worker(i === 0))
  for (const result of await Promise.allSettled(jobs))
    if (result.status === 'rejected') failures.push(result.reason)
  if (failures.length)
    throw new AggregateError(failures, '途中の検査に失敗しました。全件の結果は未作成です。')
} finally {
  await initial.close()
}
assert.equal(await release(), commit, '検査中に配信版が変わりました。')
assert.equal(runner(), source, '検査中に手元のファイルが変わりました。')
const results = groups.map((group) => {
  const report = assemble(folder, settings, group)
  const name = group[0].kind + '-replay.json'
  if (compare) compareRecords(report, read(join('docs', name)))
  return { file: join(folder, name), report }
})
for (const { file, report } of results) {
  if (existsSync(file)) assert.deepEqual(read(file), report, '集約済みの結果と一致しません。')
  else writeOnce(file, report)
  console.log(
    file,
    report.rows.length,
    report.format === 'jp-law-consult-replay/v1' ? report.totals : report.summary,
  )
}
console.log(
  compare
    ? '全件の画面操作が検査記録と一致しました。'
    : '全件の画面操作を記録しました。過去の記録とは未照合です。',
)
