// Keep the reason for taking leave separate from questions about pay,
// record keeping, another employer and social insurance. Detection is shared
// between the intake, the cited answer and the follow-up options.
const timeOff = /介護休(?:業(?!給付)|暇)|介護(?:のため(?:に|の)?|の|で)(?:仕事を)?休(?:み|業|暇|む|んだ)/
const money =
  /有給(?!休暇)|有休(?!休暇)|無給|有償|無償|賃金(?:を?支払|は|が|を|について|の扱い|の有無|もら)|給[料与](?!所得|年収|明細|からの|天引き)|会社から.{0,9}支給/
const otherMoney = /育児休業|育休|産休|社会保険料|給与明細|傷病手当|税金|失業給付/
const history =
  /前職|前の(?:会社|勤務先|職場|事業主|雇用主)|転職(?:前|先|後)|他(?:社|の事業主|の会社|の企業)|別の(?:会社|勤務先|事業主|雇用主|法人)|(?:雇用主|事業主|会社)が(?:変わ|違う)|再雇用|異動|転籍|転勤|転職した/
const unclearEmployer =
  /(?:以前|これまで|前に|前回).{0,18}(?:取得|取った|使った|休んだ)|(?:勤務先|職場)が変わ|職場を変え/
const tracking =
  /記録.{0,26}(?:残|保存|保管|義務|必要|管理)|(?:保存|保管)(?:期間|年限|義務|しておく)|取得実績.{0,12}(?:保存|管理|記録|保管)|いつまで.{0,10}(?:記録|保管|保存)/
const corporate =
  /事業主|会社(?:は|側|として|に義務|で|が|の義務)|雇用主|人事|従業員|社員|職員|担当者|事業者|経営者|当社|使用者|弊社|企業|自社/
const measures =
  /介護離職(?:防止|対策|予防|の防止|を防|を減|をなく)|介護.*(?:離職してほしく|退職してほしく|辞めてほしく|辞めさせたくない|辞めないでほし|環境整備|両立支援)|仕事と介護の両立/
const notify =
  /個別(?:の)?周知|意向(?:を|の)?確認|介護.{0,9}申(?:し)?出.{0,15}(?:対応|周知|どうする|何を|必要|義務)/
const early = /40歳|四十歳|40才|早期(?:の)?情報提供/
const livelihood =
  /働き続け|働きながら|続けられ|仕事(?:を|も).{0,6}(?:続け|辞めたくな|やめたくな|両立)|(?:介護|仕事)と(?:の)?(?:仕事|介護|勤務|両立)|退職(?:せず|しないで)|両立(?:でき|したい|するには|は可能|の方法)|介護離職したくな/
const missed = /急(?:に|な|きょ|遽)|突然|突発|たびたび|度々|頻繁/
const needsHelp = /職場|仕事|会社|同僚|欠勤|申し訳|迷惑|何度も休/
const exclude = /海外勤務|外国法|外国の法律|海外の会社|国家公務員|地方公務員/
export function careIntent(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  if (!/介護/.test(s) || exclude.test(s)) return
  const leave = /介護休業(?!給付)/.test(s)
  const short = /介護休暇/.test(s)
  const wages = s
    .split(/[。!?;]|別件で/)
    .some(
      (q, i, all) =>
        (timeOff.test(q) || (i > 0 && timeOff.test(all[i - 1]) && !otherMoney.test(q))) &&
        money.test(q.replace(/(?:休業開始時)?賃金日額|賃金月額|有給休暇|給与所得/g, '')) &&
        (!/給付金?|支給単位|休業開始時賃金/.test(q) ||
          /無給|有給|給[料与](?:受取|について|が出|は出|をもら|はもら|と|や|も|はどう)|会社からの?給[料与]|(?:と|や|、)給[料与]/.test(
            q,
          )) &&
        !/統計|給与水準|平均給与|証明書|書類をもら|給与の記録|賃金台帳|給[料与](?:について)?(?:はいい|は不要|は結構|を除|の話では)/.test(
          q,
        ),
    )
  const record =
    leave && tracking.test(s) && !/録画|勤怠システム|給付金(?:の)?申請書|賃金台帳の保存|統計/.test(s)
  const timeHistory =
    leave &&
    !/履歴書|転職活動|転職面接|志望理由|転職サイト/.test(s) &&
    /何日|何回|日数|回数|通算|合算|含|計算|数え|引き継|引継|取得|利用|使|取っ|取れ|残り|リセット|持ち越|関係|通用|反映|前に|休業した/.test(
      s,
    )
  const transfer = timeHistory && history.test(s)
  const unclear =
    timeHistory &&
    !transfer &&
    !record &&
    unclearEmployer.test(s) &&
    /今の|現在|新しい|引き継|引継|リセット|職場が変|勤務先が変/.test(s) &&
    !/同じ(?:会社|勤務先|雇用主)/.test(s)
  const status =
    (leave || short) &&
    /要?介護認定|家族の範囲|要介護[1-5一二三四五]|対象家族(?:とは|に含|は誰|の範囲)|(?:祖父母|兄弟|姉妹|義母|義父|父母|孫|親族).{0,12}(?:対象|含|利用でき)/.test(
      s,
    )
  const purpose =
    short &&
    /付き?添|通院|ケアマネ|打ち?合[わせ]|役所|手続.{0,5}代行|介護サービス.{0,9}申(?:し)?込|使い道|何に使え|利用目的/.test(
      s,
    )
  const shortEntry =
    short &&
    /申出書|申し出|申出|申請(?:書|方法|手続)|書き方|拒(?:否|む|ま)|断られ|取れない|認めてくれない|利用条件|の対象|取る条件|対象者|使える人/.test(
      s,
    ) &&
    !purpose &&
    !/給付金|給与明細|介護休業の申出|ハラスメント/.test(s)
  const leaveEntry =
    leave &&
    !record &&
    !transfer &&
    /介護休業(?:を|の)?(?:申出書|申(?:し)?出(?:書|に必要|の方法|方法)|申請(?:書|方法|手続)|取り方|手続(?:きの方法|の方法|は)|取りたい.{0,8}(?:何から|どうする|手順|準備|必要なもの))/.test(
      s,
    ) &&
    !/給付|申出期限|何日前|雇用保険|断られ|義務|拒否|周知|撤回/.test(s)
  const service = s
    .split(/[。!?;]|別件で/)
    .some(
      (part) =>
        /(?:介護(?:保険(?:の)?)?サービス|要介護認定|要支援認定|訪問介護|デイサービス|介護保険.{0,10}(?:ヘルパー|利用料|利用者負担|自己負担)|地域包括支援センター)/.test(
          part,
        ) &&
        /手続|申(?:し)?込|利用(?:料|方法|するには|したい|開始)|どう(?:したら|すれば|やって)|どのように(?:したら|すれば|受け|利用|申請)|受けられ|受けるには|窓口|申請|費用|何割|いくら|利用者負担|自己負担|相談先|どこに|どこで/.test(
          part,
        ) &&
        !/消費税|非課税|国外|海外|外国|施設運営|事業者指定|事業所指定|介護職|開業|給料の相場|求人|研修費|点数|報酬改定/.test(
          part,
        ) &&
        (!purpose || /利用料|自己負担|何割/.test(part)),
    )
  const tokyo =
    /(?:東京都?(?:の|が行う|が実施する)?(?:仕事と介護|介護と仕事)(?:の)?両立(?:支援)?(?:の)?相談|東京都?(?:の)?(?:仕事と介護|介護と仕事)(?:の)?相談(?:窓口|室)|(?:仕事と介護|介護と仕事)の両立相談(?:窓口)?(?:は|を)?[「(]?東京都)/.test(
      s,
    ) &&
    !/東京都?(?:以外|ではな|を除)|民間|社内(?:の)?窓口/.test(s) &&
    /支援|内容|匿名|実名|短時間|相談(?:でき|したら|しても|の予約|は|が可能)|無料|料金|費用|予約|電話|受け付け|対応|利用でき|手続/.test(
      s,
    )
  const business =
    !tokyo &&
    !/助成金|補助金|統計|離職率|介護職(?:員)?の離職|202[0-4]年|令和[1-6]年|改正前/.test(s) &&
    ((notify.test(s) && (!early.test(s) || /直面|申(?:し)?出/.test(s))) ||
      (measures.test(s) &&
        corporate.test(s) &&
        !early.test(s) &&
        !/申請書|申出期限|介護休業給付金の計算/.test(s)))
  const ownQuestion = s
    .split(/[。!?;]|別件で/)
    .some(
      (part) =>
        /介護/.test(part) &&
        !corporate.test(part) &&
        /働き続けたい|両立したい|辞めたくない|やめたくない|続けたい/.test(part),
    )
  const balance =
    (!business || ownQuestion) &&
    !tokyo &&
    !/介護職|離職票|給付制限|自己都合|退職金|統計|介護施設の求人|両立支援等助成金/.test(s) &&
    (livelihood.test(s) || (missed.test(s) && needsHelp.test(s) && /欠勤|休[まむんみ]/.test(s)))
  return {
    leave,
    short,
    relatedQuestion: /介護休業中.{0,22}(?:有給休暇|年次休暇|年休)|介護休業の残日数|介護休業中の手当/.test(s),
    shortEntry,
    leaveEntry,
    wages,
    record,
    transfer,
    unclear,
    status,
    purpose,
    service,
    tokyo,
    business,
    balance,
  }
}

export function careCount(s: string) {
  const periods = requestedCarePeriods(s)
  return periods.careleave || periods.carebreak
}
export function recordAndCount(s: string) {
  return s
    .split(/[。!?;]|それと|ほかに|別に|あわせて/)
    .some(
      (part) => !tracking.test(part) && !/保存|保管|記録/.test(part) && requestedCarePeriods(part).careleave,
    )
}
export function careMoneyChoice(s: string) {
  return (
    /(?:介護(?:のための?|の)?休業(?:の間|中|期間)?|介護(?:のため|で)(?:仕事を)?休(?:む|んだ|み))(?:に|は)?.{0,9}(?:もらえるお金|お金が(?:出|もら)|お金は|金銭的な?支援|収入はどう|手当は|手当をもら|お金はどう)/.test(
      s,
    ) && !/介護休業給付|有給|無給|会社から|給与|給料|雇用保険|支給日数|金額|何割|いくら/.test(s)
  )
}

// A total over all leave spells is not the length of a single benefit unit.
// Keep unemployment benefits separate when two types appear in the same list.
export function careBenefitIntent(s: string) {
  const asked =
    /介護休業(?:の)?給付|介護休業(?:中|を取得|を取).{0,24}(?:雇用保険の?給付|給付金)|介護休業.{0,15}の場合の給付金|介護休業中.{0,12}雇用保険から.{0,8}いくら/.test(
      s,
    )
  if (!asked || /公務員|共済手当|会社独自|社内規程|不正受給|統計|アンケート|申請書の書き方|取得率/.test(s))
    return
  const total =
    /(?:通算|合計|限度|上限|最長|最大|全部|同じ(?:対象)?家族).{0,16}(?:日数|何日|何回|93日|3回)|(?:支給日数|給付日数|何日分).{0,10}(?:限度|上限|合計|通算)|93日|3回まで/.test(
      s,
    )
  const criteria =
    /受給(?:資格|要件|条件|対象)|支給(?:の)?(?:要件|条件|対象)|給付(?:金)?.{0,12}(?:受ける条件|要件|条件|対象者|対象になる|対象なの|対象です|対象[とや?]|もらえる人|対象か)|前職|転職前/.test(
      s,
    )
  const documents =
    /必要書類|必要な書類|どんな書類|(?:誰|どこ|会社|本人|事業主).{0,12}(?:申請|提出|手続)|(?:申請|提出|手続).{0,12}(?:誰|どこ|会社|本人|事業主)|提出先|申請先|自分で.{0,16}申請|申請.{0,9}自分で/.test(
      s,
    ) && !/申請書はどこで(?:もら|入手)/.test(s)
  const oneUnit = /支給単位|最終期間|1か月(?:あたり|分)|それぞれの月/.test(s)
  const notThisUnit =
    (!oneUnit && total) ||
    (/失業(?:給付|手当|保険)|基本手当/.test(s) && /所定給付日数/.test(s) && !/何日分|支給日数/.test(s))
  const amount =
    /介護休業中.{0,23}(?:給付金|給付額|雇用保険から).{0,18}(?:何割|いくら|もらえ|出ない|出る|何円|減額)/.test(
      s,
    ) && !/公務員|雇用保険からの?失業|年金|労災|入金|時期|申請書|いつもらえ|税金/.test(s)
  return { total, criteria, documents, notThisUnit, amount }
}

// Narrow a named ask to the kind of leave next to it. A question about
// "短い休暇の日数、休業中の給与" has exactly one duration calculation.
export function requestedCarePeriods(s: string) {
  const named = /(?=介護休(?:暇|業))/
  const shared =
    /介護休(?:業|暇)(?:と|や|・|、|または)(?:介護)?休(?:暇|業)(?:の|は)?.{0,12}(?:違い|日数|上限|何日|比較|何回)/.test(
      s,
    )
  const duration =
    /何回|何日(?!分|前)|何か月|上限(?!額|金|年齢)|何週間|いつまで(?:休|取)|残り|日数(?:の上限|は|も|について|と|や|、|[。!?;]|$)|(?:取得可能|取れる|とれる|休める|法定の)(?:日数|期間)|分割|[0-9]+日(?:使|休|取)|残日数|通算で|日まで|回まで|どれくらい休/
  const parts = s.split(named).map((part) => part.split(/[。!?;]|別件で/)[0])
  const contains = (name: string) =>
    parts.some(
      (part) =>
        part.startsWith(name) &&
        duration.test(part) &&
        !/介護休業の?(?:給付|手当)|介護休暇の?給付|支給日数|申請期限|記録(?:する|義務|を|し)|保存|保管/.test(
          part,
        ),
    )
  const before = (name: string) =>
    new RegExp('(?:何日|何回|分割|年(?:度内|間)の上限)[^。!?;]{0,8}' + name).test(s)
  return {
    careleave: shared || contains('介護休業') || before('介護休業'),
    carebreak: shared || contains('介護休暇') || before('介護休暇'),
  }
}
