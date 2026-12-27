import { fieldError, type Facts, type Rule } from '../engine.ts'

export const rejobReplies: Record<string, Record<string, string[]>> = {
  'rejob.applicability': {
    standard: [
      'ほかの条件を満たす前提で試算',
      '他の条件は満たす前提',
      'ほかの要件は満たす',
      'ほかの条件は満たす',
      '他の条件は満たす',
      '他の要件は満たす',
      '要件は確認済み',
      '他は確認済み',
      '条件を満たす前提で金額',
      '条件を満たす前提で計算',
    ],
    rate: ['率だけ', '支給率', '支給率だけ', '支給率のみ', '給付率だけ', '割合だけ', '何割かだけ'],
    review: [
      '別の時期',
      '条件が不明',
      '条件は不明',
      '条件が分からない',
      '条件がわからない',
      '要件が不明',
      '起業',
      '開業',
      '延長給付',
      '65歳以上',
    ],
  },
}
export function rejobReply(key: string, s: string) {
  if (key === 'benefitDays')
    return s.replace(/^(?:所定(?:の?給付)?(?:日数)?|給付日数)(?:は|が|:)?/, '').replace(/日間$/, '日')
  if (key === 'daysLeft')
    return s
      .replace(/^(?:就職前日の?)?(?:支給残日数|残日数|残り日数|残り|あと|残)(?:は|が|:)?/, '')
      .replace(/日(?:分|間|残っている|残っています|残り)$/, '日')
  if (key === 'lossAge')
    return s
      .replace(/^(?:離職|退職)(?:時|したとき|した時|日)(?:の年齢)?(?:は|が|に|:)?/, '')
      .replace(/才$/, '歳')
  if (key === 'jobDaily') return s.replace(/^(?:基本手当の?)?日額(?:は|が|:)?/, '')
  return s
}
// Read only values with a local role. In particular, elapsed days cannot
// be subtracted from the entitlement to reconstruct the official balance.
const uncertain =
  /(?:約|およそ|たぶん|多分|だいたい)\d|前後|以上|以下|未満|(?:日|円|歳|才)(?:程度|ほど|位|くらい|ぐらい|だったか|かも|かどうか|はず|に変更)|比較|または|もしくは|[~〜～±−‐\-]\d|(?:日|円|歳|才)(?:間|分)?(?:から|ないし|と|か|や|、|\/|,|より)\d{1,4}(?:日|円|歳|才)(?!目)|[→⇒↔⇔]|じゃな|ではな|訂正|間違|修正|ではありません|[、,](?:いや|やっぱり)|同僚|友達|友人|家族[がのは]|[父母妻夫][はがの]|配偶者|子供|子ども|兄弟|姉妹|2人|二人|本人と|前回|以前|誤り|例示|例えば|取り消|撤回/
const unsupported =
  /(?:自営|起業|事業を始|開業|延長給付|訓練延長|高年齢求職者|特例一時金|短期雇用特例|日雇|受給資格決定前に内定|待期(?:期間)?中に(?:再)?就職|(?:離職|退職)時(?:に|は|が)?65歳以上)/
const keyValues: [string, RegExp][] = [
  [
    'benefitDays',
    /(?:所定(?:の?給付)?(?:日数)?|(?<!延長)(?<!残)給付日数)(?:は|が|:|=|で)?(\d{1,3})日(?!目|後|前|以|超)/g,
  ],
  [
    'daysLeft',
    /(?:支給残日数|残り?日数|残り|残|あと)(?:は|が|:|=)?(\d{1,3})日(?!目|後|前|以|超|までに|で満了|で退職|で就職|で再就職)|(?<![\d.,])(\d{1,3})日(?:分)?(?:残って[いる]|残り(?!\d)|残る|残った)/g,
  ],
  [
    'jobDaily',
    /(?:基本手当の?日額|(?:失業保険|失業手当)の?日額|(?:^|[!?。、,:;])日額)(?:は|が|:|=)?(\d{4}|\d,\d{3})円/g,
  ],
  [
    'lossAge',
    /(?:離職|退職)(?:時|したとき|した時|日)(?:の(?:満)?年齢|点)?(?:は|が|に|:|=)?満?(\d{1,3})[歳才]|(?<![\d.,])(\d{1,3})[歳才]で(?:離職|退職)/g,
  ],
]
function outsidePeriod(s: string) {
  // Only attach a year to a benefit or a re-employment date, never to
  // a different (e.g. income-tax) question or to the job loss itself.
  return s.split(/[。!?;]+/).some((part) => {
    if (!/再就職|基本手当日額|就職日/.test(part)) return false
    if (/昨年|去年|一昨年|改定前|平成\d+年/.test(part)) return true
    for (const m of part.matchAll(/(?:(\d{4})|令和(\d{1,2}))年(?:(\d{1,2})月)?(?!間)/g)) {
      const end = part.slice(m.index + m[0].length)
      if (/^(?:\d{1,2}日)?(?:に|の|で|末に)?(?:退職|離職|所得税|年収|住民税|給与|税金)/.test(end)) continue
      const year = m[1] ? Number(m[1]) : 2018 + Number(m[2])
      if (year !== 2026 || (m[3] && (Number(m[3]) < 8 || Number(m[3]) > 12))) return true
    }
    return false
  })
}
export function rejobInputs(rule: Rule, text: string) {
  const facts: Facts = {}
  const base = text.normalize('NFKC').trim()
  if (!base || base.length > 440 || /\d\s+\d/.test(base)) return facts
  const s = base.replace(/\s/g, '')
  if (unsupported.test(s) || outsidePeriod(s)) return { applicability: 'review' }
  // An above/below threshold in a separate driving question does not
  // express uncertainty about the number of payable days.
  const benefitText = s
    .split(/[。!?;]+/)
    .filter(
      (part) =>
        !(
          /外免切|外国免許切|知識確認|技能確認/.test(part) &&
          !/再就職|日額|所定|支給残|給付|残り|離職|退職|[円歳才]/.test(part)
        ),
    )
    .join('。')
  if (uncertain.test(benefitText)) return facts
  if (
    /(?:支給率|給付率|何割か|割合|率)(?:だけ|のみ)/.test(s) &&
    !/(?:金額|支給額|見込額|いくら|何円)/.test(s)
  )
    facts.applicability = 'rate'
  for (const [key, pattern] of keyValues) {
    if (
      key === 'daysLeft' &&
      /受給期間の?残り|受給期限|有給|有休|残りの休暇|待期(?:期間)?(?:の|は)?残り|給付制限(?:期間)?(?:の|は)?残り|残り(?:は|が)?\d+日で(?:終了|期限)|残業/.test(
        s,
      ) &&
      !/支給残日数/.test(s)
    )
      continue
    if (key === 'benefitDays' && /所定(?:の)?労働|所定(?:の)?出勤/.test(s) && !/所定給付/.test(s)) continue
    if (
      key === 'jobDaily' &&
      /賃金日額|給付基礎日額|給与日額|傷病手当|上限(?:額)?(?:が|は|の)?\d/.test(s) &&
      !/基本手当の?日額(?:は|が|=|:)?\d/.test(s)
    )
      continue
    const hits = [...s.matchAll(pattern)]
    if (hits.length !== 1) continue
    const value = Number((hits[0][1] ?? hits[0][2]).replace(',', ''))
    if (!fieldError(rule.fields[key], value)) facts[key] = value
  }
  if (facts.applicability === 'rate' && !(typeof facts.lossAge === 'number' && facts.lossAge >= 65)) {
    delete facts.lossAge
    delete facts.jobDaily
  }
  return facts
}
