// Use a benefit name and an amount goal together. Salary, the application
// deadline and the later retention benefit are independent questions.
const grant = /再就職手当(?:金)?/
const amount =
  /金額|いくら|幾ら|なんぼ|何円|何割|何%|何パーセント|どのくらい|どれくらい|計算|試算|見積|概算|支給率|給付率|支給額|見込(?:み)?額|受取額|いくら貰/
const unrelated =
  /翻訳|英訳|英語で|小説|架空|の一覧表|システム開発|求人広告|用語集|テスト用|統計|外国の|海外の|ドイツの|米国の/
const deny =
  /(?:再就職手当(?:金)?(?:の(?:金額|計算|試算))?(?:は|を|の)?(?:ではなく|不要|いらない|除い|聞いていない|関係ない|計算しない|試算しない|申請しない|受け取らない))|(?:求め|計算して|知り)たいのは再就職手当ではない/
const other =
  /失業(?:手当|給付|保険)(?!の?日額)|基本手当(?!の?日額)|年収|所得税|住民税|税金|給与|年金|健康保険|就業促進定着手当|常用就職支度手当|就職支度金|退職金|育児|休業|年末調整|残業|贈与|定着手当|免許|手取り/
const file =
  /期限|提出|申請(?:書|先|日|時期|方法|手続|期間|後)|支払日|振込|振り込|入金|必要書類|申告|日付|不正受給|返還|取り消|時効/
const notBonus =
  /不正受給|過払|過誤払|返還|追徴|取り消|取消|返金|返済|いつ振込|申請できるまで|支給まで|支給されるまで|支給されるのに|受け取るまで|審査.{0,3}(?:期間|日数)|の手続をするつもりはない/
const retention = '就業促進定着手当'
export const bonusCap =
  /日額(?:の|に|には)?上限|上限(?:額)?(?:の|と|になる)?日額|再就職手当の(?:基本手当日額の)?上限/
export const bonusBalance =
  /(?:支給)?残(?:り|りの)?日数(?:は|が|を|の|って)?(?:どの|どう|数え|求め|計算|調べ|判り|確認|見方|何日|算出|定義|とは|どこ|わかり|いつ)|残り(?:は|が|を)?何日(?:必要|から|以上|あれば|残れ)|最低何日(?:残|必)/
export const bonusDeposit =
  /振り?込|入金|着金|支給日|支払日|支給決定(?:日|から|後|まで)|いつ支給|支給(?:される(?:のは|まで|時期|日)|まで|はいつ)|審査に|入ってくる|口座に|いつ入る/
const amountFocus =
  /(?:いくら|幾ら|何円|なんぼ|見積|何割|何%|何パーセント|(?:支給|給付)率|受取額|支給額|金額|見込(?:み)?額|額|計算|試算|概算)/
const context = /待期|給付制限|離職時|再就職日|所定(?:給付日数|\d+日)|残日数|支給残|残り\d+日|基本手当日額/
export function rejobRequest(input: string) {
  if (!input.includes('再就職手当') || input.length > 420) return
  const q = input.normalize('NFKC').replace(/\s/g, '')
  if (unrelated.test(q) || deny.test(q)) return
  for (const part of q.split(/[。?!;]+/)) {
    const found = grant.exec(part)
    if (!found) continue
    const after = part.slice(found.index + found[0].length)
    const before = part.slice(0, found.index)
    if (notBonus.test(part) || /就業促進定着手当.{0,12}(?:もらった後|もらう前|受給後)/.test(part)) continue
    const pair = /(?:再就職手当[とや、・]就業促進定着手当|就業促進定着手当[とや、・]再就職手当)/.test(part)
    if (
      /^[とや・、](?:失業(?:保険|手当|給付)|基本手当)(?:の|を|は|って|が|も|それぞれ){0,2}(?:いくら|何円|金額|支給額|額|計算|試算)/.test(
        after,
      )
    )
      return found[0]
    if (pair && /(?:の|それぞれ|両方の)(?:いくら|何円|金額|支給額|額|計算|試算)/.test(part)) return found[0]
    if (
      (bonusCap.test(part) || bonusBalance.test(part)) &&
      !/(?:と|や|、|とその|と実際の)(?:支給額|金額|いくら|支給率|試算|計算)|(?:金額|支給率|支給額|試算)(?:と|や|、)/.test(
        part,
      )
    )
      continue
    if (
      !after.includes(retention) &&
      /(?:書類|期限|申請方法|申請先|いつ|条件|要件|期間|入金日|日額上限|提出先|手続き?)\s*(?:と|や|も|、|・|とその)(?:支給率|金額|支給額|試算|いくら|何割)/.test(
        after,
      )
    )
      return found[0]
    // Recognize a goal tied directly to this noun even in a long compound.
    if (
      /^(?:の|も|は|が|を|って|だと|なら|について|だいたい|約|に関して|っていうのは|それぞれ|どちらも){0,3}(?:いくら|幾ら|何円|なんぼ|見積|何割|何%|何パーセント|支給率|給付率|率|受取額|支給額|金額|見込(?:み)?額|額|計算|試算|概算)/.test(
        after,
      ) ||
      /(?:いくらもらえるか|いくらになるか|計算してほしい)(?:のは)?$/.test(before)
    )
      return found[0]
    if (
      /(?:辞め|やめ|退職(?!時|した時|したとき|日の年齢)|廃業|再び失業|もらった後|貰った後|受給後|受け取った後|もらってから|と同時に|併給|両方)/.test(
        after,
      )
    )
      continue
    if (
      !file.test(after) &&
      !bonusDeposit.test(after) &&
      !other.test(after) &&
      amount.test(after) &&
      !/基本手当日額(?:が|は|って)?いくら/.test(after)
    )
      return found[0]
    if (other.test(after) || file.test(after) || bonusDeposit.test(after)) continue
    if (
      context.test(q) &&
      /^(?:は|を|も|の|って|なら|について|が)?(?:知りたい|教えて|ほしい|もらえる|貰える|出る|欲しい|もらえますか)?$/.test(
        after,
      )
    )
      return found[0]
    if (!other.test(part) && !file.test(part) && amountFocus.test(before) && !/日数|申請/.test(part))
      return found[0]
  }
}
export function alsoBenefitDays(q: string) {
  return /(?:所定)?給付日数(?:は|が|を|も|って|の)?(?:教え|何日|知り|確認|計算|判定|どの|どれ|いくら|と|や|[?？])|(?:所定)?給付日数[、,](?!\d)|(?:失業(?:保険|給付|手当)|基本手当)(?:は|の|を|も)?何日|再就職手当(?:の(?:額|金額))?[とや](?:基本手当の)?(?:所定)?給付日数(?![はが:：]?\d)/.test(
    q,
  )
}
export function rejobTax(q: string) {
  return /再就職手当(?:金)?(?:に|は|を|って|をもらったら|を受け取ったら|の|には|にも|に対して)?(?:所得税|住民税|税金|課税|非課税|確定申告)/.test(
    q,
  )
}
