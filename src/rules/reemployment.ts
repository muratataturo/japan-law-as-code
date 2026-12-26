import { choice, conditionalRule, integer, invalid, result } from '../engine.ts'
import { gate } from './applicability.ts'

export const reemploymentReading = {
  basis: {
    title: '厚生労働省　2026年8月改定の基本手当日額と再就職手当用の上限（1・2頁）',
    url: 'https://www.mhlw.go.jp/content/001726934.pdf#page=1',
  },
  amounts: {
    title: '奈良労働局　再就職手当の要件、給付率と円未満の端数（2・3頁）',
    url: 'https://jsite.mhlw.go.jp/nara-roudoukyoku/content/contents/002882421.pdf#page=3',
  },
  examples: {
    title: '奈良労働局　受給資格者向け再就職手当の計算例（4頁）',
    url: 'https://jsite.mhlw.go.jp/nara-roudoukyoku/content/contents/002882421.pdf#page=4',
  },
  rates: {
    title: 'ハローワーク　再就職手当の二つの率・上限と常用就職支度手当',
    url: 'https://www.hellowork.mhlw.go.jp/insurance/insurance_stepup.html',
  },
}
const rem = 'employment.56_3.1'
const formula = 'employment.56_3.3'
const change = 'employment.18.1'
const daily = 'employment.16.1'
const senior = 'employment.16.2'
const separate = 'employment.17.4'
const check = gate(
  '2026年8月改定の一般の再就職手当の試算です。別の時期、離職時65歳以上、延長給付分、受給資格・採用の経緯などが未確認なら、受給資格者証と就職条件をハローワークに示してください。',
  rem,
  'employment.56_3.2',
  formula,
  change,
  'employmentRules.82.1',
  'employmentRules.82_2.1',
  'employmentRules.82_4.1',
)
const detail =
  '待期後の就職、前職との関係、紹介の要否、内定時期、1年を超える雇用見込み、保険加入や過去3年の受給歴など、残日数以外の要件を満たす前提です。支給はハローワークが判断します。'
const yen = (n: number) => n.toLocaleString('ja-JP') + '円'
export const reemployment = conditionalRule({
  id: 'rejob',
  area: '雇用保険',
  name: '再就職手当の金額と支給率',
  question: '基本手当があと何日残っていれば、再就職手当はいくら？',
  primary: formula,
  reading: [reemploymentReading.amounts, reemploymentReading.basis, reemploymentReading.rates],
  scope:
    '2026年8月改定後、離職時65歳未満の一般の基本手当の受給資格者が雇用される場合です。延長給付分や起業は含めません。' +
    detail,
  fields: {
    applicability: choice(
      '再就職の条件と確認したいこと',
      {
        standard: 'ほかの条件を満たす前提で金額を試算',
        rate: '残日数から支給率だけを確認',
        review: '対象時期や年齢が違う・条件が分からない',
      },
      '2026年8月改定後、離職時65歳未満での再就職です。' + detail,
    ),
    benefitDays: integer(
      '所定給付日数',
      '日',
      90,
      360,
      '受給資格者証などの所定給付日数です。支給済みの日や受給期間の長さを入れないでください。',
    ),
    daysLeft: integer(
      '就職前日の支給残日数',
      '日',
      0,
      360,
      '就職前日までの失業認定後、受給期間満了日までに実際に受け取れる残日数です。延長給付は除きます。',
    ),
    jobDaily: integer(
      '基本手当日額',
      '円',
      2562,
      9110,
      '受給資格者証の19欄などで、2026年8月改定後の額を確認します。賃金日額や給与と異なります。',
    ),
    lossAge: integer(
      '離職時の年齢',
      '歳',
      0,
      130,
      '基本手当の受給資格に係る離職日現在の満年齢です。いまの年齢や再就職時の年齢と異なることがあります。',
    ),
  },
  inputRefs: () => [rem, formula, daily, senior, separate, change],
  incompleteReview(f) {
    return check.hold({ applicability: (f.lossAge ?? 0) >= 65 ? 'review' : f.applicability })
  },
  inactive({ applicability, benefitDays, daysLeft, jobDaily, lossAge }) {
    if (
      applicability === 'rate' ||
      (benefitDays !== undefined &&
        daysLeft !== undefined &&
        (daysLeft * 3 < benefitDays || daysLeft > benefitDays || benefitDays % 30 !== 0))
    )
      return ['jobDaily', 'lossAge']
    // If no age has been supplied, both schedules yield the exact same amount
    // through the lower ceiling. Never invent an age or an individual ceiling.
    if (lossAge === undefined && jobDaily !== undefined && jobDaily <= 5454) return ['lossAge']
    return []
  },
  run({ applicability, benefitDays, daysLeft, jobDaily, lossAge }, step) {
    if (applicability === 'review' || (lossAge !== undefined && lossAge >= 65)) return check.stop(step)
    if (benefitDays === undefined || daysLeft === undefined) throw Error('日数の確認が必要です')
    if (benefitDays % 30 !== 0) {
      step(
        '所定給付日数',
        '通常の区分は90日から360日まで30日刻みです。',
        'employment.22.1',
        'employment.22.2',
        'employment.23.1',
      )
      return invalid('所定給付日数と支給残日数を取り違えていないか確認してください。', 'benefitDays')
    }
    if (daysLeft > benefitDays) {
      step('残日数の確認', '延長給付は含めず、所定給付日数を超える残日数を使えません。', rem)
      return invalid('支給残日数が所定給付日数を超えています。', 'benefitDays', 'daysLeft')
    }
    const minimumDays = benefitDays / 3
    const higherDays = minimumDays * 2
    const boundary = { minimumDays, higherDays }
    step(
      '支給率の境界',
      `所定${benefitDays}日なら、残り${minimumDays}日から60％、${higherDays}日から70％です。就職前日は残り${daysLeft}日です。`,
      rem,
      formula,
    )
    if (daysLeft < minimumDays)
      return result(
        'unmet',
        '再就職手当の残日数の条件に届きません',
        `所定の3分の1まであと${minimumDays - daysLeft}日です。常用就職支度手当など別の給付の可否は判定していません。`,
        { ...boundary, shortBy: minimumDays - daysLeft },
      )
    const rejobRate = daysLeft >= higherDays ? 70 : 60
    const rateValues = { ...boundary, rejobRate }
    step(
      '残日数と支給率',
      rejobRate === 70
        ? '所定の3分の2以上が残るため70％です。'
        : '所定の3分の1以上、3分の2未満が残るため60％です。',
      formula,
    )
    if (applicability === 'rate')
      return result(
        'calculated',
        `残日数による支給率は${rejobRate}％`,
        '再就職手当用の上限を適用した基本手当日額に、支給残日数とこの率を掛けます。' + detail,
        rateValues,
      )
    if (jobDaily === undefined || (lossAge === undefined && jobDaily > 5454))
      throw Error('日額と離職時の区分を確認してください。')
    const max =
      lossAge === undefined
        ? undefined
        : lossAge < 30
          ? 7450
          : lossAge < 45
            ? 8270
            : lossAge < 60
              ? 9110
              : 7830
    if (max !== undefined && jobDaily > max) {
      step(
        '日額と年齢区分',
        `離職時${lossAge}歳の基本手当日額の上限は${yen(max)}です。賃金日額との取り違えを確認してください。`,
        daily,
        senior,
        separate,
        change,
      )
      return invalid('2026年8月改定の年齢別の基本手当日額の上限を超えています。', 'jobDaily', 'lossAge')
    }
    let usedDaily = jobDaily
    if (lossAge === undefined) {
      step(
        '年齢で額が変わらない範囲',
        '60歳未満の上限は6,745円、60〜64歳は5,454円です。どちらの区分でも入力した' +
          yen(jobDaily) +
          'を使えます。',
        formula,
        daily,
        senior,
        change,
      )
    } else {
      const ceiling = lossAge < 60 ? 6745 : 5454
      usedDaily = Math.min(jobDaily, ceiling)
      step(
        '再就職手当用の日額',
        `離職時${lossAge}歳の上限は${yen(ceiling)}。基本手当日額${yen(jobDaily)}と比較して${yen(usedDaily)}を使います。`,
        formula,
        daily,
        senior,
        change,
      )
    }
    const rejobYen = Math.floor((usedDaily * daysLeft * rejobRate) / 100)
    step(
      '支給額の試算',
      `${yen(usedDaily)} × ${daysLeft}日 × ${rejobRate}％ ＝ ${yen(rejobYen)}。1円未満は最後に切り捨てます。`,
      formula,
    )
    step(
      '残日数以外の条件',
      detail,
      rem,
      'employment.56_3.2',
      'employmentRules.82.1',
      'employmentRules.82_2.1',
      'employmentRules.82_4.1',
    )
    return result(
      'calculated',
      `再就職手当の試算は${yen(rejobYen)}`,
      `日額${yen(usedDaily)}、残り${daysLeft}日、支給率${rejobRate}％。${detail}`,
      { ...rateValues, usedDaily, rejobYen },
    )
  },
})
