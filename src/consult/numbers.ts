const digits = '〇一二三四五六七八九'
// Intentionally small grammar. Never split an unrecognized number into smaller valid fragments.
export function smallNumbers(s: string) {
  return s.replace(/[〇零一二三四五六七八九十百千万億\d]+/g, (word) => {
    const match = /^([一二三四五六七八九]?)十([一二三四五六七八九]?)$/.exec(word)
    if (match)
      return String(
        (match[1] ? digits.indexOf(match[1]) : 1) * 10 + (match[2] ? digits.indexOf(match[2]) : 0),
      )
    if (word === '零') return '0'
    if (word.length === 1 && digits.includes(word)) return String(digits.indexOf(word))
    return word
  })
}
