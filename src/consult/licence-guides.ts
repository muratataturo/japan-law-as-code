import { otherApplicant, licenceSteps } from './licence-steps.ts'
import { negatedLoss } from '../router/myna.ts'
import {
  drivingCredential,
  licencePin,
  licenceProof,
  licenceRequests,
  mergerOnly,
  notice,
  serviceDesk,
} from '../router/licence.ts'
import { cardExpiry, notExpired, pastDeadline } from '../router/renewal.ts'
import type { Guidance } from './guides.ts'
export const licenceAdvice = {
  'lic-two': {
    title: '2枚持ちでも、運転中はどちらかの現物を',
    answer:
      '一体化とは、マイナンバーカードのICチップに免許情報を記録することです。従来の免許証のみ、マイナ免許証のみ、両方の3通りがあります。自動車や一般原付の運転には有効な現物を少なくとも一方、携帯します。',
    limit: 'スマホの画面や写真だけでは運転しないでください。更新手続の持ち物とは異なります。',
    refs: ['traffic.95.1', 'traffic.95_2.1', 'traffic.95_2.7'],
    sources: ['licOverview', 'mynaBasics', 'mynaApp'],
  },
  'lic-pin': {
    title: '免許証の暗証番号はここに入力しないでください',
    answer:
      '従来のIC免許証は、暗証番号を連続3回間違えるとチップを読み取れなくなります。東京では、本人が免許証を持参し、運転免許試験場・更新センター・警察署で照会や解除を申し出ます。',
    limit:
      '東京の警視庁は電話での照会を受け付けていません。マイナ免許証やマイナンバーカードの暗証番号は別の手続です。',
    refs: ['traffic.93_2.1'],
    sources: ['licPIN'],
  },
  'lic-lost': {
    title: 'なくした免許証の種類を確認',
    answer:
      '有効な免許を持つ人が従来の免許証を紛失・破損したときは、住所地を管轄する公安委員会に再交付を申請できます。東京では警視庁の案内で申請場所と必要書類を確認できます。',
    limit:
      '有効な免許証かマイナ免許証の現物を携帯できるまで運転を控えてください。受付時間・手数料・持ち物は住所地の警察で確認してください。',
    refs: ['traffic.94.2', 'traffic.95.1', 'traffic.95_2.7'],
    sources: ['licLost'],
  },
  'lic-mylost': {
    title: '免許証の有効な現物を携帯できるまで運転を控えます',
    answer:
      'マイナ免許証だけの人がすぐに運転する必要があれば、試験場で従来の免許証の交付を受けてください。マイナ免許証に戻すには、市区町村でカードを再交付してもらい、次に試験場で免許情報を再記録します。',
    limit:
      'カードの再交付だけでは免許情報の記録は完了しません。紛失時の再記録はほかの都道府県を経由した更新と同時にはできません。',
    refs: ['traffic.95.1', 'traffic.95_2.7', 'traffic.95_2.11'],
    sources: ['licOverview', 'licLost', 'mynaLost', 'renewRoute'],
  },
  'lic-together': {
    title: '更新時期に免許証を紛失したとき',
    answer:
      '東京では、更新期間中に従来の免許証をなくしたり、破損したりした場合に、再交付と更新を一緒に申請できる場合があります。更新だけの場合と受付場所や持ち物が異なります。',
    limit:
      '住所地の警察で条件と窓口を確認してください。マイナンバーカード自体の再交付は市区町村の手続です。運転には有効な免許証などの携帯が必要です。',
    refs: ['traffic.94.2', 'traffic.101.1', 'traffic.95.1'],
    sources: ['licUpdate'],
  },
  'lic-address': {
    title: '免許の住所・氏名と本籍で手続が分かれます',
    answer:
      '変更は原則として速やかに警察に届けます。群馬県警では、従来の免許証に加えて、本籍変更なら本籍を記載した住民票の写し、氏名だけ・住所だけなら新しい氏名・住所が記載されたマイナンバーカードなどを案内しています。提出する住民票の写しは個人番号なしの原本を用意します。\n次の特例はマイナ免許証だけを持つ人が対象です。\n住所・氏名　事前に警察で規約を確認し、提供する項目を選び、署名用電子証明書を提出します。ワンストップサービスで同意した項目は、市区町村で変更を届け、新しい署名用電子証明書の発行手続をすると自動で変更されます。\n本籍　市区町村で届け出るたびに、事前連携したマイナポータルから有効な署名用電子証明書で手続します。',
    limit:
      '2枚持ちや同意していない項目の変更は、警察へ届け出ます。署名用電子証明書の期限が先に切れた場合は自動変更されません。再発行後の利用開始手続と、反映されていない変更の届出を確認してください。',
    refs: ['traffic.94.1', 'traffic.95_5.2', 'traffic.95_5.3', 'trafficRules.21_13.1'],
    sources: ['licAddress', 'mynaConsent', 'mynaReflect', 'mynaDomicile', 'licMerge'],
  },
  'lic-quit': {
    title: '自主返納の前に、免許の状態を確認',
    answer:
      '自主返納は、自分で有効な運転免許の取消しを申請する手続です。免許の停止中や、停止・取消しなどの一定の基準に該当すると申請できません。',
    limit:
      '失効と自主返納は別です。すべてを返納した後は運転できません。代理申請などの扱い、受付と必要な書類は住所地の警察で確認してください。',
    refs: ['traffic.104_4.1', 'trafficOrder.39_2_4.1', 'traffic.64.1'],
    sources: ['licReturn', 'licTokyo'],
  },
  'lic-part': {
    title: '一部だけを取り消し、運転できる種類を減らす',
    answer:
      '普通免許から原付免許への変更など、申し出られる組み合わせが法令の表で決まっています。返納後も免許が残るため、この手続では運転経歴証明書は交付されません。',
    limit:
      '取消しの申請ができることが前提です。希望する免許の条件や、複数の免許を持つ場合は窓口で確認してください。',
    refs: ['traffic.104_4.3', 'trafficOrder.39_2_3.1', 'traffic.105_2.1'],
    sources: ['licPartial'],
  },
  'lic-record': {
    title: '返納後・失効後の運転経歴証明書',
    answer:
      '自主返納で全部を取り消した人や、更新せず失効した人は、申請日前5年以内で、現在は免許を受けていないことなどを確認します。失効前の処分基準などによる除外もあります。',
    limit:
      '交通違反等による取消処分は対象外です。運転できる証明にはなりません。5年の境目は住所地の警察に失効日または取消日と申請日を伝えて確認してください。',
    refs: ['traffic.105_2.1', 'trafficOrder.39_2_6.1', 'trafficOrder.39_2_5.1'],
    sources: ['licReturn', 'licProof', 'licTokyo'],
  },
  'lic-back': {
    title: '失効後、試験の免除を受けられる期間を確認',
    answer:
      '失効した免許では運転できません。普通免許などは、失効から6か月以内なら、必要な講習や適性試験などを経て、学科・技能の試験免除を受けられる場合があります。',
    limit:
      '講習、検査、違反歴などの条件があります。期限ぎりぎりの場合は住所地の免許窓口で受験できる日を確認してください。',
    refs: ['traffic.97_2.1', 'traffic.97.1', 'traffic.105.1', 'traffic.64.1'],
    sources: ['licSix'],
  },
  'lic-provisional': {
    title: '6か月を超え1年以内なら仮免許の条件も確認',
    answer:
      '失効前に普通・準中型・中型・大型を運転できた人は、対応する仮免許の学科・技能試験が免除される場合があります。適性試験と仮免許の取得手続は必要です。',
    limit:
      '失効した本免許で運転することはできません。仮免許だけで自由に運転もできません。区分と除外事由は窓口で確認してください。',
    refs: ['traffic.97_2.1', 'trafficOrder.34_3.2', 'traffic.105.1', 'traffic.64.1'],
    sources: ['licYear'],
  },
  'lic-cause': {
    title: 'やむを得ない事情があった人の2つの期限',
    answer:
      '失効後6か月以内に試験を受けられなかった法定の事情がある場合、失効から3年以内で、かつ事情がやんでから1か月以内に受験する特例があります。海外滞在や入院などの期間を示す資料を確認してください。',
    limit: '事情の認定や経過措置、必要な資料は窓口で確認します。失効後、再取得するまで運転はできません。',
    refs: ['traffic.97_2.1', 'trafficOrder.34_3.3', 'trafficOrder.33_6_2.1', 'traffic.64.1'],
    sources: ['licBeyond'],
  },
  'lic-post': {
    title: '大阪府の更新はがきは誕生日の約40日前に発送',
    answer:
      '大阪府警察の案内では発送は誕生日の約40日前です。すでに更新期間に入っても届いていない場合は、大阪府警察の案内にある窓口へ連絡してください。',
    limit: '発送日と到着日は異なります。他の都道府県の発送時期は住所地の警察で確認してください。',
    refs: ['traffic.101.3'],
    sources: ['licPost'],
  },
} satisfies Record<string, Guidance>
export function licenceGuides(q: string) {
  const found = new Set<keyof typeof licenceAdvice>()
  if (!drivingCredential(q)) return found
  const specific = otherApplicant(q)
  if (specific) found.add(licenceSteps[specific].id)
  const ids = licenceRequests(q)
  const detail =
    serviceDesk.test(q) ||
    /どうす|方法|手続|流れ|注意点|無理|どうしたら|どうな|対処|どうや|教えて|しなきゃ|知りたい|申請したい/.test(
      q,
    )
  const old = ids.has('licfound')
  if (
    licencePin.test(q) &&
    !/マイナ|個人番号|スマホ|銀行|アプリ|カード会社|クレジット|在留カード/.test(q) &&
    /忘れ|失念|照会|わから|分から|間違|ロック|何回|解除/.test(q)
  )
    found.add('lic-pin')
  if (
    notice.test(q) &&
    /更新/.test(q) &&
    /大阪(?:府|市|の|に|で|は|、|。)/.test(q) &&
    /発送|いつ|届く|何日前|時期/.test(q) &&
    !/大阪以外|大阪府以外|大阪ではな|大阪府ではな|大阪府外|大阪から転/.test(q)
  )
    found.add('lic-post')
  if (
    licenceProof.test(q) &&
    !/有効期限|再交付|再発行|紛失|変更|身分証(?:明書)?として|本人確認|効力|使え/.test(q)
  )
    found.add('lic-record')
  if ((ids.has('licpartial') || (detail && /一部(?:取消|取り消|返納)/.test(q))) && !/特典/.test(q))
    found.add('lic-part')
  if (
    !old &&
    !found.has('lic-part') &&
    !licenceProof.test(q) &&
    !/返納特典|割引|タクシー券|支援|返納を促|強制|説得/.test(q) &&
    (ids.has('licquit') || (detail && /(?:自主|免許(?:証)?(?:の|を)?)返納/.test(q)))
  )
    found.add('lic-quit')
  if (
    ((ids.has('licaddress') && /マイナ|ワンストップ|オンライン|必要書類|2枚/.test(q)) ||
      (detail &&
        /(?:運転)?免許(?:証)?(?:を|の|は)?(?:住所変更|氏名変更|記載事項|名義変更|本籍変更)|(?:転居|引[っき]?越).{0,8}(?:運転)?免許証/.test(
          q,
        ))) &&
    !/経歴証|マイナンバーカードの住所変更/.test(q)
  )
    found.add('lic-address')
  if (mergerOnly(q)) found.add('lic-address')
  const misplaced =
    ids.has('licreissue') ||
    /(?:マイナ)?免許証(?:だけ|のみ)?(?:の|を|が|も)?(?:なくし|失くし|紛失|盗まれ|なくな|落とし|再発行|再交付|破損)|(?:紛失|失くし|なくし|落とし)た(?:運転)?免許証/.test(
      q,
    )
  if (
    misplaced &&
    !negatedLoss(q) &&
    !old &&
    !/(?:はがき|ハガキ|通知|暗証番号|更新連絡|証明書|再取得|見つか|発見)/.test(q)
  ) {
    if (
      /マイナ免許証|個人番号カード/.test(q) &&
      !/(?:従来|普通)の免許証(?:を|が)?(?:破損|紛失|なくし|失くし)/.test(q) &&
      /紛失|盗難|なくし|失くし|無くし|落とし|盗まれ|再記録|再発行|再交付/.test(q)
    )
      found.add('lic-mylost')
    else if (/更新/.test(q) && !pastDeadline.test(q)) found.add('lic-together')
    else if (detail || /紛失|盗難|なくし|落とし|失くし|無くし|盗まれ/.test(q)) found.add('lic-lost')
  }
  if (
    /マイナ免許証|2枚持ち|マイナンバー.{0,5}免許証/.test(q) &&
    /2枚持ちとは|両方(?:必要|持てる|持てますか)|一体化とは|持ち方|携帯|代用|スマホだけ|持ち歩|2枚とも必要|どちら(?:か)?を持/.test(
      q,
    ) &&
    !/更新|紛失|警察署|再交付|有効期限|見つか|経歴証/.test(q)
  )
    found.add('lic-two')
  const eligible =
    pastDeadline.test(q) &&
    !notExpired.test(q) &&
    !cardExpiry.test(q) &&
    !/罰則|罰金|欠格|違反点数|処分|仮免許?が失効|資格|経歴証|返納|抹消|免許情報を消/.test(q)
  if (eligible) {
    if (ids.has('lictemp') || /失効.{0,15}仮免(?:許)?(?:の|は|を)?(?:申請|試験|手続|必要書類|条件)/.test(q))
      found.add('lic-provisional')
    if (
      /海外(?:渡航|留学|赴任|出張|滞在|に|で)|入院|帰国|退院|やむを得な|やむをえな/.test(q) &&
      !/やむを得ない(?:理由|事情)(?:が|は)?な/.test(q)
    )
      found.add('lic-cause')
    if (
      !found.has('lic-provisional') &&
      !found.has('lic-cause') &&
      /6(?:か|カ|ヶ|箇)月以内|半年以内|免除|失効から[1-6](?:か|カ|ヶ|箇)月/.test(q) &&
      !/1[0-9](?:か|カ|ヶ|箇)月|年(?:以内|を超|経過|です|前)|[789](?:か|カ|ヶ|箇)月|二輪|原付|二種/.test(q)
    )
      found.add('lic-back')
  }
  return found
}
