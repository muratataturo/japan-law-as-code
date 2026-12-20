import { parentBenefitIds } from '../../router/parent-benefits.ts'
import { nursingPurposes } from '../../router/nursing.ts'

const familyIds = ['familyhours', 'familyexempt', 'familynight']
const leaveIds = ['parententry', 'parentparts', 'parentend', 'parentnotice', 'parentplus', 'parentpublish']
const flexIds = ['flexremote', 'flexdays', 'flexwork']
const nursingIds = ['nurseage', 'nursecause', 'childcare']

export function parentingTopics(
  s: string,
  topics: Map<string, string>,
  _notices: string[],
  withheld: string[],
) {
  const remove = (...ids: string[]) => {
    for (const id of ids) if (topics.delete(id)) withheld.push(id)
  }
  const use = (id: string, re: RegExp, ok = true) => {
    const trigger = ok && s.match(re)?.[0]
    if (trigger) topics.set(id, trigger)
    else remove(id)
  }
  const hasPayment = [...topics.keys()].some((id) => parentBenefitIds.has(id))
  if (hasPayment || /(?:育児休業|育休|介護休業)(?:中)?の?(?:給付|手当|保険料)/.test(s)) {
    if (
      !/(?:パパ育休|出生時の?育児休業)(?:は|を|の)?(?:何日(?:休め|取れ|とれ|まで|間)|何回|分割|休める|取得できる|期間|いつから|いつまで)/.test(
        s,
      )
    )
      remove('papaleave')
    if (
      !/介護休業と介護休暇|介護休暇と介護休業|介護休業(?:は|を|の)?(?:何日(?:休め|取れ|とれ|まで|間)|何回|分割|休める|取得できる|期間|いつから|いつまで)/.test(
        s,
      )
    )
      remove('careleave')
    if (!/産前(?:は|の)?(?:何|いつ)|産休(?:は|の)?(?:期間|いつから|何日|何週)|出産予定日/.test(s))
      remove('prenatal')
    if (!/産後(?:は|の|に)?(?:何|いつ|働|職場)|産後休業(?:は|の)?(?:期間|いつまで|何日|何週)/.test(s))
      remove('postpartum')
    if (!/会社都合|使用者の責|労基法|休業手当の最低額/.test(s)) remove('suspension')
    if (!/雇用保険(?:に|の)?加入(?:でき|義務|条件)/.test(s)) remove('jobcover')
    if (!/失業|離職|基本手当/.test(s)) remove('jobqual')
    if (topics.has('benefitfree') && !/課税所得|給与所得|年収|別に所得税/.test(s)) remove('income', 'salary')
  }
  if (/介護休暇の?(?:給付|手当)/.test(s) && !/介護休暇(?:は|の)?(?:何日|対象|日数|いつ使)/.test(s))
    remove('carebreak')
  if (/産前産後(?:期間|の)?(?:免除|保険料)|国民年金の?産前産後/.test(s) && !/何週|何日休|いつ働/.test(s))
    remove('postpartum', 'prenatal')
  if (/育(?:休|児休業)の?(?:給付|手当).{0,10}住民税の?納付/.test(s) && !/年収|年俸|給与収入/.test(s))
    remove('income', 'salary')
  if (/(?:パパ育休|出生時育児休業).{0,24}(?:合意書|労使協定|届出書)/.test(s) && !/何日休め|何回|分割/.test(s))
    remove('papaleave')
  if (/取得率|統計/.test(s) && !/加入すべき|入る義務/.test(s)) remove('jobcover')
  const school =
    /就学義務|(?:小学校|中学校|小中学校)(?:には?|の)?(?:何年に|入学(?:の)?(?:年度?|時期|はいつ|いつ|する年)|いつ(?:から)?(?:入学|通)|就学|はいつから)|いつから小学生|何年に小学生|入学年度/.exec(
      s,
    )
  if (
    school &&
    /小学校|中学校|小中学校|小学生|就学義務/.test(s) &&
    !/就学猶予|学区|転校|通学路|入学式|支援金|就学援助|学用品|手続|入学通知|健康診断|入学金|試験|私立|費用/.test(
      s,
    )
  )
    topics.set('schoolstart', school[0])
  else remove('schoolstart')
  if (topics.has('schoolstart') && !/成人|成年|満年齢|年齢計算|今何歳|現在何歳/.test(s)) remove('adult')
  const nurse = nursingPurposes(s)
  if (nurse.active) {
    if (nurse.age) topics.set('nurseage', nurse.age)
    else remove('nurseage')
    if (nurse.reason) topics.set('nursecause', nurse.reason)
    else remove('nursecause')
    if (nurse.count) topics.set('childcare', nurse.count)
    if ((nurse.age || nurse.reason) && !nurse.count) remove('childcare')
    if (
      /申請書|証明書|有給ですか|賃金が出|給与の扱い|無給|有給か|給付金/.test(s) &&
      !nurse.age &&
      !nurse.count &&
      !/取れ|対象/.test(s)
    )
      remove(...nursingIds)
  } else remove('nurseage', 'nursecause')
  const ordinary = s.replace(
    /(?:産後)?パパ育(?:児休業|休)|出生時の?育児休業|(?:パパ[・･]?ママ)?育休プラス/g,
    '特例',
  )
  const leave = /(?:育休|育児休業)(?!給付|の?手当|の?給付|の?保険料|の?申請書)/.test(ordinary)
  const plus = /育休プラス|両親.{0,8}育休の?特例|1歳2(?:か|ヶ)月.{0,7}育休/
  use(
    'parentplus',
    plus,
    !/給付|保険料|申請書|手続き|書類/.test(s) || /育休プラス(?:の|は)?(?:いつまで|何日まで|最終日)/.test(s),
  )
  if (leave) {
    const notice =
      /申し?出(?:る)?(?:日|時期|期限|はいつ)|申請(?:の)?(?:時期|期限)|何日前|いつまでに.{0,9}申|いつ申|いつ会社|何週間前|何か月前|申出が遅|申し?出は何/
    const parts = /分割|何回|回に分け|回数/
    const fixed = /契約社員|有期|労使協定|アルバイト|パート/
    const period =
      /終了日|最終日|いつまで(?!に|申|の?期限)|何歳まで|どれくらい|育(?:休|児休業)の?期間|何か月(?:まで)?休め|何日(?:取|休め)/
    const publish = /公表|開示/
    const other =
      /公務員|雇用保険|給付|賃金|保険料|申請書|添付書類|出産手当金|復帰後|保育料|提出先|保育所の?申|保育園の?申/
    const independent =
      /(?:育休|育児休業)(?!の?給付)(?:の|は|を|と)?(?:期間|分割|回数|最終日|いつまで|延長|何回|申出|申し出|公表)/
    const can =
      !other.test(ordinary) || independent.test(ordinary) || /休業期間と|会社への|勤め先/.test(ordinary)
    use(
      'parentnotice',
      notice,
      can &&
        !/(?:役所|区役所|保育所|保育園|年金事務所|ハローワーク|自治体)(?:に|へ|で)(?:の)?(?:申|届|提出)|申告|手当|時効/.test(
          ordinary,
        ) &&
        (!/手続き方法|申請書|書類/.test(ordinary) || /申出期限|何日前/.test(ordinary)),
    )
    use('parentparts', parts, can && (!/取得率|統計/.test(ordinary) || /分割/.test(ordinary)))
    use(
      'parententry',
      fixed,
      can &&
        !/パートナー/.test(ordinary) &&
        (!/時短|介護|年休|就業規則/.test(s) ||
          /有期.{0,9}育(?:休|児休業)|パートの育休|契約社員.{0,6}育/.test(s)),
    )
    use(
      'parentpublish',
      publish,
      /取得|義務|常時|何人|会社|企業/.test(s) &&
        (!/何%|割合を計算|平均|統計|ランキング|データ/.test(s) || /義務|何人から/.test(s)),
    )
    use(
      'parentend',
      period,
      (!topics.has('parentplus') || /通常|原則|普通/.test(s)) &&
        (!/取得率|調査結果|統計|取得状況|平均/.test(ordinary) || /最終日|何歳まで/.test(ordinary)) &&
        can &&
        (!/申請|申し?出|公表/.test(ordinary) ||
          /最終日|いつまで休め|いつまで取|育(?:休|児休業)の期間と|何歳まで/.test(ordinary)),
    )
    if (
      !topics.has('parentend') &&
      can &&
      !/給付|手続|申請|申出|証明|保険料|必要書類/.test(ordinary) &&
      /(?:育休|育児休業)(?:を|の)?延長(?:は|の上限|したら|後)?.{0,12}(?:いつ|上限|何か月|何歳|期間)/.test(
        ordinary,
      )
    )
      topics.set('parentend', '延長')
  } else remove(...leaveIds.filter((id) => id !== 'parentplus'))
  if (
    (topics.has('parentend') || topics.has('parentnotice') || topics.has('parentplus')) &&
    !/出産後|産休|産前|産後(?!パパ)|出産.{0,10}働/.test(s)
  )
    remove('postpartum', 'prenatal')
  if (leaveIds.some((x) => topics.has(x)) && !/有休|年休|年次有給|年次休暇|有給休暇/.test(s))
    remove('leave', 'designation')
  if (
    hasPayment &&
    /(?:育休|育児休業)(?:の)?(?:終了日|最終日)(?:は|が|:)?\d/.test(s) &&
    !/(?:いつまで|何歳|最終日はいつ|終了日はいつ|最終日と)/.test(s)
  )
    remove('parentend')
  const flexible = /柔軟な働き方|選択.{0,7}措置|育児の措置|就学前の働き方/.test(s)
  const child = /育児|子育て|子ども|子供|就学前|3歳|三歳|柔軟な働き方|保育/.test(s)
  const family = /介護/.test(s)
  use(
    'flexremote',
    /テレワーク|在宅勤務/,
    child && /月|日数|何日|最低|措置|柔軟な働き方/.test(s) && !/通信費|助成金|求人/.test(s),
  )
  use('flexdays', /(?:養育|育児)両立支援休暇/, !/給付|申請書|就業規則の?例|賃金|有給か/.test(s))
  if (
    flexible &&
    (/何種類|いくつ|何個|選択肢|何個|措置の数|何つ/.test(s) ||
      (!topics.has('flexremote') && !topics.has('flexdays') && /措置|会社|義務/.test(s)))
  )
    topics.set('flexwork', s.match(/柔軟な働き方|就学前の働き方|措置/)?.[0] ?? '柔軟な働き方')
  else remove('flexwork')
  const shift = /(?:短時間勤務|時短(?:勤務)?)/
  if (
    shift.test(s) &&
    (!/給付|給料|給金|保険料|賃金|手当|求人|助成|有給|就業規則|規程|届出/.test(s) ||
      /何時間|何回|時短.{0,3}何年/.test(s))
  ) {
    use('careoptions', /介護.{0,9}(?:短時間勤務|時短)|(?:短時間勤務|時短).{0,5}介護/, family)
    use(
      'shortshift',
      /育児.{0,9}(?:短時間勤務|時短)|(?:短時間勤務|時短).{0,6}育児|短時間勤務|時短/,
      child &&
        (!topics.has('careoptions') || /育児の?時短|育児短時間/.test(s)) &&
        (!flexible || /3歳未満|何時間/.test(s)),
    )
  } else remove('careoptions', 'shortshift')
  use(
    'careinfo',
    /情報提供|40歳|四十歳/,
    family &&
      /介護.{0,15}(?:情報提供|知らせ|周知)|40歳.{0,12}介護|介護.{0,12}40歳/.test(s) &&
      /制度|介護休業|介護の?早期|両立支援|40歳の?介護/.test(s) &&
      !/要介護認定|介護保険|提供先|書類|ひな形|様式|施設|事業者/.test(s),
  )
  if (
    (topics.has('careinfo') || /介護休業の?情報提供/.test(s)) &&
    !/介護休業.{0,7}(?:何日|何回|日数|回数|期間は)|93日/.test(s)
  )
    remove('careleave')
  if (/(?:求人|募集要項)(?:一覧|情報|のリスト|を探|を見|を教)/.test(s) && !/何日|日数|年次/.test(s))
    remove('leave', 'designation')
  const limit = (child || family) && !/求人|募集|施設を探|雇用保険|妊娠中|妊産婦/.test(s)
  use('familyexempt', /残業の?免除|所定外(?:労働|勤務)の?(?:制限|免除)|残業を?免除/, limit)
  use('familynight', /深夜業の?(?:制限|免除)|夜勤(?:の|を)?(?:免除|断|制限|外)|深夜勤務の?免除/, limit)
  use(
    'familyhours',
    /時間外労働の?(?:上限|制限|限度|何時間)|残業(?:時間)?の?(?:制限|上限|限度)|残業は(?:月|年)?何時間|時間外.{0,4}(?:24時間|150時間)/,
    limit,
  )
  if (familyIds.some((id) => topics.has(id)) && !/36協定|三六協定|月45時間|年360時間/.test(s))
    remove('overtime')
  if (topics.has('overtime') && topics.has('familyhours') && s.includes('36協定'))
    topics.set('overtime', '36協定')
  if (
    [...familyIds, ...flexIds, 'shortshift'].some((id) => topics.has(id)) &&
    !/原則の労働時間|1日8時間|週40時間|法定労働時間|変形労働/.test(s)
  )
    remove('hours')
}
