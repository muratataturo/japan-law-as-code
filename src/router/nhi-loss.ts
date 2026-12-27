import type { LifeGuide } from './life.ts'
export const lossIds = new Set(['nhiloss', 'nhispan', 'nhiincome'])
const separation =
  /非自発(?:的)?(?:失業者?)?|倒産|解雇|リストラ|退職勧奨|雇い?止め|離職|会社都合|自己都合|失業|受給資格者証|雇用保険受給資格通知|契約(?:期間)?満了|特定受給資格者|特定理由離職者|退職|仕事を(?:やめ|辞め|失っ)/
const relief = /軽減|減免|減額|免除|安く|割引|減ら|下が|まけて|減る|安い|特例|30[%パ]|3割|100分の30|何割/
const period =
  /いつ(?:から|まで)|期間|何月(?:分|まで|から)|何年(?:度)?(?:分|間|まで|から)?|何か月|何[ケカヶヵ箇]月|終了月|対象月|開始月|何ヶ月|いつ終|どれぐらいの間|来年度(?:も|まで)/
const confirm =
  /対象(?:者|ですか|か|に|なの|条件|の条件|と(?!なる期間)|[?。、]|$)|要件|適用(?:され(?:るか|ますか|る[?。])|でき|か|条件|[?。、]|$)|軽減(?:して)?もらえ|軽減(?:でき|にな[りる]|されるか|はある|を受け|受け|の条件)|当てはま|受けられ|該当|使える|利用でき|軽減申請でき|受ける条件/
const evidence =
  /離職(?:理由|コード|区分)|(?:理由|離職理由)コード|受給資格(?:者)?(?:証|通知)|特定理由離職者|特定受給資格者|離職時.{0,5}歳/
const request =
  /手続|届出|届け(?:出|る)|申請|申請方法|手続方法|郵送|電子|用意|必要(?:な)?書類|添付(?:書類|する)|持参|何を持|書類(?:は|が|を|だけ|の)|離職票|持ち物|何が必要|どこ(?:に|へ|で)|何を見|資格証|期限|さかのぼ|遡[及っ]|間に合|窓口|申込み?/
const switchBack =
  /再就職|再加入|入り直|再び(?:離職|退職)|再度(?:離職|退職)|転職先|職場の健康保険|勤務先の健康保険|社保に入|[二2]回(?:目)?(?:の)?(?:退職|離職)|[前再]の離職|再申請/
const askMoney =
  /[3三]割|30[%パ]|何[%パ割円]|100分の30|給料|前年(?:の)?所得|給与所得|給与収入|年収|収入|所得割|いくら|金額|算定|計算|試算|扱い/
const notWage =
  /(?<!国民)年金|不動産|事業所得|雑所得|株式|譲渡所得|家族の|妻の|夫の|配偶者の|住民税未申告|所得未申告|申告していない|未申告/
export function lossRequest(
  q: string,
  hints: Map<string, string>,
  guides: Set<LifeGuide>,
  stop: Set<string>,
) {
  const otherPension =
    /国民年金|年金保険料|学生納付特例/.test(q) && /免除|納付猶予|失業特例|学生納付特例/.test(q)
  const shared =
    /(?:国保(?:料)?|国民健康保険(?:料)?)(?:と|や|・|、)(?:国民)?年金|(?:国民)?年金(?:保険料)?(?:と|や|・|、)(?:国保|国民健康保険)/.test(
      q,
    )
  if (
    otherPension &&
    !shared &&
    !/(?:国保|国民健康保険)(?:料|の保険料)?(?:の|を|も|は|が|にも)?(?:非自発|軽減|減免|免除|失業|離職|[安下])|(?:失業|離職)による国保|非自発的失業者(?:の)?国保|国保.{0,16}離職理由|離職理由.{0,16}国保/.test(
      q,
    )
  )
    return false
  if (
    /任意継続/.test(q) &&
    /どちら|どっち|比較|比べ|安い方/.test(q) &&
    !/非自発|離職理由|失業軽減|軽減|減免|免除/.test(q)
  )
    return false
  if (
    !separation.test(q) ||
    (!relief.test(q) &&
      !/(?:国保|国民健康保険料?).{0,15}(?:離職(?:理由|コード)|非自発的失業)|(?:離職(?:理由|コード)|非自発的失業).{0,15}(?:国保|国民健康保険)/.test(
        q,
      ))
  )
    return false
  if (
    !shared &&
    /国民年金(?:保険料)?の?(?:特例|免除|減免|猶予)|住民税(?:の)?(?:軽減|免除|減免)|介護保険料(?:の)?(?:軽減|減免|免除)/.test(
      q,
    ) &&
    !/(?:国保|国民健康保険)(?:料|の保険料)?(?:の|を|は|が)?(?:非自発|軽減|減免|免除|失業|離職)/.test(q)
  )
    return false
  if (
    /退職所得|失業給付の金額|保険料控除|保険金|雇用保険料の軽減|医療費|窓口負担|高額療養|産前産後|退職金|国保連合/.test(
      q,
    ) &&
    !/(?:離職|失業)(?:者|後)?の?軽減|非自発/.test(q)
  )
    return false
  if (
    /低所得|所得が減|収入が減|災害|所得激減|未就学児|出産|7割|5割|2割|均等割/.test(q) &&
    !/(?:会社都合|非自発|離職理由|特定受給|特定理由|解雇|雇い?止め|受給資格|倒産|失業|離職軽減)/.test(q)
  )
    return false
  if (
    /(?:離職|失業|退職|国保)(?:後の|による|の)?(?:軽減|減免)(?:は不要|ではな|じゃな|を除|以外)|(?:会社都合|失業|解雇|退職|離職)(?:で)?(?:はな|じゃな|していな|以外|を除く)/.test(
      q,
    ) &&
    !/(?:退職|失業|離職)(?:の|し[たて])/.test(q)
  )
    return false
  const match = q.match(separation)![0]
  const form = request.test(
      q.replace(
        /(?:国民年金|任意継続|年金|国保の加入|国保加入)(?:に切り替える|を申し込む|の|を|に|の加入|に入る)?(?:期限|手続き?|申請|届出)/g,
        '',
      ),
    ),
    back = switchBack.test(q)
  const when =
    period.test(q) &&
    !(
      /(?:申請|届出|手続|提出|届け出|申立|納付)(?:の)?(?:期間|期限|はいつまで|は何年)|いつまでに|申請期限|遡及|さかのぼ|延滞|何年前|給付期間|給付制限期間|受給期間|加入期間|被保険者期間|勤続期間|納付期間/.test(
        q,
      ) && !/(?:軽減|減免)(?:の)?(?:対象期間|期間|はいつまで[?。])/.test(q)
    )
  // Amounts about a different benefit or the tax year cannot supply the preceding year's NHI salary.
  const parts = q.split(/[。!?;]|それと|それから|あわせて|併せて|別件|もう一つ/)
  const incomeQuery = parts
    .filter(
      (line) =>
        !/税金|税額|所得税|住民税|手取り|失業手当|基本手当|失業給付|再就職手当|退職手当|年金保険料/.test(
          line,
        ) || /前年(?:の)?給与所得|給与所得(?:が|は)?\d|読み替え/.test(line),
    )
    .join('。')
  const money = askMoney.test(incomeQuery)
  const trial =
    money &&
    (!notWage.test(incomeQuery) || /前年(?:の)?給与所得/.test(incomeQuery)) &&
    /給与所得|給料|給与収入|年収|計算|試算|何円(?:扱|とみな)|いくら(?:扱|とみな)|[3三]割(?:の金額|を計算)/.test(
      incomeQuery,
    )
  const qualify =
    confirm.test(
      q
        .replace(/(?:離職票|受給資格者証|受給資格通知)(?:の写し)?(?:は|が|を|でも)?使える/g, '')
        .replace(/(?:軽減|減免)(?:が|を)?(?:適用されたら|受けられる期間|適用されると)/g, ''),
    ) ||
    (evidence.test(q) && !form) ||
    (!when && !money && !form && !back)
  if (!/病院|受診|入院|自己負担|窓口負担|医療費|診療/.test(q)) {
    stop.add('copay')
    stop.add('seniorrate')
  }
  if (qualify) hints.set('nhiloss', q.match(evidence)?.[0] ?? match)
  if (when) hints.set('nhispan', q.match(period)![0])
  if (trial) hints.set('nhiincome', incomeQuery.match(askMoney)![0])
  if (form) guides.add('nhi-loss-paper')
  if (back) {
    guides.add('nhi-loss-back')
    if (
      !/脱退|職場の健康保険に入ったとき|資格喪失|やめる|二重|返[す却納]|保険証|自動|[抜ぬ]け|就職.{0,7}手続/.test(
        q,
      )
    )
      guides.delete('nhi-employment')
  }
  if (
    (money && !trial) ||
    (money && notWage.test(incomeQuery)) ||
    /保険料.{0,6}(?:安く|何割|3割|30%)|保険料(?:額|自体|そのもの)|年額は|いくら安く/.test(q)
  )
    guides.add('nhi-loss-amount')
  if (!/国保.{0,7}(?:加入期限|加入手続|14日以内|加入届)|加入(?:の)?手続|加入はいつまで/.test(q)) {
    hints.delete('nhi')
    stop.add('nhi')
    guides.delete('nhi-signup')
  }
  return true
}
