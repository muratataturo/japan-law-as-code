import { readFileSync } from 'node:fs'

export const proofLines: Record<string, number> = {}
for (const mod of ['JapanLaw', 'Salary', 'Family']) {
  const lines = readFileSync('proofs/' + mod + '.lean', 'utf8').split('\n')
  for (const [i, line] of lines.entries()) {
    const name = line.match(/^theorem (\w+)/)?.[1]
    if (!name) continue
    const key = mod + '.' + name
    if (key in proofLines) throw Error('Duplicate theorem name ' + key)
    proofLines[key] = i + 1
  }
}
