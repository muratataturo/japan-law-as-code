import { choice, conditionalRule, integer, invalid, result, review, rule, type StepFn } from '../engine.ts'

export const occupationSources = {
  rules: {
    title: '厚生労働省　労働安全衛生規則の一般健診、歯科健診、記録と報告',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=74003000&dataType=0&pageNo=2',
  },
  office: {
    title: '厚生労働省　事務所衛生基準規則の適用と休養設備',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=74089000',
  },
  short: {
    title: '厚生労働省　短時間・有期雇用労働者の一般健康診断の対象と推奨',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=00tc4731&dataType=1&pageNo=1',
  },
  doctor: {
    title: '厚生労働省　定期健康診断等に関する法令と項目',
    url: 'https://www.mhlw.go.jp/content/11201250/001418970.pdf#page=4',
  },
  dental: {
    title: '厚生労働省　有害な業務に係る定期の歯科健康診断結果の報告',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=00tc6726&dataType=1&pageNo=1',
  },
  report: {
    title: '厚生労働省　健康診断結果報告の提出先と対象区分',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/newpage_50800.html',
  },
  method: {
    title: '厚生労働省　電子申請を行う報告と電子申請が困難な場合',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/denshishinsei_00002.html',
  },
  cost: {
    title: '長崎労働基準監督署　健診費用と個人票の作成・保存',
    url: 'https://jsite.mhlw.go.jp/nagasaki-roudoukyoku/content/contents/nagasaki-22083102.pdf#page=1',
  },
  room: {
    title: '厚生労働省　休憩の設備と休養室・休養所の使い方',
    url: 'https://www.mhlw.go.jp/content/11300000/000905329.pdf#page=6',
  },
  exam: {
    title: '宮城県　勤務先で健康診断を受けていない例',
    url: 'https://www.pref.miyagi.jp/site/soudannqa/soudan9-1.html',
  },
  breakroom: {
    title: '宮城県　介護施設で働き休憩室がない場合の相談',
    url: 'https://www.pref.miyagi.jp/site/soudannqa/soudan9-2.html',
  },
  wage: {
    title: '厚生労働省　一般健康診断・特殊健康診断を受ける間の賃金',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/2.html',
  },
}
const s = occupationSources
const area = '労働'
const basic = 'safety.66.1',
  hired = 'safetyRules.43.1',
  regular = 'safetyRules.44.1',
  special = 'safetyRules.45.1',
  jobs = 'safetyRules.13.1'
const teeth = 'safetyRules.48.1',
  gases = 'safetyOrder.22.3',
  dentalLaw = 'safety.66.3'
const report = 'safetyRules.52.1',
  dentalReport = 'safetyRules.52.2'
const normal = '常時使用する労働者の通常の定期健診'
const night = '深夜業を含む業務など安衛則13条1項3号の業務に常時従事'
const dentist = '歯に有害な物のガス・粉じん等を発散する場所で対象業務に常時従事'
const other = 'それ以外・区分が不明'
const noHealth = '氏名・病名や検査値は入力しないでください。'
const workCheck =
  '対象業務、勤務実態、適用される健診の種類を勤務先の安全衛生担当者か労働基準監督署に確認してください。'
const period = rule({
  id: 'examtime',
  area,
  name: '職場の健康診断の時期と間隔',
  question: '勤務先の健康診断はいつ受ける？',
  primary: regular,
  inputRefs: () => [basic, hired, regular, special, jobs, dentalLaw, gases, teeth],
  scope:
    '事業者が行う一般健康診断の基本と、歯に有害な業務での歯科健診を区別します。各検査項目の省略可否や受診日、違法性は判定しません。',
  reading: [s.exam, s.doctor, s.dental],
  fields: {
    exam: choice(
      '確認する健康診断',
      { regular: normal, night, dental: dentist, review: other },
      '複数に該当する場合は、それぞれ確認します。深夜に一度働いたという情報だけでは区分できません。',
    ),
  },
  run({ exam }, step) {
    if (exam === 'review') {
      step(
        '業務と対象者を確認',
        '労働者の働き方と業務内容で健診が変わります。',
        basic,
        hired,
        regular,
        special,
        jobs,
        dentalLaw,
        gases,
        teeth,
      )
      return review(workCheck)
    }
    if (exam === 'dental') {
      step(
        '歯科医師による健診',
        '塩酸・硫酸など歯やその支持組織に有害な物を扱う対象業務で、雇入れと配置替えの際、業務についた後は6か月以内ごとに1回です。',
        dentalLaw,
        gases,
        teeth,
      )
      return result(
        'calculated',
        '歯科健診は雇入れ・配置替えの際と6か月以内ごと',
        '一般健康診断のほか、対象業務に常時従事する人に歯科医師の健診が必要です。',
        { interval: 6, placement: 1 },
      )
    }
    step(
      '雇入れ時',
      '常時使用する人には原則、雇入れの際にも医師の健診が必要です。最近の受診結果を証明した項目には例外があります。',
      basic,
      hired,
    )
    if (exam === 'night') {
      step(
        '特定業務に常時従事',
        '配置替えの際と6か月以内ごとに1回。胸部エックス線検査と喀痰検査は1年以内ごとに1回で足ります。',
        jobs,
        special,
        regular,
      )
      step(
        '個別の検査項目',
        '前回の結果や医師の判断などで省略できる項目もあります。',
        'safetyRules.45.2',
        'safetyRules.45.3',
        'safetyRules.44.2',
        'safetyRules.44.3',
      )
      return result(
        'calculated',
        '配置替えの際と、6か月以内ごとに1回',
        '特定業務の一般健診です。胸部エックス線・喀痰検査は1年以内ごとで足ります。有害業務の特殊健診は別に確認します。',
        { interval: 6, placement: 1, chest: 12 },
      )
    }
    step(
      '定期健診',
      '対象者ごとに1年以内ごとに1回。事業場の人数を理由に実施を省く規定ではありません。',
      regular,
      basic,
    )
    return result(
      'calculated',
      '雇入れの際と、1年以内ごとに1回',
      '事業者が実施します。受けていなければ実施予定を勤務先に確認し、解決しないときは労働局の安全衛生担当に相談してください。',
      { interval: 12, placement: 0 },
    )
  },
})

const entry = rule({
  id: 'examentry',
  area,
  name: '雇入れ時健診と前の健康診断の証明',
  question: '入社前に健診を受けたら雇入れ時の健康診断は省略できる？',
  primary: hired,
  scope: '常時使用する人を雇い入れる場合の医師による一般健康診断です。採用選考や特殊健診は含みません。',
  reading: [s.doctor, s.rules],
  fields: {
    prior: choice(
      '雇入れ時の受診歴と書面',
      {
        none: '以前の医師の健診なし',
        old: '受診から既に3か月経過',
        missing: '受診後3か月を経過する前だが結果の証明書面なし',
        all: '3か月経過前に雇入れ、全項目に相当する書面を提出',
        some: '3か月経過前に雇入れ、一部の項目に相当する書面を提出',
        review: '期間・書面・項目の対応が不明',
      },
      '受診から雇入れまでの期間で確認します。単純に90日とはしません。' + noHealth,
    ),
  },
  run({ prior }, step) {
    step(
      '受診から雇入れまで',
      '医師の健診から3か月を経過する前の雇入れで、結果を証明する書面を提出したときに限ります。',
      basic,
      hired,
    )
    if (prior === 'review')
      return review('雇入れの日、前の受診日、書面、法定項目の対応を勤務先で照合してください。')
    const same = prior === 'all' || prior === 'some'
    if (same) step('書面に対応する項目だけ', '前の健診の項目に相当するものだけが例外です。', hired)
    return result(
      'calculated',
      prior === 'all'
        ? '相当する全項目の再検査を省けます'
        : same
          ? '一致した項目だけ省けます'
          : 'この例外では省略できません',
      same
        ? '書面で確認できない法定項目は雇入れ時に実施します。'
        : '常時使用する人には、原則として雇入れの際に法定項目の健康診断を行います。',
      { omitSome: +same, repeat: +(prior !== 'all') },
    )
  },
})

// The circular treats contract length, scheduled renewal and past continuity
// as alternatives. The "about half" recommendation is not a statutory cutoff.
function needsHours(job: string | undefined, term: string | undefined) {
  return term === 'open' || term === 'year' || (term === 'half' && job === 'night')
}
const part = conditionalRule({
  id: 'exampart',
  area,
  name: 'パート・有期雇用の一般健康診断の対象',
  question: 'パートも会社の健康診断を受けられる？',
  primary: basic,
  scope:
    '直接雇用の短時間・有期雇用で、同じ事業場の同種業務の通常の労働者と比較できる場合。一般健診の実施義務に関する通達上の条件を確認します。特殊健診や派遣は別です。',
  reading: [s.short, s.exam],
  fields: {
    job: choice('従事する業務', {
      ordinary: '通常の業務（特定業務以外）',
      night,
      review: '特定業務か不明・派遣・比較が難しい',
    }),
    term: choice(
      '契約・更新見込み・継続期間',
      {
        open: '期間の定めなし',
        year: 'いずれかが1年以上',
        half: '最長が6か月以上1年未満',
        short: 'すべて6か月未満',
        review: '更新見込みや継続期間が不明',
      },
      '①今回の契約期間、②更新を含む雇用予定、③これまでの継続期間のうち最長を選びます。',
    ),
    weekly: integer(
      '本人の週の労働時間',
      '分',
      1,
      10080,
      '例　週30時間は1,800分。週ごとに大きく変動するときは勤務先に確認してください。',
    ),
    usual: integer(
      '同種の通常の労働者の週所定時間',
      '分',
      1,
      10080,
      '同じ事業場で同じ種類の仕事をする通常の労働者と比べます。週40時間は2,400分です。',
    ),
  },
  inputRefs: () => [basic, hired, regular, special, jobs],
  inactive: (f) =>
    f.job === 'review'
      ? ['term', 'weekly', 'usual']
      : f.term !== undefined && (f.job !== undefined || f.term !== 'half') && !needsHours(f.job, f.term)
        ? ['weekly', 'usual']
        : [],
  run(f, step) {
    const { job, term, weekly, usual } = f
    const contract = needsHours(job, term)
    if (
      (job === 'review' && term !== undefined) ||
      ((!contract || job === 'review') && (weekly !== undefined || usual !== undefined))
    )
      return invalid(
        'この業務・契約期間の組み合わせでは後続の時間などを指定しません。',
        'job',
        'term',
        'weekly',
        'usual',
      )
    step(
      '対象の確認',
      '一般健診での常時使用の扱いを、厚生労働省の短時間・有期雇用に関する通達に沿って確認します。',
      basic,
      hired,
      regular,
      jobs,
      special,
    )
    if (job === 'review' || term === 'review') return review(workCheck)
    const minMonths = job === 'night' ? 6 : 12
    step(
      '雇用の継続',
      '期間の定めなし、または契約期間・更新を含む見込み・継続実績のどれかが' +
        minMonths +
        'か月以上なら、週の時間も確認します。',
      basic,
      regular,
      special,
      jobs,
    )
    if (!contract)
      return result(
        'unmet',
        '一般健診の雇用期間の条件を満たしません',
        '次の更新などで見込みが変わると対象になり得ます。有害業務の特殊健診や勤務先独自の制度も別途確認してください。',
        { minMonths, required: 0 },
      )
    const threshold = Math.ceil((3 * usual!) / 4)
    const required = 4 * weekly! >= 3 * usual!
    step(
      '週の労働時間',
      '通常の週所定' +
        usual +
        '分の4分の3以上となるのは、分単位で' +
        threshold +
        '分からです。本人は週' +
        weekly +
        '分です。',
      basic,
      hired,
      regular,
    )
    return result(
      required ? 'met' : 'unmet',
      required ? '一般健康診断の対象です' : '週の時間が4分の3未満です',
      required
        ? '事業者が実施します。雇入れ時に加え、' +
            (job === 'night' ? '特定業務への配置替えの際と6か月以内ごと' : '通常は1年以内ごと') +
            'に1回です。'
        : '通達の実施義務の条件を満たしません。おおむね2分の1以上なら実施が望ましいとされています。受診できるか勤務先に確認してください。',
      { minMonths, threshold, required: +required },
    )
  },
})
const reporting = conditionalRule({
  id: 'examreport',
  area,
  name: '健診結果の労働基準監督署への報告',
  question: '会社の健康診断結果は労基署に報告する必要がある？',
  primary: report,
  scope:
    '安衛則52条の定期報告です。対象人数は事業場の常時使用者数。企業全体・受診者数とは区別し、派遣等の人数に迷うときは確認します。',
  reading: [s.report, s.dental, s.method],
  fields: {
    kind: choice(
      '実施した健診',
      {
        period: '通常または特定業務の定期健診（安衛則44条・45条）',
        dental: '有害業務に係る歯科健診のうち定期のもの（安衛則48条）',
        entry: '雇入れ・配置替えの際だけの健診（定期分を兼ねない）',
        review: '特殊健診・任意の歯科検診・種類や人数が不明',
      },
      noHealth,
    ),
    workers: integer(
      'この事業場で常時使う労働者の数',
      '人',
      1,
      1000000,
      '今回の健診を受けた人数とは異なります。',
    ),
  },
  inactive: (f) => (f.kind === 'period' ? [] : ['workers']),
  inputRefs: () => [report, dentalReport],
  run({ kind, workers }, step) {
    if (kind !== 'period' && workers !== undefined)
      return invalid('この区分では人数を指定しません。', 'kind', 'workers')
    if (kind === 'review') {
      step('別の報告の確認', '健診ごとに根拠と報告方法が異なります。', report, dentalReport)
      return review(workCheck)
    }
    if (kind === 'entry') {
      step(
        '定期に実施したものに限る',
        '雇入れや配置替えのときに限って行った健診はこの定期報告に含めません。',
        report,
        dentalReport,
        hired,
        special,
        teeth,
      )
      return result(
        'calculated',
        '安衛則52条の定期の報告対象外です',
        'ほかの報告、実施・保存・本人通知の要否は別に確認します。',
        { fileReport: 0 },
      )
    }
    const oral = kind === 'dental'
    if (oral)
      step(
        '有害な業務に係る歯科健診',
        '安衛則48条のうち定期の健診は人数にかかわらず報告します。一般の歯科検診は含みません。',
        dentalReport,
        teeth,
        gases,
        dentalLaw,
      )
    else
      step(
        '定期の一般健診',
        '事業場で常時使う労働者が50人以上なら報告します。今回は' + workers + '人です。',
        report,
        regular,
        special,
      )
    if (!oral && workers! < 50)
      return result(
        'calculated',
        '50人未満。52条1項による報告の対象外です',
        '定期健診の実施や記録・本人への通知は別です。有害業務に係る定期の歯科健診にも同じ人数基準は使えません。',
        { fileReport: 0 },
      )
    step('報告先と時期', '遅滞なく所轄労働基準監督署長に報告します。', oral ? dentalReport : report)
    return result(
      'calculated',
      '遅滞なく労働基準監督署に報告します',
      '原則は電子申請です。電子申請が困難な場合の書面での対応は、厚生労働省の手続案内と所轄署で確認してください。',
      { fileReport: 1 },
    )
  },
})

const follow = rule({
  id: 'examrecord',
  area,
  name: '職場の健診の記録・本人通知と医師の意見',
  question: '健康診断の結果を何年保存する？ 医師の意見を聞く期限は？',
  primary: 'safetyRules.51.1',
  scope:
    '安衛則51条の健康診断個人票と有所見時の意見聴取。特殊健診の別の保存年限・診療録・ストレスチェック・任意検診は計算しません。' +
    noHealth,
  reading: [s.cost, s.rules],
  fields: {
    route: choice(
      '対象の健診と結果の伝わり方',
      {
        company: '職場で実施した一般健診など（安衛則43〜48条の対象）',
        substitute: '会社指定外の医師等で同等の健診を受けて証明書面を提出（法66条5項ただし書）',
        self: '深夜業の要件を満たし、自ら受けた健診の書面を期間内に提出（法66条の2）',
        review: '特殊健診・会社に未提出・区分が不明',
      },
      '個人の健診結果は聞きません。意見聴取は異常の所見ありと診断された場合に限ります。',
    ),
  },
  run({ route }, step) {
    if (route === 'review') {
      step(
        '記録の種類を確認',
        '特殊健診は別の保存義務があるため、一般健診の年数は使いません。',
        'safety.66_3.1',
        'safetyRules.51.1',
        'safety.66.2',
      )
      return review(workCheck)
    }
    if (route === 'self')
      step(
        '深夜業の自発的健診',
        '常時使用され、受診前6か月間で深夜業が月平均4回以上。対象項目の結果書面を受診から3か月経過前に提出した場合です。',
        'safety.66_2.1',
        'safetyRules.50_2.1',
        'safetyRules.50_3.1',
      )
    if (route === 'substitute')
      step(
        '指定外で同等の受診',
        '同等の健診を受け、その結果を証明する書面を提出した場合を扱います。',
        'safety.66.5',
      )
    step(
      '個人票の保存',
      '事業者は健康診断個人票を作成し、5年間保存します。',
      'safety.66_3.1',
      'safetyRules.51.1',
    )
    if (route === 'company')
      step(
        '本人への通知',
        '異常の所見の有無にかかわらず、受けた人に遅滞なく結果を通知します。',
        'safety.66_6.1',
        'safetyRules.51_4.1',
      )
    const opinionMonths = route === 'self' ? 2 : 3
    const origin = route === 'company' ? '健診実施日' : '証明書面の提出日'
    step(
      '異常の所見がある場合だけ',
      origin + 'から' + opinionMonths + 'か月以内に医師等の意見を聴き、個人票に記載します。',
      'safety.66_4.1',
      route === 'self' ? 'safetyRules.51_2.2' : 'safetyRules.51_2.1',
    )
    step(
      '意見を踏まえた措置',
      '必要に応じ、実情を考慮して作業転換や労働時間短縮などの措置を講じます。',
      'safety.66_5.1',
    )
    return result(
      'calculated',
      '個人票は5年保存' + (route === 'company' ? '。本人には遅滞なく通知' : ''),
      '異常の所見があると診断されたときの意見聴取は、' + origin + 'から' + opinionMonths + 'か月以内です。',
      { years: 5, opinionMonths },
    )
  },
})

const restLaw = 'safety.23.1',
  which = 'office.1.1',
  split = 'office.1.2'
const office = '主に事務作業に使う事務所の部分',
  floor = '事務所以外の作業場',
  unknown = '該当箇所や特例の確認が必要'
const place = choice(
  '設備を設ける場所',
  { office, floor, review: unknown },
  '会社名や業種だけで決めず、その場所の使われ方を確かめます。附属の食堂・炊事場は事務所の区分から除きます。',
)
function site(work: string, step: StepFn) {
  step(
    '適用する規則',
    work === 'office'
      ? '主に事務作業をする人が使う部分は事務所衛生基準規則で確認します。'
      : work === 'review'
        ? '事務作業が主か、事務所に附属する食堂・炊事場等かを確認します。'
        : '事務所衛生基準規則が適用されない作業場として労働安全衛生規則で確認します。',
    restLaw,
    which,
    split,
  )
}
const checkPlace =
  '建物の使い方・作業内容と例外の有無を安全衛生担当者または労働基準監督署に確認してください。'
const lounge = rule({
  id: 'restspace',
  area,
  name: '職場の休憩設備と有害な作業場の例外',
  question: '勤務先に休憩室がない。設置は義務ですか？',
  primary: 'safetyRules.613.1',
  inputRefs: () => [restLaw, which, split, 'office.19.1', 'safetyRules.613.1', 'safetyRules.614.1'],
  scope:
    '休憩を有効に取るための設備です。横になれる休養室・仮眠場所や休憩時間の長さはそれぞれ別に確認します。',
  reading: [s.room, s.breakroom],
  fields: {
    place: choice(
      '休憩を取る人の作業場',
      {
        office,
        ordinary: '事務所以外の通常の作業場',
        harmful: '事務所以外で著しい暑熱・寒冷・多湿や有害なガス・粉じん等がある',
        pit: '有害な坑内等で作業場外の設置にやむを得ない事情がある',
        review: unknown,
      },
      '事務所の扱いは建物の用途で決まります。介護施設や工場でも事務部分と現場を分けます。',
    ),
  },
  run({ place }, step) {
    site(place, step)
    if (place === 'review') return review(checkPlace)
    step(
      '休憩の設備',
      '労働者が有効に使える休憩の設備を設ける努力義務があります。',
      place === 'office' ? 'office.19.1' : 'safetyRules.613.1',
    )
    if (place === 'harmful' || place === 'pit') {
      step(
        '有害な作業場',
        '原則は作業場の外に設置します。坑内など特殊な作業場で設置できないやむを得ない事由があれば例外です。',
        'safetyRules.614.1',
      )
      if (place === 'pit')
        return review(
          '坑内等であることだけでは足りません。作業場の外に設けられない事情を所轄署に確認してください。',
        )
      return result(
        'calculated',
        '作業場の外に休憩設備を設ける義務があります',
        '著しい暑熱・有害な粉じんなどのある作業場です。坑内等のやむを得ない事情がある場合を除きます。',
        { outside: 1 },
      )
    }
    return result(
      'calculated',
      '有効に使える休憩設備の設置は努力義務です',
      '専用の部屋の有無だけで判断せず、実際に休める席や場所を勤務先と話し合いましょう。横になれる休養室は別の人数要件です。',
      { outside: 0 },
    )
  },
})

const recovery = conditionalRule({
  id: 'liespace',
  area,
  name: '横になれる休養室・休養所の設置人数',
  question: '職場に男女別で横になれる休養室は必要？',
  primary: 'safetyRules.618.1',
  scope: '同じ事業場で常時使う労働者の人数を確認します。通常の休憩場所や仮眠の設備は別です。',
  reading: [s.room],
  fields: {
    place,
    workers: integer(
      '事業場で常時使う労働者の総数',
      '人',
      1,
      1000000,
      '会社全体や同時に出勤する人の数ではありません。女性も含めた合計です。',
    ),
    women: integer(
      '総数のうち常時使う女性の人数',
      '人',
      0,
      1000000,
      '総数が30〜49人の場合に確認します。氏名は不要です。',
    ),
  },
  inactive: ({ place, workers }) =>
    place === 'review'
      ? ['workers', 'women']
      : workers !== undefined && workers >= 30 && workers < 50
        ? []
        : ['women'],
  inputRefs: () => [restLaw, which, split, 'office.21.1', 'safetyRules.618.1'],
  run({ place, workers, women }, step) {
    if (women !== undefined && workers !== undefined && women > workers)
      return invalid(
        '女性の人数が総数を超えています。全員の人数と内数を確認してください。',
        'workers',
        'women',
      )
    if (place === 'review' && (workers !== undefined || women !== undefined))
      return invalid('適用する規則が不明なときは人数を指定しません。', 'place', 'workers', 'women')
    if (women !== undefined && (workers! < 30 || workers! >= 50))
      return invalid('この総数のときは、女性の人数を指定する必要はありません。', 'workers', 'women')
    site(place!, step)
    if (place === 'review') return review(checkPlace)
    const ref = place === 'office' ? 'office.21.1' : 'safetyRules.618.1'
    const all = workers! >= 50,
      female = women !== undefined && women >= 30
    step(
      '総数または女性の人数',
      '常時50人以上、または常時女性30人以上のどちらかで対象です。総数は' +
        workers +
        '人。' +
        (women !== undefined
          ? 'うち女性は' + women + '人です。'
          : all
            ? '総数だけで基準に達します。'
            : '総数が30人未満なので女性30人には達しません。'),
      ref,
    )
    if (all || female) {
      step('設備の機能', '男性用と女性用に区別し、横になれる休養室または休養所を設けます。', ref)
      return result(
        'calculated',
        '男女別に、横になれる休養室か休養所が必要です',
        (all ? '総数が50人以上です。' : '女性が30人以上です。') +
          '随時使える機能を確保できれば専用の部屋である必要はありません。安全とプライバシーにも配慮します。',
        { lying: 1 },
      )
    }
    return result(
      'calculated',
      'この人数では休養室等の設置基準に達しません',
      '休憩の設備を設ける努力義務、仮眠できる機会があるときの設備等は別に確認します。',
      { lying: 0 },
    )
  },
})
const nap = conditionalRule({
  id: 'napspace',
  area,
  name: '勤務中に仮眠や睡眠を取るための設備',
  question: '夜勤の職場に仮眠室を設ける必要はある？',
  primary: 'safetyRules.616.1',
  reading: [s.office],
  scope: '夜間の睡眠の必要性や就業中の仮眠の機会を基に設備を確認します。仮眠中の労働時間・賃金は別です。',
  fields: {
    place,
    chance: choice('睡眠や仮眠の状況', {
      night: '夜間に睡眠を与える必要がある',
      nap: '就業の途中に仮眠できる機会がある',
      both: 'どちらもある',
      neither: 'どちらもない',
      review: '夜勤だが仮眠の機会等は不明',
    }),
  },
  inactive: (f) => (f.place === 'review' ? ['chance'] : []),
  inputRefs: () => [restLaw, which, split, 'office.20.1', 'safetyRules.616.1'],
  run({ place, chance }, step) {
    if (place === 'review' && chance !== undefined)
      return invalid('設備の場所を確認してから仮眠の状況を指定します。', 'place', 'chance')
    site(place!, step)
    if (place === 'review') return review(checkPlace)
    const key = place === 'office' ? 'office.20.' : 'safetyRules.616.'
    step(
      '夜間の睡眠か就業中の仮眠',
      'どちらかに該当すれば、男女別に適当な場所を用意します。夜勤の有無だけでは決まりません。',
      key + '1',
    )
    if (chance === 'review')
      return review('夜間の睡眠の必要や、就業の途中で仮眠できる機会があるかを確認してください。')
    if (chance === 'neither')
      return result(
        'calculated',
        'この条件では睡眠・仮眠場所の規定に該当しません',
        '横になれる休養設備や休憩の設備は別途確認してください。',
        { sleep: 0 },
      )
    step('用意するもの', '寝具等の必要な用品を備え、疾病感染を予防する措置を講じます。', key + '2')
    return result(
      'calculated',
      '男女別に睡眠・仮眠に適した場所が必要です',
      '人数による条件はありません。寝具等と疾病感染の予防措置も必要です。',
      { sleep: 1 },
    )
  },
})
const seat = conditionalRule({
  id: 'standseat',
  area,
  name: '立ち仕事の途中で座るためのいす',
  question: '立ち仕事の職場に椅子を置く義務はある？',
  primary: 'safetyRules.615.1',
  reading: [s.office],
  scope: '持続的な立ち仕事の途中で座れる場合の設備。個別の医療上の配慮や業種独自の基準は別です。',
  fields: {
    place,
    standing: choice('仕事の姿勢と座る機会', {
      often: '継続的な立ち仕事で途中にしばしば座れる',
      none: '立ち仕事だが途中にしばしば座れる機会はない',
      mixed: '持続的な立ち仕事ではない',
      review: '頻度や仕事の状況が不明',
    }),
  },
  inactive: (f) => (f.place === 'review' ? ['standing'] : []),
  inputRefs: () => [restLaw, which, split, 'office.22.1', 'safetyRules.615.1'],
  run({ place, standing }, step) {
    if (place === 'review' && standing !== undefined)
      return invalid('設備の場所が不明な場合は仕事の状況の指定は不要です。', 'place', 'standing')
    site(place!, step)
    if (place === 'review') return review(checkPlace)
    step(
      '立ち仕事と座る機会',
      '持続的な立ち仕事をし、就業中しばしば座れる機会があれば対象です。',
      place === 'office' ? 'office.22.1' : 'safetyRules.615.1',
    )
    if (standing === 'review') return review('業務の続き方と、就業中に座れる機会を確認してください。')
    return standing === 'often'
      ? result(
          'calculated',
          '利用できるいすを備える義務があります',
          '就業中の座れる機会に使えるようにします。休憩時間中の設備とは別です。',
          { chair: 1 },
        )
      : result(
          'calculated',
          'この条文のいすの条件に該当しません',
          '休憩設備や、健康上必要な個別の配慮は別に確認してください。',
          { chair: 0 },
        )
  },
})
export const occupationRules = [period, entry, part, reporting, follow, lounge, recovery, nap, seat]
