const digits = '〇一二三四五六七八九'
const magnitudes = new Map([
  ['千', 1000],
  ['百', 100],
  ['十', 10],
])

// Parse one section of at most four places. A second consecutive digit, a repeated
// magnitude or an inversion such as 十百 makes the entire token ambiguous.
function group(word: string) {
  let result = 0
  let last = 10000
  let digit = 0
  for (const c of word) {
    const value = digits.indexOf(c)
    if (value > 0) {
      if (digit) return
      digit = value
      continue
    }
    const place = magnitudes.get(c)
    if (!place || place >= last) return
    result += (digit || 1) * place
    last = place
    digit = 0
  }
  return result + digit
}

// Keep mixed or invalid expressions intact. In particular, do not turn the end
// of an ill-formed yen amount into another amount accepted by the normal parser.
function numberWord(word: string) {
  if (/[\d,]/.test(word)) return word
  if (word === '〇' || word === '零') return '0'
  const m = /^(?:([^万億]+)億)?(?:([^万億]+)万)?([^万億]+)?$/.exec(word)
  if (!m) return word
  let result = 0
  for (const [i, part] of m.slice(1).entries()) {
    if (part === undefined) continue
    const n = group(part)
    if (!n) return word
    result += n * [100000000, 10000, 1][i]
  }
  return String(result)
}

// For short numeric replies and known numeric fragments.
export function smallNumbers(text: string) {
  return text.replace(
    /[〇零一二三四五六七八九十百千万億\d]+(?:,[〇零一二三四五六七八九十百千万億\d]+)*/g,
    numberWord,
  )
}

// In full questions convert only words followed by an explicit unit. Keep place
// names (千葉県, 三重県), 一昨日 and legal terms such as 一般贈与財産 untouched.
export function quantityWords(text: string) {
  return text.replace(
    /[〇零一二三四五六七八九十百千万億\d]+(?:,[〇零一二三四五六七八九十百千万億\d]+)*(?=円|歳|人|個|回|分|時間|件|年|日|週間|(?:か|カ|ヶ|箇)月|パーセント|%|メートル|センチ|cm|m(?![a-z]))/g,
    numberWord,
  )
}
