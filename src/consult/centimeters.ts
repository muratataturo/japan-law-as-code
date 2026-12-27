// Avoid floating-point rounding at an inclusive distance threshold.
export function centimeters(value: string) {
  const s = value
    .toLowerCase()
    .replaceAll('センチメートル', 'cm')
    .replaceAll('センチ', 'cm')
    .replaceAll('メートル', 'm')
  const cm = /^(\d{1,6})(?:cm)?$/.exec(s)
  if (cm) return Number(cm[1])
  const m = /^(\d{1,4})(?:\.(\d{1,2}))?m(?:(\d{1,2})cm)?$/.exec(s)
  if (!m || (m[2] && m[3])) return
  return Number(m[1]) * 100 + Number(m[3] ?? (m[2] ?? '').padEnd(2, '0'))
}
