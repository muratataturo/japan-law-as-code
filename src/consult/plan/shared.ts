// Clauses like "課税所得400万円と贈与200万円の税金" share a predicate.
// Detect the two subjects independently. Never infer a gift category or add
// two amounts just because they occur together.
const amount = String.raw`[0-9〇零一二三四五六七八九十百千][0-9,〇零一二三四五六七八九十百千万億]*(?:円|万|億)`
const gift = new RegExp(
  '(?:生前)?贈与(?:額|財産)?(?:が|は|:)?' + amount + '|' + amount + '(?:の贈与|を贈与された)',
)
const base = new RegExp('(?<!非)(?:課税所得|年収|年俸|給与(?:収入|年収)?)(?:が|は|:)?' + amount)
export function giftWithIncome(s: string) {
  if (
    !base.test(s) ||
    /相続時精算|申告書|納付期限|贈与(?:は|が)?(?:不要|なし|無い|ない)|贈与を?受け(?:ていない|ていません|なかった)/.test(
      s,
    )
  )
    return
  const transfer = gift.exec(s)
  if (
    !transfer ||
    !base.test(s.replace(transfer[0], ' ')) ||
    !/(?:税金|税額|納税|課税され|いくら納め|それぞれの税)/.test(s)
  )
    return
  if (/^(?:ではな|じゃな|を除|は除|以外|をしな|はしな)/.test(s.slice(transfer.index + transfer[0].length)))
    return
  return transfer[0]
}

export const differentRecipientNotice =
  '受け取った人と所得のある人が同じか確認してください。贈与額の候補と自動合計は保留します。別の人の税額はそれぞれ分けて確認してください。'

// A gift made to someone else cannot be assumed to be an amount received
// by the same person as the salary. "父に100万円もらった" is passive.
export function differentRecipient(s: string) {
  return /別の人|別人|他人の贈与|他の人|それぞれ別|異なる人|贈与を?(?:した|しました|する|します|してあげ|あげた)|(?:に|へ)[^。、!?]{0,14}(?:贈与(?:を|した|する|しました)|あげた|渡した|渡しました)(?!受け|してもら|され)/.test(
    s,
  )
}

// A stand-alone final question can refer to BOTH preceding facts. A qualified
// subtotal ("給与の税金の合計") and a sum of principals remain separate.
export function sharedTaxTotal(s: string) {
  if (!giftWithIncome(s) || /給与以外|社会保険料|社保|手取り|控除額|売上|手当|手数料/.test(s)) return false
  const body = s.replace(/^(?:教えてください[。!?])/, '').replace(/よろしくお願いします[。!?]*$/, '')
  const final =
    /(?:[。!?]|に(?:かかる|掛かる)|の)(?:税額|税金)(?:は|を|の|で)?(?:合計|総計|総額)(?:額)?(?:いくら|は|で|を|何円|教え|です|[。!?]|$)/
  const request = final.exec(body)
  if (!request) return false
  const inputs = body.slice(0, request.index)
  if (
    !base.test(inputs) ||
    !gift.test(inputs) ||
    /税額|税金|(?:住民|贈与|所得)税|合計|総額|[?！!]/.test(inputs)
  )
    return false
  if (/[。!?]/.test(request[0][0])) return true
  return !/[。!?]/.test(inputs) && /と|、|及び|ならびに/.test(inputs)
}

// "何日ついて" and "何日取らないと" ask about a grant and an
// obligation. Retain both even when the second clause omits the word 年休.
export const grantLanguage =
  /(?:有給|有休|年休)(?:休暇)?(?:は|が|って|を)?何日(?:つい|付い|つき|付き|もらえ|貰え|もらっ|貰っ|付与され)/
