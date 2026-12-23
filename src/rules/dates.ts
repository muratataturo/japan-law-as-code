// Use UTC as a plain Gregorian calendar. These are Japanese civil dates, never UTC instants in a UI.
const iso = (d: Date) => d.toISOString().slice(0, 10)
export function dayAfter(date: string, offset = 1) {
  const d = new Date(date + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + offset)
  return iso(d)
}
export function weekday(date: string) {
  return new Date(date + 'T00:00:00Z').getUTCDay()
}
export const civilRange = (d: string) => d >= '1800-01-01' && d <= '2200-12-31'
// A period starting at midnight ends on the day before the corresponding date.
// Where that date does not exist, use the final day of the target month (Civil Code Art. 143).
export function lastDay(first: string, months: number) {
  const [year, month, day] = first.split('-').map(Number)
  const next = month - 1 + months
  const last = new Date(Date.UTC(year, next + 1, 0))
  if (day > last.getUTCDate()) return iso(last)
  return iso(new Date(Date.UTC(year, next, day - 1)))
}
export function displayDate(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return y + '年' + m + '月' + d + '日'
}

// Month-valued results use day 01 internally. The Japanese fiscal year ends on March 31.
export const month = (d: string) => d.slice(0, 7) + '-01'
export const afterMonth = (d: string, n = 1) => dayAfter(lastDay(month(d), n))
export const ym = (d: string) => d.slice(0, 4) + '年' + Number(d.slice(5, 7)) + '月'
export const fiscalEnd = (d: string) => Number(d.slice(0, 4)) + (d.slice(5) > '03-31' ? 1 : 0) + '-03-31'
