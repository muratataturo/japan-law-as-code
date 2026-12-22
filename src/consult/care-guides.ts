import type { Guidance } from './guides.ts'
import { careBenefitIntent, careIntent } from './plan/care-context.ts'

export const careAdvice = {
  'care-wages': {
    title: '介護休業・介護休暇中の給与は勤務先の規定で確認します',
    answer:
      '働かなかった日や時間を有給にする法律上の義務はありません。会社が給与を出す場合もあります。就業規則や賃金規程で、介護休業と介護休暇のそれぞれを確認してください。',
    limit:
      '実際に働いた時間の賃金は別です。介護休業には要件を満たすと雇用保険から介護休業給付金が出ます。短い用事に使う介護休暇そのものはこの給付の対象になりません。',
    refs: ['familycare.11.1', 'familycare.16_5.1', 'employment.61_4.1'],
    sources: ['careOffice', 'careShortLeave', 'careInsurance'],
  },
  'care-employer': {
    title: '介護休業の日数は、雇用主が同じかどうかで変わります',
    answer:
      '同じ家族の介護でも、転職前と今の雇用主が別なら、前職での取得日数は今の勤務先の枠から引きません。同じ事業主のもとで部署だけ変わった場合は、異動前の分も含めて考えます。',
    limit:
      '対象家族1人につき通算93日、原則3回までです。会社の合併・事業譲渡・再雇用などで契約が続いているか不明なら、人事か労働局に確認を。新しい勤務先での取得要件と雇用保険の給付要件は別に確認します。',
    refs: ['familycare.11.1', 'familycare.11.2', 'familycare.11.4', 'familycare.12.1'],
    sources: ['careOffice', 'careEligibility'],
  },
  'care-benefit': {
    title: '介護休業給付金は、雇用保険の加入歴と実際の休業を確認します',
    answer:
      '原則として初回の休業開始前2年間に、受給資格に算入できる被保険者期間が12か月以上必要です。要件を満たした休業で、同じ対象家族について支給は通算93日を限度に3回までです。1支給単位の日数とは別です。',
    limit:
      '休業の初日・末日を示して事業主に申し出ます。有期契約、加入歴の通算、病気などの特例、休業中の就業・賃金でも扱いが変わります。前職で給付を受けた場合、休業日数の扱いから給付の残りを判断せず、ハローワークに確認してください。',
    refs: ['employment.61_4.1', 'employment.61_4.2', 'employment.61_4.3'],
    sources: ['careInsurance'],
  },
  'care-filing': {
    title: '介護休業給付は、原則として勤務先を通してハローワークに申請します',
    answer:
      '申請先は在職中の事業所を管轄するハローワークです。勤務先の担当者に、給付金支給申請書、休業開始時賃金月額証明書、賃金台帳や出勤簿などの準備状況を確認します。',
    limit:
      '介護休業申出書や家族関係を確認できる資料なども必要です。会社に休業を申し出ただけで給付の申請まで済んだとは限りません。期限や必要書類は早めに確認しましょう。',
    refs: ['employment.61_4.1'],
    sources: ['careInsurance'],
  },
  'care-record': {
    title: '介護休業の取得実績と、保存すべき労務書類を分けます',
    answer:
      '東京都の案内では、従業員ごと・対象家族ごとの日数や回数を一覧にして在籍中ずっと保存する義務はありません。ただし、申出の内容と照合できるよう、実績を把握しておくことが勧められています。',
    limit:
      '休業の申出書、賃金台帳、給付の申請書類などを廃棄できるという意味ではありません。個々の書類の保存年限はこの案内では判断しません。',
    refs: ['familycare.11.2', 'familycare.11.3', 'childcareRule.23.1'],
    sources: ['careOffice'],
  },
  'care-short-entry': {
    title: '介護休暇は、対象家族と取得する日や時間を勤務先に伝えます',
    answer:
      '本人の氏名、家族の氏名と続柄、家族が要介護状態にあること、休む日（時間単位なら開始・終了の日時）を明らかにします。会社から続柄や状態を確認できる書類を求められる場合があります。',
    limit:
      '要件を満たす申出は原則として拒めません。日々雇用を除き、労使協定があれば週の所定労働日数が2日以下の人を除外できる場合があります。時間単位で取りにくい業務で、協定により時間単位だけが対象外でも、日単位の取得は別に確認します。',
    refs: [
      'familycare.16_5.3',
      'familycare.16_6.1',
      'familycare.16_6.2',
      'childcareRule.41.1',
      'childcareRule.41.2',
      'childcareRule.42.1',
    ],
    sources: ['careShortLeave'],
  },
  'care-leave-entry': {
    title: '希望する日に介護休業を始めるなら、原則2週間前までに勤務先へ申し出ます',
    answer:
      '書面などで、申出日、本人と対象家族の氏名・続柄、要介護状態にあること、開始・終了の予定日、その家族について既に取った介護休業の日数を伝えます。',
    limit:
      '申出が遅い場合は会社から開始日を指定されることがあります。雇用契約の更新時などの特例、取得要件も確認してください。雇用保険の給付申請とは別の手続です。',
    refs: ['familycare.11.3', 'familycare.11.4', 'familycare.12.3', 'childcareRule.23.1'],
    sources: ['careEligibility'],
  },
  'care-purpose': {
    title: '介護休暇は通院の付き添いや手続にも使えます',
    answer:
      '対象家族が要介護状態にあれば、介護そのものに加え、通院の付き添い、サービスの手続代行やケアマネジャーとの打ち合わせにも使えます。年次有給休暇とは別で、原則として日単位・時間単位で取得できます。',
    limit:
      '原則は年度ごとに対象家族が1人なら5労働日、2人以上なら合計10労働日まで。日々雇用や労使協定による除外、時間単位の取得条件も確認してください。',
    refs: ['familycare.16_5.1', 'familycare.16_5.2', 'familycare.16_6.1', 'childcareRule.38.1'],
    sources: ['careShortLeave'],
  },
  'care-status': {
    title: '介護休業・介護休暇のために介護保険の認定を待つ必要はありません',
    answer:
      '仕事を休む制度では、けが、病気、心身の障害で、2週間以上にわたり常に介護を要する状態かを確認します。介護保険の認定がまだないことだけでは対象外と決まりません。',
    limit:
      '家族の範囲は配偶者（事実婚を含む）、父母、子、配偶者の父母、祖父母、兄弟姉妹、孫です。状態の判断基準、本人の雇用条件や勤務先への申出を別に確認してください。',
    refs: [
      'familycare.2.1',
      'childcareRule.2.1',
      'childcareRule.3.1',
      'familycare.11.1',
      'familycare.16_5.1',
    ],
    sources: ['careEligibility', 'careShortLeave', 'careCorporate'],
  },
  'care-balance': {
    title: '介護と仕事を続けるため、必要な時間ごとに制度を選べます',
    answer:
      '通院の付き添いなど短い用事には介護休暇、介護の体制を整える時期には介護休業、日々の働き方には短時間勤務などの措置が考えられます。急に休むことが多いときも、必要な時間や連絡方法を職場で相談しましょう。',
    limit:
      '退職を決める前に、職場の人事と、家族が暮らす地域の地域包括支援センターにそれぞれ相談できます。対象家族の状態や雇用条件で利用できる制度は変わります。',
    refs: ['familycare.11.1', 'familycare.16_5.1', 'familycare.23.3'],
    sources: ['careEligibility', 'careShortLeave', 'careOffice', 'careCorporate'],
  },
  'care-business': {
    title: '介護離職を防ぐ職場の準備と、申出後の対応は別です',
    answer:
      '2025年4月から、研修、相談体制の整備、社内事例の収集・提供、利用促進方針の周知のうち1つ以上が必要です。家族に介護が必要になったと申出があれば、本人に制度・申出先・介護休業給付金を知らせ、利用の意向を確認します。',
    limit:
      '面談（オンラインも可）か書面交付のほか、本人が希望すればFAXや電子メール等も使えます。40歳になる頃の早期の情報提供も別に必要です。申出を理由に不利益な扱いはできません。',
    refs: [
      'familycare.21.4',
      'familycare.21.5',
      'familycare.21.6',
      'familycare.22.2',
      'familycare.22.4',
      'childcareRule.69_10.1',
    ],
    sources: ['careBusiness'],
  },
  'care-service': {
    title: '介護保険サービスは本人が住む市区町村で相談できます',
    answer:
      'ご家族の介護なら、ご家族が住む市区町村の介護保険窓口や地域包括支援センターに相談し、要介護・要支援認定の申請について確認します。給付対象の自己負担は原則1割です。65歳以上は所得により2割・3割になることがあります。',
    limit:
      '40〜64歳の第2号被保険者は特定疾病が原因の場合に限り、所得にかかわらず1割です。本人の負担割合証と見積書で確認してください。対象外の費用や支給限度額を超えた分は別です。',
    refs: [],
    sources: ['careFee', 'careOffice'],
  },
  'care-tokyo': {
    title: '東京都の仕事と介護の両立相談は匿名・短時間でも利用できます',
    answer:
      '東京都のこの窓口では、休業や働き方、職場への伝え方、介護サービスやケアプランなどを相談できます。相談は無料で、電話やフォームを利用できます。内容が整理できていなくても相談できます。',
    limit:
      '相談したことで手続やサービス利用を求められることはありません。予約の要否や受付時間は窓口の案内で確認してください。他の窓口や、制度を実際に申し込む場合の本人確認については別に確認してください。',
    refs: [],
    sources: ['careOffice'],
  },
} satisfies Record<string, Guidance>
export function careAnswers(q: string, add: (key: keyof typeof careAdvice) => unknown) {
  const intent = careIntent(q)
  if (!intent) return
  if (intent.wages) add('care-wages')
  const b = careBenefitIntent(q)
  if (b?.criteria || b?.total) add('care-benefit')
  if (b?.documents) add('care-filing')
  if (intent.transfer) add('care-employer')
  if (intent.record) add('care-record')
  if (intent.shortEntry) add('care-short-entry')
  if (intent.leaveEntry) add('care-leave-entry')
  if (intent.purpose) add('care-purpose')
  if (intent.status) add('care-status')
  if (intent.balance) add('care-balance')
  if (intent.business) add('care-business')
  if (intent.service) add('care-service')
  if (intent.tokyo) add('care-tokyo')
}
