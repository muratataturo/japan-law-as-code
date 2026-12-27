import { choice, conditionalRule, date, invalid, result, review, rule } from '../engine.ts'
import { dayAfter, displayDate, month, lastDay, ym } from './dates.ts'
import { shiftOpen } from './insurance.ts'

export const pensionReliefSources = {
  penCriteria: {
    title: '日本年金機構　国民年金保険料の免除・納付猶予、失業の証明と所得の審査',
    url: 'https://www.nenkin.go.jp/service/kokunen/menjo/20150428.html',
  },
  penPeriods: {
    title: '日本年金機構　令和8年度の申請期限、所得の年と特例免除の対象期間',
    url: 'https://www.nenkin.go.jp/service/kokunen/menjo/20150402-01.html',
  },
  penStudy: {
    title: '日本年金機構　学生納付特例の対象者・申請時期と証明書類',
    url: 'https://www.nenkin.go.jp/service/kokunen/menjo/20150514.html',
  },
  penLoss: {
    title: '日本年金機構　退職・失業時の特例免除と年度ごとの申請（PDF 1ページ）',
    url: 'https://www.nenkin.go.jp/service/pamphlet/kokuminnenkin.files/LN07.pdf#page=1',
  },
  penSchoolLoss: {
    title: '京都市　学生納付特例申請書の失業等の対象期間（PDF 5ページ）',
    url: 'https://www.city.kyoto.lg.jp/hokenfukushi/cmsfiles/contents/0000267/267759/R07gakutoku.pdf#page=5',
  },
}
const { penCriteria, penPeriods, penStudy, penLoss, penSchoolLoss } = pensionReliefSources
const area = '年金'
const full = 'pension.90.1',
  student = 'pension.90_3.1',
  younger = 'pension.h16n104_19.2',
  older = 'pension.h26n64_14.1',
  special = 'pensionRules.77_7.1',
  before = 'pensionRules.77_2.1'
const coverage =
  '国民年金の第1号の保険料についての申請です。法定免除・産前産後の免除、厚生年金、国保料の軽減とは扱いが異なります。'
const studyHelp =
  '高等学校、大学等の対象校に在学していた期間です。対象校・課程か不明な場合は年金事務所へ確認してください。'
const timing =
  '申請が遅れると障害・遺族年金に影響する場合があります。早めに市区町村の国民年金担当または年金事務所へ相談してください。'
const family =
  '同じ人が配偶者と世帯主を兼ねる場合は1人として扱います。別居の配偶者や事実婚の場合も確認してください。'
const scheme = choice(
  '申請する制度',
  { regular: '免除・納付猶予（学生以外）', study: '学生納付特例', other: 'どちらか不明・別の制度' },
  studyHelp,
)
const coveredDay = date(
  '免除等を申請する保険料の対象月に含まれる日',
  '何月分の保険料かを入力してください。「2024年11月分」のように書けます。日付のうち年と月だけを使います。',
)

export const personLabels = {
  solo: '本人',
  head: '本人・世帯主',
  pair: '本人・配偶者',
  three: '本人・配偶者・世帯主',
} as const
const screen = conditionalRule({
  id: 'penrelief',
  area,
  primary: full,
  name: '国民年金の免除と所得の審査対象',
  question: '失業したときの国民年金の免除や納付猶予で、誰の所得を見ますか？',
  scope:
    coverage +
    ' 2024年4月～2027年3月分の申請先の目安です。所得額、資格の期間や証明書類の審査、免除の決定は行いません。',
  reading: [penCriteria, penStudy, penPeriods],
  fields: {
    reliefClass: choice(
      'その月の加入状況と納付状況',
      {
        first: '第1号・学生以外・未納付',
        study: '第1号・対象校の学生・未納付',
        paid: 'その月はすでに納付した',
        voluntary: '任意加入',
        employee: '第2号・第3号の期間のみ',
        other: '法定免除・産前産後・不明など',
      },
      '対象の月で確認します。学生で対象の学校か分からない場合、すでに免除等の決定がある場合は「不明など」を選びます。',
    ),
    reliefAge: choice(
      '対象月の末日時点の年齢',
      {
        young: '20～29歳',
        middle: '30～49歳',
        senior: '50～59歳',
        other: 'それ以外・分からない',
      },
      '誕生日の前日に年齢に達します。たとえば翌月1日に50歳になる人は対象月の末日に50歳に達します。',
    ),
    reliefFamily: choice(
      '対象月の配偶者と世帯主',
      {
        solo: '配偶者なし・自分が世帯主',
        head: '配偶者なし・親などが世帯主',
        pair: '配偶者あり・夫婦の一方が世帯主',
        three: '配偶者あり・親などが世帯主',
        other: '世帯変更・別居の事情などを確認中',
      },
      family,
    ),
    reliefJob: choice(
      '本人の失業等と証明書類',
      {
        job: '失業し、離職票などで確認できる',
        pending: '失業したが書類を確認中',
        usual: '失業による特例を使わない',
        other: '他の人の失業・別の事情・不明',
      },
      '失業した本人だけの所得の扱いを確認します。証書番号や書類の画像を入れる必要はありません。',
    ),
  },
  inactive({ reliefClass: c, reliefAge: a, reliefFamily: f }) {
    if (c === 'study') return ['reliefAge', 'reliefFamily']
    if (c && c !== 'first') return ['reliefAge', 'reliefFamily', 'reliefJob']
    if (a === 'other') return ['reliefFamily', 'reliefJob']
    if (f === 'other') return ['reliefJob']
    return []
  },
  inputRefs: () => [full, student, younger, older],
  run({ reliefClass: c, reliefAge: a, reliefFamily: h, reliefJob: j }, step) {
    if (
      (c !== 'first' && (a || h || (c !== 'study' && j))) ||
      (a === 'other' && (h || j)) ||
      (h === 'other' && j)
    )
      return invalid(
        '加入区分や対象月を変えた後に不要な回答が残っています。加入状況から選び直してください。',
        'reliefClass',
      )
    step(
      '対象月の記録',
      '納付済みの月、任意加入、第2号・第3号だけの月と、第1号の未納付の月を区別します。',
      full,
      student,
      'pension.7.1',
      'pension.h16n104_19.5',
      'pension.h26n64_14.4',
    )
    if (c === 'paid')
      return result(
        'unmet',
        '納付済みの月は申請対象に含めません',
        '未納付の月がほかにもあれば、その月で確認してください。',
        { path: 'paid' },
      )
    if (c === 'voluntary')
      return result(
        'unmet',
        '任意加入期間は免除・納付猶予の対象外です',
        '任意加入の手続きと、第1号で納めていない月は年金事務所へ確認してください。',
        { path: 'voluntary' },
      )
    if (c === 'employee')
      return result(
        'unmet',
        'その月の第1号の保険料はありません',
        '第1号の期間がある場合や種別変更の届出が済んでいない場合は年金記録を確認します。',
        { path: 'employee' },
      )
    if (c === 'other') {
      step('別制度の確認', '法定免除・産前産後は別の手続きです。', 'pension.88_2.1', 'pension.89.1')
      return review(
        '対象月の加入区分、在学、納付・免除の記録を確認してください。法定免除や産前産後の免除は別に確認します。',
      )
    }
    if (c === 'study')
      step(
        '在学期間',
        '学生納付特例の所得審査は申請する学生本人だけです。',
        student,
        'pensionOrder.6_6.1',
        full,
      )
    else {
      step(
        '納付猶予の年齢',
        '対象月は50歳に達する月の前月までです。年齢は誕生日の前日に達します。',
        younger,
        older,
        'age.body.1',
        'age.body.2',
        'civil.143.2',
      )
      if (a === 'other')
        return review('対象月に第1号であったか、20歳・50歳・60歳の各到達日と併せて確認してください。')
      if (h === 'other')
        return review(
          '世帯や配偶者の状況が変わった月を確認してください。配偶者からの暴力などで別居している方は特別な扱いもあるため年金事務所へ相談してください。',
        )
      step(
        '所得を確認する人',
        '免除では本人と世帯主・配偶者、納付猶予では本人と配偶者を確認します。',
        full,
        'pension.90_2.1',
        a === 'young' ? younger : older,
      )
    }
    step(
      '失業した人の所得',
      '失業等を確認できれば、その人の前年所得にかかわらず審査を受けられる場合があります。',
      special,
      'pensionRules.77.2',
      'pensionRules.77_4.2',
      'pensionRules.77_5.2',
    )
    if (j === 'other')
      return review('失業した人や特例の事由により必要な確認が変わります。個別に年金事務所へご相談ください。')
    const familyKey = c === 'study' ? 'solo' : h!
    const canWait = c !== 'study' && a !== 'senior'
    const waitKey = !canWait ? 'off' : h === 'pair' || h === 'three' ? 'pair' : 'solo'
    const path = c === 'study' ? 'study' : canWait ? 'both' : 'exempt'
    const headline =
      path === 'study'
        ? '学生納付特例は本人の所得を確認します'
        : '免除で確認するのは' + personLabels[familyKey as keyof typeof personLabels] + 'の所得です'
    const second =
      waitKey === 'off'
        ? path === 'study'
          ? '在学期間と対象校を確認します。'
          : '対象月は納付猶予の年齢範囲外です。'
        : '納付猶予は' + personLabels[waitKey] + 'の所得で審査します。'
    const detail =
      j === 'pending'
        ? '本人の失業を証明する離職票の写しなどを確認してください。'
        : j === 'job'
          ? '失業等の特例が認められると本人の所得額は問いません。' +
            (familyKey === 'solo' ? '' : '他の対象者は個別に審査されます。')
          : '所得額と所得申告の状況を確認してください。'
    return result('calculated', headline, second + detail + ' 承認には申請と審査が必要です。', {
      path,
      familyKey,
      waitKey,
      evidence: j!,
    })
  },
})

const baseMonth = (study: boolean) => (study ? 4 : 7)
export function reliefYear(d: string, study: boolean) {
  const start = baseMonth(study)
  const year = Number(d.slice(0, 4)) - Number(Number(d.slice(5, 7)) < start)
  const from = year + '-0' + start + '-01'
  return { from, until: lastDay(from, 12), incomeYear: year - 1 }
}
const period = conditionalRule({
  id: 'penyear',
  area,
  name: '国民年金の免除等の年度と所得の年',
  question: '国民年金の免除や学生納付特例は何年の所得で審査しますか？',
  scope:
    '国民年金の2024年3月～2027年6月分について、通常の申請書の年度と審査する所得の年を確認します。各月の申請期限や特例の可否は別に確認します。',
  primary: before,
  reading: [penPeriods, penCriteria, penStudy],
  fields: { reliefScheme: scheme, coveredDay },
  inactive: ({ reliefScheme: s }) => (s === 'other' ? ['coveredDay'] : []),
  inputRefs: () => [before, full, student],
  run({ reliefScheme: s, coveredDay: d }, step) {
    if (s === 'other' && d)
      return invalid('申請の制度を確認する場合は、先に制度を選んでください。', 'reliefScheme', 'coveredDay')
    step(
      '1枚の申請書に含める月',
      '免除・納付猶予は7月から翌6月、学生納付特例は4月から翌3月までが1年度です。',
      before,
      full,
      student,
    )
    if (s === 'other')
      return review('対象の月に対象校に在学していたか、失業・免除の申請書の種類を確認してください。')
    if (d! < '2024-03-01' || d! > '2027-06-30')
      return review(
        '2024年3月～2027年6月分までの試算です。対象の年度の資料で所得の年と申請月を確認してください。',
      )
    const { from, until, incomeYear } = reliefYear(d!, s === 'study')
    step(
      '所得の年',
      ym(d!) + '分は' + ym(from) + '分から始まる年度です。その前年の1～12月の所得を使います。',
      s === 'study' ? student : full,
      before,
      ...(s === 'study' ? [] : [younger, older]),
    )
    return result(
      'calculated',
      incomeYear + '年中の所得を確認します',
      ym(from) +
        '分～' +
        ym(until) +
        '分は同じ申請年度です。年度をまたぐ場合は分けて申請します。申請期限と失業等の特例の有無は別に確認します。',
      { from, until, incomeYear },
    )
  },
})

function calendarIndex(d: string) {
  return Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7)) - 1
}
export function reliefWindow(left: string, study: boolean) {
  const lost = dayAfter(left)
  const from = month(dayAfter(month(lost), -1))
  const until = Number(lost.slice(0, 4)) + 2 + (study ? '-03-31' : '-06-30')
  const months = calendarIndex(until) - calendarIndex(from) + 1
  const years = reliefYear(until, study).incomeYear - reliefYear(from, study).incomeYear + 1
  return { lost, from, until, months, years }
}
const window = conditionalRule({
  id: 'penwindow',
  area,
  name: '失業による国民年金の特例期間',
  question: '退職による国民年金の特例免除はいつからいつまでですか？',
  primary: special,
  reading: [penPeriods, penCriteria, penLoss, penStudy, penSchoolLoss],
  scope:
    '2023～2028年に離職した場合。失業の事実が確認され、保険料の納付が困難な場合の期間の上限です。加入・在学期間や納付の有無、過去分の申請期限、実際に承認される月は別に確認します。',
  fields: {
    reliefScheme: scheme,
    reliefLeft: date(
      '勤務先を離職した日',
      '離職票などの離職日です。失業日や健康保険の資格喪失日、最後に出勤した日とは異なることがあります。',
    ),
  },
  inactive: ({ reliefScheme: s }) => (s === 'other' ? ['reliefLeft'] : []),
  inputRefs: () => [special, full, student],
  run({ reliefScheme: s, reliefLeft: l }, step) {
    if (s === 'other' && l)
      return invalid('申請の制度を確認する場合は、先に制度を選んでください。', 'reliefScheme', 'reliefLeft')
    step(
      '失業による特例',
      '失業等により保険料を納めるのが困難と認められる場合の期間を確認します。',
      special,
      full,
      student,
    )
    if (s === 'other')
      return review(
        '在学期間や希望する制度を確認してください。免除・納付猶予と学生納付特例で年度末が異なります。',
      )
    if (l! < '2023-01-01' || l! > '2028-12-31')
      return review('対象にしている離職日は2023～2028年です。申請できる月は年金事務所に確認してください。')
    const study = s === 'study'
    const v = reliefWindow(l!, study)
    const { lost, from, until, years } = v
    step(
      '離職した日の翌日',
      displayDate(l!) +
        '離職なら失業日は' +
        displayDate(lost) +
        '。その前月の' +
        ym(from) +
        '分からが上限です。',
      special,
      study ? 'pensionRules.77_4.2' : 'pensionRules.77.2',
    )
    step(
      '失業した年の翌々年',
      study ? '学生納付特例の終期は翌々年3月分です。' : '免除・納付猶予の終期は翌々年6月分です。',
      special,
      before,
      ...(study ? [student] : [full, younger, older]),
    )
    step(
      '年度を区切って申請',
      '期間全体は' +
        years +
        '年度にまたがります。実際には第1号の未納付の月や申請期限などで対象月が絞られます。',
      study ? student : full,
      'pension.102.4',
    )
    return result(
      'calculated',
      '最長で' + ym(from) + '分～' + ym(until) + '分です',
      '失業の特例を検討できる期間です。' +
        (study ? '在学期間中の' : '') +
        '第1号で未納付の月を確認し、年度ごとに申請します。すでに過ぎた月の期限は別に確認してください。',
      v,
    )
  },
})
const deadline = rule({
  id: 'penlimit',
  area,
  name: '国民年金の免除等の申請期限',
  question: '2024年11月分の国民年金保険料の免除申請期限はいつですか？',
  scope:
    '令和8年度に期限が来る、2024年3月～2025年2月分の未納付の第1号保険料を扱います。免除、納付猶予、学生納付特例について窓口・郵送で受理される日を示します。電子申請の締切時刻、追納・口座振替、時効の更新や例外は別に確認してください。',
  primary: 'pension.102.4',
  reading: [penPeriods, penCriteria, penStudy],
  fields: { coveredDay },
  inputRefs: () => ['pension.102.4', 'pension.91.1', full, student],
  run({ coveredDay: d }, step) {
    step(
      '申請する月分の確認',
      '通常の第1号の保険料のうち、すでに納付した月を除きます。',
      full,
      student,
      'pension.102.4',
    )
    if (d < '2024-03-01' || d > '2025-02-28')
      return review(
        'この画面で日付を照合できるのは2024年3月～2025年2月分です。納付期限から2年を経過していない月なら申請できる場合があります。' +
          timing,
      )
    const due = shiftOpen(lastDay(month(d), 2), 1)!
    const anniversary = String(Number(due.slice(0, 4)) + 2) + due.slice(4)
    const receipt = shiftOpen(anniversary, -1)!
    step(
      '保険料を納める期限',
      ym(d) + '分の翌月末を金融機関の休日に合わせて調整すると' + displayDate(due) + 'です。',
      'pension.91.1',
      'holiday.2.1',
      'holiday.3.1',
      'holiday.3.2',
      'holiday.3.3',
    )
    step(
      '窓口・郵送の受理期限',
      '納付期限の2年後は' +
        displayDate(anniversary) +
        '。' +
        (receipt === anniversary
          ? 'この日が受理の期限です。'
          : '休日に当たるため、直前の営業日の' + displayDate(receipt) + 'までの受理が必要です。'),
      'pension.102.4',
    )
    return result(
      'calculated',
      '窓口・郵送は' + displayDate(receipt) + 'までの受理です',
      '郵便は消印の日を基準にしません。' + timing,
      { due, anniversary, receipt },
    )
  },
})

export const pensionReliefRules = [screen, window, period, deadline]
