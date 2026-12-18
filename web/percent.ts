// The engine takes integer basis points. Join digits before converting so that
// binary floating-point multiplication can never round across a threshold.
export function parsePercent(input: string): number | string {
  const text = input.normalize('NFKC').trim()
  if (!text) return ''
  const match = /^(\d+)(?:\.(\d{0,2}))?\s*%?$/.exec(text)
  if (!match) return text
  const value = Number(match[1] + (match[2] ?? '').padEnd(2, '0'))
  return Number.isSafeInteger(value) ? value : text
}
export function printPercent(basis: number) {
  const whole = Math.floor(basis / 100)
  const tail = String(basis % 100)
    .padStart(2, '0')
    .replace(/0+$/, '')
  return String(whole) + (tail ? '.' + tail : '')
}
