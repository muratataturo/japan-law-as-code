// Only these fields can be offered for explicit reuse. Same spelling alone (applicability,
// taxable, kind, period, months, rate, ...) never means the same thing.
const shared: [string, string, string[], string][] = [
  ['voluntary', 'nhi', ['retired'], '同じ人の同じ退職日で、退職後の選択肢を別々に検討する場合'],
  ['seniorcover', 'carecover', ['age'], '同じ人の同じ時点の年齢を確認する場合'],
  ['appeal', 'suit', ['made', 'learned'], '同じ処分について確認する場合'],
  [
    'inheritance',
    'estate',
    ['spouse', 'children', 'grandchildren', 'ancestors', 'full', 'half'],
    '相続人の範囲と人数が同じ場合',
  ],
  ['interest', 'damages', ['principal'], '同じ貸付の元本を比べる場合'],
  ['pensionbase', 'pensionwork', ['age', 'qualified'], '同じ人の同じ年金記録で、受給資格期間が共通する場合'],
  ['adult', 'election', ['born'], '同じ人について確認する場合'],
  ['quorum', 'repass', ['seats', 'present'], '同じ衆議院の会議について確認する場合'],
]

export function sharing(from: string, dest: string) {
  const deathDates = ['renounce', 'lastreturn', 'estatefile', 'landheir']
  if (from !== dest && deathDates.includes(from) && deathDates.includes(dest))
    return {
      kind: 'answer' as const,
      keys: ['known'],
      condition: '同じ相続で、同じ相続人が自分に相続が始まったと知った日を使う場合',
    }
  if (from === 'leave' && dest === 'designation') {
    return {
      kind: 'result' as const,
      keys: ['grant'],
      condition: '同じ基準日に新たに付与された日数を使う場合',
    }
  }
  const mapping = shared.find(([a, b]) => (a === from && b === dest) || (b === from && a === dest))
  if (mapping) return { kind: 'answer' as const, keys: mapping[2], condition: mapping[3] }
}
