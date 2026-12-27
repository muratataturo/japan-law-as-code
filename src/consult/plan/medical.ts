import { lifeRequests } from '../../router/life.ts'
// Decide which of the separate questions (amount, eligibility, deadline, payment)
// is explicitly requested. Do not infer a recognition, income class or payer.
const benefits = ['sick', 'maternity', 'baby']
const values =
  /支給額|金額|いくら|何円|何万円|日額|何日分|支給期間|何日間|待期|計算(?:方法)?|一時金の額|多胎|増える|加算/
const filing = /申請期限|請求期限|時効|請求はいつまで|申請はいつまで|何年以内|いつまでに(?:請求|申請)/
const forms =
  /申請書|必要な?書類|書き方|記入方法|添付書類|提出先|申請方法|申請の仕方|どこで申請|手続き?の方法|電子申請|マイナンバー|口座の?変更|住所変更の方法|現況届|証明書|を証明する書類|再発行|ダウンロード|郵送先|振込先|審査状況/
const child = '児童手当'
const singles = ['childrequest', 'childamount', 'childage', 'childmonth']
const familyPay = /出産手当金|産休(?:中の)?手当|出産育児一時金|出産一時金/
export function medicalTopics(
  s: string,
  topics: Map<string, string>,
  notices: string[],
  withheld: string[],
  life = lifeRequests(s),
) {
  if (
    !/(?:医療|国保|健保|健康保険|けんぽ|保険診療|病院|後期高齢|任意継続|療養費|出産|産休|お産|傷病|介護保険|児童手当|標準報酬|報酬月額|休んだら)/.test(
      s,
    )
  )
    return
  const add = (id: string, word: string) => {
    if (!topics.has(id)) topics.set(id, word)
  }
  const drop = (...ids: string[]) => {
    for (const id of ids) if (topics.delete(id)) withheld.push(id)
  }
  const mention = (re: RegExp, id: string) => {
    const m = s.match(re)
    if (m) add(id, m[0])
  }
  const note = (t: string) => {
    if (!notices.includes(t)) notices.push(t)
  }
  if (/出産手当金(?:と|、|や|と出産)一時金|一時金(?:と|、|や)出産手当金/.test(s)) add('baby', '一時金')
  if (
    /介護保険(?:は|の)?何号|介護保険(?:と|や|・)後期高齢者.{0,10}(?:何歳|加入年齢)|後期高齢者.{0,6}介護保険.{0,10}何歳/.test(
      s,
    )
  )
    add('carecover', '介護保険')
  if (/(?:傷病手当金|出産手当金|出産育児一時金|出産一時金|高額療養費|健康保険給付)/.test(s)) {
    if (/出産手当金|出産育児一時金/.test(s) && /医療費控除|医療費を?補[填て]|医療費から差し?引/.test(s)) {
      if (!/(?:出産手当金|出産育児一時金).{0,6}(?:いくら|日額|支給額|何円)/.test(s)) drop('maternity', 'baby')
    }
    if (
      /傷病手当金/.test(s) &&
      /再雇用|給与.{0,4}(?:変わ|下が|上が|減[るっ]|減額)|転職/.test(s) &&
      /影響|変わり|変わる|減額|再計算/.test(s) &&
      !/いくら|日額の計算/.test(s)
    )
      drop('sick')
    if (filing.test(s)) {
      mention(filing, 'benefitlimit')
      if (!values.test(s)) drop(...benefits)
    }
    if (/高額療養費.{0,15}(?:いくら|上限|自己負担|限度額|支給額)/.test(s)) {
      note('高額療養費の限度額は所得区分や月の合算で変わります。ここでは通常の時効の起算日を確認できます。')
      if (!/何割|負担割合/.test(s)) drop('copay', 'seniorrate')
    }
    if (
      forms.test(s) ||
      /いつ振り?込|審査期間|振り?込まれ|支給されない|不支給|振込日|入金日|扶養に入|所得に含|課税され|確定申告|支給決定通知|会社が拒否|退職後も|受け取り方|税金|納税|併給|両方(?:貰|もら|受け取)|もらいながら|支給される条件|支給の有無|両立|照会|口座|銀行|支払制度|毎月もらえ|差額申請/.test(
        s,
      )
    ) {
      if (
        !values.test(s.replace(/税金.{0,4}(?:いくら|何円)|(?:税金|消費税|所得税|住民税)の計算/g, '')) ||
        /支給の有無|照会|を証明する書類/.test(s)
      )
        drop(...benefits)
      note('振込日、書類、退職後の継続や税・扶養での扱いは加入先などに確認してください。')
    }
  } else if (topics.has('sick') && !/傷病手当|給付|いくら/.test(s)) drop('sick')
  if (/雇用保険の傷病手当|労災の傷病|障害手当金|傷病手当金ではなく/.test(s)) drop('sick')
  if (familyPay.test(s)) {
    if (!/産休(?:の|が|は)?(?:何日|いつ|期間|日数|何週)|産前(?:産後)?休業|産前.{0,9}(?:何週|いつ)/.test(s))
      drop('prenatal')
    if (
      !/産休(?:の|が|は)?(?:何日|いつ|期間|日数|何週)|産後休業|産後(?:は|の)?(?:何週|何日)|仕事に戻|復帰|復職|出産後.{0,7}働/.test(
        s,
      )
    )
      drop('postpartum')
    if (/産休(?:の|が|は)?(?:何日|いつ|期間|日数|何週)/.test(s)) {
      add('prenatal', '産休')
      if (!/産休はいつから/.test(s)) add('postpartum', '産休')
    }
  }
  if (
    /標準報酬月額/.test(s) &&
    /傷病手当金|出産手当金|産休手当/.test(s) &&
    !/等級|報酬月額(?:の|を)(?:計算|求め)|報酬月額は何円/.test(s)
  )
    drop('standardpay')
  if (
    topics.has('standardpay') &&
    !/何等級|等級表|等級の計算|どの等級/.test(s) &&
    /保険料率|保険料の額|賞与|随時改定|定時決定|いつ変わる|いつから|届出|手続|証明|厚生年金の標準|改定月|決定通知|育休中/.test(
      s,
    )
  )
    drop('standardpay')
  if (/退職|辞め|やめ|任意継続/.test(s) && /国民健康保険|国保/.test(s)) {
    if (
      /国保(?:への?|と|に|は|の|[、?]|$)|国民健康保険(?:への?|と|に|は|の|[、?]|$)/.test(s) &&
      /任意継続|退職.{0,12}(?:変更|加入|切り?替|手続|届出)|いつまで|何日以内|締切/.test(s)
    )
      mention(/国民健康保険|国保/, 'nhi')
    if (/任意継続/.test(s)) add('voluntary', '任意継続')
  }
  if (
    (topics.has('nhi') || topics.has('voluntary') || /任意継続|(?:国保|国民健康保険)(?:料|税)/.test(s)) &&
    /保険料|保険税|月額|いくら|安い|得です|安く|減免|軽減|脱退|やめたい|納付|やめる|喪失手続|扶養に入れ|口座振替|どこで/.test(
      s,
    )
  ) {
    if (/(?:国保|国民健康保険).{0,5}加入する期限/.test(s) && /任意継続の保険料/.test(s)) drop('voluntary')
    else if (
      !(
        life.hints.has('voluntary') &&
        life.hints.has('nhi') &&
        /どこで|脱退|やめる|喪失手続/.test(s) &&
        !/保険料|減免|保険税/.test(s)
      ) &&
      !/任意継続(?:の|を|に)?(?:申請|申し込む|申出|加入|手続き?)?(?:の)?期限|加入期限|加入条件|[何0-9]+日以内|何か月以上|いつまでに|申出期限|加入の届出|切り?替えの?期限/.test(
        s,
      )
    )
      drop('nhi', 'voluntary')
    if (
      !life.hints.has('nhi') &&
      !life.guides.has('switch-health') &&
      !life.stop.has('nhi') &&
      !life.hints.has('volend') &&
      !life.hints.has('nhiexit') &&
      !life.hints.has('nhistart')
    )
      note(
        '退職後の保険料の比較、減免や脱退の手続きは計算できません。通常の加入条件や届出期限を確認できます。',
      )
  }
  if (/任意継続.{0,8}(?:終了|満了|喪失|やめ|から国保)/.test(s) && !/退職.{0,7}(?:翌日|時)/.test(s))
    drop('nhi', 'voluntary')
  if (/後期高齢者|(?:7[5-9]|[89]\d)歳(?:以上)?の(?:医療|受診|窓口)/.test(s)) {
    if (/負担割合|自己負担|窓口負担|何割|[123]割負担/.test(s)) {
      mention(/負担割合|自己負担|窓口負担|何割|[123]割負担/, 'seniorrate')
      if (!/小学生|就学|70歳|74歳|75歳未満|国保|被扶養者|健保の負担/.test(s)) drop('copay')
    }
    const elder = s.split(/介護保険/)[0]
    if (
      /(?:何歳から|加入条件|対象年齢|加入年齢|いつから加入|何歳で加入)/.test(s) &&
      !(/後期高齢者/.test(elder) && !/何歳|年齢|加入/.test(elder) && /負担/.test(elder))
    )
      mention(/後期高齢者/, 'seniorcover')
  }
  if (
    (topics.has('copay') || topics.has('seniorrate')) &&
    !/何割|負担割合|[123]割/.test(s) &&
    /払戻|上限|助成|補助|免除|医療費控除|保険料|償還|給付金|介護サービス/.test(s)
  )
    drop('copay', 'seniorrate')
  if (
    /保険証.{0,10}(?:忘れ|紛失|なく|無く|ない|無し|なし)|無保険|自由診療|保険適用外|自費診療|労災指定/.test(s)
  )
    drop('copay', 'seniorrate')
  if (
    topics.has('carecover') &&
    !life.hints.has('carecover') &&
    /保険料|サービス|保険証|被保険者証|ケアマネ|要介護|認定申請|給付|保険施設|負担割合|更新/.test(s) &&
    !/何歳から(?:介護保険に)?入|加入年齢|加入条件|(?:第?[12]号).{0,11}(?:違い|年齢)|何号/.test(s)
  )
    drop('carecover')
  if (
    topics.has('seniorcover') &&
    /窓口|自己負担|負担割合|保険料|保険証|被保険者証|手続|医療費の助成|届出|葬祭費/.test(s) &&
    !/何歳から|年齢|切り?替わる|加入条件|いつから加入|障害認定で加入/.test(s)
  )
    drop('seniorcover')
  if (s.includes(child)) {
    if (/児童手当と年金の振り?込(?:み)?月|年金と児童手当の振り?込(?:み)?月/.test(s)) add('pensionpay', '年金')
    const application = /申請|手続|認定請求|15日特例|届出|申し?込/
    const timing =
      /何月分から|(?:申請|請求|手続).{0,10}(?:し?忘れ|失念|間に合わ|遅|期限|いつ|翌月|過ぎ|何日)|(?:申請|認定請求)し?そびれ|いつまでに?申請|15日特例|出生後.{0,12}(?:期限|何日|いつまで)|開始月|何日以内/
    if (
      timing.test(s) ||
      (application.test(s) && /いつからもらえ|申請はいつまで|支給開始|いつから受給|期限/.test(s))
    )
      mention(timing.test(s) ? timing : application, 'childrequest')
    if (
      /(?:何歳まで|対象年齢|高校生まで|何歳から|年齢制限|何歳で終|月額.{0,3}変わる|3歳で減|何歳で減|(?:もら|貰|受け取)えるのはいつまで|いつまで(?:もらえ|貰え|支給|受給))/.test(
        s,
      )
    )
      mention(/何歳|対象年齢|高校生|年齢制限|いつまで|3歳で|月額/, 'childage')
    else if (application.test(s) || /振込|振り?込|いつまでに/.test(s)) drop('childage')
    const missedDeposit =
      /(?:振り?込まれ|入金され|支給され|届い|振り?込んでくれ)(?:て(?:い|おり)?)?(?:い?な[いかく]|ません|ず|いません)|未(?:入金|振込|支給)|振込が(?:ない|ありません)|振込先の変更/
    const payMonth =
      /(?:振り?込(?:み)?|支払(?:い)?|支給|入金)(?:予定|する)?日(?:は|が|って|を)?(?:何日|何月|いつ|教えて|知りたい|と(?:金額|月額|いくら|額)|$|[。!?])|(?:もら|貰|受け取)える(?:のは)?(?:何月|月(?!額|分))|いつもらえる/
    if (
      (payMonth.test(s) ||
        /いつ(?:振り?込|支払|もらえる|支給)|(?:支給|振り?込|支払|入金)(?:み|い|は|月)?(?:いつ|何月|月|何回)|年に何回|支払期月/.test(
          s,
        )) &&
      !/初回|最初の振込/.test(s) &&
      !missedDeposit.test(s)
    )
      mention(payMonth.test(s) ? payMonth : /振り?込|支払|支給|入金|いつもらえる|年に何回/, 'childmonth')
    if (missedDeposit.test(s) || /初回|最初の振込|振り?込み?先|口座/.test(s)) drop('childmonth')
    if (
      /児童手当の?(?:月額|額|金額)|(?:いくら|何円|月額|第[三3]子|加算)[^。!?、]{0,7}児童手当|多子加算|何人目から|第[三3]子(?:以降|の?加算)|児童手当.*(?:きょうだい|[0-9]人).*(?:いくら|月額)/.test(
        s,
      )
    )
      add('childamount', child)
    if (
      /児童手当.{0,15}(?:いつから申請|いつからもらえる|支給開始)|児童手当は何月分から/.test(s) &&
      !topics.has('childage')
    )
      add('childrequest', child)
    const olderChild =
      /大学生(?:年代|でない|ではない|でなくても|に限)|学生(?:でない|ではない|でなくても)|18歳.{0,8}22歳|高校卒業後|(?:19|2[0-2])歳|進学していない|進学していません/.test(
        s,
      ) &&
      /加算|数え|含(?:め|ま)|カウント|対象に(?:なる|なり)|多子|何人目|第[3三]子/.test(s) &&
      !/所得制限|世帯主変更|受給者変更/.test(s)
    if (olderChild || life.guides.has('child-count')) add('childage', child)
    if (
      (olderChild ||
        life.guides.has('child-count') ||
        /額改定.{0,20}(?:持ち物|書類|持参|添付|必要なもの|必要な物|持っていく)/.test(s)) &&
      !/月額|いくら|何円|金額|支給額|計算|総額|試算/.test(s)
    )
      drop('childamount')
    if (/3歳で減|3歳にな/.test(s) && !/申請|請求/.test(s)) drop('childrequest')
    if (
      forms.test(s) ||
      missedDeposit.test(s) ||
      /転出届|公務員の|差押|受給者変更|離婚|監護者|里親|所得制限|誰が|振り?込まれない|支給されない|支給証明|課税証明|滞納|貸付|口座|返還/.test(
        s,
      )
    ) {
      if (/額を証明|証明する書類|所得制限.{0,7}(?:いくら|金額|何円)/.test(s) && !/支給額|月額/.test(s))
        drop('childamount')
      if (!timing.test(s) && !/月額|いくら|何歳まで|支給額|何円|金額|負担割合/.test(s)) drop(...singles)
      note('児童手当の書類、受給者の認定、個別の入金状況は市区町村や勤務先に確認してください。')
    }
  }
  if (forms.test(s)) {
    if (!/期限|加入条件|いつまで|何日以内|切り?替えの期限|何歳/.test(s) && !life.hints.has('voluntary'))
      drop('voluntary', 'nhi', 'seniorcover', 'carecover')
    if (!/何割|申請期限|時効|何歳/.test(s)) drop('copay', 'seniorrate')
  }
}
