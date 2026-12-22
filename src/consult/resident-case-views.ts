import type { Guidance } from './guides.ts'

// An exported record stores the view's identifier. Re-reading it needs
// neither the taxpayer's words, the municipality nor their household.
export const residentCaseViews = {
  'first-payroll-tax': {
    id: 'resident-salary',
    title: '入社2年目の6月に住民税の天引きが始まることがあります',
    answer:
      '前年に課税される所得がなかった人が就職した例です。入社した年の給与を基に翌年度の住民税が決まり、通常は翌年6月からその次の年の5月まで給与から引かれます。',
    limit:
      '学生時代にも給与があった場合などは開始時期が異なります。給与明細と勤務先から渡された特別徴収税額通知書を照合してください。',
    refs: ['localTax.313.1', 'localTax.321_3.1', 'localTax.321_5.1'],
    sources: ['taxFirstPay', 'residentSalary'],
  },
  'payroll-report': {
    id: 'resident-filing',
    title: '勤務先の給与支払報告書が住民税の計算に使われます',
    answer:
      '通常は勤務先が前年の給与や控除に関する情報を市区町村に報告します。自分で申告したことがなくても、市区町村がその資料から税額を決めて勤務先に通知できます。',
    limit:
      'ほかの所得や追加の控除がある場合、報告書が未提出の場合は申告の要否を別に確認します。通知書の所得・控除欄を源泉徴収票と照合してください。',
    refs: ['localTax.317_6.1', 'localTax.317_2.1', 'localTax.321_4.1'],
    sources: ['residentFiling', 'residentSalary'],
  },
  'pension-filing': {
    id: 'resident-filing',
    title: '公的年金だけの人は、年金の報告と追加の控除を確認します',
    answer:
      '前年の収入が公的年金だけで、支払者から自治体に公的年金等支払報告書が届いていれば、通常は住民税の申告を省けます。給与などがある場合や医療費などの控除を追加したい場合は別途確認します。',
    limit:
      '年金からの天引きと申告の要否は別の手続です。年金の種類と源泉徴収票、他の所得を確認しましょう。所得税の確定申告をすると原則として住民税にも反映されます。',
    refs: ['localTax.317_2.1', 'localTax.317_3.1'],
    sources: ['taxPensionOnly', 'residentFiling'],
  },
  'no-income-filing': {
    id: 'resident-filing',
    title: '所得がない年も、申告を求める自治体があります',
    answer:
      '住民税がかからない場合でも、無収入の確認や証明書の発行などで申告が必要になることがあります。申告書が届いたときは、前年に所得がなかったことを提出先に伝えてください。',
    limit:
      '市区町村によって、扶養の状況などから申告を省ける場合があります。何年度の手続か、どの証明や制度で必要かを1月1日の住所地に伝えて確認してください。',
    refs: ['localTax.317_2.1', 'localTax.318.1'],
    sources: ['taxFamily', 'residentFiling', 'residentNoIncome'],
  },
  'municipal-rates': {
    id: 'resident-parts',
    title: '住民税は市区町村によって額が異なることがあります',
    answer:
      '均等割と所得割の仕組みは共通です。ただし一部の自治体では超過課税による上乗せがあり、減免の条件でも税額が変わります。',
    limit:
      '比較するときは、同じ課税年度・所得・控除をそろえ、各自治体の税率表と減免制度を確認してください。特定の転居先との金額差は計算していません。',
    refs: ['localTax.24.1', 'localTax.294.1', 'localTax.314_3.1'],
    sources: ['taxByCity', 'residentFlat', 'residentRatio'],
  },
  'dependent-bill': {
    id: 'resident-threshold',
    title: '扶養に入っていても、本人に住民税がかかることがあります',
    answer:
      '家族が扶養控除や配偶者控除を受けられるかと、働いた本人の税額が0円になるかは、それぞれに条件があります。本人の前年の所得が非課税の基準を超えると、均等割だけがかかる場合もあります。',
    limit:
      'まず通知書の年度、本人の所得、控除、均等割と所得割の欄を確認します。基準は自治体や家族構成で変わります。健康保険の被扶養者の認定も別の制度です。',
    refs: ['localTax.295.1', 'localTax.313.1', 'localTax.314_2.1'],
    sources: ['taxFamily', 'residentWho', 'residentFlat'],
  },
  'couple-tax': {
    id: 'resident-threshold',
    title: '働く人の税額と、配偶者が受ける控除を別々に確認します',
    answer:
      '働く人は自分の給与などから所得を計算し、所得税と翌年度の住民税を確認します。もう一方の人は、夫婦それぞれの合計所得金額などによって配偶者控除・配偶者特別控除の有無や額が変わります。',
    limit:
      '夫婦それぞれの年分、給与収入、他の所得と控除を分けてください。2人分を合算した年収や、単身の非課税額の目安からは判定できません。健康保険の扶養も別に確認します。',
    refs: ['localTax.313.1', 'localTax.314_2.1'],
    sources: ['taxFamily', 'reformLocal', 'incomeBasic'],
  },
  'taxes-on-severance': {
    id: 'resident-retirement-pay',
    title: '一時金の退職金では、所得税等と住民税を分けます',
    answer:
      '2026年分の一般的な退職手当では、退職所得控除などを適用した退職所得に所得税と復興特別所得税がかかります。住民税も給与とは区分して、原則として退職金の支払時に差し引かれます。',
    limit:
      '退職所得の受給に関する申告書の提出で源泉徴収の方法が変わります。勤続年数や同年・過去の退職金などを確認してください。ここでは税額の試算や確定申告の要否は判定していません。',
    refs: ['localTax.328.1', 'localTax.328_2.1'],
    sources: ['taxSeverance', 'residentLumpSum'],
  },
  'tax-free-benefits': {
    id: 'untaxed-income',
    title: '公的な障害年金・遺族年金や失業給付に所得税はかかりません',
    answer:
      '国民年金や厚生年金の障害年金・遺族年金と、雇用保険の失業等給付は非課税です。老齢年金や再就職後に受け取る給与は分けて扱います。',
    limit:
      '給付の正式名称と支払者を確認してください。民間の保険金、亡くなった方が受け取る予定だった未支給年金、各種制度の収入判定はこの説明の対象外です。',
    refs: ['employment.12.1'],
    sources: ['taxPensionDisability', 'noIncomeTax'],
  },
} satisfies Record<string, Guidance & { id: string }>

export function residentCaseView(id: string, add: Set<string>, q: string) {
  if (!add.has(id)) return
  switch (id) {
    case 'resident-salary':
      return add.has('tax-year-local') ? 'first-payroll-tax' : undefined
    case 'resident-filing':
      if (add.has('resident-pension')) return 'pension-filing'
      if (add.has('resident-salary')) return 'payroll-report'
      return 'no-income-filing'
    case 'resident-parts':
      return 'municipal-rates'
    case 'resident-threshold':
      return /扶養|控除対象配偶者/.test(q) && /通知|納付書/.test(q) ? 'dependent-bill' : 'couple-tax'
    case 'resident-retirement-pay':
      return !add.has('tax-year-local') ? 'taxes-on-severance' : undefined
    case 'untaxed-income':
      return 'tax-free-benefits'
  }
}
