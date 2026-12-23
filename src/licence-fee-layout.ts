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

// 同条2項・3項は、3列目の空欄が先頭の区分と混ざらないように復元する。
// 空欄を0円と読み替えず空欄のまま示す。
export function reductionGroups(lines: string[][], paragraph: '2' | '3') {
  if (lines[0]?.length !== 4) return
  const groups: { name: string; rows: Row[] }[] = []
  let at = 1
  for (const count of [4, 4, 3, 3, 3, paragraph === '2' ? 4 : 3, 1]) {
    const name = lines[at]?.[0]
    if (!name) return
    const rows: Row[] = []
    for (let i = 0; i < count; i++) {
      const line = lines[at++]?.slice(i ? 0 : 1)
      if (!line || (line.length !== 2 && line.length !== 3)) return
      rows.push({ category: line[0], span: 1, cost: line.length === 3 ? line[1] : '', staff: line.at(-1)! })
    }
    groups.push({ name, rows })
  }
  if (at === lines.length) return groups
}
