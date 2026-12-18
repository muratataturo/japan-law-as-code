import { spawnSync } from 'node:child_process'

// npm forwards extra arguments only to the last command of an && chain.
// Apply the requested mode to each collection, and report all failures.
const flags = process.argv.slice(2)
if (flags.some((f) => !['--strict', '--content', '--online'].includes(f)))
  throw Error('確認方法は --online、--content、--strict を指定してください。')
for (const [name, args] of [
  ['ルールと事例', []],
  ['給与試算の資料', ['--salary']],
  ['再確認した資料と贈与の案内', ['--review']],
] as const) {
  console.log(name)
  const result = spawnSync(process.execPath, ['scripts/references.ts', ...args, ...flags], {
    stdio: 'inherit',
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exitCode = 1
}
