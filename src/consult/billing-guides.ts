import type { Guidance } from './guides.ts'

export const billingGuides = {
  'insurance-issuer': {
    title: '通知書の発行元・制度名・対象者・対象月を先に確認します',
    answer:
      '市区町村の国民健康保険料なら、世帯主宛てに家族の分も届きます。通知書の対象者、加入期間、年度、変更日を確認してください。納期限の月と保険料の対象月はずれることがあります。',
    limit:
      '国保税、介護保険料、後期高齢者医療保険料、給与から控除される保険料は制度が異なります。発行元を確認し、納期限前に問い合わせてください。住所や保険証の番号は入力不要です。',
    refs: ['nationalHealth.76.1', 'nationalHealth.81.1'],
    sources: ['naraCharge', 'taitoCharge'],
  },
  'nhi-call': {
    title: '相手に情報を渡さず、自治体の公式窓口で確かめてください',
    answer:
      '江東区は国保の還付を受けるために個別に電話はしないと案内しています。電話やメッセージで口座情報、暗証番号、認証コードを求められても伝えず、相手が示した連絡先以外から正規の窓口に問い合わせてください。',
    limit:
      'この画面にも口座情報は入力しないでください。送金してしまった場合は速やかに振込先の金融機関と警察に連絡してください。',
    refs: [],
    sources: ['kotoRefund', 'fraudATM', 'fraudBank'],
  },
  'nhi-taito': {
    title: '台東区の2026年度は4区分の合計です',
    answer:
      '前年の所得から1人ずつ基礎控除を引きます。医療分は7.51%と1人47,600円、後期高齢者支援金分は2.80%と17,600円、40～64歳の介護分は2.43%と17,800円です。子ども・子育て支援金分は0.27%と大人1人1,873円で、子どもの均等割は全額軽減です。',
    limit:
      '各区分に上限があります。低所得世帯や未就学児には均等割の軽減があります。収入は2025年の源泉徴収票などで確認してください。給与収入と給与所得は別の金額です。年度途中の変更や特例は区に確認してください。',
    refs: ['nationalHealth.81.1', 'nationalHealthOrder.29_7.1', 'localTax.314_2.2'],
    sources: ['taitoBasis', 'feeCut', 'feeRules', 'feeSalary', 'feeTrial', 'feeExample'],
  },
  'nhi-basis': {
    title: '国保の年額には前年の所得と世帯の情報が必要です',
    answer:
      'まず通知書の市区町村、対象年度、国保に入る人と月数を確認します。台東区の例では加入者ごとの前年の所得、人数、介護分の対象か、軽減や上限の適用で額が変わります。',
    limit:
      '給与の年収と、保険料の計算に使う所得は異なります。一般の給与の税額試算から保険料は決められません。税として徴収する自治体や国保組合は別途確認してください。',
    refs: ['nationalHealth.76.1', 'nationalHealth.76.3', 'nationalHealth.81.1'],
    sources: ['taitoBasis', 'naraCharge'],
  },
  'nhi-installments': {
    title: '国保料の対象月と納付回数を分けて見ます',
    answer:
      '就職で職場の健康保険に切り替える場合、江東区などでは国保の資格を得た月から、勤務先の保険が始まった月の前月分までです。届出が遅れると資格の変動に応じて再計算されます。脱退後に納期限が来ることもあります。',
    limit:
      '世田谷区の例では7月から翌3月の9か月分を9月からの7回で納めます。自治体・国保税・納め方で扱いが違います。手元の納付書は自己判断で破棄せず発行者に確認してください。',
    refs: ['nationalHealth.76_2.1', 'nationalHealth.76_3.1', 'nationalHealth.81.1'],
    sources: ['setaCharge', 'kotoCharge', 'taitoCharge'],
  },
  'nhi-change': {
    title: '前年の所得、世帯と加入期間、料率の変更を確認します',
    answer:
      '昨年度と今年度の通知書を見比べます。前年の所得、加入者の人数と月数、介護分の対象、料率、軽減の割合や終了、所得の未申告などが変わっていないか確認してください。転入後に前住所の所得が判明して、後から増減することもあります。',
    limit:
      '実際の差額の理由は通知書の内訳で確認します。住民税が非課税でも国保の均等割がかかる場合があります。軽減のため所得の申告が必要かどうかも自治体に確認してください。',
    refs: ['nationalHealth.76.1', 'nationalHealth.76.3', 'nationalHealth.81.1'],
    sources: ['naraCharge', 'taitoCharge', 'taitoBasis', 'setaCharge'],
  },
  'nhi-assessment': {
    title: '国保料の決定や変更には原則2年の制限があります',
    answer:
      '原則、その年度最初の納期限の翌日から数えて2年を経過すると賦課決定を変更できません。最初の納期限より後に保険料を課せるようになった場合は、その課せるようになった日の翌日から数えます。',
    limit:
      '本人の責めに帰せない事由で他の医療保険と調整する場合など、減額の特例があります。還付請求の時効とは区別し、資格の異動や所得を早めに届け出てください。国保税の期間は対象外です。',
    refs: ['nationalHealth.110_2.1', 'nationalHealth.110_2.2', 'nationalHealth.110.1'],
    sources: ['taitoDecision', 'kotoCharge'],
  },
  'nhi-waive': {
    title: '保険料の減免や納付の猶予を市区町村に相談できます',
    answer:
      '失業による軽減のほかに、条例などで定めた特別の理由で保険料の減免や徴収猶予を受けられる場合があります。国保の担当窓口で、困っている事情、対象年度、納期限、必要書類と申請期限を確認してください。',
    limit:
      '自治体ごとに条件が異なります。納付が難しい場合も納期限前に相談してください。失業の理由だけで適用の可否や金額は決まりません。',
    refs: ['nationalHealth.77.1', 'nationalHealth.81.1'],
    sources: ['naraCharge', 'taitoCharge'],
  },
  'nhi-refund': {
    title: '江東区の例では、過誤納金還付通知書と還付金請求書を確認します',
    answer:
      '江東区では、納期限を過ぎた国保料があれば先に充当し、残りを還付します。過誤納金還付通知の発行日から2年で請求が時効になると案内しています。通知が来たら早めに正規の窓口で手続きを確認します。',
    limit:
      '一般に還付を受ける権利の時効は行使できる時から2年です。保険料の賦課決定を変更できる期間とは別です。口座の情報や個人番号はこの画面に入力しないでください。',
    refs: ['nationalHealth.110.1', 'nationalHealth.110_2.1', 'localTax.17_2.1'],
    sources: ['kotoRefund', 'taitoDecision'],
  },
} satisfies Record<string, Guidance>
export type BillingGuide = keyof typeof billingGuides
