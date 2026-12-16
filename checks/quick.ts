// Independently transcribed NTA quick tables. Units are yen, percentage, yen.
// See NTA Tax Answers 2260, 4408 and 4155. These deductions do not appear in the engine.
type Table = [number, number, number][]
export const quickTables: Record<'income' | 'general' | 'preferred' | 'estate', Table> = {
  income: [
    [1949000, 5, 0],
    [3299000, 10, 97500],
    [6949000, 20, 427500],
    [8999000, 23, 636000],
    [17999000, 33, 1536000],
    [39999000, 40, 2796000],
    [Infinity, 45, 4796000],
  ],
  general: [
    [2000000, 10, 0],
    [3000000, 15, 100000],
    [4000000, 20, 250000],
    [6000000, 30, 650000],
    [10000000, 40, 1250000],
    [15000000, 45, 1750000],
    [30000000, 50, 2500000],
    [Infinity, 55, 4000000],
  ],
  preferred: [
    [2000000, 10, 0],
    [4000000, 15, 100000],
    [6000000, 20, 300000],
    [10000000, 30, 900000],
    [15000000, 40, 1900000],
    [30000000, 45, 2650000],
    [45000000, 50, 4150000],
    [Infinity, 55, 6400000],
  ],
  estate: [
    [10000000, 10, 0],
    [30000000, 15, 500000],
    [50000000, 20, 2000000],
    [100000000, 30, 7000000],
    [200000000, 40, 17000000],
    [300000000, 45, 27000000],
    [600000000, 50, 42000000],
    [Infinity, 55, 72000000],
  ],
}
export function quick(key: keyof typeof quickTables, base: number) {
  const [, rate, offset] = quickTables[key].find(([upper]) => base <= upper)!
  return (base * rate) / 100 - offset
}
