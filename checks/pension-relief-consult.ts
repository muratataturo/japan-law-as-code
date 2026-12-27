import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  penrelief: ['reliefClass', 'reliefAge', 'reliefFamily', 'reliefJob'],
  penwindow: ['reliefScheme', 'reliefLeft'],
  penyear: ['reliefScheme', 'coveredDay'],
  penlimit: ['coveredDay'],
  nhiloss: ['lossPaper', 'lossAge', 'lossCode', 'lossCover'],
  nhispan: ['lossDay'],
  nhiincome: ['lossBasis', 'lossSalary', 'lossWage'],
}
type Row = {
  id: string
  title: string
  question: string
  expected: string[]
  cases: string[]
  facts: Record<string, Scalar>
  gross?: number
}
const rows: Row[] = [
  {
    id: 'pens-scope',
    title: '退職後の免除と期間',
    question: '退職で国民年金の免除はできる？いつからいつまで？',
    cases: ['penrelief-parent', 'penwindow-march'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
    },
  },
  {
    id: 'pens-job',
    title: '失業した本人と世帯主の所得',
    question: '2026年1月14日に退職。国民年金の失業特例免除で誰の所得を見ますか？特例の期間は？',
    cases: ['penrelief-parent', 'penwindow-jan'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-01-14',
    },
  },
  {
    id: 'pens-prev',
    title: '3月末の前日と配偶者',
    question: '令和8年3月30日に離職。国民年金の免除対象か、いつまで受けられるか教えて。',
    cases: ['penrelief-married', 'penwindow-eve'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-03-30',
    },
  },
  {
    id: 'pens-mar',
    title: '3月末と受給資格者証',
    question:
      '通常の雇用保険受給資格者証を受け取った。離職日は2026年3月31日。国民年金の免除が対象かと特例期間は？',
    cases: ['penrelief-married', 'penwindow-march'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefJob: 'job',
      reliefLeft: '2026-03-31',
    },
  },
  {
    id: 'pens-apr',
    title: '4月1日と年齢',
    question: '2026年4月1日に退職した。国民年金の納付猶予は何歳まで？失業による特例は何月から何月分まで？',
    cases: ['penrelief-fifty', 'penwindow-april'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-04-01',
    },
  },
  {
    id: 'pens-june',
    title: '6月末の離職と証明の有無',
    question: '2026年6月30日に離職。国民年金の免除は対象になる？失業特例の期間も確認したい。',
    cases: ['penrelief-senior', 'penwindow-june'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-06-30',
    },
  },
  {
    id: 'pens-jul',
    title: '7月末からの特例期間',
    question: '令和8年7月31日に退職しました。失業したときの国民年金の免除期間、納付猶予の条件を知りたい。',
    cases: ['penwindow-july', 'penrelief-both'],
    expected: ['penwindow', 'penrelief'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-07-31',
    },
  },
  {
    id: 'pens-dec',
    title: '12月30日の失業と親の所得',
    question: '2026年12月30日に退職。国民年金の免除と納付猶予で親の所得が関係する？特例は何か月？',
    cases: ['penrelief-parent', 'penwindow-dec'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-12-30',
    },
  },
  {
    id: 'pens-end',
    title: '大みそかの離職と確認する人',
    question: '2026年12月31日に会社都合で退職。国民年金の失業特例免除の対象になるか、期間の上限も教えて。',
    cases: ['penrelief-single', 'penwindow-new'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-12-31',
    },
  },
  {
    id: 'pens-school',
    title: '失業した学生と審査',
    question: '2026年3月31日に退職して学生です。学生納付特例は親の所得を見る？失業の特例はいつまで？',
    cases: ['penrelief-studentjob', 'penwindow-school'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'study',
      reliefLeft: '2026-03-31',
    },
  },
  {
    id: 'pens-study',
    title: '学生と4月末の離職',
    question: '令和8年4月30日に離職しました。国民年金の学生納付特例の対象条件と、失業特例の期間は？',
    cases: ['penrelief-studentpaper', 'penwindow-spring'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'study',
      reliefLeft: '2026-04-30',
    },
  },
  {
    id: 'pens-sdec',
    title: '年末に離職した学生',
    question: '離職日は2026年12月31日。学生納付特例の失業特例で審査対象者といつからいつまでかを教えて。',
    cases: ['penrelief-studentjob', 'penwindow-schoolyear'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'study',
      reliefLeft: '2026-12-31',
    },
  },
  {
    id: 'pens-year',
    title: '審査対象者と所得の年',
    question: '国民年金の免除について、何年の所得が対象で、誰の所得を審査しますか？',
    cases: ['penyear-april', 'penrelief-alone'],
    expected: ['penyear', 'penrelief'],
    facts: {
      reliefScheme: 'regular',
    },
  },
  {
    id: 'pens-prior',
    title: '6月分と世帯の条件',
    question: '令和8年6月分の国民年金の納付猶予は誰の何年の所得を見る？',
    cases: ['penrelief-young', 'penyear-june'],
    expected: ['penrelief', 'penyear'],
    facts: {
      reliefScheme: 'regular',
      coveredDay: '2026-06-01',
    },
  },
  {
    id: 'pens-fy',
    title: '7月分の免除申請',
    question: '2026年7月分の国民年金の免除。世帯主も審査する？所得は前年と前々年のどちら？',
    cases: ['penrelief-parent', 'penyear-july'],
    expected: ['penrelief', 'penyear'],
    facts: {
      reliefScheme: 'regular',
      coveredDay: '2026-07-01',
    },
  },
  {
    id: 'pens-pupil',
    title: '4月分の在学と審査対象',
    question: '学生納付特例は誰の所得を審査するの？何年の所得？令和8年4月分です。',
    cases: ['penrelief-student', 'penyear-student'],
    expected: ['penrelief', 'penyear'],
    facts: {
      reliefScheme: 'study',
      coveredDay: '2026-04-01',
    },
  },
  {
    id: 'pens-may',
    title: '5月分と学生の親',
    question: '学生納付特例で、親の収入は審査に関係ある？2026年5月分は何年度？',
    cases: ['penrelief-student', 'penyear-studentmay'],
    expected: ['penrelief', 'penyear'],
    facts: {
      reliefScheme: 'study',
      coveredDay: '2026-05-01',
    },
  },
  {
    id: 'pens-schoolmar',
    title: '3月分と学生本人の所得',
    question: '2026年3月分の学生納付特例の審査は本人だけ？何年の所得で審査？',
    cases: ['penrelief-student', 'penyear-march'],
    expected: ['penrelief', 'penyear'],
    facts: {
      reliefScheme: 'study',
      coveredDay: '2026-03-01',
    },
  },
  {
    id: 'pens-spring',
    title: '4月分は前年か前々年か',
    question:
      '第1号の学生以外です。国民年金の保険料は未納。月末は49歳です。2026年4月分の免除、誰の何年の所得を見る？',
    cases: ['penrelief-both', 'penyear-april'],
    expected: ['penrelief', 'penyear'],
    facts: {
      reliefScheme: 'regular',
      coveredDay: '2026-04-01',
      reliefClass: 'first',
      reliefAge: 'middle',
    },
  },
  {
    id: 'pens-app',
    title: '所得を審査する年と受理期限',
    question: '2024年11月分の国民年金の免除は何年の所得で審査？申請期限も知りたい。',
    cases: ['penyear-old', 'penlimit-202411'],
    expected: ['penyear', 'penlimit'],
    facts: {
      reliefScheme: 'regular',
      coveredDay: '2024-11-01',
    },
  },
  {
    id: 'pens-gaku',
    title: '学生の過去分の所得と受理期限',
    question: '令和6年11月分の学生納付特例はどの年の所得を使う？いつまでに提出すればいい？',
    cases: ['penyear-oldstudent', 'penlimit-202411'],
    expected: ['penyear', 'penlimit'],
    facts: {
      reliefScheme: 'study',
      coveredDay: '2024-11-01',
    },
  },
  {
    id: 'pens-close',
    title: '申請年度の最初の掲載月',
    question: '2024年3月分です。国民年金の納付猶予の対象年度と申請期限を確認したい。',
    cases: ['penyear-begin', 'penlimit-202403'],
    expected: ['penyear', 'penlimit'],
    facts: {
      reliefScheme: 'regular',
      coveredDay: '2024-03-01',
    },
  },
  {
    id: 'pens-last',
    title: '以前の免除を申請する場合',
    question: '国民年金の免除は誰の所得を見るかと、窓口の受理期限を知りたい。2025年2月分です。',
    cases: ['penrelief-parent', 'penlimit-202502'],
    expected: ['penrelief', 'penlimit'],
    facts: {
      coveredDay: '2025-02-01',
    },
  },
  {
    id: 'pens-mail',
    title: '納付猶予の申請を郵送',
    question: '2024年4月分の国民年金の納付猶予は誰の所得で審査？申請書は郵送でいつまでに必着ですか？',
    cases: ['penrelief-young', 'penlimit-202404'],
    expected: ['penrelief', 'penlimit'],
    facts: {
      coveredDay: '2024-04-01',
    },
  },
  {
    id: 'pens-miss',
    title: '申請したい月が未記入',
    question: '国民年金の免除の所得は何年の分？申請期限はいつですか？',
    cases: ['penyear-old', 'penlimit-202411'],
    expected: ['penyear', 'penlimit'],
    facts: {
      reliefScheme: 'regular',
    },
  },
  {
    id: 'pens-full',
    title: '審査する人と年度と受理期限',
    question: '令和6年11月分の免除申請です。国民年金は誰の何年の所得で見ますか？いつまでに申請ですか？',
    cases: ['penrelief-alone', 'penyear-old', 'penlimit-202411'],
    expected: ['penrelief', 'penyear', 'penlimit'],
    facts: {
      reliefScheme: 'regular',
      coveredDay: '2024-11-01',
    },
  },
  {
    id: 'pens-all',
    title: '学生の所得・申請期限・審査範囲',
    question: '国民年金の学生納付特例の申請期限は？2024年11月分は誰の何年の所得を見る？',
    cases: ['penlimit-202411', 'penrelief-student', 'penyear-oldstudent'],
    expected: ['penlimit', 'penrelief', 'penyear'],
    facts: {
      reliefScheme: 'study',
      coveredDay: '2024-11-01',
    },
  },
  {
    id: 'pens-uncertain',
    title: '二つの離職日を自動で選ばない',
    question: '退職日は2026年3月30日か2026年3月31日。国民年金の免除は誰の所得を見ますか？特例の期間は？',
    cases: ['penrelief-senior', 'penwindow-march'],
    expected: ['penrelief', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
    },
  },
  {
    id: 'pens-amb',
    title: '複数の未納月は一つずつ確認',
    question: '2024年11月分と2025年1月分の国民年金の免除は、何年の所得で見る？申請期限はいつ？',
    cases: ['penyear-old', 'penlimit-202411'],
    expected: ['penyear', 'penlimit'],
    facts: {
      reliefScheme: 'regular',
    },
  },
  {
    id: 'pens-pending',
    title: '年金と国保の異なる審査',
    question: '退職して国民年金の免除と国保料の軽減は両方できますか？',
    cases: ['penrelief-parent', 'nhiloss-code11'],
    expected: ['penrelief', 'nhiloss'],
    facts: {},
  },
  {
    id: 'pens-both',
    title: '国保と年金を一緒に確認',
    question: '失業したら国保と国民年金の両方が安くなる？',
    cases: ['nhiloss-code12', 'penrelief-both'],
    expected: ['nhiloss', 'penrelief'],
    facts: {},
  },
  {
    id: 'pens-span',
    title: '国保と年金で同じ退職日',
    question: '2026年3月31日に会社都合で退職。国民年金と国保の軽減、それぞれいつまで？',
    cases: ['penwindow-march', 'nhispan-march'],
    expected: ['penwindow', 'nhispan'],
    facts: {
      reliefLeft: '2026-03-31',
      lossDay: '2026-03-31',
    },
  },
  {
    id: 'pens-two',
    title: '免除の始期と軽減の始期',
    question: '令和8年3月31日に退職。国保の軽減期間と国民年金の失業特例免除の期間を知りたい。',
    cases: ['nhispan-march', 'penwindow-march'],
    expected: ['nhispan', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-03-31',
      lossDay: '2026-03-31',
    },
  },
  {
    id: 'pens-leap',
    title: 'うるう日の離職と二つの年度',
    question: '2024年2月29日に退職。国民年金の失業特例免除と国保の離職軽減はどちらもいつからいつまで？',
    cases: ['penwindow-feb', 'nhispan-leapend'],
    expected: ['penwindow', 'nhispan'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2024-02-29',
      lossDay: '2024-02-29',
    },
  },
  {
    id: 'pens-day',
    title: '月末直前と二つの始期',
    question: '令和6年2月28日に離職した。国保の離職軽減と国民年金の免除でそれぞれいつから？',
    cases: ['nhispan-leapday', 'penwindow-leap'],
    expected: ['nhispan', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2024-02-28',
      lossDay: '2024-02-28',
    },
  },
  {
    id: 'pens-student',
    title: '学生と国保に共通する離職日',
    question: '2026年4月30日に退職。国保の離職軽減と国民年金の学生納付特例で、失業による特例期間はいつまで？',
    cases: ['nhispan-may', 'penwindow-spring'],
    expected: ['nhispan', 'penwindow'],
    facts: {
      reliefScheme: 'study',
      reliefLeft: '2026-04-30',
      lossDay: '2026-04-30',
    },
  },
  {
    id: 'pens-four',
    title: '退職後の軽減と免除の対象・期間',
    question: '第1号で失業したら、国民年金の免除と国保の軽減が対象？いつからいつまで？',
    cases: ['penrelief-parent', 'penwindow-march', 'nhiloss-code11', 'nhispan-march'],
    expected: ['penrelief', 'penwindow', 'nhiloss', 'nhispan'],
    facts: {
      reliefScheme: 'regular',
    },
  },
  {
    id: 'pens-number',
    title: '離職理由と年金の審査',
    question: '雇用保険の離職理由は23。国保の離職軽減と国民年金の免除は両方対象になる？',
    cases: ['nhiloss-code23', 'penrelief-parent'],
    expected: ['nhiloss', 'penrelief'],
    facts: {
      lossCode: 23,
    },
  },
  {
    id: 'pens-other',
    title: '国保の軽減対象外と年金',
    question: '自己都合で退職、離職理由コード40。国保の軽減と国民年金の免除はそれぞれ対象？',
    cases: ['nhiloss-code40', 'penrelief-parent'],
    expected: ['nhiloss', 'penrelief'],
    facts: {
      lossCode: 40,
    },
  },
  {
    id: 'pens-back',
    title: '失業特例と国保の加入',
    question: '退職後の国保の手続と国民年金の切替期限、失業特例免除はできる？',
    cases: ['nhi-lost', 'penrelief-parent'],
    expected: ['nhi', 'penrelief'],
    facts: {},
  },
  {
    id: 'pens-tax',
    title: '年収5,000万円の税額と免除',
    question: '年収5000万円のそれぞれの税金と、離職で国民年金が免除できるか知りたい。',
    cases: ['salary-50m', 'penrelief-parent'],
    expected: ['salary', 'penrelief'],
    facts: {},
    gross: 50000000,
  },
  {
    id: 'pens-gross',
    title: '給与と離職後の特例期間',
    question: '2026年1月14日に離職。国民年金の失業特例免除はいつまで？年収5000万円なら税金はそれぞれいくら？',
    cases: ['penwindow-jan', 'salary-50m'],
    expected: ['penwindow', 'salary'],
    facts: {
      reliefScheme: 'regular',
      reliefLeft: '2026-01-14',
    },
    gross: 50000000,
  },
  {
    id: 'pens-triple',
    title: '税金・国保料・年金の審査',
    question: '年収5000万の税金を教えて。会社都合で退職すると国保の軽減と国民年金の免除は対象になる？',
    cases: ['salary-50m', 'nhiloss-code31', 'penrelief-parent'],
    expected: ['salary', 'nhiloss', 'penrelief'],
    facts: {},
    gross: 50000000,
  },
  {
    id: 'pens-taxspan',
    title: '税額・国保と年金の対象期間',
    question: '退職後の国保の軽減期間と国民年金の免除期間、年収5000万円の所得税と住民税を確認したい。',
    cases: ['nhispan-year', 'penwindow-new', 'salary-50m'],
    expected: ['nhispan', 'penwindow', 'salary'],
    facts: {
      reliefScheme: 'regular',
    },
    gross: 50000000,
  },
  {
    id: 'pens-benefit',
    title: '失業手当と年金の審査範囲',
    question: '失業手当は何日もらえる？国民年金の免除について誰の所得を見ますか？',
    cases: ['jobdays-twenty', 'penrelief-both'],
    expected: ['jobdays', 'penrelief'],
    facts: {},
  },
  {
    id: 'pens-amount',
    title: '失業手当の試算と所得審査',
    question: '国民年金保険料の免除の対象者と、失業手当はいくらもらえるか知りたい。',
    cases: ['penrelief-young', 'jobdaily-mhlw'],
    expected: ['penrelief', 'jobdaily'],
    facts: {},
  },
  {
    id: 'pens-pay',
    title: '保険料を払う期限と免除の対象',
    question: '国民年金の納付期限と、失業で免除を受けられる条件を知りたい。',
    cases: ['pensiondue-yearend', 'penrelief-married'],
    expected: ['pensiondue', 'penrelief'],
    facts: {},
  },
  {
    id: 'pens-cost',
    title: '本来の月額と所得の審査対象',
    question: '国民年金の保険料の月額はいくら？退職後に免除や納付猶予で誰の所得を確認する？',
    cases: ['pensionfee-eight', 'penrelief-parent'],
    expected: ['pensionfee', 'penrelief'],
    facts: {},
  },
  {
    id: 'pens-road',
    title: '免許の切替と年金の申請期限',
    question: '国民年金の免除の申請期限はいつ？それと外国免許の切替で知識確認45問、技能確認70点なら合格点？',
    cases: ['penlimit-202501', 'swapmarks-both'],
    expected: ['penlimit', 'swapmarks'],
    facts: {},
  },
  {
    id: 'pens-change',
    title: '確認できない退職日と給付日数',
    question: '最終出勤日は2026年3月31日。失業手当は何日もらえる？国民年金の失業特例免除は何か月？',
    cases: ['jobdays-under', 'penwindow-march'],
    expected: ['jobdays', 'penwindow'],
    facts: {
      reliefScheme: 'regular',
    },
  },
]
export const reliefExamples: ConsultExample[] = rows.map(({ question, expected, gross, facts }) => ({
  question,
  expected,
  ...(gross !== undefined ? { gross } : {}),
  fields: Object.fromEntries(
    expected
      .filter((k) => Object.hasOwn(blank, k))
      .map((k) => [k, Object.fromEntries(blank[k].map((field) => [field, facts[field] ?? null]))]),
  ),
}))
export const reliefJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const reliefTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
