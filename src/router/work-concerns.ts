// A change to agreed pay, a cut in a variable bonus, and a deduction
// for damage are different questions even when one person asks all three.
const workplace = /会社|社長|使用者|雇用主|勤務先|上司|人事|職場|バイト先|会社員|社員|勤め先/
const dispute =
  /納得|一方的|突然|急に|拒否|同意|承諾|合意|無断|勝手に|通告|承服|異議|不利益|断れ|違法|合法|認められ|問題/
const reduction = /引き?下げ|下げ|減ら(?:す|さ|し)|減額|切り?下げ|カット/
const otherBasis =
  /最低賃金|平均賃金|給与所得|支払届|年金額|通勤手当|保険料|有給|有休|年休|育休|産休|減給処分|懲戒|税引|所得控除|年末調整|差し?押さえ|扶養の?範囲|助成金|公務員|法案|ニュース|翻訳|英訳|例文/
function cut(line: string, term: RegExp) {
  if (otherBasis.test(line)) return false
  if (
    /傷病手当|就業促進|再就職手当|雇用継続給付|基本手当|高額療養費|年金|健康保険|住民税|所得税|源泉徴収|手取り|税額/.test(
      line,
    ) &&
    !dispute.test(line)
  )
    return false
  const start = line.search(term)
  if (start < 0) return false
  const tail = line.slice(start, start + 19)
  return (
    reduction.test(tail) &&
    !/(?:下げ|減額|カット|減ら)(?:を|は|が|も)?(?:し?な(?:い|く|かっ)|されていな|されていませ|ませ|しませ|るつもりはな|したい|さない)/.test(
      tail,
    )
  )
}

export const wageCut = (line: string) =>
  cut(line, /賃下げ|賃金|基本給|給料|給与|月給|時給/) &&
  (workplace.test(line) ||
    dispute.test(line) ||
    /(?:下げ|減ら|カット|減額)(?:られ|され|ると(?:言|い)われ)/.test(line))

export const bonusCut = (line: string) =>
  cut(line, /賞与|ボーナス/) &&
  !/カード|ローン|ポイント|ゲーム|賞与支払|ボーナス払|査定表の書き方|所得税の?額/.test(line)

export const missingTerms = (s: string) =>
  /仕事内容|仕事の内容|労働条件|業務内容|業務の内容|就業場所|勤務地/.test(s) &&
  /(?:説明|明示|案内|提示)(?:を|が|も|は)?(?:受けていな|な[いく]|なかった|されな|されていな|されていませ|されません|ありません|なされな|無し|なし)|(?:教え|知ら|聞か)(?:て(?:くれ|もらえ)|さ?れ|され)(?:な|ていな|ていませ|ませ)/.test(
    s,
  ) &&
  !/委託|請負|外注|フリーランス|学校|実習|賃貸|履歴書|派遣|税務署|公務員|海外|ハラスメント|英訳/.test(s)

const injuredParty = /顧客|お客(?:様|さん)|得意先|取引先|お?客先|第三者|納品先|配達先|来店客/
const personal =
  /従業員|社員|自分|私|本人|会社に|勤務先に|会社が|会社から|勤務先が|勤務先から|上司|バイト先|給料|賃金/
const payment = /弁償|求償|補償|賠償|全額|負担|(?:修理代|修理費).{0,14}(?:払|請求|天引|引く|引かれ)/
export function thirdPartyLoss(line: string, next: string) {
  const demand =
    /^(?:その(?:分|損害|費用|場合)|私が|自分が|会社|勤務先|全額|弁償|修理(?:費|代)|給料|上司)/.test(next)
      ? line + next
      : line
  return (
    injuredParty.test(line) &&
    /壊し|壊れ|割っ|破損|傷つけ|損害|賠償|弁償|損失|ミス/.test(line) &&
    personal.test(demand) &&
    payment.test(demand) &&
    !/当てられ|壊された|壊されま|壊されて|盗まれ|傷つけられ|(?:客|お客(?:様|さん)|顧客|得意先|取引先|業者)が.{0,20}(?:壊し|破損|損害)|自賠責|自動車保険|委託|請負|個人事業|損金|請求書|契約書|賃貸|敷金|売買|退職したら|英訳/.test(
      demand,
    )
  )
}

export const sideJobRestriction = (s: string) =>
  /副業|兼業|掛け持ち|かけもち|ダブルワーク|他社で.{0,6}(?:働|勤務|バイト|アルバイト)/.test(s) &&
  /禁[止じ]|認めな|制限|許可|届け?出|届出|許され|無断|規定違反|規則違反|懲戒|就業規則|認められ/.test(s) &&
  !/公務員|公立学校|市役所の職員|在留資格|資格外活動|委託契約|会社役員|兼業農家|建設業許可|宅建|職業紹介|農業委員|副業詐欺|副業禁止(?:の)?求人|公務員法|英訳|翻訳/.test(
    s,
  ) &&
  !/(?:禁止|制限|禁じ)(?:してい|されてい|てい)(?:な|ません)|禁止(?:ではな|じゃな|と(?:は)?言われていな)|認められ(?:た|てい[るま])|副業の?(?:所得|開業届|青色申告)|税務署へ?の?届|確定申告の?届/.test(
    s,
  )
