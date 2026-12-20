export function kanjiNumber(s: string) {
  if (
    !/^(?=.+)(?:[一二三四五六七八九]?千)?(?:[一二三四五六七八九]?百)?(?:[一二三四五六七八九]?十)?[一二三四五六七八九]?$/.test(
      s,
    )
  )
    return s
  let value = 0,
    digit = 0
  for (const n of s) {
    const multiplier = ({ 千: 1000, 百: 100, 十: 10 } as Record<string, number>)[n]
    if (multiplier) {
      value += (digit || 1) * multiplier
      digit = 0
    } else digit = '〇一二三四五六七八九'.indexOf(n)
  }
  return String(value + digit)
}
