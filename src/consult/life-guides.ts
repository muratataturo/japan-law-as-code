import { billingGuides } from './billing-guides.ts'
import type { Guidance } from './guides.ts'
import type { LifeGuide } from '../router/life.ts'

// Reuse the same instructions in the interactive checklist and the plain
// text audit record. What someone checks is never medical evidence.
export const claimForms = {
  'nhi-reimburse': {
    intro: '受診時の市区町村国保に、療養費支給申請書を提出します。次の書類を窓口で確認してください。',
    bill: ['医療機関の領収書', '診療報酬明細書（レセプト）'],
    aid: ['装具名と費用の内訳が分かる領収書', '医師の意見書・装着証明書など'],
  },
  'health-reimburse': {
    intro: '受診時に入っていた健康保険の保険者へ。協会けんぽの申請書に添える書類の例です。',
    bill: ['医療機関の領収書', '診療内容の明細書'],
    aid: ['装具の内訳や製作情報を記載した領収書', '医師の治療用装具製作指示装着証明書など'],
  },
  'senior-reimburse': {
    intro: '受診時の後期高齢者医療の担当窓口へ。新宿区の例で、次の書類を確認してください。',
    bill: ['10割で支払ったことが分かる領収書', '診療内容を確認できる書類'],
    aid: ['装具の領収書と、別紙の場合は内訳書', '医師の意見書や診断書など'],
  },
}
export const claimTitle = {
  bill: 'やむを得ず全額を支払った場合',
  aid: '医師の指示で治療用装具を作った場合',
}
export type ClaimPlan = keyof typeof claimForms
export function claimAnswer(id: ClaimPlan) {
  const form = claimForms[id]
  return [
    form.intro,
    ...(['bill', 'aid'] as const).map((k) => claimTitle[k] + 'は、' + form[k].join('、') + 'を確認します。'),
  ].join('')
}
// Procedures can be understood without knowing a date of birth or an address.
// Save the legal basis and the issuing agency even for these short answers.
export const lifeGuides: Record<LifeGuide, Guidance> = {
  ...billingGuides,
  'moving-wedding': {
    title: '婚姻届と転入届は別の手続きです',
    answer:
      '転入届は新住所に住み始めてから14日以内、婚姻届は本籍地か届出人の所在地で提出します。婚姻を先にする方法と、住み始めてから転入を先にする方法があります。婚姻届だけで住所が変わることはありません。',
    limit:
      '高石市の例では、順番により転入先で旧姓から新姓への変更履歴を載せた住民票を取得できるかが変わります。同じ日に出したいときは、受付時間と持ち物を自治体に確認してください。',
    refs: ['civil.739.1', 'registry.25.1', 'registry.74.1', 'resident.22.1'],
    sources: ['moveNewName', 'beforeMove'],
  },
  'nhi-transfer': {
    title: '引っ越しの届出と一緒に国保の手続きも確認します',
    answer:
      '市外へ移るときは旧住所と新住所の両方、市内の転居なら今の自治体で確認します。国保については世帯主が原則14日以内に届け出ます。住民異動の届書に国保の資格に関する必要事項を付記すれば、同じ理由の国保の届出もしたものと扱われます。',
    limit:
      '転出届は移転前に出します。転入先で登録される資格と、旧住所の資格確認書を返す必要があるかを確認してください。修学や施設入所に伴う転居、国外への転出は別途確認が必要です。',
    refs: [
      'nationalHealth.9.1',
      'nationalHealth.9.6',
      'resident.28.1',
      'resident.24',
      'nationalHealthRules.2.1',
      'nationalHealthRules.4.1',
      'nationalHealthRules.10.1',
      'nationalHealthRules.11.1',
      'nationalHealthRules.12.1',
    ],
    sources: ['nhiTransfer', 'nhiOffice'],
  },
  'health-reimburse': {
    title: '勤務先の健康保険に療養費を申請します',
    answer: claimAnswer('health-reimburse'),
    limit:
      '審査のうえ、保険の支給基準に沿った金額から自己負担分を除いた額が支給されます。全額の返還や市販品の購入代の給付は保証されません。健康保険組合に加入している場合は組合の様式を確認してください。',
    refs: ['health.87.1', 'health.87.2', 'healthRules.66.1', 'healthRules.66.2'],
    sources: ['kyokenRepay', 'kyokenForm'],
  },
  'senior-reimburse': {
    title: '後期高齢者医療の療養費は住所地の窓口へ',
    answer: claimAnswer('senior-reimburse'),
    limit:
      '広域連合が支給の可否を審査します。自己負担分などは除かれます。新宿区の案内を例にしているので、必要書類や申請先は住所地で確認してください。',
    refs: ['seniorHealth.77.1', 'seniorHealth.77.2'],
    sources: ['seniorClaim'],
  },
  'moving-early': {
    title: '転入届・転居届は新居に住み始めてからです',
    answer:
      '鍵を受け取った日や家の完成日だけでは届け出られません。別の市区町村からの転入も、同じ市区町村内での転居も、実際に住み始めてから14日以内に新住所の役所へ届け出ます。',
    limit:
      '別の市区町村へ移るとき、旧住所の役所への転出届はあらかじめ出します。住宅ローンなどで先に書類を求められた場合は、提出先に事情を説明して代わりの書類を相談してください。',
    refs: ['resident.22.1', 'resident.23.1', 'resident.24'],
    sources: ['beforeMove', 'moving'],
  },
  'moving-mail': {
    title: '転出届は旧住所の役所に郵送できる場合があります',
    answer:
      '転出元の自治体で、郵送用の届出書、本人確認書類の写し、返信用封筒の要否と送付先を確認します。例えば豊島区では原則として本人か同じ世帯の方が郵送で届け出られます。',
    limit:
      '転出届はあらかじめ提出します。すでに転出した場合は、すぐに旧住所の役所へ相談してください。届出を郵送しても、新住所での転入届は別に必要です。',
    refs: ['resident.24', 'resident.22.1', 'resident.24_2.1'],
    sources: ['mailMove', 'moving'],
  },
  'child-work': {
    title: '働いていることだけでは児童手当の対象から外れません',
    answer:
      '18歳に達した後の最初の3月31日までの子について、親が世話や見守りをし、生計を同じくしているかを確認します。子本人に収入がある場合や別居中でも、この条件を満たすことがあります。',
    limit:
      '子の生活が独立していないか、生活費の負担や連絡の状況などを申請先に伝えてください。大学生年代の子を第3子以降の人数に含める要件は別です。',
    refs: ['childPay.3.1', 'childPay.4.1'],
    sources: ['workingYouth'],
  },
  'child-count': {
    title: '就職した上の子も第3子以降を数える対象になることがあります',
    answer:
      '18歳到達後の最初の3月31日を過ぎてから、22歳到達後の最初の3月31日までは、大学に通っているかや就職の有無だけでは決まりません。受給者が日常の世話・必要な保護をし、その人の収入がなければ子の今の生活水準を維持できないことが必要です。',
    limit:
      'この年代の本人の分の児童手当は支給されません。下の子の順位を数える際に、生活状況や必要な確認書を申請先に伝えてください。施設入所等の扱いは個別に確認します。',
    refs: ['childPay.3.1', 'childPay.6.1', 'childPay.6.2', 'childPayRules.1_3_2.2'],
    sources: ['childOrder', 'late'],
  },
  'child-office': {
    title: '公務員の児童手当はまず勤務先に確認してください',
    answer:
      '児童手当法の対象となる公務員は原則として勤務先から支給を受けます。採用、退職などで公務員の身分が変わるときや、勤務先の官署が変わるときは、変更日の翌日から15日以内に現住所の市区町村と勤務先へ届出・申請をします。',
    limit:
      '任用形態によっては市区町村が窓口になることがあります。従来の支給元にも手続きが必要か確認してください。自動的に切り替わるとは限りません。',
    refs: ['childPay.7.1', 'childPay.8.2', 'childPay.17.1'],
    sources: ['late'],
  },
  'child-separated': {
    title: '別居の理由と、子と同居している人を確認します',
    answer:
      '離婚協議中などで別居し、父母の生計が別なら、原則として子と同居している人が児童手当を受けます。単身赴任などで生計を同じくしている場合は、子の生計を維持する程度が高い人が優先します。',
    limit:
      '離婚協議中なら、調停期日呼出状の写しなど協議の事実を確認できる資料を市区町村に相談し、認定請求をします。別居の一言だけで受給者は特定できません。',
    refs: ['childPay.4.1', 'childPay.4.3', 'childPay.4.4', 'childPay.7.1'],
    sources: ['separateChild'],
  },
  'child-place': {
    title: '里帰り出産でも、原則は申請する人の現住所の市区町村です',
    answer:
      '児童手当は出生届とは別に申請します。里帰り先で出生届を出す場合も、出生の日の翌日から15日以内に、現住所の市区町村で認定請求などの手続きをしてください。',
    limit:
      '公務員は原則として勤務先で手続きします。すでに児童手当を受けている方は増額の申請を確認してください。遅れた場合もすぐに窓口へ相談してください。',
    refs: ['childPay.7.1', 'childPay.8.2', 'childPay.9.1', 'childPay.17.1'],
    sources: ['late'],
  },

  'switch-health': {
    title: '退職後の健康保険は3つの窓口で条件を比べます',
    answer:
      'すぐに就職して新しい健康保険に入る場合を除き、前の健康保険の任意継続、住所地の国民健康保険、家族の健康保険の被扶養者が候補です。前の保険者、市区町村、家族の勤務先にそれぞれ加入条件と保険料を確認します。',
    limit:
      '任意継続の申出は原則資格喪失日から20日以内、国保の届出は原則14日以内です。扶養の認定や保険料は収入や家族構成などで異なり、どれが安いかは一律に決まりません。',
    refs: [
      'health.3.4',
      'health.3.7',
      'health.37.1',
      'nationalHealth.5.1',
      'nationalHealth.6.1',
      'nationalHealthRules.3.1',
    ],
    sources: ['afterHealth', 'joinLocalInsurance'],
  },
  'nhi-signup': {
    title: '国保に入るときは住所地の市区町村へ届け出ます',
    answer:
      '職場の健康保険や家族の扶養を外れ、ほかの医療保険に入らず市区町村の国保に加入する場合は、原則として資格を失った日から14日以内に世帯主が届け出ます。資格喪失証明書など、誰がいつ資格を失ったかを示す資料を確認してください。',
    limit:
      '届出の際の本人確認書類や代理申請、期限を過ぎた場合の扱いは住所地の窓口へ。次の職場や家族の健康保険に入る場合は加入日を確認します。',
    refs: [
      'nationalHealth.5.1',
      'nationalHealth.6.1',
      'nationalHealth.7.1',
      'nationalHealth.9.1',
      'nationalHealthRules.2.1',
      'nationalHealthRules.3.1',
    ],
    sources: ['nhiOffice', 'joinLocalInsurance'],
  },
  'nhi-employment': {
    title: '直前まで国保なら、職場の健康保険とは別に脱退を届け出ます',
    answer:
      'まず以前の保険の種類を確認します。市区町村の国保に入っていた人が就職で職場の健康保険に加入したときや、家族の健康保険の被扶養者になったときは、原則として14日以内に世帯主が住所地の市区町村へ国保の脱退を届け出ます。職場での加入手続きやマイナ保険証の利用だけでは済みません。',
    limit:
      '以前の保険が国保以外なら、その保険者に手続きを確認してください。国保の場合は新しい保険に入った人全員の資格取得日を確認できる書類を用意して窓口に確認します。新しい保険の資格取得日以降に国保で受診した場合も伝えてください。',
    refs: ['nationalHealth.6.1', 'nationalHealth.8.1', 'nationalHealth.9.1', 'nationalHealthRules.13.1'],
    sources: ['exitLocalInsurance', 'nhiOffice'],
  },
  'nhi-aged': {
    title: '75歳の本人は原則、誕生日から後期高齢者医療に移ります',
    answer:
      '市区町村の国保に加入している人が75歳になると、通常は本人による後期高齢者医療の加入手続きは不要です。市区町村が公簿などで確認できる場合には、国保の資格喪失の届出も省略できます。',
    limit:
      '転居、生活保護の受給、65歳から74歳までの障害認定などは別に確認します。資格の案内が届かない場合は住所地の役所へ連絡してください。',
    refs: [
      'seniorHealth.50.1',
      'seniorHealth.51.1',
      'seniorHealth.52.1',
      'nationalHealth.6.1',
      'nationalHealthRules.13.2',
    ],
    sources: ['seniorMove', 'nhiOffice'],
  },
  'nhi-relative': {
    title: '75歳を迎える本人と扶養されていた家族の手続きは別です',
    answer:
      '勤め先の健康保険に本人として加入していた人が後期高齢者医療に移ると、被扶養者だった家族もその健康保険の資格を失います。家族の方は自分の勤務先や別の家族の健康保険に入れるか確認し、該当しなければ住所地で国保の手続きを確認します。',
    limit:
      '家族も一緒に後期高齢者医療に移るわけではありません。国保に入る場合は原則14日以内です。前の保険者に家族の分を含む資格喪失証明書を相談してください。もともと国保の世帯には被扶養者という区分はありません。',
    refs: [
      'health.3.7',
      'seniorHealth.50.1',
      'seniorHealth.52.1',
      'nationalHealth.5.1',
      'nationalHealth.6.1',
      'nationalHealthRules.3.1',
    ],
    sources: ['seniorWife', 'joinLocalInsurance'],
  },
  'nhi-study': {
    title: '進学で転出しても元の市区町村の国保に残れる場合があります',
    answer:
      '修学のためにほかの市区町村へ住所を移し、通学が理由でなければ元の家族と同じ世帯と認められる場合には、国保の修学特例（マル学）があります。元の世帯主が住所地の市区町村に届け出ます。',
    limit:
      '在学証明書や仕送りの状況などを確認してください。学生というだけでは決まらず、生計が別になったときや就職、卒業時の手続きも確認が必要です。職場の健康保険の被扶養者は制度が異なります。',
    refs: ['nationalHealth.116.1', 'nationalHealthRules.5.1'],
    sources: ['nhiAway', 'nhiOffice'],
  },
  'nhi-reimburse': {
    title: '国保の療養費として申請できるか確認します',
    answer: claimAnswer('nhi-reimburse'),
    limit:
      '審査があります。支払った額がそのまま戻るとは限りません。自由診療や市販品も当然に対象になるわけではありません。受診時に加入していた保険者に確認してください。',
    refs: ['nationalHealth.54.1', 'nationalHealthRules.27.1'],
    sources: ['nhiClaim'],
  },
  'member-family': {
    title: '家族の勤務先で、健康保険の扶養の条件を確認します',
    answer:
      '本人が勤め先の健康保険に加入する場合を除き、家族が入っている健康保険の窓口で、続柄、同居や仕送り、これからの収入見込みを確認します。雇用保険の基本手当、公的年金、傷病手当金も収入に含みます。通常の被扶養者の届出は、事実が生じてから5日以内に勤務先を通して行います。',
    limit:
      '雇用保険の待期中と受給開始後で判断が変わり得ます。支給開始日と基本手当日額を伝えてください。年齢、障害や配偶者かどうかで収入基準が変わるため、税の扶養や前年の年収だけでは判断できません。',
    refs: ['health.3.7', 'healthRules.38.1'],
    sources: ['memberFamily', 'afterHealth'],
  },
  'child-add': {
    title: '児童手当を受給中に次の子が生まれたら、額改定の手続きを',
    answer:
      'すでに児童手当を受けていて、出生によって手当が増える場合は、今の支給元で増額のための申請を確認します。出生届とは別です。出生の日の翌日から15日以内に手続きしてください。増額は原則として請求した月の翌月分からです。',
    limit:
      '月末に生まれて申請が翌月になったときの扱いも確認してください。新規の認定請求の日付から増額月を決めることはできません。勤務先や支給元が変わるときは両方に相談してください。',
    refs: ['childPay.8.3', 'childPay.9.1', 'childPay.9.2', 'childPayRules.2.1'],
    sources: ['late'],
  },
  'health-transfer': {
    title: '受診日に加入していた保険と、医療費の返納先を確認します',
    answer:
      '勤務先の健康保険に入った後に前の国保で受診した場合、まず国保の窓口に相談します。協会けんぽの例では、国保に医療費を返納したときの領収書と、国保から受け取った診療報酬明細書（レセプト）を添えて、加入した協会けんぽに療養費を申請します。',
    limit:
      '受診日に有効だった資格、返納済みか、保険者間で直接調整できるかを両方の窓口に確かめます。支給の可否や金額は保険者が審査します。',
    refs: ['nationalHealth.6.1', 'nationalHealth.8.1', 'health.87.1', 'healthRules.66.1', 'healthRules.66.2'],
    sources: ['kyokenRepay', 'kyokenForm', 'nhiOffice'],
  },
  'care-unpaid': {
    title: '介護保険料の未納は、早めに市区町村の介護保険窓口へ',
    answer:
      '納期限と未納の期間を確認し、払えない事情を相談してください。滞納が続くと、いったん利用料を全額支払う方法への変更、給付の一時差し止め、利用者負担の引き上げなどがあり得ます。',
    limit:
      '直ちにすべての制限がかかるわけではありません。年齢、滞納の期間、災害などの事情や市区町村の通知で扱いが変わります。40〜64歳の医療保険加入者は医療保険の窓口にも確認します。',
    refs: [
      'nursingInsurance.66.1',
      'nursingInsurance.67.1',
      'nursingInsurance.67.3',
      'nursingInsurance.68.1',
      'nursingInsurance.69.1',
    ],
    sources: ['careLate'],
  },
  'retirement-card': {
    title: '退職時は、資格確認書の有効期限と書類の名前を確認します',
    answer:
      '協会けんぽでは、有効期限内の資格確認書を扶養家族分も含めて速やかに勤務先へ返します。古い健康保険証、資格情報のお知らせ、期限が切れた資格確認書の返却は不要です。マイナンバーカードは資格確認書とは別です。',
    limit:
      '通常、退職した勤務先の資格を使えるのは退職日までです。資格を失った後に使った場合は、以前の保険者へ連絡してください。健康保険組合や任意継続の返却先は加入先に確認します。',
    refs: ['health.36.1', 'healthRules.51.1', 'healthRules.51.2'],
    sources: ['kenpoBack'],
  },
  'after-voluntary': {
    title: '任意継続が2年で満了したら、次の医療保険を確認します',
    answer:
      '協会けんぽの場合、2年の満了による資格喪失の手続きは不要で、資格喪失通知書が送られます。再就職先の健康保険、家族の被扶養者に該当するかを確認し、国保に入る場合は原則として資格喪失日から14日以内に住所地の市区町村で手続きします。',
    limit:
      '国保の届け出をする際は、通知書などで資格を失った日を確認してください。元の退職日から数えるものではありません。途中での就職、納付遅れ、自分で終了を申し出る場合は資格を失う日や手続きが異なります。',
    refs: ['health.38.1', 'nationalHealth.6.1', 'nationalHealth.7.1', 'nationalHealthRules.3.1'],
    sources: ['kenpoEnds', 'joinLocalInsurance', 'afterHealth'],
  },
  'care-start': {
    title: '65歳直後は年金天引きの前に納付書で納めることがあります',
    answer:
      '通常は65歳の誕生日の前日が属する月から、市区町村が第1号被保険者の介護保険料を徴収します。年金からの天引きが始まるまで、納付書や口座振替で納めることがあります。毎月1日生まれの人は誕生月の前月からです。',
    limit:
      '二重払いが心配なときは、引き落とした月ではなく、医療保険と一緒に負担した分と納付書の対象月を確認してください。金額や天引きの開始時期は年金の種類・額や自治体の通知によります。',
    refs: [
      'nursingInsurance.9.1',
      'nursingInsurance.10.1',
      'nursingInsurance.129.2',
      'nursingInsurance.131.1',
      'nursingInsurance.132.1',
      'nursingInsurance.134.1',
      'nursingInsurance.135.1',
    ],
    sources: ['careStart'],
  },
}
