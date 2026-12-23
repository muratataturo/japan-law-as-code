// 道路交通法施行令43条1項。本文では省略される空欄と、罫線なしで続く行を表示時に復元する。
// 外側は手数料の種別。各数値は区分の左側の行数。0 は区分を横に結合、-1 は区分が空欄。
// scripts/sources.ts で、法令データの結合属性と罫線から独立に読み出した構造を照合する。
export const feeLayout: readonly (readonly number[])[] = [
  [3, 3, 3, 2, 3, 3],
  [0, 0],
  [0, 0, 0, 0],
  [2, 0],
  [0, 0],
  [3, 0],
  [3, 3, 3],
  [0, 0],
  [-1],
  [-1],
  [-1],
  [-1],
  [0, 0, 0, 0],
  [-1],
  [0, 0, 0, 0],
  [-1],
  [0, 0, 0, 3, 2, 0, 0, 0, 0, 5, 4, 2, 2, 0, 0, 0],
  [-1],
]
type Row = { group?: string; span: number; category: string | undefined; cost: string; staff: string }
export function feeGroups(lines: string[][]) {
  if (lines[0]?.length !== 4) return
  let at = 1
  const groups: { name: string; rows: Row[] }[] = []
  for (const layout of feeLayout) {
    const rows: Row[] = []
    const name = lines[at]?.[0]
    if (!name) return
    for (const span of layout) {
      for (let pos = 0; pos < Math.max(1, span); pos++) {
        const cells = lines[at++]?.slice(rows.length ? 0 : 1)
        if (!cells) return
        const group = span > 0 && pos === 0 ? cells.shift() : undefined
        const category = span < 0 ? undefined : cells.shift()
        if (cells.length !== 2) return
        rows.push({ group, span, category, cost: cells[0], staff: cells[1] })
      }
    }
    groups.push({ name, rows })
  }
  if (at === lines.length) return groups
}
