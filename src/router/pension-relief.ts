// Pension exemptions and the similarly named reduction of a health-insurance
// premium have separate clocks, evidence and household tests.
export const pensionReliefIds = new Set(['penrelief', 'penwindow', 'penyear', 'penlimit'])
const focus =
  /(?:国民年金(?!基金)|国年(?:保険料|の)|(?<!厚生|企業|個人|遺族|障害|老齢|公的|私的|退職|共済|基礎)年金(?:保険料)?(?:が|を|も|と|の|は|って|、|で|料|から)?(?:免除|失業|特例|納付猶予|払え(?:な|ず|ません|ん|そうにな)|払わ|支払いが|納められ(?:な|ず|ません|ん)|払うのが))/
const study =
  /学生納付(?:特例|猶予)|学納特例|学特(?:は|の|を|申請|で|する|って)|学生の(?:国民)?年金(?:保険料)?(?:の)?(?:特例|猶予|免除)/
const relief =
  /免除|納付(?:の)?猶予|支払(?:い|う)(?:の|が)?猶予|減免|払え(?:な|ず|ません|ん|そうにな)|払うのが|払わ(?:ずに|なく)|納められ(?:な|ず|ません|ん)|納めるのが|納付(?:するの)?が困難|(?:国民年金|国年|年金保険料)(?:の|は|を|も|の支払)?(?:保険料)?(?:減額|猶予|軽減|安く)|学生納付|学納特例|失業(?:の)?特例/
const loss =
  /失業(?!手当|保険|給付|等給付|認定)|離職|リストラ|会社都合|自己都合|退職(?!金|所得|共済)|倒産|辞め|やめた|会社を辞|解雇|退社|仕事[をが]失/
const when =
  /いつから|何月から|どの月から|何年間|適用(?:される)?期間|特例(?:の)?期間|軽減期間|対象(?:となる|の)?期間|期間の上限|上限の期間|対象月|いつまで(?:受け|続|が対象|免除)|何か月|何[カヶケヵ箇]月|何年続|何月分まで/
const limit =
  /申請(?:ができる)?期限|申請の(?:期日|期限|締切)|申請は?いつまで|期限が(?:いつ|来る|切れ|過ぎ)|必着|間に合|いつまでに.{0,8}(?:申請|届出|提出|出せ)|いつ(?:まで|迄)(?:に|なら|の分まで|の分を)?(?:さかのぼって)?(?:申請|出せ|手続|受付|届出)|提出期限|手続(?:き)?の?期限|受理の?(?:日|期限)|申請できるのはいつまで|締め?切|何日までに|納付猶予の期限/
const arrears =
  /さかのぼ|何年前の分|いつの分から|遡[れりる及っ]|何[年かヶカ月]前まで|過去.{0,5}申請|過去分|いつの分まで|何年分まで|何か月前|2年1[カケかヵヶ]月|時効/
const cycle =
  /(?:収入|所得)(?:の年|は何年(?:分|度|中|の)?)|何年(?:分|度|中)?の?(?:収入|所得|年収)|いつの(?:年収|所得|収入)|どの年の|いつからいつまでの所得|前年(?:度|所得|の所得)?(?:か|と|なの|です)|前年.{0,5}前々年|前々年|審査対象年|審査(?:に使う|の対象となる)年|対象年度|何年度|年度(?:の)?(?:始|切|区切|変|また|変わ|境)|年度をまた|一枚の|1枚の|何月始まり|7月始まり|4月始まり|申請(?:する|の)?年度|年度と所得|年度の範囲/
const office =
  /手続き?|書類|離職票|資格者証|受給資格通知|証明書|必要なもの|持ち物|持って|どこ(?:へ|に|で)|申請先|申請方法|出し方|どう申請|何が必要|何を(?:出|持|用意)|窓口|電子申請|ネット|マイナポータル|郵送|添付|学生証|マイナンバー|基礎年金番号|申請の仕方|申請したい|届出|届け出|申請書|何をすれば|どうすれば|どうしたら|提出先/
const eligible =
  /誰|だれ|どの人|世帯主|親(?:の|が|も)(?:収入|年収|所得|給料)|家族の所得|配偶者|本人だけ|条件|要件|資格は|受けられ|もらえ|免除(?:の|は|が)?(?:可否|対象|でき|され|になる|して|してもら|が使|は使)|猶予(?:の|は|が)?(?:可否|対象|でき|され|になる|して|が使|は使)|申請(?:でき|出来|はでき|の対象)|使え|使える|対象(?:者|に|か|です|になる|なの|[?。]|$)|何歳|年齢|50歳|審査対象者|払え(?:な|ず|ません|ん|そうにな)|免除や猶予は|猶予と免除|両方|代わりに/
const annual =
  /毎年度?|翌年度|次年度|来年度|継続(?:申請|審査|手続)|自動的?に|再申請|年ごと|年度ごと|また申請|何度も申請|更新(?:は|が|する|手続)/
const effect =
  /追納|老後|将来|もらえる額|受給額|年金額|後から納|あとから(?:払|納)|(?:あと|後)で(?:支払|払|納)|老齢基礎年金|減るの|一部免除|未納との|未納(?:の|と)?違い|免除と(?:納付)?猶予の違い|納付猶予と免除の違い|残り(?:の|を|は)|納めなかった|払わなかった|加算額|受給資格期間/
const amount =
  /所得(?:の)?基準|所得制限|所得の上限|年収.{0,8}(?:まで|以内)|所得はいくら|何円まで|金額の目安|いくらまで|いくら以下|全額か|半額|4分の[13]|何割免除|どれくらい免除|免除額|残りはいくら/
const mixed =
  /(?:国保(?:料)?|国民健康保険(?:料)?)(?:と|や|・|、)(?:国民)?年金|(?:国民)?年金(?:保険料)?(?:と|や|・|、)(?:国保|国民健康保険)/
export function pensionReliefRequest(input: string) {
  const q = input.normalize('NFKC').replace(/\s/g, '')
  const hints = new Map<string, string>()
  const tags = {
    'pension-docs': false,
    'pension-study-docs': false,
    'pension-repeat': false,
    'pension-retro': false,
    'pension-reapply': false,
    'pension-impact': false,
    'pension-threshold': false,
  }
  const stop = new Set<string>()
  const empty = { hints, tags, stop, active: false }
  const school = study.test(q)
  const studentQuery =
    /国民年金/.test(q) &&
    /(?:大学|専門学校|高校)?学生(?:ですが|なので|だと|なら|の間|のとき|の場合|の期間)/.test(q) &&
    /(?:どうな|払わ(?:ず|なく)|払う必要|納める必要|猶予|支払えな|年金を払えな)/.test(q) &&
    !/海外|国外|厚生年金|アルバイト|留学|国保|健康保険|親の扶養|年金基金|留学生|事業所/.test(q)
  const pauseAfterLeaving =
    /(?:失業|離職|退職)/.test(q) &&
    /(?:国民)?年金(?:保険料)?(?:の|を|は|が)?(?:支払[い]?|納付)(?:を)?(?:止め|待って|猶予|免除|一時停止)/.test(
      q,
    ) &&
    !/厚生年金|受給|年金額|振込|企業年金|老齢/.test(q)
  const both = mixed.test(q) && /免除|失業|退職|軽減|減免|安く|離職/.test(q)
  if (!studentQuery && !pauseAfterLeaving && !school && !both && (!focus.test(q) || !relief.test(q)))
    return empty
  if (
    !school &&
    /産前産後|出産(?:予定|免除)|育休|育児休業|法定免除|生活保護|障害(?:基礎|厚生)?年金|被災|災害|地震|コロナ|配偶者からの暴力|妊娠|国民年金基金|遺族年金/.test(
      q,
    ) &&
    !/失業(?:の)?特例|申請免除(?:と|も|の違い)/.test(q)
  )
    return empty
  if (
    /(?:国民年金|年金保険料)(?:の)?(?:免除|納付猶予)?(?:は不要|ではなく|はいい|は除く|じゃなく|以外)|免除ではなく納付|免除の話では|免除を受けない/.test(
      q,
    )
  )
    return empty
  const rejected = /却下|不承認|認められなかった|通らなかった|審査に落ち/.test(q)
  const dispute = /不服|審査請求|争いた|争う/.test(q)
  if (rejected || dispute) {
    tags['pension-reapply'] = !dispute || /再申請|もう一度申請|改めて申請/.test(q)
    for (const id of ['pensionfee', 'pensiondue', 'national']) stop.add(id)
    return { hints, tags, stop, active: true }
  }
  const job = loss.test(q)
  // Avoid projecting another payment's relief, deadline or income onto a pension question.
  const explicit =
    /(?:国民年金(?:保険料)?|年金保険料|年金)(?:が|の|は|を|も|って|で|に|、|:)?(?:失業(?:による|したときの|中の|の)?|特例|離職(?:の|後の|による)?|保険料(?:の)?)?(?:免除|申請免除|特例免除|特例期間|納付猶予|払え(?:な|ず|ません|ん|そうにな)|支払いが|猶予|減免|減額|失業特例)|国民年金(?:保険料)?(?:を|は|が|の)?[^。!?]{0,10}(?:納付猶予|免除)/.test(
      q,
    )
  if (
    !school &&
    !both &&
    !explicit &&
    /国保|国民健康保険|住民税|所得税|医療費|健康保険|介護保険|所得控除|借金|債務|ローン|自動車税|税金|遺産|相続|奨学金|扶養控除/.test(
      q,
    )
  )
    return empty
  const part = q
    .split(/[。!?;]|別件|それと|一方で/)
    .filter(
      (line) =>
        /年金|学生納付/.test(line) ||
        !/(?:住民税|所得税|国保|健康保険|介護保険|失業手当|雇用保険|基本手当|給付|給与所得|退職金|法定の|自動車|運転免許)/.test(
          line,
        ),
    )
    .join('。')
  const repeat = annual.test(part)
  const past = arrears.test(part)
  const byMonth = /(?:\d{2,4}|令和\d+)年\d{1,2}月分/.test(part)
  const proof = office.test(
    part.replace(
      /(?:国保(?:料)?|国民健康保険(?:料)?|(?:国民)?年金)(?:への?|の|に)?(?:加入|切り?替え?)(?:の)?(?:手続き?|届出|方法)|(?:国保(?:料)?|国民健康保険(?:料)?)(?:への?|の|に)?手続き?/g,
      '',
    ),
  )
  const fee = effect.test(part)
  const year = cycle.test(part)
  const amountOnly = amount.test(part)
  const subject = part
    .replace(
      /(?:申請期限|期限|手続き?|給付|失業手当|基本手当|納付|受給|加入|資格|手当|国保(?:料)?の加入)(?:の)?(?:対象)?(?:期間|はいつまで|は何月まで|いつまで|何か月間)/g,
      '',
    )
    .replace(
      /いつからいつまでの所得|いつまでに|いつまで申請|申請(?:できる)?(?:期間|時期|はいつまで)|何か月前/g,
      '',
    )
  const range =
    job &&
    (when.test(subject) ||
      /失業(?:による|の)?特例免除?(?:は|の)?期間|免除(?:の)?期間|失業等の特例の適用月/.test(subject) ||
      (!limit.test(part) &&
        !past &&
        !proof &&
        !fee &&
        !year &&
        !repeat &&
        /いつまで|何月まで|どのくらいの間/.test(subject)))
  const explicitLimit =
    limit.test(part) || /申請できる期限|猶予申請の期限|免除.{0,4}期限は|特例.{0,4}期限は/.test(part)
  const due = explicitLimit || (byMonth && (past || (!range && !year && /いつまで|どうなる/.test(subject))))
  const ask = eligible.test(
    subject.replace(
      /(?:離職票|受給資格者証|受給資格通知|学生証|証明書)(?:の写し)?(?:は|が|を|でも)?使え[るま]?|免除を受けられる期間|申請できるのはいつまで|申請できる(?:期間|期限)|対象年度|誰の書類|対象となる月/g,
      '',
    ),
  )
  const checkPerson = ask && !(past && !/所得|世帯主|配偶者|年齢|親|条件|要件|誰|だれ|対象[かに]/.test(part))
  const test =
    studentQuery ||
    pauseAfterLeaving ||
    checkPerson ||
    (!range && !year && !due && !proof && !past && !repeat && !fee && !amountOnly)
  const key = q.match(study)?.[0] ?? q.match(relief)?.[0] ?? '国民年金'
  if (test) hints.set('penrelief', key)
  if (range) hints.set('penwindow', q.match(loss)?.[0] ?? key)
  if (year) hints.set('penyear', q.match(cycle)?.[0] ?? key)
  if (due) hints.set('penlimit', q.match(limit)?.[0] ?? key)
  if ((proof && !repeat) || /離職票|受給資格(?:者証|通知)|必要書類|学生証|申請先|どこで|添付/.test(part))
    tags[school ? 'pension-study-docs' : 'pension-docs'] = true
  if (studentQuery) tags['pension-study-docs'] = true
  if (repeat) tags['pension-repeat'] = true
  if (past || (due && !byMonth)) tags['pension-retro'] = true
  if (fee) tags['pension-impact'] = true
  if (amountOnly) tags['pension-threshold'] = true
  if (
    !/国民年金(?:の)?保険料(?:の)?(?:月額|年額|金額|はいくら|の額)|国民年金の月額|通常の(?:保険料|国民年金)|国民年金保険料と|保険料はいくら|第1号の保険料|免除前の保険料/.test(
      q,
    )
  )
    stop.add('pensionfee')
  if (
    !/納付期限|納期限|いつまでに(?:払|納)|支払(?:い)?期限|納付はいつ|保険料(?:は|を)いつ(?:まで|払)|引き落とし日/.test(
      q,
    )
  )
    stop.add('pensiondue')
  if (
    !/国民年金.{0,6}(?:加入(?:する|でき|義務|が必要|する義務|は|年齢|区分)|何号|に入る)|第1号の条件/.test(q)
  )
    stop.add('national')
  if (!/受給開始|もらえる年齢|老齢年金は|受取開始|年金は何歳から/.test(q)) {
    stop.add('pensionbase')
    stop.add('pensionstart')
    stop.add('pensionpay')
  }
  return { hints, tags, stop, active: true }
}
