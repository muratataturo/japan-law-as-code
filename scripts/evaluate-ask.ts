import { readFileSync } from 'node:fs'
import { evaluate, parseGoldLines } from '../checks/external/score.ts'
import { rules } from '../src/registry.ts'
import { salary } from '../src/consult/salary/model.ts'
const args = process.argv.slice(2)
if (args.length !== 1)
  throw Error('質問ファイルを1つ指定してください。標準入力は - 、テーマ一覧は --topics です。')
if (args[0] === '--topics') {
  console.log(
    JSON.stringify(
      [...rules, salary].map(({ id, name, scope }) => ({ id, name, scope })),
      null,
      2,
    ),
  )
} else {
  const rows = parseGoldLines(readFileSync(args[0] === '-' ? 0 : args[0], 'utf8'))
  console.log(JSON.stringify(evaluate(rows), null, 2))
}
