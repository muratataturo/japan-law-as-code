import { otherTransfer } from '../../router/language.ts'

const kin = String.raw`(?:親|父親?|母親?|両親|祖父母?|祖母|夫|妻|兄弟|姉妹)`
const amount = String.raw`[0-9〇零一二三四五六七八九十百千万億][0-9,〇零一二三四五六七八九十百千万億]*円?`
const receive = String.raw`(?:もらった|貰った|もらう|受け取った|受け取る|贈与された)`
const relativeFirst = new RegExp(kin + 'から(?:現金|お金)?(' + amount + ')(?:を|の)?' + receive)
const amountFirst = new RegExp('(' + amount + ')を' + kin + 'から' + receive)
export const ceremonial = /(?:結婚|出産|新築|入学|卒業|就職|成人)(?:の|お|のお)?祝|祝儀|香典|見舞金/
export const ceremonialNotice =
  '個人からのお祝いなど、社会通念上相当と認められるものには贈与税がかかりません。この画面では該当性を判断できないため、課税対象額を確認してください。'
export const ceremonialSource = 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4405.htm'
// Keep the entire span so an independent family transfer does not count as
// a third salary in a comparison. The amount always requires confirmation.
export function familyTransfer(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (
    s.length > 300 ||
    otherTransfer(s) ||
    /給料として|給与として|報酬として|お返し|手当|代金|返金|相続時精算|立替/.test(s)
  )
    return
  const front = relativeFirst.exec(s)
  const back = amountFirst.exec(s)
  if (front && back) return
  const hit = front ?? back
  if (!hit || !/[万億円]$/.test(hit[1])) return
  if (
    back &&
    /[万億円](?:と|から|や|か|又は|vs)$|[\d.,〇零一二三四五六七八九十百千万億円+−\-]$|(?:年収|年俸|給与|課税所得|贈与税|所得税|売上|税額)(?:が|は|:)?$/i.test(
      s.slice(0, hit.index),
    )
  )
    return
  return { text: hit[0], raw: hit[1], index: hit.index }
}
