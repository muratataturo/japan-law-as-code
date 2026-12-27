// Recognise a sequence of several requested outcomes with a common salary.
// The second tax in "所得税と住民税の申告" qualifies the return. Only an
// explicit figure request or a new list item requests monetary estimates.
// A company name and a worker's occupation can differ by one kana or kanji.
export const employerAmount =
  /(?:年収|年俸|年間売上|売上高?|給与収入)[はが:]*[0-9,.零〇一二三四五六七八九十百千万円億]+の(?:会社(?!員)|職場|勤め先|法人|勤務先)/
const gross =
  /(?:年収|年俸|年間の?給与|給与収入|年間支給額)(?:が|は|の|:|額面|で)?[零一二三四五六七八九十百千万億〇\d]/
const taxes =
  /(?:所得税(?:[、,・とや]|および|及び)(?:個人)?住民税|(?:個人)?住民税(?:[、,・とや]|および|及び)所得税)/
const monetary =
  /^(?:各々|それぞれ)?(?:の|は|を|も|が|、|,)?(?:各々の|それぞれの|それぞれ|両方の)?(?:金額|額|内訳|明細|税額|手取り|負担額|いくら|何円|試算|計算して|総額|合計|年額)/
const enumeration =
  /^(?:[、,・]|と[、,])(?:それぞれの?|各々の?)?(?:確定申告(?:も|を)?(?:知りたい|教えて|お願い)|(?:確定)?申告(?:の?要否|の?必要性|が必要|は必要|の?義務)|年末調整|手取り|各税(?:額)?)(?!の?(?:書き方|手続|方法|時期|期限|窓口|申告書))/
const separate =
  /別件|別の質問|妻の|夫の|他の人|家族の|親の|扶養|退職金|分離課税|配当|不動産|会社の売上|非居住者|年金収入|法人|事業所得|個人事業|フリーランス|贈与|相続|年収がな|非課税世帯/
const needs = /^(?:の|は|が|も)?(?:要否|必要(?:性|か|なの|です)?|不要か|いるか|義務|要るか|すべきか)/
const separator = /^(?:[、,・とや。!?]|それと|それから|また|と、|あと)+/
const excluded =
  /課税所得|所得控除後|手取りから逆算|だけでいい|試算は不要|税額は不要|申告(?:のこと)?(?:は|を)?(?:除いて|いらない|不要[。!]|ではなく|についてではなく)|税額は聞いてい|所得税は除|住民税は除|税の違い|計算方法|訂正|還付申告|所得税率/

export function taxList(q: string) {
  if (
    !gross.test(q) ||
    !/(?:申告|納付先|課税先|課税地|年末調整)/.test(q) ||
    separate.test(q) ||
    excluded.test(q)
  )
    return
  const pair = taxes.exec(q)
  const tail = pair ? q.slice(pair.index + pair[0].length) : ''
  const pairAmount = !!pair && (monetary.test(tail) || enumeration.test(tail))
  const amount =
    pairAmount ||
    /(?:給与の|各種の|それぞれの|各)(?:税額|税金)(?:の内訳)?(?:と|、|や|[・,])|税金と手取り[。!?]|手取り(?:の試算)?[と、,や・]|税金の内訳[と、,や・]/.test(
      q,
    )
  if (!amount) return
  let national = false
  let municipal = false
  for (const m of q.matchAll(
    /(?:所得税の?|住民税の?|確定)?申告(?!書|先|方法|期限|時期|の(?:書き方|期限|方法|手続|仕方|相談)|(?:を)?済|(?:を)?した)/g,
  )) {
    const before = q.slice(0, m.index)
    const after = q.slice(m.index + m[0].length)
    if (!/[、,・とや。!?]$|(?:それぞれ|各々)の?$|それと$/.test(before)) continue
    if (
      !needs.test(after) &&
      !(m[0] === '確定申告' && /^(?:も|を)?(?:知りたい|教えて|お願い)/.test(after)) &&
      !(
        separator.test(after) &&
        /^(?:確定申告|住民税の?申告|所得税の?申告|年末調整|手取り|納付先|普通徴収|給与天引き|ふるさと納税)/.test(
          after.replace(separator, ''),
        )
      )
    )
      continue
    if (m[0].startsWith('住民税')) municipal = true
    else national = true
    if (
      m[0] === '申告' &&
      pairAmount &&
      (/^(?:[、,・]|と[、,])(?:それぞれの?|各々の?)?申告/.test(tail) || /(?:それぞれ|各々)の?$/.test(before))
    )
      municipal = true
  }
  const nationalOnly =
    pairAmount &&
    national &&
    !municipal &&
    !/(?:住民税|民税)(?:の|も|は|の方も|についても)?申告|市役所|自治体|両方の申告|住民税は別に|役所にも|配当所得/.test(
      q,
    )
  return { national, municipal, nationalOnly }
}
