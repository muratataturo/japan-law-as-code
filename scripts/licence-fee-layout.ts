import { strict as assert } from 'node:assert'
import { find, render } from './law-text.ts'
import type { ElementNode } from './source-format.ts'
import { feeLayout, feeGroups, reductionGroups } from '../src/licence-fee-layout.ts'

// Read the source table before rendering removes blank cells. In the XML a
// heading can continue via either rowspan or empty cells with no top border.
export function checkFeeLayout(paragraph: ElementNode) {
  const tables = [...find(paragraph, 'Table')]
  assert.equal(tables.length, 1)
  const rows = [...find(tables[0], 'TableRow')].map((row) => [...find(row, 'TableColumn')])
  const width = (c: ElementNode) => Number(c.attr.colspan ?? 1)
  const value = (c: ElementNode) => render(c).trim()
  if (paragraph.attr.Num === '2' || paragraph.attr.Num === '3') {
    assert.deepEqual(rows[0].map(width), [1, 1, 1, 1])
    assert.deepEqual(rows.at(-1)?.map(width), [4])
    const groups = reductionGroups(
      render(tables[0])
        .split('\n')
        .slice(0, -1)
        .map((r) => r.split(' ｜ ')),
      paragraph.attr.Num,
    )
    assert.ok(groups)
    let at = 1
    for (const { name, rows: group } of groups)
      for (const row of group) {
        const columns = rows[at++]
        assert.equal(columns.length === 4 ? value(columns[0]) : '', group[0] === row ? name : '')
        assert.equal(row.category, value(columns.at(-3)!))
        assert.equal(row.cost, value(columns.at(-2)!))
        assert.equal(row.staff, value(columns.at(-1)!))
      }
    assert.equal(at, rows.length - 1)
    return
  }
  assert.deepEqual(rows[0].map(width), [1, 2, 1, 1])
  assert.deepEqual(rows.at(-1)?.map(width), [5])
  const source: number[][] = []
  for (const row of rows.slice(1, -1)) {
    const fields = row.slice(0, -2)
    assert.ok(row.slice(-2).every((cell) => width(cell) === 1 && value(cell)))
    if (fields.length >= 2) {
      const fee = fields.shift()!
      if (value(fee)) source.push([])
      else assert.equal(fee.attr.BorderTop, 'none')
    }
    const blocks = source.at(-1)!
    if (fields.length === 1 && width(fields[0]) === 2) blocks.push(value(fields[0]) ? 0 : -1)
    else if (fields.length === 2 && value(fields[0])) blocks.push(1)
    else {
      if (fields.length > 1) assert.equal(fields[0].attr.BorderTop, 'none')
      assert.ok(blocks.at(-1)! > 0)
      blocks[blocks.length - 1]++
    }
  }
  assert.deepEqual(source, feeLayout)
  const groups = feeGroups(
    render(tables[0])
      .split('\n')
      .slice(0, -1)
      .map((r) => r.split(' ｜ ')),
  )
  assert.ok(groups)
  let index = 1
  for (const { name, rows: group } of groups)
    for (const row of group) {
      const columns = rows[index++]
      assert.equal(row.cost, value(columns.at(-2)!))
      assert.equal(row.staff, value(columns.at(-1)!))
      if (group[0] === row) assert.equal(name, value(columns[0]))
      if (row.group) assert.equal(row.group, value(columns.at(-4)!))
      assert.equal(row.category ?? '', value(columns.at(-3)!))
    }
  assert.equal(index, rows.length - 1)
}
