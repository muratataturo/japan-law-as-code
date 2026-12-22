// The noun alone cannot tell leave duration, a payment, tax treatment, premiums and filing apart.
// Preserve the question span that distinguishes each request for the audit trail.
export const parentBenefitIds = new Set([
  'benefitqual',
  'benefitend',
  'benefitdays',
  'childwork',
  'birthwork',
  'carework',
  'leavepay',
  'birthpay',
  'supportpay',
  'carepay',
  'shortpay',
  'benefitfree',
  'leavefile',
  'carefile',
  'leavepremium',
  'leavebonus',
  'motherpremium',
  'carepension',
])
export function parentBenefitPurposes(s: string) {
  const wants = new Map<string, string>()
  if (!/育児|育休|産休|産前|産後|出生後|介護休業|養育|時短/.test(s)) return wants
  // A separate salary estimate or service bill can contain 税金 or いくら.
  // Those words must not start taxation or calculation of the leave benefit.
  if (/給付|手当/.test(s)) {
    s = s
      .replace(
        /(教えて(?:ください)?|知りたい|お願い(?:します)?|計算して|ですか|ますか)(?=(?:あと|それと|それから|また)?(?:育児|育休|介護|産休|年収|年俸|給付金))/g,
        '$1。',
      )
      .split(/[。!?;]|別件で/)
      .filter(
        (part) =>
          /給付|育休|育児|介護休|手当|産休/.test(part) ||
          (!/介護(?:保険(?:の)?)?サービス|訪問介護|デイサービス|介護保険の利用者負担/.test(part) &&
            (!/(?:年収|年俸|給与収入|月給|課税所得|パート(?:の)?収入|(?:アル)?バイト代)/.test(part) ||
              !/税金|所得税|住民税|手取り|税率|控除額|税額/.test(part))),
      )
      .join('。')
  }
  const use = (id: string, re: RegExp, allowed = true) => {
    const match = allowed ? s.match(re)?.[0] : undefined
    if (match) wants.set(id, match)
  }
  const publicService = /公務員|共済組合|共済手当|教職員共済/.test(s)
  const admin =
    /申請書の?(?:様式|用紙|見本|入手|ダウンロード|書き方|記入)|書類の?入手|申請書はどこ|提出先|振込先|窓口|連絡先|電話番号|問い合わせ|マイナポータル/.test(
      s,
    )
  const exceptional =
    /国保|国民健康保険|国民年金|自営業|個人事業主|任意継続/.test(s) &&
    !/会社員|厚生年金|勤務先の健康保険/.test(s)
  const premium = /社会保険(?:料)?|社保|健康保険料|厚生年金(?:保険)?料|(?<!雇用|介護|生命|失業)保険料/
  const exempt =
    /免除|何か月|何ヶ月|いつまで|対象月|どうなる|どうなり|月額|払わなく|かかる|かかり|支払う|社保は|保険料(?:は|と|や|も|の免除)|社会保険料(?:と|や|も)/
  const parent = /育休|育児休業/.test(s)
  const mother = /産休|産前産後休業|産前休業|産後休業(?!支援)/.test(s)
  const bonus = /賞与|ボーナス/
  const monthly = /給与分|月額|給料|月々|毎月|月給|月の保険料|給料分|給与と|給与や|給与の/
  const validPremium =
    !admin &&
    !publicService &&
    !exceptional &&
    premium.test(s) &&
    exempt.test(s) &&
    !/(?:保険料|免除|社保)(?:の)?(?:届出|申請)(?:先|方法|手続|期限|書)|手続き|必要書類|保険料率|免除申出書|いくら払/.test(
      s,
    )
  if (parent && validPremium) {
    if (!bonus.test(s) || monthly.test(s)) use('leavepremium', monthly.test(s) ? monthly : premium)
    use('leavebonus', bonus)
  }
  if (mother && validPremium) use('motherpremium', /産休|産前産後休業|産前休業|産後休業/)
  if (
    !admin &&
    !publicService &&
    !/必要書類|申出書の|下がる額|年金額は|提出方法|手続き/.test(s) &&
    /遡|さかのぼ|何年前|何か月前|期間は|対象月/.test(s)
  )
    use('carepension', /養育(?:期間)?(?:の)?(?:標準報酬月額(?:の)?特例|特例|年金特例)/)
  if (
    admin ||
    publicService ||
    /ハラスメント|統計|取得率|不正受給|児童扶養手当|育休プラス|会社独自|社内規程|助成金|休業補償|労災/.test(s)
  )
    return wants
  const birth = /(?:産後)?パパ育休|出生時(?:の)?育(?:児休業|休)/
  const ordinary = /(?<!パパ|出生時|出生時の)(?:育休(?!プラス)|育児休業)/
  const care = /介護休業/
  const topUp = /出生後休業支援給付(?:金)?|上乗せ(?:分|給付金?)?|13%|支援給付金/
  const hasTop = /出生後休業支援給付/.test(s) || (parent && topUp.test(s))
  const short = /育児時短(?:就業)?給付|育児時短|育児短時間勤務|時短復帰|時短(?:勤務|就業)?.{0,7}給付/
  const hasShort = short.test(s) && /給付/.test(s) && /育児|育休|育児休業|子育て|時短就業給付/.test(s)
  const hasChild = ordinary.test(s)
  const hasBirth = birth.test(s)
  const hasCare = care.test(s)
  if (!(hasChild || hasBirth || hasCare || hasShort || hasTop)) return wants
  const entitled = /給付|育休(?:の)?手当|育児休業(?:の)?手当|介護休業(?:中)?(?:の)?手当/.test(s)
  if (!entitled && !hasTop) return wants
  const tax = /非課税|課税(?:され|対象|です|か)|所得税|税金|配偶者控除|所得に(?:含|入|算入)|合計所得/
  use(
    'benefitfree',
    tax,
    entitled && !/住民税のみ|住民税の?納付|保険の扶養|税金から控除|年末調整の?書/.test(s),
  )
  const clock =
    /申請(?:先(?:と|や|・|、)|の|は)?(?:期限|締|いつ|時期)|いつ(?:誰が|どこに){1,2}申請|申請は?何(?:日|か月)|いつまでに.{0,8}(?:申請|出す|提出)|提出期限|締め?切り?|給付(?:金)?の?期限/
  const file =
    clock.test(s) &&
    !/(?:延長|2回目|二回目|次回|再申請|時効|資格確認だけ|保育園|保育所|必要書類|復職後の変更)/.test(s)
  const join =
    /加入(?:の)?(?:月数|期間|要件|条件)|被保険者期間|何(?:か|ヶ|カ)月(?:の)?加入|加入(?:は|が)?何(?:か|ヶ|カ)月/
  const work =
    /就業(?:の)?(?:上限|日数|時間|制限|条件)|働(?:け|いた|く)|就労(?:日数|時間|制限)|勤務(?:でき|日数|時間|は何日)|アルバイト|全日休業/
  const days = /何日分|支給日数|給付日数|支給単位期間(?:は|の)?何日/
  const ending = /対象最終日|最終支給対象日|何歳まで|年齢上限|いつまで(?!に|申請|提出)/
  const pay =
    /いくら|幾ら|何円|何万円|何割|金額|支給額|給付(?:金)?の?額|手当の額|給付率|支給率|何%|計算|試算|減額|上限額|何パーセント/
  const amount = pay.test(s) && !/何日分の賃金|いつ振り?込|入金日|いつ入る|振り?込まれ|会社からいくら/.test(s)
  const wages = /支払賃金|賃金日額|休業中の賃金|上限額/.test(s)
  const details =
    entitled &&
    !hasShort &&
    (hasChild || hasBirth || hasCare) &&
    (!hasTop ||
      /(?:育休|育児休業|介護休業)の?給付(?:金)?(?:と|や|は|も|額|の金額)|本体|通常分|基本分|それぞれ/.test(s))
  if (details) {
    use('benefitqual', join)
    if (hasChild || hasCare) {
      use('benefitdays', days, !work.test(s) && (!amount || /何日分|支給日数(?:と|や|も|は)/.test(s)))
      if (file) use(hasCare ? 'carefile' : 'leavefile', clock)
    }
    if (
      hasChild &&
      !file &&
      !/いつまで.{0,5}(?:申請|手続)|必要書類|保育所|保育園|延長の?条件|申請期限/.test(s)
    )
      use(
        'benefitend',
        ending,
        !work.test(s) && (!validPremium || /給付(?:金)?.{0,3}(?:対象最終日|何歳まで|いつまで)/.test(s)),
      )
    if (hasChild) use('childwork', work)
    if (hasCare) use('carework', work)
    if (hasBirth) use('birthwork', work)
    if (amount || (wages && /給付は|給付金は/.test(s))) {
      if (hasChild) use('leavepay', /(?:育休|育児休業)(?:の)?(?:給付金?|手当)?/)
      if (hasBirth) use('birthpay', birth)
      if (hasCare) use('carepay', care)
    }
  }
  if (hasTop && (amount || /配偶者|要件|条件|14日|上乗せ(?:分)?(?:と|も|は|が)|対象日数/.test(s)))
    use('supportpay', topUp)
  if (hasShort && (amount || /上限|時短前.+時短後|時短後の賃金/.test(s))) use('shortpay', short)
  return wants
}
