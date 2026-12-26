import { licenceUpdate } from './portal-guides.ts'
import { mynaIntent, negativeMyna } from '../router/myna.ts'
import type { Guidance } from './guides.ts'
export const mynaAdvice = {
  'myna-add': {
    title: '従来の免許証は更新時以外にも取得できます',
    answer:
      '有効なマイナ免許証を持つ人は、住所地の免許センター、試験場や一部の警察署で、従来の免許証の交付を受けて2枚持ちにできます。',
    limit: '他の都道府県での経由申請と同時には追加できません。予約・持ち物は住所地の警察で確認してください。',
    refs: ['traffic.95_2.11'],
    sources: ['mynaSwitch', 'renewRoute'],
  },
  'myna-start': {
    title: 'マイナ免許証への切替えは更新の時期以外にもできます',
    answer:
      '住所地の運転免許センター、試験場や免許の手続を扱う一部の警察署で手続します。新規取得時、更新時、更新を伴わない一体化で手順が変わります。',
    limit: '受付時間や予約方法は都道府県ごとに異なります。持ち物とカードの有効期限も確認してください。',
    refs: ['traffic.95_2.1', 'traffic.95_2.5'],
    sources: ['mynaFirst'],
  },
  'myna-pin': {
    title: '免許情報の暗証番号は4桁。10回連続で間違うとロックされます',
    answer:
      'マイナ免許証に免許情報を記録するときに設定します。忘れた場合の確認やロックの解除は、住所地の免許センター、試験場や一部の警察署に本人が出向いて手続します。',
    limit:
      '電子証明書や従来の免許証の暗証番号とは扱いが異なります。この画面には暗証番号を入力しないでください。',
    refs: ['traffic.95_2.1', 'traffic.95_2.2'],
    sources: ['mynaBasics'],
  },
  'myna-wait': {
    title: '電子証明書の発行から1時間程度待って利用開始の手続へ',
    answer:
      '市区町村で署名用電子証明書を発行した直後は、システムへの反映に時間がかかります。警察庁は、発行手続が完了してから1時間程度待って申し込むよう案内しています。',
    limit:
      'マイナ免許証だけを持つ人向けのサービスです。開始時に警察の窓口に提出するのはカード用の署名用電子証明書です。',
    refs: ['traffic.95_5.2', 'traffic.95_5.3'],
    sources: ['mynaConsent', 'mynaReflect'],
  },
  'myna-consent': {
    title: '同意は10年間有効。項目と期限はマイナポータルで確認できます',
    answer:
      '有効期間中に利用開始手続をやり直すと同意期間を更新できます。連携後に提供項目を増やすときは、マイナポータルで必要な項目を選び直して同意し、署名用電子証明書を提出します。',
    limit:
      '同意していない項目が既に変わったときは警察へ届け出ます。利用の取消しは住所地の免許センター等で、連携していればマイナポータルからも可能です。',
    refs: ['traffic.95_5.2', 'traffic.95_5.3'],
    sources: ['mynaConsent', 'mynaReflect'],
  },
  'myna-portal': {
    title: 'マイナポータルの「外部サイトとの連携」で確認できます',
    answer:
      'マイナ免許証やマイナ経歴証明書を持つ人は、警察の管理システムとの連携を選べます。連携状況はマイナポータルにログインしてメニューを開き、「外部サイトとの連携」から確認します。',
    limit:
      '連携で免許・経歴情報の確認などができます。オンライン講習や本籍の変更などは、それぞれ利用条件を確認してください。',
    refs: ['traffic.95_2.1', 'traffic.105_2.3'],
    sources: ['mynaLink'],
  },
  'myna-origin': {
    title: '運転免許の本籍変更とオンラインの受付状況',
    answer:
      licenceUpdate +
      '\n通常はマイナ免許証だけを持つ人が対象です。市区町村で届け出た後、事前に連携したマイナポータルで「本籍のオンライン変更の申請」を選択。本籍や筆頭者の氏名を確認し、同意の上で有効な署名用電子証明書を提出します。',
    limit:
      '本籍が変わるたびに申請が必要です。変更後の本籍もマイナポータルで確認できます。この画面に本籍や暗証番号を書かないでください。',
    refs: ['traffic.95_5.3', 'trafficRules.21_13.1'],
    sources: ['mynaDomicile', 'digitalStatus'],
  },
  'myna-switch': {
    title: '免許を残して、持ち方だけを変更できます',
    answer:
      '有効な免許で両方を持っている場合、住所地で従来の免許証を返すとマイナ免許証だけにできます。逆に、カードを提示して免許情報の抹消を受けると従来の免許証だけになります。',
    limit:
      '運転免許自体を取り消す自主返納とは手続が異なります。ほかの都道府県を経由した更新でできる変更は、2枚からマイナ免許証だけにする場合に限られます。',
    refs: ['traffic.95_2.4', 'traffic.95_2.10', 'traffic.101_2_2.1'],
    sources: ['mynaSwitch', 'renewRoute'],
  },
  'myna-found': {
    title: '再交付後に見つけた古いカードは市区町村へ',
    answer:
      'マイナンバーカードの再交付を受けた後で古いカードを見つけたら、住所地の市区町村に返納します。新しいカードに免許情報が載っているかも確認してください。',
    limit:
      '再交付の前や一時停止中なら、今の状況を市区町村と警察に伝えてください。有効な免許証などの現物を確認できるまで運転しないでください。',
    refs: ['traffic.95.1', 'traffic.95_2.7'],
    sources: ['mynaLost'],
  },
  'myna-issue': {
    title: '電子証明書の失効だけなら一体化は可能です',
    answer:
      'カードと免許自体が有効な場合、電子証明書だけが失効していても一体化はできます。利用者証明用の失効でマイナポータルにログインできず、署名用の失効で住所変更サービスの利用開始や新規連携ができません。',
    limit:
      'カードそのものと各電子証明書、運転免許の有効期限を分けて確認してください。電子証明書の更新は住所地の市区町村へ相談してください。',
    refs: ['traffic.95_2.1', 'traffic.95_2.9'],
    sources: ['mynaCertificate'],
  },
  'myna-history': {
    title: '運転経歴を記録したマイナンバーカードです',
    answer:
      '記録番号、免許の年月日と種類、運転経歴情報の記録日、運転の経歴、経歴証明書用の顔写真などが記録されます。従来の運転経歴証明書と両方を持つこともできます。',
    limit:
      'これで運転はできません。免許情報が記録されたマイナ免許証とは異なります。新たに申請できる条件は「運転経歴証明書の交付条件」で確認できます。',
    refs: ['traffic.105_2.3', 'traffic.105_2.4'],
    sources: ['mynaHistory'],
  },
  'myna-reflect': {
    title: '住所などの自動変更は原則2日後',
    answer:
      '警察庁の目安は市区町村で変更を届け出てから原則2日後です。マイナ免許証だけを持ち、事前の手続と変更する項目への同意が有効であることが前提です。',
    limit:
      '住所変更などの際には新たに署名用電子証明書の発行手続が必要です。変更後の結果を確認し、反映されない場合は警察に相談してください。',
    refs: ['traffic.94.1', 'traffic.95_5.3'],
    sources: ['mynaReflect', 'mynaConsent'],
  },
  'myna-domicile': {
    title: '運転免許の本籍変更は毎回申請が必要です',
    answer:
      licenceUpdate +
      '\n通常はマイナ免許証だけを持つ人が、市区町村で本籍を届け出るたびにマイナポータルから手続します。警察庁はこのオンライン手続から約20分を目安としています。',
    limit:
      '事前連携と有効な署名用電子証明書が必要です。マイナポータルで反映を確認し、変更されない場合は窓口に相談してください。',
    refs: ['traffic.95_5.3', 'trafficRules.21_13.1'],
    sources: ['mynaDomicile', 'digitalStatus'],
  },
  'myna-optional': {
    title: 'ワンストップサービスの利用は選べます',
    answer:
      '希望する場合には利用開始の手続と情報提供への同意が必要です。申し込んでいない場合は、引っ越し等に伴う免許の変更を警察に届け出ます。',
    limit:
      'マイナ免許証のみを持つ人が対象です。対象になっていても、手続が有効か、今回変わる項目に同意済みかを確認してください。',
    refs: ['traffic.94.1', 'traffic.95_5.3'],
    sources: ['mynaConsent', 'renewMyna'],
  },
  'myna-link': {
    title: '警察での手続とマイナポータルでの操作が必要です',
    answer:
      '署名用電子証明書を警察の窓口で提出した後、警察庁は30分程度待ってからマイナポータルで連携するよう案内しています。利用者証明用の有効期限も確認してください。',
    limit:
      'マイナ免許証を持っているだけでは自動で連携されません。署名用・利用者証明用の暗証番号はこの画面に入力しないでください。',
    refs: ['traffic.95_2.1'],
    sources: ['mynaLink', 'mynaCertificate'],
  },
  'myna-data': {
    title: '免許の情報は券面に印字されません',
    answer:
      'カードのICチップには番号、免許年月日、種類、条件、有効期間の末日、顔写真、色区分などが記録されます。警察庁の案内では違反情報は記録されません。',
    limit: '読み取りアプリなどで免許情報を確認できます。情報の画像だけでは運転時の携帯義務を満たしません。',
    refs: ['traffic.95_2.2', 'traffic.95_2.7'],
    sources: ['mynaBasics', 'mynaApp'],
  },
  'myna-app': {
    title: '免許情報を確認し、画像として保存できます',
    answer:
      '警察庁の読み取りアプリはカードのICチップから、免許の種類や条件、有効期間の末日などを表示します。期限が近づいたときの通知機能もあります。アプリの利用は無料で、通信料は別です。',
    limit:
      '読み取りアプリで保存した画像は運転時に携帯する免許証の代わりになりません。運転には有効な現物を持ってください。',
    refs: ['traffic.95.1', 'traffic.95_2.7'],
    sources: ['mynaApp'],
  },
} satisfies Record<string, Guidance>

type Change =
  | keyof typeof mynaAdvice
  | 'lic-address'
  | 'lic-mylost'
  | 'lic-two'
  | 'renew-card'
  | 'renew-papers'
type Drop =
  | Change
  | 'lic-quit'
  | 'lic-record'
  | 'lic-lost'
  | 'lic-together'
  | 'renew-expired'
  | 'lic-back'
  | 'lic-provisional'
  | 'renew-place'
export function adjustMynaAdvice(
  q: string,
  result: { add: (id: Change) => unknown; delete: (id: Drop) => unknown },
) {
  if (!/免許|ワンストップ|本籍|マイナ経歴/.test(q) || negativeMyna(q)) return
  const {
    mine,
    add,
    manage,
    wait,
    setup,
    origin,
    address,
    reflected,
    optional,
    shouldCheck,
    consentExpired,
    lost,
    recovered,
    via,
    papers,
    switchOnly,
    issue,
    integration,
    history,
  } = mynaIntent(q)
  if (
    integration &&
    !issue &&
    !/連携|期限|紛失|再交付|講習|経歴|読[み]?取|費用|経由/.test(q) &&
    /一体化(?:って|とは|について|するとどう|の仕組み)|一つにするとは|どんな制度|一緒にでき/.test(q)
  )
    result.add('lic-two')
  if (add) result.add('myna-add')
  if (switchOnly) {
    result.delete('lic-quit')
    if (!via) result.add('myna-switch')
  }
  if (history) {
    result.delete('lic-record')
    result.add('myna-history')
  }
  if (recovered) {
    result.delete('lic-mylost')
    result.delete('lic-lost')
    result.delete('lic-together')
    result.add('myna-found')
  } else if (lost && !/申請書を紛失|届出書を紛失|再交付のみの手数料|読み取りアプリの/.test(q)) {
    result.delete('lic-together')
    result.delete('lic-lost')
    result.add('lic-mylost')
  }
  if (papers) result.add('renew-papers')
  if (issue || consentExpired) {
    result.delete('renew-expired')
    result.delete('lic-back')
    result.delete('lic-provisional')
    if (issue) {
      result.delete('renew-card')
      result.add('myna-issue')
    }
    if (consentExpired) {
      result.add('renew-card')
      result.add('lic-address')
    }
  }
  if ((origin || address) && !consentExpired) {
    if (reflected || optional) {
      result.delete('lic-address')
      result.add(reflected ? (origin ? 'myna-domicile' : 'myna-reflect') : 'myna-optional')
    } else if (wait || manage || setup) {
      result.delete('lic-address')
      result.add(wait ? 'myna-wait' : manage ? 'myna-consent' : 'lic-address')
    } else if (origin && !shouldCheck && !/とは|どんなサービス|サービスですか|どういう意味/.test(q)) {
      result.delete('lic-address')
      result.add('myna-origin')
    } else if (
      !origin ||
      !shouldCheck ||
      /手続|変更後|次回|その後|都度|毎回|自動|一度|必要書類|マイナポータル/.test(q)
    )
      result.add('lic-address')
  }
  if (
    !mine ||
    add ||
    switchOnly ||
    issue ||
    lost ||
    history ||
    address ||
    origin ||
    via ||
    /講習|ワンストップ|紛失|取消|返納|運転経歴証明書|携帯|運転できますか|代用|住所変更/.test(q)
  )
    return
  if (
    /暗証番号|PIN|ピンコード/.test(q) &&
    !/警察官|提示する|提示を求|職務質問|署名用|利用者証明用|電子証明書|従来の免許証の暗証|支払い|銀行|マイナンバーカードの暗証/.test(
      q,
    ) &&
    /読み?取り?|免許(?:証)?(?:の)?暗証|免許情報.{0,12}暗証|暗証番号.{0,12}免許情報/.test(q)
  ) {
    result.add('myna-pin')
    return
  }
  if (
    /マイナポータル/.test(q) &&
    /連携/.test(q) &&
    /連携状況|連携とは|必要ですか|義務|強制|必須|できている|結び付|連携.{0,11}(?:確認|対象|誰)|連携する必要/.test(
      q,
    ) &&
    !/エラー|解除|できていない/.test(q)
  ) {
    result.add('myna-portal')
    return
  }
  if (
    /(?:保有|取得|作り|持ち|切り?替え|切替|一体化)/.test(q) &&
    /更新時以外|更新のときだけ|更新を待|いつ|どこ|窓口|受付の時期/.test(q) &&
    !/連携|アプリ|再取得|有効|海外|必要書類|写真|手数料|暗証/.test(q)
  ) {
    result.delete('renew-place')
    result.delete('renew-card')
    result.add('myna-start')
    return
  }
  if (
    /マイナポータル/.test(q) &&
    /連携(?:の|する|して|が|を|は)|ひも付|紐付/.test(q) &&
    /どのように|仕方|手順|方法|いつ|何分|どれくらい|どうや|やり方|したい/.test(q)
  )
    result.add('myna-link')
  if (
    /(?:読[み]?取[り]?アプリ|アプリで免許情報|マイナ免許証のアプリ)/.test(q) &&
    /保存|印字|印刷|スクショ|スクリーンショット|通知|オフライン|圏外|ネットがなく|確認でき|何が|いくら|通信料|料金|何を|機能|とは|無料|有料|お金|期限の通知|わかり|分かり/.test(
      q,
    )
  )
    result.add('myna-app')
  else if (
    /記録され|記録する情報|記録内容|違反情報|何が入|どんな情報|券面に|何が書/.test(q) &&
    !/(?:記録|変更)されていな|未反映|エラー|再記録|写真を変|暗証番号|ロック/.test(q)
  )
    result.add('myna-data')
}
