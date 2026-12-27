import type { BillingGuide } from '../consult/billing-guides.ts'
import { pensionReliefRequest } from './pension-relief.ts'
import { billingRequest } from './billing.ts'
import { householdDates } from './households.ts'
// A family may be asking about several people at once. Keep the payer,
// the individual moving home and the person leaving coverage distinct.
const child = /児童手当|子(?:供|ども)手当|こども手当/
const born =
  /(?:子(?:供|ども)?|こども|赤ちゃん|赤ん坊|息子|娘|長[男女]|[第初]?[1一]子)(?:が|を|は)?(?:誕生|生まれ|うまれ|産まれ|産[んみ])|出産|出生|生まれたばかり|新生児/
const school =
  /(?:高校生|高校[1-3一二三]年|高校に通|高校生相当|高校年代|1[5-8]歳|中学生|義務教育|高校を中退|高校に(?:進学|行っていない))/
const employment = /働[いく]|仕事|就(?:労|職)|勤め|アルバイト|バイト|正社員|収入|稼[いぐ]|給料/
const livingApart = /離婚|別居|調停|単身赴任/
const officer = /公務員|教職員|県職員|市職員/
const ranking = /第[三3]子|[三3]人目|[子人]の数|人数|カウント|きょうだい|数え方|多子|数えられ/
const address = /転居|転出|転入|住所(?:地|変更|を変|を移|が変)|引[っき]?越|ひっこ[しす]|住民票を移/
const publicHealth = /国民健康保険(?!組合)|国保(?!連|組合)/
const jobPlan =
  /職(?:場|域)(?:の)?(?:健保|健康保険|保険|社会保険|社保)|勤務先|勤め先|就職先|会社(?:員|の|で)|健保組合|被用者保険|社会保険|社保|協会けんぽ/
const medical = /健保|健康保険|医療保険|保険証|社会保険|社保/
const leaving =
  /(?:退職|退社|離職|勤め先を辞め|(?:会社|職場|仕事)を?[や辞]め)(?!しな|せず|していな|する予定はな|しませ)/
const dependent =
  /被扶養|扶養(?:家族|から|に入|で|を外|をはず|だった|を抜|にはい|にして|になっ|です|してい|のまま|中|され)/
const lost = /外[れし]|はず[れし]|抜け|脱退|喪失|失[いっう]|入れなく|やめ[たる]|辞め[たる]/
const senior = /後期高齢者(?:医療)?|75歳/
const people = /(?:夫|妻|親|[父母]|主人|配偶者|祖父母|旦那|奥さ|家族|子ども)/
const action =
  /手続|届|必要|どう(?:す|な|し|したら|やっ)|加入|申請|申込|切り?替|選択肢|どんな|どのように|どうなる|選べ|どっち|どちら|何をす|どこ|考えれば|どういった/
const filing = /申請|認定請求|申込|手続|何が必要|窓口|どこで|どちらに|届け?出/
const period = /期限|いつまで|何日前|何日以内|間に合|遅れ|何月分|開始月|締(?:め)?切/
const careCost = /介護保険(?:の)?(?:料|の?支払|の?納付|の?天引)|介護掛金/
const unpaid = /未払い?|未納|納めない|納めなかった|払わな|納付しな|滞納|督促|支払え|払えな/
const premiumCost = /金額の計算|いくら|保険料率|保険料(?:の?額|が高|の?試算)|保険料控除|減額|減免|低所得|免除/
const oldToNew =
  /(?:会社|職場|職域|勤め先|勤務先|組合|事業所|社会|他社).{0,12}(?:健康保険|社保|健保|保険)(?:から|を(?:やめ|脱退|抜け|外れ|辞め)).{0,11}(?:国民健康保険|国保)|(?:社保|社会保険|協会けんぽ)から(?:国民健康保険|国保)/
const newToOld =
  /(?:国保|国民健康保険)(?:から|を(?:やめ|脱退|抜け)).{0,12}(?:職場|社保|会社|協会けんぽ|社会保険|勤務先|家族)|就職(?:して|した|後|し|が決まっ)|(?:会社|職場|勤務先|家族).{0,16}(?:に加入し[また]|に入(?:[っりる]|ります)|の扶養にな|被扶養者に|扶養家族に)/
const qn =
  /どうす|いつ|すること|できます|できる|していい|しても|いいです|良いです|ほしい|したい|間に合|先に|必要|よいです|手続/
const prior =
  /前に|前もって|事前に|あらかじめ|先に|先行|まだ.{0,14}(?:いない|ない)|完成(?:する|し[てま])|来(?:週|月)|明日|あさって|明後日|予定|住む前/
const papers =
  /印鑑|休日|証明書をもら|書き方|代理|持ち物|必要書類|委任|証明書の再発行|手数料|申請書|提出先|何時|何日前/
const abroad = /国外|海外|帰国|入国|出国|在留|永住|外国籍|国籍|外国|滞在先|転居先が未定/

export type LifeGuide =
  | BillingGuide
  | 'moving-early'
  | 'moving-mail'
  | 'moving-wedding'
  | 'nhi-transfer'
  | 'health-reimburse'
  | 'senior-reimburse'
  | 'child-work'
  | 'child-add'
  | 'health-transfer'
  | 'child-count'
  | 'child-office'
  | 'child-separated'
  | 'child-place'
  | 'switch-health'
  | 'nhi-signup'
  | 'nhi-employment'
  | 'nhi-aged'
  | 'nhi-relative'
  | 'nhi-study'
  | 'nhi-reimburse'
  | 'care-start'
  | 'care-unpaid'
  | 'after-voluntary'
  | 'retirement-card'
  | 'member-family'

// Which insurer covered the visit? Age, the presence of a My Number card
// or the place where someone works is not enough to select one.
function claimGuide(s: string): LifeGuide | 'ask' | undefined {
  if (
    !/治療用装具|コルセット|治療用眼鏡|療養費|装具.{0,8}(?:作|立替|支払)|自費|全額.{0,6}(?:払|支払|負担|立替|立て替)|10割.{0,4}(?:払|支払|負担)|医療費.{0,10}(?:立替|立て替)/.test(
      s,
    )
  )
    return
  if (!/装具|コルセット|治療用眼鏡|療養費|診療|医療費|病院|受診|診察|マイナ保険証|資格確認書|保険証/.test(s))
    return
  if (
    /高額療養|自由診療|自費診療|保険適用外|美容医療|ATM|ＡＴＭ|詐欺|騙|国民健康保険組合|国保組合|海外|医療費控除|労災|通勤災害|交通事故|補装具費|業務上|時効|医療費の貸付|年末調整|いくらまで|治療費の貸付|レンタル|入院時食事|限度額適用|未加入|無保険|全額返還|架空請求|[国健]保組合の独自/.test(
      s,
    )
  )
    return
  if (!/療養費|作[っりる]|払|立て?替|手続|申請|戻|返[っ金]|負担|得られ/.test(s)) return
  const plans: LifeGuide[] = []
  if (publicHealth.test(s)) plans.push('nhi-reimburse')
  if (/後期高齢(?:者|医療)/.test(s)) plans.push('senior-reimburse')
  if (
    /協会けんぽ|協会健保|健康保険組合|健保組合|(?:職場|会社|勤め先|勤務先)の?(?:社保|健保|健康保険)/.test(s)
  )
    plans.push('health-reimburse')
  if (plans.length === 1) return plans[0]
  if (
    !/組合国保|国保組合|外国の保険|共済組合|旅行保険|民間保険|損害保険|ペット保険|生命保険|自費出版/.test(s)
  )
    return 'ask'
}
export function missingInsurer(q: string) {
  return claimGuide(q) === 'ask'
}

function routePart(s: string, hints: Map<string, string>, guides: Set<LifeGuide>, stop: Set<string>) {
  const add = (id: string, word: RegExp) => {
    const v = s.match(word)?.[0]
    if (v && !hints.has(id)) hints.set(id, v)
  }
  if (child.test(s) && !/児童手当(?:の話)?(?:は|が|の)?(?:いらない|不要|ではなく|じゃなく|以外)/.test(s)) {
    const employee = school.test(s) && employment.test(s)
    const second =
      /既に受給|すでに受給|手当を?受給中|手当を?受け(てい|取ってい)|第[2-9二三四五六七八九]子|次の子|[2-9二三四五六七八九]人目|増額(?:の|改定)?申請/.test(
        s,
      )
    if (
      second &&
      born.test(s) &&
      !livingApart.test(s) &&
      !officer.test(s) &&
      /申請|手続|額改定|必要|いつまで|届出|いつから|やること/.test(s)
    ) {
      guides.add('child-add')
      stop.add('childrequest')
    }
    const ordinary =
      born.test(s) &&
      !second &&
      !/(?:増額|第[2-9二三四五六七八九]子|出産(?:費|手当金|育児一時金)だけ|児童扶養手当のみ|里帰り|予定日の変更)/.test(
        s,
      )
    if (
      livingApart.test(s) &&
      /受給|申請|手続|受け取|名義|優先|資料|証明|確認書|もら|必要|届|支給先|口座/.test(s)
    )
      guides.add('child-separated')
    else if (
      officer.test(s) &&
      (/勤務先|転職|退職|退官|採用|ではなくな|にな|公務員を辞め|受給|受け取/.test(s) || filing.test(s))
    )
      guides.add('child-office')
    else if (
      /里帰り|届け出先|申請先|認定請求先|どこに申請|どこで申請|どこに届け|住所地以外|実家で申請|出生地/.test(
        s,
      )
    )
      guides.add('child-place')
    if (
      ordinary &&
      !guides.has('child-office') &&
      !guides.has('child-separated') &&
      (!guides.has('child-place') || period.test(s)) &&
      (filing.test(s) ||
        /受け取るに|もらうに|受給(?:する|できる)に|どうすれ|始める|初めての請求/.test(s) ||
        period.test(s)) &&
      !/支給額|遅延|入金|振り?込まれ|手続き?不要|用紙|出生届だけ|持ち物|必要書類|現況届|オンライン申請の受付/.test(
        s,
      )
    )
      add('childrequest', child)
    if (
      /(?:転入|転出|市外に引っ越|住所が変わ)/.test(s) &&
      /認定請求|支給開始|何月分|期限|いつまでに申請|申請は何日/.test(s) &&
      !officer.test(s)
    )
      add('childrequest', child)
    if (
      /高校を卒業|高校卒業後|高校を中退/.test(s) &&
      !ranking.test(s) &&
      /どうな|いつまで|対象|何歳|受給/.test(s)
    )
      add('childage', child)
    if (
      employee &&
      !ranking.test(s) &&
      /支給|受給|もら|貰|対象|打ち切|払われ|いつまで|終わ|受け取|止ま|もらえ|もらっ|資格|関係|継続|どうな|何歳|児童手当(?:の)?手続/.test(
        s,
      )
    ) {
      add('childage', child)
    }
    if (
      /就労収入|本人に収入|別居して働|収入が多|稼いで|就職で申告/.test(s) &&
      !ranking.test(s) &&
      !guides.has('child-separated')
    )
      guides.add('child-work')
    if (
      ranking.test(s) &&
      /就職|働い|別居|負担|社会人|大学生|大学に行|カウント/.test(s) &&
      !/第[3三]子(?:の|の?月額|なら)?(?:金額|いくら|加算額)|(?:進学していません|進学していない)/.test(s)
    )
      guides.add('child-count')
  }
  if (
    !abroad.test(s) &&
    !/転出届(?:不要|は不要)|本人確認|車|免許|所得|住民税|[市区町村都道府県]民税|給付金|国保|国民健康保険|住宅ローン控除/.test(
      s,
    )
  ) {
    if (
      /婚姻届|結婚の届/.test(s) &&
      /転入(?:の)?(?:届|手続)/.test(s) &&
      /先に|どちら|どっち|順番|順序|同時/.test(s)
    ) {
      guides.add('moving-wedding')
      if (!/何歳|適齢|[0-9]歳|年齢|未成年/.test(s)) stop.add('marriage')
      if (!/転入.{0,10}(?:期限|何日以内|いつまで)|何日以内に転入/.test(s)) stop.add('movein')
    }
    if (/引越し?業者|引っ越し?業者|引越代金|引っ越しの見積/.test(s) && !/いつまで|期限|何日/.test(s))
      stop.add('moveout')
    const inward =
      /転入(?:の)?(?:届|手続|したい|すること)|(?:引[っき]?越し?|新築|新居|引渡|住む|住み始め|入居|市外から).{0,30}住民票(?:だけ)?(?:を)?(?:先に)?(?:移|異動)/
    const outward = /転出(?:の)?(?:届|手続|したい|すること)|旧住所(?:地)?での?手続/
    const remote =
      /郵(?:送|便)|ポスト|切手|窓口|行けな|行けず|行けま|行くことができ|出向け|出向く|来庁|来所|帰れな|帰れず|オンライン|ネットで|マイナポータル|電子申請/
    if (
      !guides.has('moving-wedding') &&
      inward.test(s) &&
      prior.test(s) &&
      qn.test(s) &&
      !remote.test(s) &&
      !papers.test(s) &&
      !/住民票の写し/.test(s)
    ) {
      if (/市内で|区内で|同じ市|市内の転居/.test(s)) add('movewithin', inward)
      else if (/転入|市外|他(?:の|市)|別の市|県外|転出/.test(s)) add('movein', inward)
      else guides.add('moving-early')
    }
    if (
      !stop.has('moveout') &&
      outward.test(s) &&
      prior.test(s) &&
      qn.test(s) &&
      !papers.test(s) &&
      !remote.test(s) &&
      !/転出証明書|紛失|本人確認|引越しワンストップ/.test(s)
    )
      add('moveout', outward)
    if (outward.test(s) && remote.test(s) && /郵送|郵便/.test(s) && !/切手|手数料|郵便番号|何日で届/.test(s))
      guides.add('moving-mail')
    if (
      /(?:住む|引[っき]?越す|入居|住み始める|家の完成)前/.test(s) &&
      /住民票を取|転入届を出す前|住居表示|住民登録|転居手続/.test(s) &&
      !/転入(?:の)?手続/.test(s)
    )
      guides.add('moving-early')
  }
  if (
    careCost.test(s) &&
    !/医療費控除|保険料控除|年末調整|確定申告|所得税|法定調書|源泉徴収票|年金の住民税|控除でき|控除する|障害年金の控除/.test(
      s,
    )
  ) {
    if (unpaid.test(s) && !/猶予の要件|すでに払|滞納していな|未納なし/.test(s)) guides.add('care-unpaid')
    const birthday =
      /(?:満)?65歳(?:に(?:な[りるっ]|達[しす])|を(?:迎|むか)|の誕生日|から|以降)|65才の誕生日|65歳到達/
    if (
      birthday.test(s) &&
      !unpaid.test(s) &&
      !premiumCost.test(s) &&
      !/要介護|給付|認定申請|サービス|更新|保険証/.test(s)
    )
      add('carecover', birthday)
    if (
      /納付書|二重|天引|普通徴収|特別徴収|年度の途中|支払方法|支払[い月]|いつから納|第1号に切/.test(s) &&
      !unpaid.test(s) &&
      (birthday.test(s) || /第1号|65歳以上/.test(s))
    )
      guides.add('care-start')
  }
  const claim = claimGuide(s)
  if (claim && claim !== 'ask') guides.add(claim)
  if (claim === 'senior-reimburse' && !/何歳から|いつから加入|対象年齢|障害認定|何歳で/.test(s))
    stop.add('seniorcover')
  if (
    !medical.test(s) &&
    !publicHealth.test(s) &&
    !senior.test(s) &&
    !/任意継続|資格確認書|資格情報のお知らせ|協会けんぽ/.test(s)
  )
    return
  const free = publicHealth.test(s),
    hasEmployer = jobPlan.test(s)
  const movingStudy =
    free &&
    !abroad.test(s) &&
    /学生|大学|短大|専門学校|学校|進学|入学|修学|マル学|学業/.test(s) &&
    /転出|仕送|別居|市外|転居|引越|引っ越|他県|マル学/.test(s) &&
    !/国民年金の学生納付特例|学生納付猶予/.test(s)
  const family75 = senior.test(s) && people.test(s) && dependent.test(s) && /扶養|保険/.test(s)
  if (/退職(?:は|を)?(?:しない|しなかった|しませ|せず|していな)|退職の予定がない/.test(s)) {
    stop.add('nhi')
    stop.add('voluntary')
  }
  if (
    /任意継続(?:の申請|の手続き?)?(?:は|を|では)?(?:不要|考えていな|考えていませ|しません|しない|やめて|なく国保)/.test(
      s,
    )
  )
    stop.add('voluntary')
  if (/国保(?:は不要|ではなく|は考えていませ|には入らない)/.test(s)) stop.add('nhi')
  const employerRefund =
    free &&
    /協会けんぽ|職場の健康保険|会社の(?:健保|健康保険)|社保|社会保険/.test(s) &&
    /返還|返納|返し(?:た|ました)|返さなければ|請求が来/.test(s) &&
    /医療費|病院|受診|治療費/.test(s)
  if (employerRefund && /(?:国保|国民健康保険)(?:に|へ|を使|で受診|の保険証|から.{0,8}請求)/.test(s))
    guides.add('health-transfer')
  const endOfPlan =
    /任意継続(?:の|が|を|は|から|期間|健康保険|被保険者|2年|の期間|2年間|に加入して){0,3}(?:[がでの]|後に)?(?:終了|満了|切れ|終わ|期限切|資格を失)/.test(
      s,
    )
  const cardReturn =
    leaving.test(s) &&
    /(?:資格確認書|保険証|資格情報のお知らせ)(?:.{0,18}(?:返却|返す|返せ|返したら|返納|使え|いつまで使|どうする|どうしたら|返した|戻す|返さ|破棄|処分))|返却.{0,15}(?:保険証|資格確認書)/.test(
      s,
    ) &&
    !/離職票|国民年金だけ|雇用保険被保険者証|マイナンバーカードを返|国保の資格確認書/.test(s)
  if (cardReturn) guides.add('retirement-card')
  if (endOfPlan) {
    guides.add('after-voluntary')
    if (!/期間計算|民法|何日後|起算日|初日算入|[0-9]日間?の期間/.test(s)) stop.add('period')
    if (!/退職直後|申し?出期限|退職時に|任意継続に入る条件/.test(s)) {
      stop.add('voluntary')
      stop.add('nhi')
    }
  }
  const switchBack =
    free &&
    newToOld.test(s) &&
    !oldToNew.test(s) &&
    !/退職して再就職しない|再就職(?:しない|の予定はない)/.test(s)
  const leaveEmployer =
    leaving.test(s) &&
    !/(?:退職|退社)(?:金|手当|共済|年金|所得|勧奨)だけ|退職(?:は|を)?しな|退職していな|退職せず|退職の予定がない/.test(
      s,
    )
  const wantsFamily =
    /扶養に(?:入|はい)|被扶養者にな|扶養の条件|被扶養者の要件|扶養認定|扶養にでき|扶養にいれ|扶養に入れ|扶養にする|家族を扶養/.test(
      s,
    ) &&
    !/扶養控除|税の扶養|扶養から外れ|扶養を外れ|退職しない|扶養に入らず/.test(s) &&
    (medical.test(s) || free || /協会けんぽ/.test(s)) &&
    !family75 &&
    !/扶養に入った|扶養に入りました|被扶養者になりました|扶養になった/.test(s)
  if (wantsFamily) guides.add('member-family')
  if (movingStudy) {
    guides.add('nhi-study')
    stop.add('nhi')
  }
  if (family75) {
    guides.add('nhi-relative')
    if (!/(?:本人|私自身|夫自身|妻自身).{0,13}(?:加入条件|何歳から加入|対象年齢)/.test(s))
      stop.add('seniorcover')
    stop.add('nhi')
  } else if (
    free &&
    senior.test(s) &&
    /後期高齢/.test(s) &&
    /手続|脱退|自動|国保をやめ|届け出|届出/.test(s) &&
    !premiumCost.test(s)
  ) {
    guides.add('nhi-aged')
    if (!/何歳|何日から|加入条件|障害認定/.test(s)) stop.add('seniorcover')
    stop.add('nhi')
  } else if (
    switchBack &&
    !employerRefund &&
    !wantsFamily &&
    !/再就職はしない|就職しな|就職していな|保険料の比較|過去の保険料/.test(s) &&
    /手続|必要|脱退|国保をやめ|返[す却納]|資格確認書|抜け|保険証|どうす|どうな|二重|届け|届出|自動|資格喪失/.test(
      s,
    ) &&
    !/社会保険から国保|国保の加入要件/.test(s)
  ) {
    guides.add('nhi-employment')
    stop.add('nhi')
  } else if (
    free &&
    !movingStudy &&
    !leaveEmployer &&
    address.test(s) &&
    !abroad.test(s) &&
    /加入|手続|切り?替え|届出|どうなる|資格確認書|住所変更/.test(s) &&
    !/保険料|滞納|送付先|被扶養者/.test(s)
  ) {
    guides.add('nhi-transfer')
    stop.add('nhi')
  } else if (
    !movingStudy &&
    !endOfPlan &&
    !wantsFamily &&
    ((dependent.test(s) && lost.test(s) && (medical.test(s) || free)) ||
      (free &&
        /(?:国保|国民健康保険)(?:に|の)?(?:加入|入る|入りた|入れ)/.test(s) &&
        (/何が必要|書類|資格喪失証明|窓口|必要なもの|どこで/.test(s) ||
          (!leaveEmployer &&
            !oldToNew.test(s) &&
            /どう(?:やって|すれ|したら)|加入方法|加入の仕方|入りたい/.test(s)))))
  ) {
    if (!/所得控除|税金の扶養|雇用保険の扶養/.test(s)) guides.add('nhi-signup')
    if (!leaveEmployer || (dependent.test(s) && people.test(s) && /私は|私が|妻も|子も|夫も/.test(s)))
      stop.add('nhi')
  }
  if (family75 || movingStudy || switchBack || endOfPlan || employerRefund) return
  if (cardReturn && !/どの保険|選択肢|任意継続|国保|国民健康保険|今後の健康保険/.test(s)) return
  const compareBoth =
    free && /任意継続/.test(s) && /安い|得(?:な|です)|比較|高い|保険料.{0,8}(?:違|比べ)/.test(s)
  if (compareBoth) guides.add('switch-health')
  const after =
    leaveEmployer &&
    medical.test(s) &&
    (hasEmployer ||
      /退職後の?(?:健康保険|医療保険|健保)|健康保険(?:を|は|から|の手続き?は|の資格)|どの健康保険|入れる健康保険/.test(
        s,
      ))
  if (
    after &&
    action.test(s) &&
    !/保険証(?:は|の)?再発行|資格確認書を再発行|保険証を(?:なく|紛失)|失業手当|傷病手当|出産手当|育児休業|産休|国民年金だけ|手当金|海外|退職金の|離職票|任意継続だけ|任意継続は不要|国保は不要/.test(
      s,
    ) &&
    !/加入期間証明|加入証明書|資格喪失証明書の発行|再発行|資格喪失届を出すのは|事業主が|任意継続(?!と|、|や|か|より|以外)/.test(
      s,
    ) &&
    !premiumCost.test(s) &&
    !free &&
    !stop.has('nhi') &&
    !stop.has('voluntary') &&
    !dependent.test(s)
  ) {
    add('voluntary', leaving)
    add('nhi', medical)
  }
  if (
    (after || oldToNew.test(s)) &&
    free &&
    action.test(s) &&
    !stop.has('nhi') &&
    !/再就職先|資格情報のお知らせ|介護保険料|保険料の計算|出産|海外|国保ではなく|国保以外/.test(s)
  )
    add('nhi', publicHealth)
  if (
    after &&
    !wantsFamily &&
    /家族(?:の|も)扶養|家族の被扶養者|保険料の比較|保険料はどちら|どの保険が(?:一番|安)|健康保険の比較|健康保険の選び方/.test(
      s,
    )
  )
    guides.add('switch-health')
}
export function lifeRequests(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const hints = new Map<string, string>(),
    guides = new Set<LifeGuide>(),
    stop = new Set<string>()
  if (
    /年金|保険|国保|健保|社保|手当|転出|転居|転入|住民票|引[っき]?越|引渡|新居|就職|後期高齢|協会けんぽ|療養費|装具|コルセット|任意継続|資格確認書|資格情報のお知らせ/.test(
      q,
    )
  ) {
    for (const part of q.split(/別件|ところで|話は変わ|別の質問|[;]/)) routePart(part, hints, guides, stop)
  }
  for (const part of q.split(/別件|ところで|話は変わ|別の質問|[;]/)) householdDates(part, hints, stop)
  if (/保険|国保|健保/.test(q))
    for (const part of q.split(/別件|ところで|話は変わ|別の質問|[;]/))
      billingRequest(part, hints, guides, stop)
  const relief = pensionReliefRequest(q)
  if (
    relief.active &&
    /退職|離職|仕事を辞め/.test(q) &&
    /(?:国保|国民健康保険)(?:への?|の|に)(?:加入(?:方法|手続き?|届|期限)|切り?替え?|手続き?)/.test(q) &&
    !/脱退|国保をやめ|保険税|国保税|再就職|国保組合|任意継続|転出|海外|加入した|入った|国保.{0,4}不要/.test(q)
  )
    guides.add('nhi-signup')
  for (const [key, value] of relief.hints) hints.set(key, value)
  for (const key of relief.stop) stop.add(key)
  if (hints.has('volend') && /再就職|終了の申出|資格喪失申出|本人の申出/.test(q) && !/[2二]年満了/.test(q))
    guides.delete('after-voluntary')
  for (const id of hints.keys()) stop.delete(id)
  return { hints, guides, stop }
}
export function remoteMove(q: string) {
  return (
    !abroad.test(q) &&
    /転出(?:の)?(?:届|手続)|旧住所への届|転出の申請/.test(q) &&
    /窓口.{0,16}(?:できな|できま|行け|行か|難しい|困難)|(?:行け|出向け|来庁でき|帰れ|行くことができ)(?:な|ませ|ず)|役所に行かず/.test(
      q,
    )
  )
}
