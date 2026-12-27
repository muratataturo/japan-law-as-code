import assert from 'node:assert/strict'
import { checkPeriods, periodPage } from '../checks/pension-table.ts'

// Fetch the public schedule only. Never send a question or a person's facts.
const res = await fetch(periodPage.url, { redirect: 'error', signal: AbortSignal.timeout(25000) })
assert.ok(res.ok, periodPage.url + ' ' + res.status)
assert.match(res.headers.get('content-type') ?? '', /^text\/html/i)
const { receipts, months } = checkPeriods(new Uint8Array(await res.arrayBuffer()))
console.table(receipts)
console.log(
  '日本年金機構の期限表',
  receipts.length,
  '行、審査対象の所得年は免除・猶予',
  months.regular,
  'か月、学生納付特例',
  months.study,
  'か月で一致しました。',
)
