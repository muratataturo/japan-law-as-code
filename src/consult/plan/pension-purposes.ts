// Name the question that a calculation can answer. A word like 保険料
// alone does not distinguish a yen amount from a way to pay or a revision.
const target = /国民年金(?!基金)/
const joined =
  /加入(?:する(?:の|必要|義務|こと|べき)|でき|しな|可能|対象|条件|義務|の?要件|します|が必要)|入れる|入れま|入る(?:の|必要|べき)|入らな|入ります|適用(?:条件|対象|され)|何号|任意加入/
const people =
  /(?:どんな|どのような|どういう|どの)(?:人|方|ひと|者)|誰|だれ|全員|対象(?:者|となる人|になる人)/
const membership =
  /(?:国民年金|厚生年金(?:保険)?)(?:って|に[はも]?|へ|の|は|も|を)?(?:加入|入[るれら]|適用|対象|被保険者)/
const group = /国民年金(?:と|[・、や])厚生年金|厚生年金(?:保険)?(?:と|[・、や])国民年金/
const partner = /配偶者|旦那|夫(?:が|は|に|の|も)|妻|嫁|主人|第3号|3号被保険者/
const jobChange =
  /離職|退職|転職|勤め先が変|勤務先が変|会社を?(?:辞め|やめ|変え|替え)|退社|定年|扶養(?:から|を)外れ/
const signature =
  /届(?:け?出|けが必要|けは必要)|手続|第?[13]号(?:のまま|にな|ですか)|種別変更|切り?替|切り?換|何号/
const abroad =
  /海外(?:に?住|在住|居住|生活|に?移住|に?転[出居]|赴任|に?引っ越|からも|でも|駐在|在留)|国外(?:に?住|居住|に?転[出居]|に?移住|に?引っ越|在住|でも)|外国に住|日本国外|日本に住所(?:を|が)(?:持た|な)/
const split = /(?:合意|3号|年金)分割|離婚.{0,16}分割|分割を(?:受け|され|した|する)/
const qualifying = /受給(?:資格|権|要件)|加入期間|加入月数|資格期間|もらえる資格/
const contribution =
  /国民年金(?:保険料|の?月額|の?年額|の?年間保険料|の?保険料|の?掛け金|の?納付|の?払|の?支払|を|は|って)|第1号(?:被保険者)?の?保険料/
const method =
  /(?:納め|納付|支払い?|払い?)(?:の?方法|方|先|える場所)|(?:どうやって|どのように|どう|何で|どこで|どこに).{0,10}(?:納め|納付|払|支払)|口座振替|口座(?:からの?)?引き?落と?し|クレ(?:ジット)?カード|クレカ|カード払|カードで(?:納め|納付|払|支払)|スマホ(?:決済|アプリ|で)|決済アプリ|コンビニ(?:で|払|納付)|ペイジー|pay-easy/i
const indexed =
  /算定(?:方法|の?基準|の?仕組み)|年(?:度)?(?:ごと|毎)に?変わ|毎年変わ|計算(?:の?方法|の?仕組み|され|してい|するの)|算出(?:方法|され|するの)|改定率|改定の?仕組み|決(?:まり|め)方|(?:年収|収入|所得)(?:に応じて|によって|で)変わ|(?:どう|どのように|何で|どうやって).{0,5}(?:計算|決ま|決め|算出|改定)/
const amount =
  /(?:何円|幾ら|いくら|月額|年額|何万|年間の?額|(?:支払い方法|納付方法|納め方)(?:と|や|・|、)(?:保険料|掛け金)|金額|1年分|毎月の?額|保険料額)(?!で決|を決|の決|の計算|が決|の算出)/
const part =
  /短時間(?:の|職員|勤務|労働|就労|で)|(?<!ア)パート(?:タイム)?|アルバイト|時短勤務|週(?:に|の|所定)?\d{1,2}時間|4分の3|月額8[万.]8|106万(?:円)?の壁/
const employee = /(?<!老齢|障害|遺族)厚生年金(?:保険)?(?!基金)/
const ordinary = /通常の(?:社員|従業員|労働者)|常用従業員|フルタイム|正社員/
const explicit =
  /加入(?:対象|義務|条件|でき|す(?:る|べき)|要件)|入(?:る|れ|らな)|対象(?:に|と)|加入しな|適用(?:条件|され|対象)/

export const pensionClauses = (q: string) =>
  q
    .split(/別件(?:で)?[、,]?|それとは別に|話は変わ(?:って|りますが)|ついでに|もう一つ[、,]|;+/)
    .filter(Boolean)

export function pensionPurposes(q: string) {
  // A single question can contain a background sentence and a follow-up.
  // Reset on explicit topic changes; never use a remote salary as its price.
  const parts = pensionClauses(q)
  const lines = parts.flatMap((p) => p.split(/[。!?]+/)).filter(Boolean)
  const who = (s: string) =>
    people.test(s) &&
    (membership.test(s) ||
      /(?:加入|入る|入らな|入ります|被保険者|誰が払|だれが納め|(?:国民|厚生)年金(?:保険)?[^。!?]{0,12}(?:どんな人|誰|だれ)が?対象)/.test(
        s,
      )) &&
    !/加入して(?:い|る)|加入者の|加入歴|加入期間|(?:納付|請求|届出|払|保険料)の?対象|受給(?:資格|者)|届出|証明書|申請/.test(
      s,
    )
  const household = parts.some(
    (s) =>
      (target.test(s) || /(?<!厚生|共済|企業|退職|遺族|障害|老齢)年金の?(?:届|手続)|第3号/.test(s)) &&
      partner.test(s) &&
      jobChange.test(s) &&
      signature.test(s) &&
      !/離婚|死亡|亡くな|年金分割|受給|証明|申告書|年末調整|手当の手続/.test(s),
  )
  const overseas = parts.some(
    (s) =>
      target.test(s) &&
      abroad.test(s) &&
      (joined.test(s) || /加入|入れる|払え|払い続|納め続/.test(s)) &&
      !/脱退一時金|帰国後|帰国した|日本に戻|加入履歴|加入記録|加入期間|協定で/.test(s),
  )
  const eligible = lines.filter((s) => who(s))
  const nationalPeople = eligible.some(
    (s) =>
      target.test(s) &&
      (!employee.test(s) || group.test(s) || /国民年金.{0,12}(?:誰|だれ|どんな|どういう|どのよう)/.test(s)),
  )
  const employeePeople = eligible.some(
    (s) =>
      employee.test(s) &&
      (!target.test(s) || group.test(s) || /厚生年金.{0,12}(?:誰|だれ|どんな|どういう|どのよう)/.test(s)),
  )
  const pays = lines.filter(
    (s) =>
      contribution.test(s) &&
      !/国民年金基金|控除証明|社会保険料控除|領収書|払込証明|納付記録|追納|未納分|返金|二重払い/.test(s),
  )
  const payment = pays.some(
    (s) => method.test(s) && !/振替日|引き?落とし日|割引額|控除対象|解約|変更届|何ポイント|失敗/.test(s),
  )
  const revision = pays.some(
    (s) => indexed.test(s) && !/年金額|受給額|減免|免除|控除|前納割引|老齢|所得税の計算|住民税の計算/.test(s),
  )
  const hasAmount = pays.some((s) =>
    s
      .split(/(?:税金|所得税|手取り|年収|住民税|児童手当|出産手当金|厚生年金)/)
      .some((clause) => contribution.test(clause) && amount.test(clause)),
  )
  const division = parts.some(
    (s) =>
      split.test(s) &&
      qualifying.test(s) &&
      /厚生年金|年金分割|合意分割/.test(s) &&
      !/分割(?:を|は|の)?(?:請求|申請|手続)/.test(s),
  )
  const ownBenefit = lines.some(
    (s) => !split.test(s) && /老齢厚生年金/.test(s) && /何歳|何年|いつから|受給条件|受給要件/.test(s),
  )
  const shortHours = parts.some(
    (s) =>
      employee.test(s) &&
      part.test(s) &&
      (explicit.test(s) || /加入は|加入が必要|入るべき|賃金要件|106万(?:円)?の壁/.test(s)) &&
      !/加入させて|加入しています|加入していた|加入中|加入者|加入期間|被保険者記録/.test(s),
  )
  const normalHours = lines.some(
    (s) => employee.test(s) && ordinary.test(s) && !part.test(s) && explicit.test(s),
  )
  const employeeDuty = lines.some(
    (s) =>
      employee.test(s) &&
      /(?:勤務|務め|勤め|就職|就労|働い|働く|会社員)/.test(s) &&
      /必ず|一律|誰でも|全員/.test(s) &&
      (joined.test(s) || /加入[?。]?$/.test(s)),
  )
  return {
    household,
    overseas,
    nationalPeople,
    employeePeople,
    payment,
    revision,
    hasAmount,
    division,
    ownBenefit,
    shortHours,
    normalHours,
    employeeDuty,
  }
}
