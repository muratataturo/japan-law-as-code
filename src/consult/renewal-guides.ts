import { advanceRoute, cardExpiry, licenceContext, notExpired, pastDeadline } from '../router/renewal.ts'
import { licenceSteps, renewalStep } from './licence-steps.ts'
import type { Guidance } from './guides.ts'
export const renewalAdvice = {
  'renew-expired': {
    title: '免許の期限を過ぎたら、まず運転を控えてください',
    answer:
      '更新を受けずに運転免許の有効期間が満了すると失効し、運転できません。失効後は再取得の手続になります。期限と経過期間、やむを得ない事情の有無を整理して、住所地の免許センターに相談してください。',
    limit:
      '記載日が休日などに当たると末日が変わる場合があります。更新手続中の特例や、再取得での試験免除は別に確認が必要です。',
    refs: ['traffic.105.1', 'traffic.64.1', 'traffic.95_6.3'],
    sources: ['renewExpired', 'renewOffice'],
  },
  'renew-card': {
    title: 'マイナンバーカードと運転免許は期限が別です',
    answer:
      'カード自体や署名用電子証明書の期限が来ても、それだけで記録された運転免許が失効することはありません。免許の期限も別に確認してください。',
    limit:
      '失効したカードではマイナ免許証の更新手続ができないため、先にカードを更新します。電子証明書の期限切れは住所変更のワンストップサービス等に影響します。',
    refs: ['traffic.95_6.1', 'traffic.105.1'],
    sources: ['renewMyna'],
  },
  'renew-notice': {
    title: '更新のはがきが届かない・なくしたとき',
    answer:
      'まず免許の有効期限を確認し、通知がなくても期限前に住所地の警察へ相談してください。東京都の試験場では、経由更新を除き、はがきがなくても手続できます。',
    limit:
      '予約方法や経由更新の扱いは申請先に確認してください。住所が変わった場合は免許情報の記載事項も確認しましょう。',
    refs: ['traffic.101.3', 'traffic.101_2_2.1'],
    sources: ['renewTokyo', 'renewOffice'],
  },
  'renew-early-docs': {
    title: '期間前に更新する事情を証明するもの',
    answer:
      '東京都では、海外旅行ならパスポートなど、入院なら診断書など、通常の更新期間中に手続できないと分かる資料を用意します。従来の免許証とマイナ免許証を両方持っている場合は両方を持参します。',
    limit: '必要書類や受付条件は住所地の警察に確認してください。事由の認定や窓口の予約はここではできません。',
    refs: ['traffic.101_2.1', 'trafficOrder.37_5.1'],
    sources: ['renewOverseas', 'renewOffice'],
  },
  'renew-picture': {
    title: '申請用写真の要否を窓口ごとに確認',
    answer:
      '都道府県の規則により、写真を持参せずに済む窓口もあります。申請用は原則として申請前6か月以内、縦3cm・横2.4cm、胸から上の正面、無背景、無帽の写真です。',
    limit:
      '宗教上・医療上の理由で頭部を覆う場合は例外があります。免許証に自分の写真を使いたいときの条件も申請先に確認してください。',
    refs: ['trafficRules.29.3'],
    sources: ['renewJapan', 'renewOffice'],
  },
  'renew-papers': {
    title: '免許更新の主な持ち物と提出書類',
    answer:
      '現在の免許証等、更新通知、必要に応じて申請用写真や高齢者講習の終了証明書などを用意します。窓口では更新申請書と病気の症状などに関する質問票を提出します。',
    limit:
      '経由申請では更新連絡書、免許証等（2枚持ちは両方）、申請用写真、手数料、該当する講習・検査の終了証明書等を用意します。住所変更や在留資格の確認、予約については申請先で確認してください。',
    refs: ['traffic.101.1', 'trafficRules.29.1', 'trafficRules.29.2', 'trafficRules.29.3'],
    sources: ['renewJapan', 'renewTokyo', 'renewOffice', 'renewRoute'],
  },
  'renew-place': {
    title: '免許の更新窓口・予約・受付時間の調べ方',
    answer:
      '通常は住所地を管轄する公安委員会で更新します。更新通知の運転者区分を確認し、下の警察庁の一覧から住所地の警察を開き、免許更新の案内で利用できる試験場や警察署を確認してください。',
    limit:
      '都道府県や講習区分によって受付場所・曜日・予約の要否が異なります。予約枠や当日の開庁状況はここでは確認できません。',
    refs: ['traffic.101.1', 'traffic.101.3'],
    sources: ['renewOffice', 'renewJapan'],
  },
  'renew-basics': {
    title: '運転免許の更新で確認すること',
    answer:
      '通常の更新期間は、有効期限直前の誕生日の1か月前から、有効期間が満了する日までです。更新通知などで期間・講習区分・窓口を確認し、期間内に適性検査を受けます。',
    limit:
      '経由申請や期間前更新などでは条件が異なります。「更新できる日付」「高齢者講習の条件」「更新の持ち物」のように聞くと詳しく確認できます。',
    refs: ['traffic.101.1', 'traffic.101.3', 'traffic.95_6.1'],
    sources: ['renewJapan', 'renewRoute', 'renewOffice'],
  },
} satisfies Record<string, Guidance>
export function renewalGuides(q: string) {
  const found = new Set<keyof typeof renewalAdvice>()
  const step = renewalStep(q)
  if (step) found.add(licenceSteps[step].id)
  if (!licenceContext(q)) return found
  if (cardExpiry.test(q) && /マイナ免許証|免許(?:証)?(?:と|も|の記録|情報)|免許更新の違い|一体化/.test(q)) {
    found.add('renew-card')
    return found
  }
  if (pastDeadline.test(q) && !notExpired.test(q)) {
    if (
      !/罰金|罰則|欠格|失効させ|返納|違反点数/.test(q) &&
      !(
        /点数|減点/.test(q) &&
        /失効していた|失効していました/.test(q) &&
        !/再取得|期限切れでも|更新の|更新は|運転しても/.test(q)
      )
    )
      found.add('renew-expired')
    return found
  }
  if (notExpired.test(q) && /切れそう|経過しそう|更新方法|もうすぐ|更新を忘れない/.test(q))
    found.add('renew-basics')
  if (!/更新|書換|書き換/.test(q)) return found
  const early = advanceRoute.test(q)
  if (
    /はがき|ハガキ|葉書|通知書|更新連絡|更新通知/.test(q) &&
    /届(?:かな|いてな|きません)|来(?:な|てな|ません)|こな|ない|紛失|なくし|無くし|忘れ|無し|なし|なくても|捨て|なくな/.test(
      q,
    )
  )
    found.add('renew-notice')
  if (/写真|顔画像/.test(q)) found.add('renew-picture')
  if (early && /証明|必要書類|書類|持ち物|何が必要|用意|パスポート|診断書/.test(q))
    found.add('renew-early-docs')
  else if (
    /必要(?:な)?(?:もの|物|書類)|持ち物|何を持|何を用意|何を準備|用意するもの|書類|持参するもの|持っていくもの|持って行くもの|何が要る/.test(
      q,
    )
  )
    found.add('renew-papers')
  if (
    /(?:更新|手続)(?:手続き?)?(?:を|の|は|できる)?(?:どこ|どちら|場所|窓口|警察署|予約|受付|会場)|どこで.{0,10}更新|どこへ行|何時(?:から|まで)|受付時間|予約(?:制|方法|が必要|がいる|は必要|なし|したい|は\?|は$)|警察署でも|最寄りの警察署|日曜日(?:も|に|は)|土日(?:も|に|は)/.test(
      q,
    )
  )
    found.add('renew-place')
  if (
    !found.size &&
    /^(?:(?:自動車|普通|マイナ|車の)?(?:運転)?免許(?:証)?(?:を|の)?)?(?:更新(?:の?(?:手続き?(?:の方法)?|方法|やり方|仕方|流れ|について))?|更新したい|更新するには|更新はどうする)(?:を?教えて(?:ほしい|ください)?|を知りたい|です)?[?。!]*$/.test(
      q,
    )
  )
    found.add('renew-basics')
  return found
}
