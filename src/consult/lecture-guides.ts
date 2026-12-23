import { atHome, lectureContext, lectureRequests } from '../router/lecture.ts'
import type { Guidance } from './guides.ts'
export const lectureAdvice = {
  'course-overview': {
    title: '優良・一般の更新時講習を自宅などで受講できます',
    answer:
      '対象は優良運転者講習と一般運転者講習です。マイナ免許証をあらかじめ取得し、マイナポータルと連携します。講習後も窓口で更新手続をします。',
    limit:
      '初回・違反・高齢者の講習、免許の停止・仮停止中は対象外です。更新通知の講習区分を確認してください。',
    refs: ['trafficRules.38.11', 'lectureLaw.5.3'],
    sources: ['courseNpa', 'tokyoCourse'],
  },
  'course-period': {
    title: '通常の更新期間内、窓口の手続を始める前に',
    answer:
      '通常は、有効期間が満了する日の直前の誕生日の1か月前から満了日までです。期間内は原則24時間受講できます。免許の停止・仮停止中やシステムの保守中は利用できません。',
    limit:
      '期限内に窓口での更新も必要です。申請書を受け取った後の取扱い、期間前更新や個別の期限は申請先で確認してください。',
    refs: ['traffic.101.1', 'traffic.95_6.1'],
    sources: ['courseNpa', 'courseLogin', 'courseSteps'],
  },
  'course-area': {
    title: '住所地にかかわらず利用できます',
    answer:
      '警察庁は全国どの都道府県に住む人でも、優良・一般などの条件を満たせばオンラインで受講できると案内しています。',
    limit:
      '別の都道府県を経由した更新の申請には別の条件があります。窓口の場所や予約は住所地の警察で確認してください。',
    refs: ['trafficRules.38.11', 'traffic.101.1'],
    sources: ['courseNpa'],
  },
  'course-device': {
    title: 'マイナ免許証と受講する端末を準備',
    answer:
      'マイナポータル連携を済ませ、スマートフォンか、ICカードリーダーとウェブカメラを備えたパソコンを用意します。受講中は本人の顔を確認します。',
    limit:
      '通信料は本人負担です。安定したWi-Fi環境が推奨されています。端末の対応状況も利用前に確認してください。',
    refs: ['lectureLaw.5.3', 'traffic.95_2.1'],
    sources: ['courseNpa', 'courseSteps', 'courseAnswers'],
  },
  'course-link': {
    title: '前日までの準備が推奨されています',
    answer:
      '警察の窓口で署名用電子証明書を提出し、マイナポータル連携を行います。警察庁の案内では、連携から受講できるまでの目安は約1時間です。',
    limit:
      '前日という案内は準備の目安です。更新と同時に初めてマイナ免許証を取得する場合、今回のオンライン講習は利用できません。',
    refs: ['traffic.95_2.1', 'lectureLaw.5.3'],
    sources: ['courseNpa', 'tokyoCourse', 'courseSteps'],
  },
  'course-login': {
    title: '連携済みなら利用者証明用の有効期限を確認',
    answer:
      'マイナポータル連携を済ませていれば、署名用の電子証明書だけが期限切れでも、利用者証明用の電子証明書が有効な間は受講できます。',
    limit:
      '連携前や利用者証明用も失効した場合は、電子証明書の更新などを確認してください。この画面に暗証番号を入力しないでください。',
    refs: ['lectureLaw.5.3', 'traffic.95_2.1'],
    sources: ['courseNpa', 'courseLogin'],
  },
  'course-start': {
    title: 'マイナポータルの「運転免許」から開始',
    answer:
      '連携を済ませた本人がマイナポータルにログインし、「運転免許」から「オンライン講習を受講する」を選びます。',
    limit: '更新期間中に、窓口での手続より先に受講します。操作の詳細は警察の案内を確認してください。',
    refs: ['lectureLaw.5.3'],
    sources: ['courseNpa', 'courseSteps'],
  },
  'course-window': {
    title: '講習後も窓口で適性検査などが必要です',
    answer:
      '優良・一般の講習をオンラインで完了しても、免許の更新には視力の検査や写真撮影などが残ります。更新期間内に免許センターや指定の警察署などへ行きます。',
    limit:
      '窓口・予約方法・受付時間は地域で異なります。警視庁の案内では、受講当日に窓口へ行く必要はありません。',
    refs: ['traffic.101.1', 'traffic.101.5'],
    sources: ['courseNpa', 'courseAnswers'],
  },
  'course-result': {
    title: '受講結果画面で完了を確認',
    answer:
      'マイナポータルから受講結果画面に進み、本人の受講が完了したかを確認します。神奈川県警察は、受講後15分以上経ってから更新手続をするよう案内しています。',
    limit:
      '反映時間は申請先の案内を確認してください。結果が表示されない場合は、更新期限を待たずに窓口に相談してください。',
    refs: ['lectureLaw.5.3', 'traffic.101.5'],
    sources: ['courseAnswers', 'courseSteps'],
  },
  'course-pause': {
    title: '更新期間内であれば途中から再開できます',
    answer:
      '講習は一時中断でき、更新期間中なら別の日に再開することもできます。中断の履歴が保存されている箇所を確認して続けてください。',
    limit:
      '障害で視聴できない場合は時間を置いて試し、期限が近い場合は会場での受講を含め窓口に相談してください。',
    refs: ['lectureLaw.5.3', 'traffic.101.1'],
    sources: ['courseNpa', 'courseAnswers'],
  },
  'course-move': {
    title: '受講完了後の転居だけなら受け直しは不要です',
    answer:
      '警察庁は、オンライン講習を完了してから別の都道府県に引っ越した場合、再受講の必要はないと案内しています。新しい住所地の窓口で更新手続をしてください。',
    limit: '受講結果で完了を確認した場合の案内です。免許の住所変更と住民票の届出はそれぞれ確認してください。',
    refs: ['traffic.101.1', 'lectureLaw.5.3'],
    sources: ['courseNpa'],
  },
  'course-payment': {
    title: '東京では窓口で更新するときに支払います',
    answer:
      '警視庁の案内では、オンライン講習の手数料は更新手続のために来庁した際に支払います。講習料と更新手数料は別に決まります。',
    limit:
      '支払手段やほかの地域での取扱いは申請先で確認してください。オンラインで支払うよう促す不審な連絡には応じないでください。',
    refs: ['traffic.112.1', 'trafficOrder.43.1'],
    sources: ['courseAnswers', 'tokyoFee'],
  },
  'course-privacy': {
    title: '顔画像で本人の受講を確認します',
    answer:
      '神奈川県警察の案内では、受講中に顔画像を自動で撮影し、更新事務に必要な期間が過ぎると自動で消去します。警視庁は個人番号を収集・保管しないと説明しています。',
    limit:
      '具体的な保存期間や個別の取扱いは実施機関で確認してください。この相談に個人番号・顔写真を送る必要はありません。',
    refs: ['lectureLaw.5.3'],
    sources: ['courseSteps', 'courseAnswers'],
  },
} satisfies Record<string, Guidance>

export function lectureGuides(q: string) {
  const result = new Set<keyof typeof lectureAdvice>()
  if (!lectureContext(q)) return result
  const add = (id: keyof typeof lectureAdvice) => result.add(id)
  const on = atHome.test(q)
  if (!on && !/講習|受講/.test(q)) return result
  const selected = lectureRequests(q)
  const course = /講習|受講/.test(q)
  if (
    !course &&
    on &&
    /更新|書き換え/.test(q) &&
    !selected.size &&
    /でき|出来|済ま|すませ|完了|完結|しなくても|行かず|更新(?:可能|は可能)/.test(q)
  )
    add('course-window')
  if (!course && !/更新.{0,7}オンラインで受け|オンライン.{0,12}受け/.test(q)) return result
  if (on) {
    if (/(?:電子証明|署名用|利用者証明|証明書.{0,3}失効)/.test(q)) add('course-login')
    if (
      /何日前|いつまで.{0,8}(?:作|準備|取得)|連携(?:から|後|の仕方|の方法|してから)|連携.{0,5}(?:時間|必要|いつ)|初めて(?:の|一体化|マイナ免許証)/.test(
        q,
      )
    )
      add('course-link')
    if (
      !result.has('course-login') &&
      !result.has('course-link') &&
      /時期|何時(?!間)|時間帯|いつ(?:まで|から|でも|です|受|[?。]|$)|受講期間|更新期間中なら|夜[中間にで]|早朝|深夜|休日|土日|24時間|受講(?:の)?期限|メンテナンス/.test(
        q,
      ) &&
      !/支払|いつ払|手数料を|受講結果|保管/.test(q)
    )
      add('course-period')
    if (
      /受講(?:者)?(?:の)?(?:顔|写真)|撮影|写真は撮|個人情報|顔画像|顔写真|マイナンバー(?:は|を|が)|保存期間|収集|保管|マスク/.test(
        q,
      ) &&
      !/視力検査|適性検査|写真撮影のため|持参|証明写真|背景|縦[0-9]|更新用の写真/.test(q)
    )
      add('course-privacy')
    if (
      /必要なもの|何が(?:要|必要)|準備(?:する|が|すれ|物)|何を用意|カメラ|リーダー?|端末|パソコン|通信料|Wi-?Fi|スマホ(?:だけ|は必要|でも|が必要)/i.test(
        q,
      ) &&
      !result.has('course-link')
    )
      add('course-device')
    if (
      /どこ(?:から|で)|開始する画面|アクセス|入口|ログイン|始め方|開始方法|受講方法|どのように|どうやって|やり方|どのサイト|手順/.test(
        q,
      ) &&
      !/払|支払|受講結果|受講履歴|システム障害|繋がら|接続でき|アクセスできな|窓口|会場|予約/.test(q)
    )
      add('course-start')
    if (
      /住所地|居住地|どこに住|住んでい|都道府県|県外|どの県|全国|居住する県|他県|県内|住所に関係/.test(q) &&
      !/転居|引越|引っ越|住所変更|住所が変|手続(?:する|きする)場所/.test(q)
    )
      add('course-area')
    if (
      /窓口|来庁|出向|(?:センター|警察署|試験場|会場)(?:等|など)?(?:に|へ|も|まで)?(?:行|出向|いく|は必要)|行か|受講当日|同じ日|その日|当日中|視力検査|適性検査|完結|更新も?完了|更新(?:は|が)?(?:完了|終わ|済|できる)|これだけ|受講だけ|講習だけ|写真撮影のため/.test(
        q,
      ) &&
      !/支払|いつ払|どこで払|(?:窓口|会場)とオンライン/.test(q)
    )
      add('course-window')
    if (
      /手数料|講習料|受講料|費用/.test(q) &&
      /支払|いつ払|どこで払|払い方|決済|納める/.test(q) &&
      !/北海道|(?:京都|大阪)府|[一-龠]{2,3}県(?!警察の案内)/.test(q)
    )
      add('course-payment')
  }
  if (
    (on || /中断|再開|動画|受講結果|受講履歴|視聴|接続/.test(q)) &&
    /受講結果|受講履歴|完了したか|反映|確認画面|完了の?確認/.test(q)
  )
    add('course-result')
  if (/中断|接続が切|再開|システム障害|視聴できな|アクセスできな|途中で止/.test(q)) add('course-pause')
  if (
    on &&
    /転居|引っ?越|住所(?:の)?(?:が|を|は)?(?:変|か[わえ])/.test(q) &&
    /講習後|受講後|(?:受け|し|終え)た後|再受講|受け直|再度|もう一度|受けなお/.test(q)
  )
    add('course-move')
  if (
    on &&
    !result.size &&
    !selected.size &&
    /(?:講習|受講)(?:って|とは|について|を教えて|の概要|の対象|を利用したい|を受けたい|の流れ|は可能|[?。]|$)|(?:誰|だれ|どんな人|対象者)|オンライン(?:で|でも)?(?:可能|受講|できる)|オンラインの仕組み/.test(
      q,
    ) &&
    !/取消|特例更新|再交付|手数料|予約|変更したい|違反者講習/.test(q)
  )
    add('course-overview')
  return result
}
