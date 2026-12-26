import { choice, conditionalRule, integer, invalid, result, type Facts, type StepFn } from '../engine.ts'
import { gate } from './applicability.ts'

const manual = 'https://www.mhlw.go.jp/content/001689749.pdf'
export const basicReading = {
  rate: {
    title: '厚生労働省　2026年8月以降の賃金日額と基本手当日額の表・計算式（2頁）',
    url: 'https://www.mhlw.go.jp/content/001726934.pdf#page=2',
  },
  general: {
    title: '厚生労働省　業務取扱要領50601　完全な賃金月と算定原則（PDF 9頁）',
    url: manual + '#page=9',
  },
  hourly: {
    title: '厚生労働省　業務取扱要領50603　日給・時間給と月給部分の比較（PDF 17頁）',
    url: manual + '#page=17',
  },
  rounding: {
    title: '厚生労働省　業務取扱要領50615　賃金・日数の端数（PDF 60頁）',
    url: manual + '#page=60',
  },
  whole: {
    title: '厚生労働省　業務取扱要領50801　基本手当の日額と端数（PDF 78頁）',
    url: manual + '#page=78',
  },
  estimate: {
    title: '兵庫労働局　年齢と1か月の賃金から基本手当日額を試算',
    url: 'https://jsite.mhlw.go.jp/hyogo-roudoukyoku/hourei_seido_tetsuzuki/koyou_hoken/_122497_00004.html',
  },
}
const base = 'employment.17.1'
const guarantee = 'employment.17.2'
const limits = 'employment.17.4'
const change = 'employment.18.1'
const benefit = 'employment.16.1'
const older = 'employment.16.2'
const scale = 'employmentRules.28_3.1'
const seniorScale = 'employmentRules.28_3.2'
const oneOff = 'employment.37_4.1'
const oneOffLimit = 'employment.37_4.2'
const yenFloor = 'publicRound.2.1'
const confirm = gate(
  'ここでは2026年8月改定の賃金日額と給付率を使います。別の時期、完全な賃金月が6か月未満、賃金形態の変更、休職や複数の離職票などで不明点があるときはハローワークに確認してください。受給資格者証の基本手当日額が分かればそちらを優先します。',
  base,
  guarantee,
  'employment.17.3',
  limits,
  change,
)
const noVariable = gate(
  '65歳以上で離職した方は高年齢求職者給付金の区分です。日給・時間給などの扱いをハローワークで確認し、決定された賃金日額から計算してください。',
  base,
  guarantee,
  oneOff,
  oneOffLimit,
)
const yen = (n: number) => n.toLocaleString('ja-JP') + '円'
const six =
  '離職票で確認した最後の完全な6賃金月が対象です。各月が満1か月で賃金支払基礎日数11日以上の通常例を扱います。臨時の賃金や3か月を超える期間ごとの賞与などを除きます。'
const hourly =
  '短時間労働者は別の選択肢です。日給・時給・出来高払いなどを含む場合で、期間中に賃金形態の変更がないときに使います。'
type WageKey = 'statedWage' | 'monthlyWage' | 'sixWages' | 'basisDays' | 'fixedWages'
const payKeys: WageKey[] = ['statedWage', 'monthlyWage', 'sixWages', 'basisDays', 'fixedWages']
const needed: Record<string, WageKey[]> = {
  daily: ['statedWage'],
  month: ['monthlyWage'],
  six: ['sixWages'],
  time: ['sixWages', 'basisDays'],
  mixed: ['sixWages', 'basisDays', 'fixedWages'],
  short: ['sixWages'],
  review: [],
}
const variable = (basis?: string) => basis === 'time' || basis === 'mixed'
// Half-up to hundredths of yen per term. All products fit in safe integers.
// Equivalently floor((2 * numerator * 100 + denominator) / (2 * denominator)).
const cents = (n: number, d: number) => Math.floor((200 * n + d) / (2 * d))
const showCents = (n: number) =>
  (n / 100).toLocaleString('ja-JP', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '円'
function fromSix(
  total: number,
  basis: string,
  days: number | undefined,
  fixed: number | undefined,
  step: StepFn,
) {
  const ordinary = cents(total, 180)
  const standardWage = Math.floor(ordinary / 100)
  step(
    '6か月の原則額',
    `${yen(total)} ÷ 180 ＝ ${showCents(ordinary)}。円未満を除くと${yen(standardWage)}です。`,
    base,
    'employment.14.1',
    yenFloor,
  )
  if (!variable(basis)) {
    if (basis === 'short')
      step(
        '短時間労働者の扱い',
        '離職時に同じ事業所の通常の労働者より週所定が短く、かつ30時間未満で、原則の計算を使う場合です。日給者の最低保障との比較はしません。',
        base,
        guarantee,
      )
    return { rawWage: standardWage, standardWage }
  }
  if (days === undefined || (basis === 'mixed' && fixed === undefined))
    throw Error('賃金内訳と日数の確認が必要です。')
  const monthPart = basis === 'mixed' ? fixed! : 0
  const timePart = total - monthPart
  const fixedCent = cents(monthPart, 180)
  const timeCent = cents(timePart * 7, days * 10)
  const guaranteedWage = Math.floor((fixedCent + timeCent) / 100)
  const rawWage = Math.max(standardWage, guaranteedWage)
  step(
    '日給部分の最低保障',
    `${yen(timePart)} ÷ ${days}日 × 70％ ＝ ${showCents(timeCent)}。` +
      (monthPart ? `月給部分は${yen(monthPart)} ÷ 180 ＝ ${showCents(fixedCent)}。` : '') +
      '各項で小数第3位を四捨五入し、合計の1円未満を捨てます。',
    base,
    guarantee,
    yenFloor,
  )
  step(
    '高い方を適用',
    `原則${yen(standardWage)}、最低保障${yen(guaranteedWage)}のため、${yen(rawWage)}を使います。`,
    base,
    guarantee,
  )
  return { rawWage, standardWage, guaranteedWage }
}

// This function accepts a wage clipped to the age-specific bounds below.
// Compare the two candidates before the final floor, in the same denominator.
function basicRate(w: number, sixties: boolean, step: StepFn): Facts & { daily: number } {
  if (w < 5480) {
    const daily = Math.floor((4 * w) / 5)
    step('80％の区分', `${yen(w)} × 80％。1円未満を切り捨てて${yen(daily)}です。`, benefit, change, yenFloor)
    return { daily }
  }
  if (sixties) {
    if (w > 12120) {
      const daily = Math.floor((9 * w) / 20)
      step(
        '60〜64歳の45％の区分',
        `${yen(w)} × 45％。1円未満を切り捨てて${yen(daily)}です。`,
        benefit,
        older,
        change,
        yenFloor,
      )
      return { daily }
    }
    const divisor = 20 * 6640
    const curve = w * (16 * 6640 - 7 * (w - 5480))
    const line = (w + 96960) * 6640
    const firstDaily = Math.floor(curve / divisor)
    const secondDaily = Math.floor(line / divisor)
    const daily = Math.floor(Math.min(curve, line) / divisor)
    step(
      '60〜64歳の二つの式',
      `① ${yen(w)} × (80％ − 35％ × (${w} − 5,480) ÷ 6,640)、② ${yen(w)} × 5％ ＋ 4,848円。`,
      benefit,
      older,
      scale,
      seniorScale,
      change,
    )
    step(
      '低い方を適用',
      `円未満を除いた表示では① ${yen(firstDaily)}、② ${yen(secondDaily)}。端数を残して比較し、${curve === line ? '同額のため' : curve < line ? '①を採り' : '②を採り'}、最後に1円未満を捨てて${yen(daily)}です。`,
      older,
      seniorScale,
      yenFloor,
    )
    return { daily, firstDaily, secondDaily }
  }
  if (w > 13490) {
    const daily = Math.floor(w / 2)
    step('50％の区分', `${yen(w)} × 50％。1円未満を切り捨てて${yen(daily)}です。`, benefit, change, yenFloor)
    return { daily }
  }
  const daily = Math.floor((w * (8 * 8010 - 3 * (w - 5480))) / (10 * 8010))
  step(
    '80％から50％へ下がる区分',
    `${yen(w)} × (80％ − 30％ × (${w} − 5,480) ÷ 8,010)。1円未満を切り捨てて${yen(daily)}です。`,
    benefit,
    scale,
    change,
    yenFloor,
  )
  return { daily }
}

export const basicBenefit = conditionalRule({
  id: 'jobdaily',
  area: '雇用保険',
  name: '雇用保険の基本手当日額',
  question: '離職時の年齢と離職前の賃金から、失業手当は1日いくら？',
  primary: benefit,
  reading: Object.values(basicReading),
  scope:
    '2026年8月改定の1日分の試算です。受給資格・給付日数・失業認定・就労収入による減額は別に確認します。65歳以上では高年齢求職者給付金の計算用の日額相当額です。' +
    six,
  fields: {
    basis: choice(
      '試算の基にする賃金',
      {
        daily: '確認済みの賃金日額から',
        month: '対象の月給が6か月とも同じ',
        six: '月給制で6か月の賃金総額から',
        time: '日給・時給などの賃金のみ',
        mixed: '月給部分と日給・時給部分がある',
        short: '離職時に短時間労働者に該当',
        review: '別の時期・例外がある・条件が不明',
      },
      '2026年8月改定を使います。' +
        six +
        '週所定が同じ事業所の通常の労働者より短く、かつ30時間未満なら「短時間労働者」を選びます。',
    ),
    basicAge: integer(
      '受給資格に係る離職時の年齢',
      '歳',
      0,
      130,
      '離職した日現在の満年齢です。再就職時や今の年齢は使いません。',
    ),
    statedWage: integer(
      '離職時の賃金日額',
      '円',
      1,
      100000000,
      '受給資格者証の14欄などで確認した賃金日額です。日給や基本手当日額ではありません。',
    ),
    monthlyWage: integer(
      '6か月とも同じ額の月給',
      '円',
      1,
      100000000,
      '手取りでなく、対象賃金に含める額を確認して入力します。' + six,
    ),
    sixWages: integer(
      '対象6か月の賃金総額',
      '円',
      1,
      600000000,
      '月給部分と日給部分があるときは両方の合計です。' + six,
    ),
    basisDays: integer(
      '対象6か月の合計労働日数',
      '日',
      66,
      186,
      '賃金の支払いの基礎となった日数を確認します。有休なども含みます。' + hourly,
    ),
    fixedWages: integer(
      'うち6か月の月給部分',
      '円',
      1,
      599999999,
      '総額に含めた月給部分の6か月分です。両方の賃金を同じ期間に受ける通常例です。' + hourly,
    ),
  },
  inputRefs: () => [base, guarantee, limits, benefit, older, change],
  inactive({ basis }) {
    if (!basis) return payKeys
    return payKeys.filter((k) => !needed[basis].includes(k))
  },
  incompleteReview({ basis, basicAge }) {
    if (basis === 'review') return confirm.hold({ applicability: 'review' })
    if ((basicAge ?? 0) >= 65 && variable(basis)) return noVariable.hold({ applicability: 'review' })
  },
  run(f, step) {
    const { basis, basicAge: age, statedWage, monthlyWage, sixWages, basisDays, fixedWages } = f
    if (basis === 'review') return confirm.stop(step)
    if (!basis || age === undefined) throw Error('離職時年齢と賃金の確認が必要です。')
    const senior = age >= 65
    const sixties = age >= 60 && !senior
    if (senior && variable(basis)) return noVariable.stop(step)
    const extra = payKeys.filter((k) => f[k] !== undefined && !needed[basis].includes(k))
    if (extra.length)
      return invalid(
        '選んだ賃金の種類で使わない欄に数字があります。別の賃金を重ねず、使うものだけを入れてください。',
        'basis',
        ...extra,
      )
    const stages: Facts = {}
    let rawWage: number
    if (basis === 'daily') {
      if (statedWage === undefined) throw Error('賃金日額が必要です。')
      rawWage = statedWage
      step('賃金日額の確認', `確認した賃金日額は${yen(rawWage)}。給付率を掛ける前の額です。`, base)
    } else if (basis === 'month') {
      if (monthlyWage === undefined) throw Error('月給が必要です。')
      const total = monthlyWage * 6
      stages.sixTotal = total
      step('対象賃金の確認', `月額${yen(monthlyWage)} × 6か月 ＝ ${yen(total)}。`, base)
      const w = fromSix(total, basis, undefined, undefined, step)
      rawWage = w.rawWage
      Object.assign(stages, w)
    } else {
      if (sixWages === undefined) throw Error('6か月の賃金総額が必要です。')
      if (basis === 'mixed' && fixedWages !== undefined && fixedWages >= sixWages) {
        step(
          '月給部分と総額',
          '日給部分もある場合、月給部分は合計額を下回る必要があります。',
          base,
          guarantee,
        )
        return invalid(
          '月給部分が賃金総額以上です。日給部分がないときは月給制を選択します。',
          'sixWages',
          'fixedWages',
        )
      }
      const w = fromSix(sixWages, basis, basisDays, fixedWages, step)
      rawWage = w.rawWage
      Object.assign(stages, w)
    }
    const wageLimit = senior || age < 30 ? 14900 : age < 45 ? 16540 : age < 60 ? 18220 : 17400
    const usedWage = Math.min(wageLimit, Math.max(3203, rawWage))
    step(
      '離職日の年齢と上下限',
      `離職時${age}歳。下限3,203円、上限${yen(wageLimit)}。${rawWage !== usedWage ? yen(rawWage) + 'を範囲内に調整し、' : ''}${yen(usedWage)}を使います。`,
      limits,
      change,
      'employment.18.3',
      'employmentRules.28_5.1',
      ...(senior ? [oneOff, oneOffLimit] : []),
    )
    const { daily, ...comparison } = basicRate(usedWage, sixties, step)
    const info = { ...stages, rawWage, wageLimit, usedWage, ...comparison }
    if (senior) {
      step(
        '65歳以上の給付',
        '高年齢求職者給付金の一時金の計算に使う1日相当額です。基本手当の継続的な給付とは異なります。',
        oneOff,
        oneOffLimit,
      )
      return result(
        'calculated',
        `高年齢求職者給付金の1日相当額は${yen(daily)}`,
        '一時金の基礎になる試算です。実際の日数は算定基礎期間と認定日から受給期限までの残り日数で決まります。',
        { ...info, seniorDaily: daily },
      )
    }
    return result(
      'calculated',
      `基本手当の試算は1日${yen(daily)}`,
      '2026年8月改定を適用した目安です。実際の支給は失業の認定などによります。決定額は受給資格者証の19欄などで確認してください。',
      { ...info, jobDaily: daily },
    )
  },
})
