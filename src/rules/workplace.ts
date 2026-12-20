import { choice, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
export const workplaceGuides = {
  regulations: {
    title: '厚生労働省「就業規則は必ず作成しなければならないのですか」',
    url: 'https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/syuugyoukisoku/q1.html',
  },
  protection: {
    title: '厚生労働省「解雇ができない時期はありますか」',
    url: 'https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/kaiko/q2.html',
  },
  hours: {
    title: '厚生労働省「労働時間・休日」',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/roudouzikan/index.html',
  },
  premium: {
    title: '厚生労働省「時間外・休日、深夜労働が重複したときの割増率」',
    url: 'https://www.check-roudou.mhlw.go.jp/pdf/shakaijinmukeshiryou_2_1.pdf#page=9',
  },
  overtime: {
    title: '厚生労働省「時間外労働の上限について」',
    url: 'https://www.startup-roudou.mhlw.go.jp/36_pact.html',
  },
  suspension: {
    title: '厚生労働省「会社都合の休業中の補償」',
    url: 'https://www.mhlw.go.jp/bunya/roudoukijun/faq_kijyunhou_26.html',
  },
  finalpay: {
    title: '大阪労働局「よくあるご質問（退職・解雇・雇止め）」',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/yokuaru_goshitsumon/jigyounushi/taisyoku.html',
  },
  prenatal: {
    title: '厚生労働省「産前・産後休業を取るときは」',
    url: 'https://www.bosei-navi.mhlw.go.jp/ninshin/sanzen_sango.html',
  },
  feeding: {
    title: '厚生労働省「育児時間」',
    url: 'https://www.bosei-navi.mhlw.go.jp/glossary/returntowork01.html',
  },
  childcare: {
    title: '厚生労働省「子の看護等休暇」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/nursing/',
  },
  carebreak: {
    title: '厚生労働省「介護休暇」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/shorttime-leave/',
  },
  careleave: {
    title: '厚生労働省「介護休業」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/leave/index.html',
  },
  papaleave: {
    title: '厚生労働省「産後パパ育休」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/paternity/',
  },
  retirement: {
    title: '厚生労働省「高齢者雇用対策 事業主の方へ」',
    url: 'https://www.kourei-koyou.mhlw.go.jp/businessowner.html',
  },
  pregnancy: {
    title: '厚生労働省「帝王切開の場合の産前休業の日数」',
    url: 'https://www.bosei-navi.mhlw.go.jp/senmon/senmon18.html',
  },
}
const area = '労働'
const guide = workplaceGuides
// When the user explicitly reports an exception, no numerical answer is inferred.
function condition(reason: string, detail: string, ...refs: [string, ...string[]]) {
  return {
    hold: ({ applicability }: { applicability?: string }) =>
      applicability === 'review' ? { reason, detail, refs } : undefined,
    stop(step: StepFn) {
      step('適用条件', reason, ...refs)
      return review(detail)
    },
  }
}
const site = condition(
  '人数を数える単位や常時性が未確認です。',
  '企業全体の合計や一時的な繁忙期の人数は使わず、事業場ごとにパート等を含めた通常の労働者数を確認します。',
  'labor.89.1',
)
const regulations = rule({
  id: 'regulations',
  area,
  name: '就業規則の届出',
  question: '何人から就業規則の作成・届出が必要？',
  primary: 'labor.89.1',
  reading: [guide.regulations],
  scope:
    '労基法が適用される一つの事業場で、常時使用する人数による義務を確認します。規則の内容や変更の有効性は別に確認します。',
  fields: {
    workers: integer(
      '事業場で常時使用する労働者',
      '人',
      1,
      10000000,
      '同じ事業場で常時使うパートやアルバイトも含めます。',
    ),
    applicability: scope('人数の数え方', '1事業場の通常の労働者数', '会社全体の人数しか分からない・例外あり'),
  },
  incompleteReview: site.hold,
  run({ workers, applicability }, step) {
    if (applicability === 'review') return site.stop(step)
    const required = workers >= 10
    step('事業場ごとの人数', `常時${workers}人は10人${required ? '以上' : '未満'}です。`, 'labor.89.1')
    if (required)
      step(
        '意見の聴取',
        '過半数組合があればその組合、なければ過半数代表者の意見を聴き、その書面を添付します。',
        'labor.90.1',
        'labor.90.2',
      )
    return result(
      'calculated',
      required ? '就業規則の作成・届出が必要です' : '89条の人数による作成・届出義務はありません',
      required
        ? '所轄の労働基準監督署長へ届け出ます。必要事項を変更するときも届出が必要です。'
        : '10人未満でも就業規則を設けることはできます。労働条件の明示などは別の義務です。',
      { minimum: 10, required: Number(required) },
    )
  },
})
const protectedPeriod = condition(
  '休業の根拠や解雇制限の例外に確認が必要です。',
  '業務上の傷病の療養か、65条の休業かを確認してください。打切補償、事業継続不能の場合の行政官庁の認定などは個別に確認します。',
  'labor.19.1',
  'labor.19.2',
  'labor.81.1',
)
const protection = rule({
  id: 'protection',
  area,
  name: '休業と解雇制限',
  question: '労災や産休の後も、解雇が制限される期間に当たる？',
  primary: 'labor.19.1',
  reading: [guide.protection],
  scope:
    '業務上の負傷・疾病の療養休業か労基法65条の産前産後休業に限定。私傷病・通勤災害・育休や、解雇予告と解雇の有効性は別に確認します。',
  fields: {
    reason: choice('対象となる休業', {
      injury: '業務上の傷病による療養休業',
      birth: '労基法65条の産前産後休業',
      other: 'それ以外・該当するか不明',
    }),
    elapsed: integer(
      '対象休業の終了後の日数',
      '日',
      0,
      36500,
      '休業中は0、終了日の翌日が1です。勤務日だけでなく暦日で数えます。',
    ),
    applicability: scope('打切補償・事業継続不能など', '解雇制限の例外なし'),
  },
  incompleteReview({ reason, applicability }) {
    return protectedPeriod.hold({ applicability: reason === 'other' ? 'review' : applicability })
  },
  run({ reason, elapsed, applicability }, step) {
    if (reason === 'other' || applicability === 'review') return protectedPeriod.stop(step)
    const restricted = elapsed <= 30
    step(
      '対象となる休業',
      reason === 'birth' ? '産前産後の法定休業です。' : '業務上の負傷・疾病で療養のために休業しています。',
      'labor.19.1',
      ...(reason === 'birth' ? ['labor.65.1', 'labor.65.2'] : []),
    )
    step(
      '休業中と終了後30日間',
      elapsed === 0 ? '休業中です。' : `終了の翌日を1日目として${elapsed}日目です。`,
      'labor.19.1',
    )
    return result(
      'calculated',
      restricted ? '19条の解雇制限期間に当たります' : '19条のこの休業による制限期間を過ぎています',
      restricted
        ? 'この期間は原則として解雇できません。予告手当を払ってもこの制限は残ります。'
        : '期間を過ぎても解雇が有効とは限りません。理由、他の制限や予告も確認してください。',
      { afterDays: 30, restricted: Number(restricted) },
    )
  },
})
const ordinaryTime = condition(
  '通常の1日8時間・週40時間の制度か未確認です。',
  '変形制、フレックス、特例事業場、管理監督者などは適用する制度を先に確認します。',
  'labor.32.1',
  'labor.32.2',
  'labor.40.1',
  'workrules.25_2.1',
  'labor.41.1',
  'labor.41_2.1',
)
const hours = rule({
  id: 'hours',
  area,
  name: '法定労働時間',
  question: '1日8時間・週40時間を超える？',
  primary: 'labor.32.1',
  reading: [guide.hours],
  scope:
    '通常の労働時間制で同じ1週間の実労働を原則の枠と比較します。法定休日労働を除き、延長の適法性や時間外の総分数は判断しません。',
  fields: {
    longest: integer('週で最も長い日の実労働', '分', 0, 1440, '休憩を除いた、同じ1週間の中で最長の1日です。'),
    weekly: integer('週の実労働合計', '分', 0, 10080, '休憩と法定休日労働を除きます。40時間は2,400分です。'),
    applicability: scope(
      '労働時間制',
      '通常の1日8時間・週40時間制',
      '変形・フレックス・週44時間・適用不明など',
    ),
  },
  incompleteReview: ordinaryTime.hold,
  run({ longest, weekly, applicability }, step) {
    if (weekly < longest || weekly > longest * 7)
      return invalid('週の合計は最長の1日以上、その7倍以下です。', 'longest', 'weekly')
    if (applicability === 'review') return ordinaryTime.stop(step)
    const dayOver = Math.max(0, longest - 480),
      weekOver = Math.max(0, weekly - 2400)
    step('日ごとの最長', `${longest}分と8時間（480分）を比較。超過は${dayOver}分です。`, 'labor.32.2')
    step('1週間の合計', `${weekly}分と40時間（2,400分）を比較。超過は${weekOver}分です。`, 'labor.32.1')
    const labels = [...(dayOver ? ['1日8時間'] : []), ...(weekOver ? ['週40時間'] : [])]
    return result(
      labels.length ? 'unmet' : 'met',
      labels.length ? labels.join('と') + 'の枠を超えています' : '1日8時間・週40時間の枠内です',
      '同じ時間が重なるため超過分は足しません。時間外労働の可否や割増賃金は別に確認します。',
      { dayOver, weekOver },
    )
  },
})
const offScheme = condition(
  '休日の制度や数え方が未確認です。',
  '4週4日の制度は就業規則等で起算日を明らかにします。任意の連続28日を選んで比較することはできません。',
  'labor.35.1',
  'labor.35.2',
  'workrules.12_2.2',
)
const dayoff = rule({
  id: 'dayoff',
  area,
  name: '法定休日の日数',
  question: '週ごと、または決まった4週間に必要な休日数は？',
  primary: 'labor.35.1',
  reading: [guide.hours],
  scope:
    '労基法35条が適用される場合の休日数です。法定休日労働、振替の有効性、適用除外は個別確認です。年休は休日に含めません。',
  fields: {
    cycle: choice('休日の制度', {
      week: '原則の毎週1日制',
      four: '起算日を定めた4週4日制',
      review: '適用・起算日・休日労働等の確認が必要',
    }),
    daysOff: integer('期間中の休日', '日', 0, 28, '制度に対応する1週間または指定の4週間で数えます。'),
  },
  inputRefs({ cycle }) {
    if (cycle === 'week') return ['labor.35.1']
    if (cycle === 'four') return ['labor.35.2', 'workrules.12_2.2']
    return ['labor.35.1', 'labor.35.2', 'workrules.12_2.2']
  },
  incompleteReview({ cycle }) {
    return offScheme.hold({ applicability: cycle })
  },
  run({ cycle, daysOff }, step) {
    if (cycle === 'review') return offScheme.stop(step)
    const required = cycle === 'week' ? 1 : 4
    if (daysOff > 7 * required)
      return invalid('毎週1日制では1週間の休日数を7日以内で指定してください。', 'cycle', 'daysOff')
    if (cycle === 'four')
      step('4週間の起算日', '就業規則等で起算日を定めた4週間について確認します。', 'workrules.12_2.2')
    const missing = Math.max(0, required - daysOff)
    step(
      '休日の下限',
      `${required}週間の休日は${daysOff}日。必要な日数は${required}日以上です。`,
      cycle === 'week' ? 'labor.35.1' : 'labor.35.2',
    )
    return result(
      missing ? 'unmet' : 'met',
      missing ? `必要な休日が${missing}日不足します` : '必要な休日数に達しています',
      'この期間の休日数だけの比較です。1日や週の労働時間の制限も別に確認します。',
      { required, missing },
    )
  },
})
const ordinaryPact = condition(
  '特別条項や対象業務に確認が必要です。',
  '特別条項、研究開発、医師・運転業務などの特則はこの比較対象から外れます。月100時間未満等の規制は休日労働も含み、別の条件です。',
  'labor.36.4',
  'labor.36.5',
  'labor.36.6',
  'labor.36.11',
)
const overtime = rule({
  id: 'overtime',
  area,
  name: '36協定の原則限度',
  question: '時間外労働は36協定の月・年の原則限度内？',
  primary: 'labor.36.4',
  reading: [guide.overtime],
  scope:
    '特別条項等のない一般の36協定で月または年の時間外労働だけを比較します。法定休日労働を除き、協定の成立・個別の協定時間は別に確認します。',
  fields: {
    regime: choice('時間外労働の区分', {
      ordinary: '一般・特別条項なし',
      annual: '対象期間が3か月超の1年単位の変形制・特別条項なし',
      review: '特別条項や業種の特則あり・不明',
    }),
    window: choice('限度を比べる期間', { month: '協定の1か月', year: '協定の1年' }),
    extended: integer(
      '期間の法定時間外労働',
      '分',
      0,
      527040,
      '法定休日労働は除きます。45時間は2,700分、360時間は21,600分です。',
    ),
  },
  incompleteReview({ regime }) {
    return ordinaryPact.hold({ applicability: regime })
  },
  run({ regime, window, extended }, step) {
    if (window === 'month' && extended > 44640)
      return invalid('1か月の時間外労働が31日分を超えています。', 'window', 'extended')
    if (regime === 'review') return ordinaryPact.stop(step)
    const annual = regime === 'annual'
    const limit = window === 'month' ? (annual ? 42 : 45) : annual ? 320 : 360
    const extra = Math.max(0, extended - limit * 60)
    step(
      '原則の限度',
      `${annual ? '対象期間が3か月超の1年単位の変形制' : '一般の制度'}で${window === 'month' ? '月' : '年'}${limit}時間（${limit * 60}分）です。`,
      'labor.36.3',
      'labor.36.4',
    )
    step('時間外労働のみ', `法定休日労働を除く${extended}分を比較しました。`, 'labor.36.4')
    return result(
      extra ? 'unmet' : 'met',
      extra ? `原則の限度を${extra}分超えています` : `原則の${limit}時間以内です`,
      '個別の協定がこれより短い場合があります。休日労働込みの単月・複数月の上限も別に確認します。',
      { limitMinutes: limit * 60, extra },
    )
  },
})
const safety = condition(
  '上限規制の適用関係が未確認です。',
  '医師、自動車運転業務、災害の復旧・復興事業、研究開発などの特則を先に確認してください。',
  'labor.36.6',
  'labor.36.11',
)
const workload = rule({
  id: 'workload',
  area,
  name: '休日労働込みの上限',
  question: '休日労働込みで単月100時間未満、複数月平均80時間以内？',
  primary: 'labor.36.6',
  reading: [guide.overtime],
  scope:
    '一般の上限規制について指定した一つの期間を確認します。単月と各2～6か月平均の全期間、年の時間外労働、協定等をすべて満たすかは別途確認してください。',
  fields: {
    span: integer(
      '確認する連続月数',
      'か月',
      1,
      6,
      '協定の起算日を基準に区切り、確認月とその直前の月を合わせて数えます。',
    ),
    combined: integer(
      '時間外と法定休日労働の総計',
      '分',
      0,
      267840,
      '選んだ全期間の合計です。平均に直す前の分数を使います。',
    ),
    applicability: scope('上限規制の適用', '一般の労働者・特則なし', '医師・運転業務・災害対応・不明など'),
  },
  incompleteReview: safety.hold,
  run({ span, combined, applicability }, step) {
    if (combined > span * 44640)
      return invalid('対象期間に含まれる暦日の総時間を超えています。', 'span', 'combined')
    if (applicability === 'review') return safety.stop(step)
    const single = span === 1
    const limit = single ? 6000 : 4800 * span
    const ok = single ? combined < limit : combined <= limit
    step(
      single ? '単月の基準' : '連続する期間の基準',
      single
        ? '単月は100時間ちょうどを含みません。'
        : `80時間 × ${span}か月 ＝ ${limit}分以内。平均を丸めず総時間で比べます。`,
      'labor.36.6',
    )
    step(
      '休日労働込み',
      `${span}か月の合計${combined}分を${limit}分${single ? '未満' : '以下'}と比較しました。`,
      'labor.36.6',
    )
    return result(
      ok ? 'met' : 'unmet',
      `${single ? '単月100時間未満' : span + 'か月平均80時間以内'}の条件を${ok ? '満たします' : '満たしません'}`,
      '今の判定は選んだ期間だけです。毎月、直前の月を含めた各2～6か月の平均と単月をそれぞれ確認します。',
      { totalLimit: limit, inclusive: Number(!single), within: Number(ok) },
    )
  },
})
const premiumScheme = condition(
  '労働区分や代替休暇などに確認が必要です。',
  '所定休日が法定休日とは限りません。法定時間外の集計、深夜帯、適用除外、代替休暇の取得を確認します。',
  'labor.37.1',
  'labor.37.3',
  'labor.37.4',
)
const premium = rule({
  id: 'premium',
  area,
  name: '残業・休日・深夜の割増率',
  question: 'この時間帯の法定の割増率は何％？',
  primary: 'labor.37.1',
  reading: [guide.premium],
  scope:
    '一般の制度で、区分の確定した一つの時間帯の法定最低割増率です。月60時間をまたぐ場合は区間を分けます。契約での上乗せ、金額や端数処理は対象外です。',
  fields: {
    band: choice('労働の区分', {
      regular: '法定時間内で法定休日以外',
      extra: '法定時間外のうち月60時間まで',
      over: '法定時間外のうち月60時間を超えた部分',
      holiday: '法定休日労働',
      review: '適用・区分が不明、代替休暇等あり',
    }),
    night: choice('深夜帯', { no: '深夜以外', yes: '深夜に該当（通常22時～翌5時）' }),
  },
  incompleteReview({ band }) {
    return premiumScheme.hold({ applicability: band })
  },
  run({ band, night }, step) {
    if (band === 'review') return premiumScheme.stop(step)
    const base = { regular: 0, extra: 25, over: 50, holiday: 35 }[band]
    const midnight = night === 'yes' ? 25 : 0
    const rate = base + midnight
    step(
      '時間外・休日の分',
      `${base}％。法定休日には時間外分を重ねません。月60時間を超える分だけ時間外の率が上がります。`,
      'labor.37.1',
      'premium.body.1',
    )
    step(
      '深夜分を加算',
      `${base}％ ＋ ${midnight}％ ＝ ${rate}％`,
      'labor.37.4',
      ...(midnight && base ? [band === 'holiday' ? 'workrules.20.2' : 'workrules.20.1'] : []),
    )
    return result(
      'calculated',
      rate ? `割増率は最低${rate}％です` : 'この区分での法定割増はありません',
      `通常賃金を100％とすると合計${100 + rate}％以上です。賃金の算定基礎と就業規則も確認してください。`,
      { extraRate: rate, totalRate: 100 + rate },
    )
  },
})
const employer = condition(
  '使用者の責任や平均賃金の確認が必要です。',
  '使用者の責に帰すべき事由の有無、部分休業、平均賃金の算定や端数の扱いを確認してください。',
  'labor.26.1',
  'labor.12.1',
)
const suspension = rule({
  id: 'suspension',
  area,
  name: '休業手当の下限',
  question: '休業手当は1日分の平均賃金の60％に達する？',
  primary: 'labor.26.1',
  reading: [guide.suspension],
  scope:
    '使用者の責に帰すべき事由で丸1日休業し、確定した平均賃金が整数円のときの比率比較です。民事上の賃金全額請求や労災の休業補償は別です。',
  fields: {
    averagePay: integer(
      '確定した1日の平均賃金',
      '円',
      1,
      100000000,
      '通常の日給とは異なります。労基法12条の平均賃金です。',
    ),
    paid: integer('1日の休業手当', '円', 0, 100000000),
    applicability: scope(
      '休業の事由と範囲',
      '使用者の責に帰すべき事由・終日休業',
      '部分休業、不可抗力、平均賃金などに不明点あり',
    ),
  },
  incompleteReview: employer.hold,
  run({ averagePay, paid, applicability }, step) {
    if (applicability === 'review') return employer.stop(step)
    const numerator = averagePay * 3
    const enough = paid * 5 >= numerator
    const threshold = numerator / 5
    step(
      '平均賃金の6割',
      `${averagePay}円 × 60％ ＝ ${threshold}円。確定した平均賃金を使います。`,
      'labor.12.1',
      'labor.26.1',
    )
    step(
      '丸める前の比較',
      `手当${paid}円 × 5 と平均賃金${averagePay}円 × 3 を整数で比較しました。`,
      'labor.26.1',
    )
    return result(
      enough ? 'met' : 'unmet',
      enough ? '手当は平均賃金の60％以上です' : '手当は平均賃金の60％未満です',
      `60％相当額は${threshold}円です。端数処理や請求できる賃金の全額はここでは決めません。`,
      { rate: 60, thresholdTenths: numerator * 2, enough: Number(enough) },
    )
  },
})
const uncontested = condition(
  '請求や支払時期の条件が未確認です。',
  '退職金、争いがある部分、日数計算や期限の特例は個別に確認します。争いのない部分については7日以内の支払・返還が必要です。',
  'labor.23.1',
  'labor.23.2',
)
const finalpay = rule({
  id: 'finalpay',
  area,
  name: '退職時の賃金と金品返還',
  question: '退職後に請求した賃金や金品は何日以内に支払・返還？',
  primary: 'labor.23.1',
  reading: [guide.finalpay],
  scope:
    '死亡・退職後に権利者が請求した通常の賃金・金品のうち争いのない部分。法定の起算と休日等を確認済みの日数を比較します。退職金は除きます。',
  fields: {
    afterRequest: integer(
      '請求後の経過日数',
      '日',
      0,
      36500,
      '請求を基準に数えた支払日・返還日までの日数です。退職日からの日数ではありません。',
    ),
    applicability: scope(
      '請求内容と日数の確認',
      '争いのない賃金・金品で日数を確認済み',
      '未請求、退職金、係争、日数や休日の確認が必要',
    ),
  },
  incompleteReview: uncontested.hold,
  run({ afterRequest, applicability }, step) {
    if (applicability === 'review') return uncontested.stop(step)
    const onTime = afterRequest <= 7
    step(
      '権利者が請求した日が基準',
      `支払・返還まで${afterRequest}日。争いのない部分を7日以内と比較します。`,
      'labor.23.1',
      'labor.23.2',
    )
    return result(
      onTime ? 'met' : 'unmet',
      onTime ? '請求後7日以内です' : '請求後7日を超えています',
      '他の理由で先に到来する支払期日を延ばすものではありません。退職金の支払日は別に確認します。',
      { deadline: 7, over: Math.max(0, afterRequest - 7) },
    )
  },
})
const prenatal = rule({
  id: 'prenatal',
  area,
  name: '産前休業の期間',
  question: '産前休業は出産予定日の何週間前から請求できる？',
  primary: 'labor.65.1',
  reading: [guide.prenatal, guide.pregnancy],
  scope:
    '出産前に本人が休業を請求する場合の法定の週数です。出産が予定日を過ぎた場合や実際の開始日・給付額の計算は含みません。',
  fields: { pregnancy: choice('妊娠の区分', { single: '単胎妊娠', multiple: '多胎妊娠（双子など）' }) },
  run({ pregnancy }, step) {
    const weeks = pregnancy === 'multiple' ? 14 : 6
    step(
      '本人の請求',
      `${pregnancy === 'multiple' ? '多胎妊娠' : '単胎妊娠'}なので出産予定日を含む${weeks}週間を確認します。`,
      'labor.65.1',
    )
    return result(
      'calculated',
      `産前${weeks}週間（${weeks * 7}日間）が基準です`,
      '本人が休業を請求した場合、使用者は就業させることができません。出産当日は産前に含みます。',
      { weeks, days: weeks * 7 },
    )
  },
})
const feedingScope = condition(
  '短時間勤務や対象条件に確認が必要です。',
  '労基法67条の対象となる女性か、1日の労働時間が4時間以内の場合の取扱いを個別に確認します。',
  'labor.67.1',
)
const feeding = rule({
  id: 'feeding',
  area,
  name: '育児時間の請求',
  question: '授乳などの育児時間を休憩のほかに何回請求できる？',
  primary: 'labor.67.1',
  reading: [guide.feeding],
  scope:
    '子を育てる女性が1日4時間を超えて働く場合の法定の育児時間です。短時間勤務制度、育児休業、時間中の賃金は除きます。',
  fields: {
    infantMonths: integer('子の満月齢', 'か月', 0, 240, '満1歳は12か月です。'),
    applicability: scope(
      '養育と勤務時間',
      '子を育てる女性・1日4時間超の勤務',
      '1日4時間以内など・対象か未確認',
    ),
  },
  incompleteReview: feedingScope.hold,
  run({ infantMonths, applicability }, step) {
    if (applicability === 'review') return feedingScope.stop(step)
    const qualifies = infantMonths < 12
    step(
      '生後満1年未満',
      `生後満${infantMonths}か月は12か月${qualifies ? '未満' : '以上'}です。`,
      'labor.67.1',
    )
    if (qualifies)
      step('休憩とは別の時間', '請求した育児時間には就業させられません。', 'labor.67.2', 'labor.34.1')
    return result(
      'calculated',
      qualifies ? '1日2回、各30分以上を請求できます' : 'この子は67条の年齢要件の対象外です',
      '勤務途中の休憩や会社独自の制度は別に確認してください。',
      { times: qualifies ? 2 : 0, minutesEach: qualifies ? 30 : 0 },
    )
  },
})
const retirementScope = condition(
  '定年制や職種の適用が未確認です。',
  '省令で定める業務や定年の定めがない場合には、ここでの年齢比較は使いません。',
  'elder.8.1',
  'elder.9.1',
)
const retirement = rule({
  id: 'retirement',
  area,
  name: '定年年齢と雇用確保',
  question: '定年年齢の下限と、65歳までの雇用確保措置は？',
  primary: 'elder.8.1',
  reading: [guide.retirement],
  scope:
    '一般の民間事業主が定年制を設ける場合。制度上の下限と65歳までの措置の要否についてです。再雇用時の処遇や個人の採否は扱いません。',
  fields: {
    retirementAge: integer('勤務先の定年年齢', '歳', 1, 125, '本人の現在の年齢ではありません。'),
    applicability: scope(
      '定年制の適用',
      '定年の定めあり・省令の除外業務でない',
      '定年なし・除外業務か不明など',
    ),
  },
  incompleteReview: retirementScope.hold,
  run({ retirementAge, applicability }, step) {
    if (applicability === 'review') return retirementScope.stop(step)
    const legal = retirementAge >= 60,
      required = retirementAge < 65
    step('定年を定める場合の下限', `定年${retirementAge}歳を60歳と比較しました。`, 'elder.8.1')
    step(
      '65歳までの雇用確保',
      required
        ? '定年の引上げ、継続雇用制度の導入、定年制の廃止のいずれかが必要です。'
        : '既に65歳以上の定年です。',
      'elder.9.1',
      'elder.10_2.1',
    )
    return result(
      'calculated',
      !legal
        ? '定年年齢が原則の60歳を下回ります'
        : required
          ? '下限を満たし、65歳までの雇用確保措置が必要です'
          : '定年が65歳以上です',
      (required
        ? '65歳までは定年引上げ・継続雇用制度・定年廃止のいずれかで確保します。'
        : '9条の65歳未満という条件に当たりません。') + '70歳までの就業確保の努力義務は別の制度です。',
      { minimumMet: Number(legal), measures: Number(required) },
    )
  },
})
export const workplaceRules = [
  regulations,
  protection,
  hours,
  dayoff,
  overtime,
  workload,
  premium,
  suspension,
  finalpay,
  prenatal,
  feeding,
  retirement,
]
const childNursing = condition(
  '子の対象範囲や取得事由に確認が必要です。',
  '小学校3年生修了までの子の人数、病気・予防接種・学級閉鎖・対象行事等の事由、労使協定による除外や時間単位の利用を確認します。',
  'familycare.16_2.1',
  'familycare.16_2.2',
  'familycare.16_3.2',
)
const childcare = rule({
  id: 'childcare',
  area,
  name: '子の看護等休暇',
  question: '子の看護等休暇は1年度に何日使える？',
  primary: 'familycare.16_2.1',
  reading: [guide.childcare],
  scope:
    '小学校3年生修了までの対象の子を養育する労働者の法定日数。対象の事由・対象者であることを確認済みで、1日単位の利用に限ります。育児休業とは別です。',
  fields: {
    childrenCount: integer(
      '小学校3年生修了までの子',
      '人',
      1,
      100,
      'この日に世話をする子だけでなく、養育中の対象の子を数えます。',
    ),
    childUsed: integer(
      '年度内に使った子の看護等休暇',
      '日',
      0,
      365,
      '年次有給休暇は除き、まだ使っていない場合は0日です。',
    ),
    applicability: scope(
      '看護等休暇の適用',
      '対象者と取得理由を確認済み・日単位',
      '対象か不明・時間単位・除外規定など',
    ),
  },
  incompleteReview: childNursing.hold,
  run({ childrenCount, childUsed, applicability }, step) {
    if (applicability === 'review') return childNursing.stop(step)
    const limit = childrenCount >= 2 ? 10 : 5
    step(
      '対象の子の人数',
      `対象が${childrenCount}人なので、1年度の法定枠は合計${limit}労働日です。`,
      'familycare.16_2.1',
    )
    return annualDays(limit, childUsed, step, 'familycare.16_2.4', '子の看護等休暇')
  },
})
const familyNursing = condition(
  '対象家族の範囲や要介護状態などに確認が必要です。',
  '要介護状態や対象家族、世話の内容、除外に関する労使協定と時間単位の利用を確認してください。',
  'familycare.2.1',
  'familycare.16_5.1',
  'familycare.16_6.2',
)
const carebreak = rule({
  id: 'carebreak',
  area,
  name: '介護休暇',
  question: '家族の介護休暇は年度内にあと何日？',
  primary: 'familycare.16_5.1',
  reading: [guide.carebreak],
  scope:
    '要介護状態の対象家族がいる労働者の法定日数。対象者・取得事由を確認済みで、1日単位の利用に限ります。介護休業とは別の枠です。',
  fields: {
    familyCount: integer('要介護状態の対象家族', '人', 1, 100),
    careUsed: integer(
      '年度内に使った介護休暇',
      '日',
      0,
      365,
      '介護休業や年休は除き、使っていない場合は0日です。',
    ),
    applicability: scope(
      '介護休暇の適用',
      '対象家族と要件を確認済み・日単位',
      '対象か不明・時間単位・除外規定など',
    ),
  },
  incompleteReview: familyNursing.hold,
  run({ familyCount, careUsed, applicability }, step) {
    if (applicability === 'review') return familyNursing.stop(step)
    const limit = familyCount === 1 ? 5 : 10
    step(
      '対象家族の人数',
      `対象が${familyCount}人なので、1年度の法定枠は合計${limit}労働日です。`,
      'familycare.16_5.1',
      'familycare.2.1',
    )
    return annualDays(limit, careUsed, step, 'familycare.16_5.4', '介護休暇')
  },
})
function annualDays(limit: number, used: number, step: StepFn, year: string, label: string) {
  step(
    '年度内の利用',
    `別段の定めがなければ4月1日から翌年3月31日までです。この年度に${used}日利用しています。`,
    year,
  )
  if (used > limit)
    return review(
      '利用日数が現在の法定枠を上回っています。年度の区切り、対象人数の変化、会社の上乗せ分を確認してください。',
    )
  const remaining = limit - used
  return result(
    'calculated',
    `${label}の法定枠はあと${remaining}日です`,
    `この年度の${limit}労働日から取得済みの${used}日を引きました。有給かどうかは勤務先の規定を確認してください。`,
    { limit, remaining },
  )
}
const carePeriod = condition(
  '介護休業の対象や過去の取得に確認が必要です。',
  '対象家族ごとの日数と回数、要介護状態、契約期間、労使協定や申出手続を確認してください。',
  'familycare.11.1',
  'familycare.11.2',
  'familycare.12.2',
)
const careleave = rule({
  id: 'careleave',
  area,
  name: '介護休業',
  question: '同じ家族についての介護休業は通算何日・何回まで？',
  primary: 'familycare.11.2',
  reading: [guide.careleave],
  scope:
    '同じ対象家族1人について過去と予定を含めた通算の暦日数・分割回数を確認。契約更新などの特例や申出手続は含みません。',
  fields: {
    careDays: integer(
      '同じ家族の介護休業の通算',
      '日',
      1,
      3650,
      '過去と今回の予定を合わせます。休業期間中の休日も含めます。',
    ),
    careTimes: integer(
      '同じ家族の介護休業の回数',
      '回',
      1,
      3650,
      '過去と今回の合計です。初めて連続して取るなら1回です。',
    ),
    applicability: scope(
      '介護休業の適用',
      '同じ対象家族で取得要件を確認済み',
      '契約更新、対象者・申出要件などに不明点あり',
    ),
  },
  incompleteReview: carePeriod.hold,
  run({ careDays, careTimes, applicability }, step) {
    if (careTimes > careDays) return invalid('休業は1回につき1日以上で数えます。', 'careDays', 'careTimes')
    if (applicability === 'review') return carePeriod.stop(step)
    step(
      '同じ対象家族ごとに通算',
      `${careDays}日・${careTimes}回を、通算93日以内・3回までと比較します。`,
      'familycare.11.2',
      'familycare.15.1',
    )
    return periodLimits(
      careDays,
      careTimes,
      93,
      3,
      '1年度の介護休暇とは別の制度です。対象家族ごとに数えます。',
    )
  },
})
const birthPeriod = condition(
  '子の出生時期や申出方法等が未確認です。',
  '出産予定日と出生日による対象期間、分割時の一括申出、契約期間や更新・労使協定などを確認します。',
  'familycare.9_2.1',
  'familycare.9_2.4',
  'familycare.9_3.1',
  'familycare.9_5.6',
)
const papaleave = rule({
  id: 'papaleave',
  area,
  name: '産後パパ育休',
  question: '出生時育児休業は合計何日、何回に分けられる？',
  primary: 'familycare.9_2.2',
  reading: [guide.papaleave],
  scope:
    '同じ子について産後パパ育休の対象期間内で、本人の対象要件、申出と分割の手続を確認済みの場合。通常の育児休業・給付は別です。',
  fields: {
    birthDays: integer(
      '出生時育児休業の通算',
      '日',
      1,
      365,
      '取得済みと取得予定の合計です。土日も含めた各期間の暦日数を使います。',
    ),
    birthTimes: integer(
      '出生時育児休業の回数',
      '回',
      1,
      365,
      '2回に分けるときは原則としてまとめて申し出ます。',
    ),
    applicability: scope(
      '出生時育児休業の適用',
      '対象期間・申出を確認済みで特例なし',
      '対象期間外・契約更新・分割の手続が不明など',
    ),
  },
  incompleteReview: birthPeriod.hold,
  run({ birthDays, birthTimes, applicability }, step) {
    if (birthTimes > birthDays)
      return invalid('休業は1回につき1日以上で数えます。', 'birthDays', 'birthTimes')
    if (applicability === 'review') return birthPeriod.stop(step)
    step(
      '同じ子について通算',
      `${birthDays}日・${birthTimes}回を、4週間（28日）以内・2回までと比較します。`,
      'familycare.9_2.2',
      'familycare.9_5.6',
    )
    return periodLimits(
      birthDays,
      birthTimes,
      28,
      2,
      '分割する場合の一括申出を確認してください。通常の育児休業は別の枠です。',
    )
  },
})
function periodLimits(days: number, times: number, maxDays: number, maxTimes: number, note: string) {
  const daysOk = days <= maxDays,
    timesOk = times <= maxTimes
  const over = [...(!daysOk ? ['日数'] : []), ...(!timesOk ? ['回数'] : [])]
  return result(
    over.length ? 'unmet' : 'met',
    over.length ? over.join('と') + 'が上限を超えています' : `通算${maxDays}日・${maxTimes}回の枠内です`,
    note,
    { maxDays, maxTimes, daysOk: Number(daysOk), timesOk: Number(timesOk) },
  )
}
export const familyWorkRules = [childcare, carebreak, careleave, papaleave]
