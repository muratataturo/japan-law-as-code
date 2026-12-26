import { fieldError, type Facts, type Rule } from '../engine.ts'
import { quantityWords } from './numbers.ts'
import { yenAmount } from './plan/salary-input.ts'

export const basicReplies: Record<string, Record<string, string[]>> = {
  'jobdaily.basis': {
    daily: [
      '賃金日額',
      '賃金日額が分かる',
      '賃金日額がわかる',
      '賃金日額から',
      '受給資格者証の14欄',
      '14欄',
      '14欄の金額',
    ],
    month: [
      '同額',
      'はい、6か月とも同じ月給',
      '毎月同じ',
      '月給は同じ',
      '月給が同じ',
      '同じ月給',
      '6ヶ月とも同じ',
      '6か月とも同じ',
      '6か月同額',
      '月給が一定',
      '月給で毎月同じ',
    ],
    six: [
      '月給制で6か月分',
      '月によって違うので合計額を使う',
      '月給制の合計',
      '月給制で合計',
      '月給制で総額',
      '月給制で毎月違う',
      '月給制で変動',
      '月給の総額',
      '月給の合計',
    ],
    time: [
      '時給のみ',
      '時給だけ',
      '日給だけ',
      '日給のみ',
      '時間給のみ',
      '日給制のみ',
      '時給制のみ',
      '出来高のみ',
    ],
    mixed: ['月給と時給', '月給と日給', '固定給と時給', '固定給と日給', '混合給', 'どちらもある'],
    short: ['短時間労働者', '短時間労働者に該当', '短時間労働者です'],
    review: [
      '別の時期',
      '賃金形態の変更あり',
      '条件が不明',
      '休職あり',
      'わからない',
      '不明',
      'わかりません',
      '分かりません',
      '6か月に満たない',
    ],
  },
}
export function basicReply(key: string, s: string) {
  if (key === 'basicAge')
    return s
      .replace(/^(?:離職|退職)(?:時|したとき|した時|日)(?:の年齢)?(?:は|が|に|:)?満?/, '')
      .replace(/才$/, '歳')
  if (key === 'statedWage')
    return s.replace(/^(?:離職時の?)?(?:賃金日額|(?:受給資格者証の?)?14欄)(?:は|が|:)?/, '')
  if (key === 'monthlyWage') return s.replace(/^(?:月給|額面月給|対象月給)(?:は|が|:)?/, '')
  if (key === 'fixedWages') return s.replace(/^(?:うち)?(?:月給|固定給)(?:部分|分)?(?:は|が|:)?/, '')
  if (key === 'sixWages')
    return s.replace(/^(?:6[ヶかカ箇]月分?の?)?(?:賃金)?(?:総額|合計|計)(?:は|が|:)?/, '')
  if (key === 'basisDays')
    return s
      .replace(/^(?:合計)?(?:賃金支払基礎日数|労働日数|基礎日数)(?:は|が|:)?/, '')
      .replace(/日間$/, '日')
  return s
}

const vague =
  /(?:約|たぶん|多分|だいたい|およそ|ほぼ|最低|最高)\d|前後|[~〜±−‐\-]\d|(?:円|歳|才|日|万)(?:未満|以下|超|以上|程度|ほど|くらい|ぐらい|だったか|かも|かどうか|ではない|に訂正|のはず)|(?:円|万)(?:から|ないし|や|か|と|または|,|、|\/)\d{1,9}(?:万円?|円)|(?:歳|才)(?:から|ないし|や|か|と|または|,|、|\/)\d{1,3}(?:歳|才)|日(?:から|ないし|や|か|と|または|,|、|\/)\d{1,3}日|比較|どちらか|または|もしくは|じゃな|ではな|間違|訂正|修正|[↔⇒→⇔]|同僚|友達|友人|家族[がのは]|[父母妻夫][はがの]|配偶者|子供|子ども|兄弟|姉妹|2人分|二人分|別の人|前回|最初は|例え[ば]|誤り|取消/
const review =
  /休職中|休職期間|休職が|産休を挟|複数の離職票|離職票が[2-9]枚|離職票が複数|日雇|短期雇用特例|賃金形態(?:を|が|の)?(?:変更|変[わえ])|(?:時給|日給|月給)(?:制)?から(?:時給|日給|月給)(?:制)?(?:に|へ)|(?:[1-5][ヶかカ箇]月(?:のみ|しか|だけ)|6[ヶかカ箇]月(?:未満|に満た))/
const six = String.raw`(?:6[ヶかカ箇]月|半年)(?:間|分)?`
const money = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:万(?:\d千(?:\d百)?|\d{1,4})?|千(?:\d百)?)?(?:円)?`
const join = String.raw`(?:は|が|で|:|=|の|税込|額面){0,3}`
const totalLabels = String.raw`(?:${six}(?:の|で|間)?(?:対象)?(?:給与|月給|給料|賃金)(?:の)?(?:総額|合計|計|総支給額)?|(?:給与|月給|給料|賃金)(?:の)?${six}の?(?:合計|総額|計)|${six}の?(?:総額|合計|計)|賃金総額)`
function outsideWindow(q: string) {
  for (const part of q.split(/[。!?;]+/)) {
    if (!/失業|基本手当|給付額|賃金日額|高年齢求職者|日額|適用|の表|改定/.test(part)) continue
    if (/去年|昨年|一昨年|改定前|平成\d+年/.test(part)) return true
    for (const r of part.matchAll(/(?:(\d{4})|令和(\d{1,2}))年(?:(\d{1,2})月)?(?!間)/g)) {
      if (
        /^(?:\d{1,2}日)?(?:に|の|で|末に)?(?:離職|退職|年収|所得税|税金|住民税|給与)/.test(
          part.slice(r.index + r[0].length),
        )
      )
        continue
      if (
        (r[1] ? Number(r[1]) : 2018 + Number(r[2])) !== 2026 ||
        (r[3] && (Number(r[3]) < 8 || Number(r[3]) > 12))
      )
        return true
    }
  }
  return false
}
export function basicInputs(rule: Rule, text: string) {
  const f: Facts = {}
  const t = text.normalize('NFKC').trim()
  if (!t || /\d\s+\d/.test(t)) return f
  const s = quantityWords(t.replace(/\s/g, ''))
  if (review.test(s) || outsideWindow(s)) return { basis: 'review' }
  if (vague.test(s)) return f
  const age = [
    ...s.matchAll(
      /(?:離職|退職)(?:時点?|日|したとき|した時)(?:の(?:満)?年齢)?(?:に|が|は|:|=)?満?(\d{1,3})[歳才]|(?<![.,\d])(\d{1,3})[歳才](?:で|の時に|のときに)(?:離職|退職|会社を辞め)(?!時|日|したとき|した時)/g,
    ),
  ]
  if (age.length === 1) {
    const value = Number(age[0][1] ?? age[0][2])
    if (!fieldError(rule.fields.basicAge, value)) f.basicAge = value
  }
  if (
    /手取|手もと|差引|振込額|振り込まれた額|純収入|税引|控除後|残業代を除|ボーナス込|賞与込|再就職先の|転職後の|再就職後|今の月給|パートナー|別の会社|副業|副収入|日給換算|限度額(?:は|が)?\d/.test(
      s,
    )
  )
    return f
  function read(key: string, label: string) {
    const pattern = new RegExp(
      label +
        join +
        '(' +
        money +
        String.raw`)(?![\d.〇一二三四五六七八九万千百十億]|,\d{3}|時間|日|か月|ヶ月|歳|人|%|割|ドル)`,
      'g',
    )
    const found = [...s.matchAll(pattern)]
    if (found.length !== 1) return
    const value = yenAmount(found[0][1])
    if (value === undefined || fieldError(rule.fields[key], value)) return
    if (!/円|万|千/.test(found[0][1]) && value < 1000) return
    return value
  }
  const stated = read('statedWage', '(?:(?<!休業開始時)(?<!育児休業開始時)賃金日額|受給資格者証(?:の)?14欄)')
  const total = read('sixWages', totalLabels)
  const month = read('monthlyWage', '(?:月給|月額賃金|賃金月額|月収)')
  if (stated !== undefined) {
    if (!/育休|休業|介護休業|給付基礎日額|賃金日額の上限|賃金日額の下限/.test(s)) {
      f.statedWage = stated
      f.basis = 'daily'
    }
    return f
  }
  if (total !== undefined && new RegExp(six).test(s)) {
    f.sixWages = total
    const fixed = read('fixedWages', '(?:(?:うち)?(?:月給|固定給)(?:部分|分))')
    const days = [
      ...s.matchAll(
        /(?:賃金支払基礎日数|基礎日数|合計労働日数|労働日数|労働日)(?:は|が|:|=|計|合計){0,2}(\d{2,3})日(?!目|分|後|前)/g,
      ),
    ]
    const d = days.length === 1 ? Number(days[0][1]) : undefined
    if (fixed !== undefined) f.fixedWages = fixed
    if (d !== undefined && !fieldError(rule.fields.basisDays, d)) f.basisDays = d
    if (/短時間労働者に該当(?!しな|しま[せ]|するか|するのか)|短時間労働者です(?!か)/.test(s))
      f.basis = 'short'
    else if (/月給制/.test(s) && !/時給|日給|時間給|出来高|固定給部分|月給部分/.test(s)) f.basis = 'six'
    else if (
      /(?:通常の労働者|フルタイム|短時間労働者に該当しない|短時間労働者でない)/.test(s) &&
      /日給|時給|時間給|出来高/.test(s)
    ) {
      if (fixed !== undefined || /月給と(?:日給|時給)|(?:日給|時給)と月給/.test(s)) f.basis = 'mixed'
      else if (/(?:日給|時給|時間給|出来高)(?:制|払い)?(?:のみ|だけ)/.test(s)) f.basis = 'time'
    }
    if (f.basis) for (const k of rule.inactive?.(f) ?? []) delete f[k]
    return f
  }
  if (
    month !== undefined &&
    !/日給|時給|混合給|月給分|固定給|月給部分|6[ヶかカ箇]月(?:間|分)?の?月給(?:合計|総額)/.test(s)
  ) {
    f.monthlyWage = month
    if (
      new RegExp(six + '(?:とも|すべて|ずっと|同じ|同額|一定|は毎月|毎月)').test(s) &&
      !/変動|不定|変わる|違う/.test(s)
    )
      f.basis = 'month'
  }
  return f
}
