import type { Guide } from './guides.ts'
import { medicalItems } from '../rules/health-expenses.ts'
export const expenseGuides: Guide[] = [
  {
    id: 'expense-prevention',
    expense: true,
    title: '病気を予防するための接種代は対象外です',
    answer:
      '通常の医療費控除では、病気の予防だけを目的に受ける予防接種の費用は含めません。診療・治療のための費用とは区別します。',
    limit:
      'インフルエンザの予防接種などはセルフメディケーション税制で必要な本人の取組に当たることがあります。その場合も、接種代そのものは特例の対象医薬品の購入費には含めません。',
    refs: [
      'income.73.2',
      'incomeOrder.207.1',
      'special.41_17.1',
      'special.41_17.2',
      'specialOrder.26_27_3.1',
    ],
    sources: ['medicalTable', 'medicalScope', 'medicalOTC', 'medicalHealth'],
  },
  {
    id: 'expense-insurance',
    expense: true,
    title: '高額療養費は医療保険の給付、医療費控除は所得税の控除です',
    answer:
      '高額療養費は保険診療の自己負担が上限を超えた場合の給付です。医療費控除は、年内に実際に支払った対象医療費から高額療養費などの補てん分を除き、基準を超える分を所得から引きます。',
    limit:
      '給付を受けても、差引後の対象額次第では控除を使えます。窓口ですでに支払いを抑えられた分を二重に引かないようにします。上限の区分や給付額は加入先の医療保険に確認してください。',
    refs: ['income.73.1', 'health.115.1'],
    sources: ['medicalCeiling', 'medicalDeduction', 'medicalExamples'],
  },
  {
    id: 'expense-election',
    expense: true,
    title: '通常の医療費控除と特例はどちらか一方です',
    answer:
      '同じ年に併用はできません。通常は対象医療費から、特例は対象の医薬品購入費から、それぞれ補てん分を除いて計算します。通常は総所得金額等の5％と10万円の少ない方を、特例は12,000円を引きます。上限は通常200万円、特例88,000円です。',
    limit:
      '一方を選んで確定申告した後、更正の請求や修正申告で他方へは変更できません。控除額の差は、実際に戻る税金の差とは異なります。',
    refs: ['income.73.1', 'special.41_17.1', 'special.41_17.4'],
    sources: ['medicalChosen', 'medicalDeduction', 'medicalOTC'],
  },
  {
    id: 'expense-action',
    expense: true,
    title: '特例には申告者本人の取組と対象医薬品の確認が必要です',
    answer:
      '2026年分では、申告する本人がその年に職場の定期健康診断やインフルエンザの予防接種など、対象の取組をしている必要があります。家族だけが受けても足りません。レシートの対象表示や品目一覧で確認し、健診や予防接種の費用そのものは足しません。',
    limit:
      '特例の明細書に取組などを記載して添付します。取組の証明書と薬の領収書は確定申告期限等から原則5年間保管してください。個別の検査や商品は国税庁の案内から確認できます。',
    refs: ['special.41_17.1', 'special.41_17.2', 'specialOrder.26_27_3.1', 'special.41_17.4', 'income.120.5'],
    sources: ['medicalOTC', 'medicalOtcList', 'medicalHealth', 'medicalProof'],
  },
  {
    id: 'expense-receipts',
    expense: true,
    title: '領収書と医療費通知は、使い方で扱いが変わります',
    answer:
      '通常の控除では明細書を添付し、領収書は申告時に出さず確定申告期限等から原則5年間保存します。適格な通知を添付すれば、その記載分の明細を簡略化し、該当分の領収書の保存を省けます。',
    limit:
      '後から自分で補記した費用や電子申告で提出を省略した通知は別途確認します。紛失・再発行は医療機関や保険者に相談し、金額だけで申告できるとは考えないでください。',
    refs: ['income.120.4', 'income.120.5', 'incomeRules.47_2.12', 'incomeRules.47_2.13'],
    sources: ['medicalFile', 'medicalNotice', 'medicalExamples'],
  },
  {
    id: 'expense-covered',
    expense: true,
    title: '支出の目的や支払先を分けて確認します',
    answer:
      '治療を受けるために通常必要で、その状況に応じた水準を著しく超えない部分を確認します。\n' +
      Object.values(medicalItems)
        .map(([label, yes, no]) => label + '　対象例は' + yes + '。対象外の例は' + no + '。')
        .join('\n'),
    limit: '通常の医療費控除の例です。明細ごとの必要性や支払者・対象者、生計、補てんは別に確認してください。',
    refs: ['income.73.1', 'income.73.2', 'incomeOrder.207.1'],
    sources: ['medicalScope', 'medicalStay', 'medicalTransport', 'medicalTable'],
  },
  {
    id: 'expense-offset',
    expense: true,
    title: '給付額が未確定なら見込額を使い、後で差を訂正します',
    answer:
      '保険金等は給付の目的となった医療費を限度に差し引き、余りを別の費用からは引きません。申告までに決まっていなければ見込額を引きます。',
    limit:
      '実額が見込みと異なる場合、差に応じて修正申告や更正の請求で訂正します。個別の手続や期限は所轄の税務署に確認してください。',
    refs: ['income.73.1'],
    sources: ['medicalDeduction', 'medicalExamples', 'medicalStay'],
  },
  {
    id: 'expense-statement',
    expense: true,
    title: '医療費通知とその年に払った額を分けて記入します',
    answer:
      '通知に前年の支払分や減免前の額が含まれることがあります。通知欄の（1）に通知上の合計、（2）にそのうち年内に実際に支払った額を書き、通知に含めていない費用だけを別に集計します。未払い分は支払った年に扱います。',
    limit:
      '通知の端数だけが違うときや減免の付記、補記の要否、電子申告の取扱いは国税庁のQ&Aで確認してください。例では実際の支払額で集計します。',
    refs: ['income.73.1', 'income.120.4', 'incomeRules.47_2.12', 'incomeRules.47_2.13'],
    sources: ['medicalNotice', 'medicalExamples', 'medicalFile'],
  },
  {
    id: 'expense-amount',
    expense: true,
    title: '医療費控除の金額と戻ってくる税金は別です',
    answer:
      '補てん後の対象医療費から、総所得金額等の5％と10万円のうち低い額を引きます。超えた分が所得控除で、上限は200万円です。給与年収に直接5％を掛けません。',
    limit:
      '還付額には源泉徴収済みの税額やほかの所得・控除なども関わります。この案内で還付額は確定しません。通常の医療費控除額の試算は別にできます。',
    refs: ['income.73.1', 'income.89.1', 'income.122.1'],
    sources: ['medicalDeduction', 'medicalExamples'],
  },
]
