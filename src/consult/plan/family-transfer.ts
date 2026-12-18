import { otherTransfer } from '../../router/language.ts'

const kin = String.raw`(?:親|父親?|母親?|両親|祖父母?|祖母|夫|妻|兄弟|姉妹)`
const amount = String.raw`[0-9〇零一二三四五六七八九十百千万億][0-9,〇零一二三四五六七八九十百千万億]*円?`
export const otherRecipient = /^(?:人|方|子|友人|知人|弟|妹|兄|姉|会社|家族|のではない|わけでは)/
const receive = String.raw`(?:もらった|貰った|もらいました|貰いました|もらう|受け取った|受け取りました|受け取る|贈与された)`
const relativeFirst = new RegExp(kin + '(?:から|に)(?:現金|お金)?(' + amount + ')(?:を|の|も)?' + receive)
const amountFirst = new RegExp('(' + amount + ')を' + kin + 'から' + receive)
export const ceremonial = /(?:結婚|出産|新築|入学|卒業|就職|成人)(?:の|お|のお)?祝|祝儀|香典|見舞金/
export const ceremonialNotice =
  '個人からのお祝いなど、社会通念上相当と認められるものには贈与税がかかりません。この画面では該当性を判断できないため、課税対象額を確認してください。'
export const ceremonialSource = 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4405.htm'
export const loanNotice =
  '親族間でも、返済能力や返済状況から実際の貸し借りと認められれば、元本は贈与になりません。無利子なら利息相当の利益が、名目だけの借入れなら元本が贈与に当たることがあります。この画面では判定できません。課税対象と確認した額だけを入力してください。'
export const loanSource = 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4420.htm'

// Match the lender and the transaction in the same clause. Do not confuse
// "親から贈与を受けた。銀行から借りた" with a family loan.
const familyMember = '(?:' + kin + '|家族|親族|息子|娘|子(?:ども|供)?)'
const familyLending = new RegExp(
  '(?:' +
    familyMember +
    '(?:から|に|へ|との|と|の)|親子間|親族間|家族間|兄弟間|姉妹間)' +
    '[^。!?、]{0,22}?(?:貸し借り|借り|借入|借金|貸付|貸し|貸す|貸した|貸与|貸借)',
)
export function familyLoan(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (s.length > 300) return
  const part = familyLending.exec(s)?.[0]
  if (
    !part ||
    /銀行|金融機関|信用金庫|消費者金融|カード会社|会社から|勤務先|賃貸|借家|車を|(?<!元)本を|土地を|部屋を|家を|マンションを/.test(
      part,
    )
  )
    return
  return part
}

// The gift-tax question can be phrased as "親から借りた分も課税される？".
// Mere mention of a loan alongside an unrelated tax does not suffice.
export function loanTaxTrigger(s: string) {
  const part = familyLoan(s)
  if (!part) return
  const explicit = s.match(
    /贈与(?:税|になる|に当た|にあた|扱い|とみな|と見な|とされ|ですか|に該当|になり)/,
  )?.[0]
  if (explicit) return explicit
  const tail = s.slice(s.indexOf(part) + part.length)
  const link = /^[^、。!?]{0,18}?[。、]?[^。、!?]{0,10}?(税金|課税(?:され|対象|ですか))/.exec(tail)
  if (link && !/年収|年俸|給与|給料|所得税|住民税|売上|返済|返した|相続/.test(link[0])) return link[1]
}

// Keep the entire span so an independent family transfer does not count as
// a third salary in a comparison. The amount always requires confirmation.
export function familyTransfer(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (
    s.length > 300 ||
    familyLoan(s) ||
    otherTransfer(s) ||
    /給料として|給与として|報酬として|お返し|手当|代金|返金|相続時精算|立替/.test(s)
  )
    return
  const front = relativeFirst.exec(s)
  const back = amountFirst.exec(s)
  if (front && back) return
  const hit = front ?? back
  if (!hit || !/[万億円]$/.test(hit[1])) return
  if (otherRecipient.test(s.slice(hit.index + hit[0].length))) return
  if (
    back &&
    /[万億円](?:と|から|や|か|又は|vs)$|[\d.,〇零一二三四五六七八九十百千万億円+−\-]$|(?:年収|年俸|給与|課税所得|贈与税|所得税|売上|税額)(?:が|は|:)?$/i.test(
      s.slice(0, hit.index),
    )
  )
    return
  return { text: hit[0], raw: hit[1], index: hit.index }
}
