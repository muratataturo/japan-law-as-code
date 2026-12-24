import type { Guidance } from './guides.ts'
import type { LetterView } from '../router/resident-letters.ts'

export const checkHeadline = '複数の通知が届いただけでは二重払いとは決まりません。'
export const ledgerChecks = [
  '同じ人・年度・自治体の最新の通知を用意',
  '年税額と、給与・公的年金・普通徴収の各年額の合計を比べる',
  '納めた月や期を領収書・明細で確認',
] as const
export const firstSeason = [
  { how: '普通徴収', months: ['6月', '8月'] },
  { how: '年金からの特別徴収', months: ['10月', '12月', '翌年2月'] },
]
export const firstSeasonText =
  '例えばいわき市の初年度の例では、' +
  firstSeason.map(({ how, months }) => months.join('・') + 'は' + how).join('、') +
  'です。'
// Keep each explanation independently understandable and cite the notice
// or statutory collection method it describes. A delivery is not a receipt.
export const letterViews = {
  'tax-job-change': {
    id: 'resident-retirement',
    title: '転職先で給与天引きを続けるには、前と今の勤務先に確認します',
    answer:
      '給与担当者に、住民税の特別徴収を続けたいことと、何月分まで前の勤務先で引かれたかを伝えてください。例えば横浜市では、前の勤務先と新しい勤務先が異動届出書の各欄を記入し、新しい勤務先から市へ提出します。',
    limit:
      '手元に納付書があるときは、既に納めた期と給与天引きを始める月を発行元にも確認してください。納期限や切り替えの手続は自治体で異なります。退職金への課税は別に確認します。',
    refs: ['localTax.321_5.2', 'localTax.321_5.3', 'localTax.321_4.1'],
    sources: ['citySalaryTransfer', 'residentExit', 'cityPensionMix'],
  },
  'tax-annuity-share': {
    id: 'resident-pension',
    title: '年金から引かれるのは、公的年金の所得に応じた住民税です',
    answer:
      '同じ年度でも、住民税は所得の種類や徴収を始めた時期によって納め方が分かれます。年金と給与の両方から引かれたり、別に納付書が届いたりすることがあります。' +
      checkHeadline,
    limit:
      ledgerChecks.join('。') +
      '。内訳が合わないときや支払い済みの期が重なるときは、納期限前に通知元へ確認してください。',
    refs: ['localTax.321_7_2.1', 'localTax.321_7_5.1', 'localTax.319.1'],
    sources: ['cityPensionMix', 'cityPensionStart', 'residentPension', 'cityPensionParts'],
  },
  'tax-payroll-share': {
    id: 'resident-salary',
    title: '給与分は勤務先から渡される特別徴収税額通知書で確認します',
    answer:
      '給与と年金で住民税を分けて天引きすることがあります。勤務先の通知にある各月の徴収額と給与明細を照合し、年金分は自治体の通知の公的年金からの特別徴収欄で確認します。',
    limit:
      '給与の1か月分と年金の1回分では対象の期間が違います。変更の通知があれば最新の金額を使い、給与明細と勤務先の通知で同じ月を2回足さないようにします。',
    refs: ['localTax.321_3.1', 'localTax.321_4.1', 'localTax.321_5.1'],
    sources: ['residentSalary', 'cityPensionMix', 'cityPensionStart'],
  },
  'tax-bill-share': {
    id: 'resident-direct',
    title: '納付書の「普通徴収」の期別と納期限を確認します',
    answer:
      '年金からの特別徴収が始まる年度や再開する年度には、前半分を自分で納めることがあります。' +
      firstSeasonText +
      '年金以外の所得がある場合も確認してください。',
    limit:
      '年金から引かれていることを理由に納付書を処分しないでください。口座振替や支払い済みの記録も確認し、不明点は通知元へ。納期や徴収状況は個別に異なります。',
    refs: ['localTax.319.1', 'localTax.320.1', 'localTax.321_7_2.1'],
    sources: ['cityPensionStart', 'cityPensionMix', 'residentDirect'],
  },
  'tax-return-office': {
    id: 'resident-filing',
    title: '所得税の確定申告をすると、原則として住民税の申告も済みます',
    answer:
      '所得税はその年の所得を税務署に申告します。住民税の申告では前年の所得や控除を市区町村に伝えます。所得税の確定申告をした場合、原則として同じ内容を市区町村にもう一度出す必要はありません。',
    limit:
      '所得税の確定申告が不要な人も、給与以外の所得がある場合や控除を追加したいときには、住民税の申告が必要になることがあります。勤務先からの給与支払報告書の有無や申告先を確認してください。',
    refs: ['localTax.317_2.1', 'localTax.317_3.1', 'localTax.317_6.1', 'localTax.318.1'],
    sources: ['residentFiling', 'residentOffice'],
  },
  'tax-free-proof': {
    id: 'resident-certificate-place',
    title: '非課税証明書は、必要な年度の1月1日の住所地を確認します',
    answer:
      '例えば2026年度の非課税証明書なら、通常は2026年1月1日に住んでいた市区町村に申請します。証明する所得は2025年のものです。転居前の住所で課税されたときは元の市区町村に請求方法を確認してください。',
    limit:
      '収入がなくても自治体に所得の記録がないと、先に申告が必要な場合があります。窓口、郵送やコンビニでの交付の条件は発行元に確認してください。',
    refs: ['localTax.294.2', 'localTax.317_2.1', 'localTax.318.1'],
    sources: ['cityProxyCert', 'cityNoIncome', 'residentStatementArea'],
  },
  'tax-proxy-proof': {
    id: 'resident-certificate-place',
    title: '課税・非課税証明書を代理で取る場合は、委任状と本人確認書類を確認します',
    answer:
      '本人以外が窓口に行く場合、自治体が代理人による申請を受け付けていれば、委任状や窓口に行く人の本人確認書類を用意します。例えば横浜市では、同居の親族でも住民票上の世帯が別なら委任状が必要です。',
    limit:
      '必要な年度の1月1日の住所地に、誰が受け取るかと必要な書類を確認してください。委任状の例外や書式は自治体ごとに異なります。ここに氏名や証明書の画像を入力する必要はありません。',
    refs: ['localTax.294.2', 'localTax.318.1'],
    sources: ['cityProxyCert', 'cityIncomeProof', 'residentStatementArea'],
  },
  'tax-proof-request': {
    id: 'resident-certificate-place',
    title: '必要な年度の1月1日に住んでいた市区町村に請求します',
    answer:
      'まず提出先に、所得と税額のどちらを証明するか、何年度の証明かを確認してください。例えば2025年の所得を示す2026年度の課税（所得）証明書なら、通常は2026年1月1日の住所地に請求します。',
    limit:
      '窓口、郵送、コンビニ交付など使える方法は発行自治体で異なります。本人確認書類や代理人の委任状の要否を確認してください。税を支払ったことを示す納税証明書は別の書類です。',
    refs: ['localTax.294.2', 'localTax.313.1', 'localTax.318.1'],
    sources: ['cityIncomeProof', 'residentStatementArea', 'residentStatement'],
  },
  'tax-deceased': {
    id: 'resident-death',
    title: '故人宛ての通知は、まず税の種類と年度を確かめます',
    answer:
      '個人住民税の場合、1月1日の住所や前年の所得をもとに課税されます。年度途中に亡くなられても、その年度の納税義務が残ることがあります。通知書を発行した市区町村に死亡日と対象年度を伝えて確認してください。',
    limit:
      '通知を受け取った人が全額を負担すると決まるわけではありません。相続人、放棄や限定承認などによって扱いが異なります。固定資産税や相続税の通知はこの案内の対象外です。',
    refs: ['localTax.9.1', 'localTax.9.2', 'localTax.313.1', 'localTax.318.1'],
    sources: ['residentDeath', 'residentWho'],
  },
} satisfies Record<Exclude<LetterView, 'standard' | 'dependent-bill'>, Guidance & { id: string }>
