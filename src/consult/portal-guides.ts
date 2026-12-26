import type { Guidance } from './guides.ts'
import type { Clarification } from './clarify.ts'

// A dated observation is separate from the legal snapshot. Keeping the
// date and action in the answer also keeps them in exported guide records.
export const portalDate = '2026年12月25日'
export const transferUpdate =
  portalDate +
  'のデジタル庁発表では、マイナポータルの引越しの各種申請は停止中です。期限が近い場合は、手続先の市区町村へ早めに連絡してください。'
export const licenceUpdate =
  portalDate +
  'のデジタル庁発表では、運転免許の本籍変更のオンライン手続は停止中です。急ぐ場合は住所地の警察に手続方法を確認してください。'
const childLimit =
  '再開状況と申請先を自治体の最新の案内で確認してください。停止のお知らせだけで申請日や支給開始月を決めたり、期限が延びたと判断したりはできません。'
const childRefs = ['childPay.8.2', 'childPay.8.3']
const common = '2026年12月25日のデジタル庁発表では、マイナポータルの「手続き・電子申請」は停止中です。'
const current = 'これは発表時点の情報です。利用する前に、公式の再開案内と手続先の受付状況を確認してください。'
const cityAnswers = {
  'setagaya-application': {
    title: '世田谷区の児童手当は、電子申請の稼働状況を確認してください',
    answer:
      '世田谷区は2026年12月22日時点でマイナポータルでの電子申請を停止し、急ぎの申請には各総合支所の子ども家庭支援課か子ども家庭課の窓口を案内しています。12月23日の更新で、窓口に行くのが難しければ区の問い合わせ先に連絡するよう追記されました。',
    limit: childLimit,
    refs: childRefs,
    sources: ['setagayaChild'],
  },
  'bunkyo-application': {
    title: '文京区の児童手当は、窓口か郵送で',
    answer:
      '文京区は2026年12月24日時点でマイナポータルから申請できないと案内しています。急ぎの場合は窓口か郵送を利用してください。\n郵送の受付日は、請求書がこども若者支援課児童給付係に届いた日です。投函日や消印と取り違えないようにしてください。',
    limit: childLimit,
    refs: childRefs,
    sources: ['bunkyoChild'],
  },
  'shizuoka-application': {
    title: '静岡市の児童手当は、申請した日時を確認してください',
    answer:
      '静岡市は2026年12月25日の案内で、12月18日17時15分以降の電子申請について、受付確認メールを受け取った人にも各区の子育て支援課への問い合わせを求めています。\n市でデータを確認できていない場合があります。急ぐ場合は紙の申請書を窓口に提出するか、各区の子育て支援課へ連絡してください。',
    limit: childLimit,
    refs: childRefs,
    sources: ['shizuokaChild'],
  },
} satisfies Record<string, Guidance>
function interrupted(service: string): Guidance {
  return {
    title: service + 'の受付状況',
    answer:
      portalDate +
      'のデジタル庁発表では、' +
      service +
      'は停止対象です。' +
      '\n手続を急ぐ場合や、申請済みの内容を確認できない場合は、申請先へ連絡してください。利用できる代替手段と期限を確認します。',
    limit: current + 'この発表だけで個々の申請の受理や期限の延長は判断できません。',
    refs: [],
    sources: ['digitalStatus'],
  }
}
const services = {
  'portal-passport': interrupted('マイナポータルでのパスポートの各種申請と顔写真作成機能'),
  'portal-pension': interrupted('マイナポータルでの年金の各種申請'),
  'portal-work': interrupted('マイナポータルでのハローワークの離職票交付'),
  'portal-founding': interrupted('法人設立ワンストップサービスでの各種申請・照会'),
  'portal-koseki': interrupted('マイナポータルでの戸籍電子証明書の利用'),
  'portal-account': {
    ...interrupted('マイナポータルでの公金受取口座の登録・変更'),
    answer:
      portalDate +
      'のデジタル庁発表では、マイナポータルでの公金受取口座の登録・変更は停止対象です。\nデジタル庁は今回の事案について、公金受取口座への影響はないと説明しています。給付ごとの支払状況や手続方法は各給付の窓口に確認してください。',
    sources: ['digitalStatus', 'digitalStatusFaq'],
  },
} satisfies Record<string, Guidance>
export const portalAdvice = {
  ...services,
  ...cityAnswers,
  'child-portal': {
    title: '児童手当の電子申請は、提出先に受付状況を確認してください',
    answer:
      common +
      '急ぎの場合や申請済みの場合は、提出先の児童手当窓口へ連絡してください。\n窓口・郵送などの受付方法や、申請済みのデータを確認できるかは自治体によって異なります。',
    limit: childLimit,
    refs: childRefs,
    sources: ['digitalStatus'],
  },
  'portal-status': {
    title: 'マイナポータルの停止対象と、急ぐ場合の手続',
    answer:
      common +
      '引越し、パスポート、年金の各種申請、運転免許の本籍変更、公金受取口座の登録・変更、離職票交付、法人設立ワンストップサービスの各種申請・照会なども対象です。\n急ぐ場合や申請内容を確認できない場合は申請先に連絡し、窓口や郵送など利用できる方法を確認してください。健康保険証や医療費など、自分の情報の確認は利用可能とされています。',
    limit: current + '復旧予定や個々の申請の受理、法定期限の延長は確定できません。',
    refs: [],
    sources: ['digitalStatus', 'digitalStatusFaq'],
  },
  'portal-expense': {
    title: '医療費控除では、XMLを添付したかを確認します',
    answer:
      'マイナポータル連携で取得した医療費通知情報の原本はXMLです。e-Taxでそのデータを申告書に添付して送信すれば、含まれる分の領収書は保存を省けます。\n画面やPDFを印刷・ダウンロードしただけでは原本の添付になりません。これを参考に明細書を作る場合、該当分の領収書は確定申告期限等から原則5年間保存します。',
    limit:
      '通知にない対象費用は、領収書を基に明細書の「2」に記入します。実際の支払額との違いや二重計上に注意してください。情報が表示されても、申告書を送信したことにはなりません。',
    refs: ['income.120.4', 'income.120.5', 'incomeRules.47_2.12', 'incomeRules.47_2.13'],
    sources: ['medicalFile', 'medicalNotice'],
  },
  'etax-receipt': {
    title: 'e-Taxの送信結果は受信通知で確認できます',
    answer:
      'e-Taxにログインし、メッセージボックスで該当する申告の「受信通知」にエラーがないか確認してください。\n送信直後の「即時通知」は再表示できません。保存や印刷をしたものを確認します。即時通知の時点でエラーがあれば、受信通知は届きません。',
    limit:
      'エラーがあれば内容を確認し、訂正して再送信するか書面で提出します。正常に送信できたことと、控除の適用や還付の確定は別です。この画面では送信や受信を確認できません。受付番号や利用者識別番号の入力は不要です。',
    refs: [],
    sources: ['eTaxReceipt', 'eTaxError'],
  },
  'portal-info': {
    title: '医療費など、自分の情報を確認する場合',
    answer:
      '2026年12月25日のデジタル庁発表では、マイナポータルで健康保険証や医療費などの自分の情報は確認できます。\n申請済みの内容確認は別の機能です。表示されず期限が迫っているときは、申請先の窓口へ確認してください。',
    limit: current + 'このサイトから個別の医療費や申請履歴を照会することはできません。',
    refs: [],
    sources: ['digitalStatus'],
  },
  'portal-insurance': {
    title: 'マイナ保険証の利用と電子申請を区別します',
    answer:
      portalDate +
      'のデジタル庁の案内では、マイナ保険証は引き続き利用できます。\nマイナポータルの一部の申請が停止したことと、医療機関で保険資格を確認することを分けて案内しています。',
    limit: current + '加入資格、登録やカードの状態は別に確認してください。',
    refs: [],
    sources: ['digitalStatusFaq', 'digitalStatus'],
  },
  'portal-contact': {
    title: '不審な連絡のリンクは使わず、公式の案内を確認してください',
    answer:
      'デジタル庁は2026年12月25日に一部の申請データの漏えいの可能性と、不審な連絡への注意を公表しました。身に覚えのないメールやSMSのリンクや添付を開かず、パスワードやカード情報を伝えないでください。\n対象者への連絡や問い合わせ窓口は、連絡文にあるリンクを使わず、デジタル庁の公式サイトから確認してください。',
    limit:
      'この画面では個人の被害やメールの真偽を判定できません。氏名、マイナンバー、受付番号、認証情報は入力しないでください。',
    refs: [],
    sources: ['digitalStatus', 'digitalStatusFaq'],
  },
} satisfies Record<string, Guidance>
export type PortalKey = keyof typeof portalAdvice
export const portalGuides = (Object.keys(portalAdvice) as PortalKey[]).map((id) => ({
  ...portalAdvice[id],
  id,
  portal: true as const,
}))

const child = /児童手当|こども手当|子ども手当/
const submission =
  /マイナポータル|ぴったりサービス|オンライン(?:で|申請|手続|から|は|が|の|[?。]|$)|電子(?:申請|手続|届出)|ネット(?:で|申請|手続)|受付確認メール|申請サイト|申請機能|受付メール/
const skip =
  /(?:ネット|電子申請|マイナポータル|オンライン)(?:申請)?(?:ではな|じゃな|を使わ|は使わ|不要)|児童扶養手当|特別児童|児童育成|電子申請.{0,3}(?:無関係|不要|の話では|ではなく|を除|いらない)|(?:マイナポータル|オンライン).{0,3}(?:関係な|ではな[くい]|じゃな[くい]|除いて)|児童手当(?:以外|は不要|は無関係|を除|ではな)|記事|英訳|翻訳|研修資料/
const otherChannel =
  /引っ?越|転出届|転入届|転居届|免許|パスポート|所得税|確定申告|e-Tax|eLTAX|障害年金|医療費控除|住宅ローン/i
const cityName = /静岡市|文京区|世田谷区?/
const local =
  /市区町村|自治体|窓口|役所|[一-龠々ヶぁ-んァ-ヶ]{1,10}(?:市|区|町|村|県)(?:は|が|の|へ|で|に|から|です|なら|[、。?]|$)/
type LocationKey = keyof typeof cityAnswers
const city = [
  ['文京区', 'bunkyo-application'],
  ['静岡市', 'shizuoka-application'],
  ['世田谷', 'setagaya-application'],
] as const

function childContext(q: string) {
  if (!child.test(q) || !submission.test(q)) return
  const parts = q.split(/[。?!;？！；]+/).filter(Boolean)
  for (const [i, p] of parts.entries()) {
    if (!child.test(p) || skip.test(p)) continue
    const prev = parts[i - 1] ?? '',
      next = parts[i + 1] ?? ''
    const nearby = submission.test(p)
      ? p
      : /^(?:申請|提出|ネット|マイナ|電子|オンライン|ぴったり|受付|すでに|もう)/.test(next) &&
          submission.test(next)
        ? next
        : submission.test(prev) && !otherChannel.test(prev) && /^(?:児童手当|子ども手当|こども手当)/.test(p)
          ? prev
          : ''
    if (!nearby || skip.test(nearby)) continue
    if (
      nearby !== p &&
      (otherChannel.test(nearby) || /医療費|保険証|年金|離職票|公金受取口座|戸籍|法人設立/.test(nearby))
    )
      continue
    if (
      otherChannel.test(nearby) &&
      !/(?:児童手当|こども手当|子ども手当).{0,11}(?:ネット|マイナポータル|電子申請|オンライン(?!講習))|(?:マイナポータル|電子申請|オンライン).{0,5}児童手当/.test(
        nearby,
      )
    )
      continue
    const context = [
      cityName.test(prev) && /(?:です|在住|住んで|引っ?越|申請先|転入|転出)/.test(prev) ? prev : '',
      p,
      nearby,
      /^(?:(?:住まい|申請先|提出先|住所)(?:は|が)?|私は)?(?:文京区|静岡市(?:(?:駿河|清水|葵)区)?|世田谷区?)(?:在住|に住んで|です|になります|に提出|に申請|$)/.test(
        next,
      )
        ? next
        : '',
    ].join('。')
    const cities = city.filter(([place]) => context.includes(place))
    const ambiguous =
      cities.length !== 1 ||
      /(?:世田谷区?|文京区|静岡市)(?:以外|ではな|から転出|から引っ?越|を除|から.{0,10}(?:市|区|町|村)へ)|ほかの自治体|他の自治体|以前住んで/.test(
        context,
      )
    const chosen: LocationKey | undefined = ambiguous ? undefined : cities[0][1]
    if (chosen) return chosen
    if (
      cities.length ||
      local.test(context) ||
      /共通の注意|全国|それ以外|申請先未定|わからない|対象地域外/.test(q)
    )
      return 'child-portal'
    return 'choose'
  }
}

const filing = /引っ?越|転出届|転入届|転居届|免許.{0,10}本籍|本籍.{0,10}免許/
const enabled =
  /(?:医療費|健康保険証|自分の情報).{0,15}(?:見られ|見れ|表示|確認|閲覧|見たい|照会|見え|見つから|出てこな)|(?:確認|見たい|閲覧).{0,6}(?:医療費|健康保険証|自分の情報)/
const status =
  /停止|止ま|いつから使|再開|障害(?!年金|者|基礎|厚生)|使えな|使えま|利用できな|稼働|メンテナンス|サービス.{0,6}(?:復旧|使え)|申請.{0,10}(?:状況|できな|使えな|見られな|表示されな|確認できな)/
const specialService = /手続き?・電子申請|申請済み|申請状況|申請.{0,8}(?:内容|照会|結果).*確認|申請データが見/
const requests: [RegExp, keyof typeof services][] = [
  [/パスポート|旅券/, 'portal-passport'],
  [/年金(?!額|生活|控除|定期便|見込|特別徴収|記録|収入)/, 'portal-pension'],
  [/離職票/, 'portal-work'],
  [/法人設立(?:等)?ワンストップ/, 'portal-founding'],
  [/戸籍電子証明書/, 'portal-koseki'],
  [/公金受取口座/, 'portal-account'],
]
const channel = /マイナポータル|ぴったりサービス|法人設立(?:等)?ワンストップ|デジタル庁/
const taxContext = /e-?tax|イータックス|確定申告|所得税の電子申告/i
const sent =
  /送信(?:が|は)?(?:し|で|済|後|結果|され|の確認|完了|エラー|に失敗|したか)|受信通知|即時通知|届いた|受理され|受付(?:状況|結果|番号|完了)|申告(?:が|は|書は|書が)?(?:届い|受け付け|できてい|できたか|済んで)/
const claimDetails =
  /医療費(?:の)?(?:お知らせ|通知|情報)|xml|pdf|印刷|取り込|連携|自動入力|領収書|添付|ダウンロード|原本|使って|利用して/i
const rejected = /無関係|ではな[くい]|じゃな[くい]|を除|除いて|いらない|不要な|英訳|翻訳|開発環境|研修資料/

export function portalRequest(q: string) {
  const guides = new Set<PortalKey>()
  if (q.length > 300 || (!channel.test(q) && !child.test(q) && !taxContext.test(q))) return guides
  const where = childContext(q)
  // Retain the other goal even if Ask is already collecting inputs for it.
  if (where === 'choose') {
    if (/期限|開始月|何月分|いつから(?:支給|受給|もら)|金額|いくら|年収|税金/.test(q))
      guides.add('child-portal')
  } else if (where) {
    const compare =
      where === 'child-portal' &&
      /比べ|比較|両方|それぞれ|各自治体|それぞれの受付/.test(q) &&
      !/以外|転出|引っ?越|除いて|ではな/.test(q)
    const offices = compare ? city.filter(([place]) => q.includes(place)) : []
    if (offices.length > 1) for (const [, id] of offices) guides.add(id)
    else guides.add(where)
  }
  const lines = q.split(/[。?!;？！；]+/).filter(Boolean)
  for (const [index, line] of lines.entries()) {
    const previous = lines[index - 1] ?? ''
    if (rejected.test(line)) continue
    if (
      taxContext.test(line) &&
      sent.test(line) &&
      !/e-?ltax|郵送|書面|紙で|源泉徴収票を送信|住民税の申告/i.test(line) &&
      /e-?tax|電子申告|オンライン|ネット|マイナポータル|受信通知|即時通知/i.test(line)
    )
      guides.add('etax-receipt')
    const medical =
      /医療費/.test(previous) &&
      /マイナポータル/.test(previous + line) &&
      !rejected.test(previous) &&
      /医療費|自費|追加|記載|添付|xml|pdf|印刷|保存|領収書/i.test(line)
        ? previous + '。' + line
        : line
    if (
      /マイナポータル/.test(medical) &&
      /医療費/.test(medical) &&
      (claimDetails.test(medical) || /自費|追加|記載|反映|記入|書き方/.test(medical)) &&
      /控除|申告|e-?tax|xml|pdf|添付|領収書|原本|保存|印刷/i.test(medical) &&
      !/公的年金等控除|年末調整|生命保険料控除|住宅ローン/.test(medical)
    )
      guides.add('portal-expense')
    const another =
      channel.test(previous) &&
      !rejected.test(previous) &&
      /^(?:また|あと|それと|または)?(?:年金|パスポート|旅券|離職票|公金受取口座|戸籍電子証明書)/.test(line) &&
      /も|停止|止ま|影響|どうなる/.test(line) &&
      !/窓口|郵送|別の/.test(line)
    if (!channel.test(line) && !another) continue
    if (/不審|なりすまし|フィッシング|を名乗|漏[え洩]|流出|詐欺|怪しい/.test(line))
      guides.add('portal-contact')
    if (
      /マイナ保険証/.test(line) &&
      !/登録|紛失|再発行|暗証番号|解除/.test(line) &&
      /使え|引き続き|利用|影響|大丈夫/.test(line)
    )
      guides.add('portal-insurance')
    const info = enabled.test(line) && !/控除|年末調整|レセプト|添付|カードの再発行/.test(line)
    if (info) guides.add('portal-info')
    const subjects = requests.filter(
      ([pattern, id]) =>
        pattern.test(line) &&
        (id !== 'portal-pension' ||
          /年金(?:の|を|に関する|について)?(?:各種)?(?:申請|手続|電子申請|手続き|届け?出)|年金が申請|年金のオンライン|年金と.{0,9}申請|申請.{0,6}年金/.test(
            line,
          )) &&
        (id === 'portal-founding' ||
          status.test(line) ||
          /申請|手続|申し込|申込|交付|照会|届か|受け取れ|発行|登録|変更|顔写真|利用|影響|どうなる/.test(
            line,
          )),
    )
    if (subjects.length) {
      for (const [, id] of subjects) guides.add(id)
      continue
    }
    if (
      /マイナ保険証|公的年金等控除|控除証明|e-?tax|オンライン講習|医療費控除|確定申告|免許の更新|マイナンバーカードの更新|年金(?:記録|額|の見込)/i.test(
        line,
      )
    )
      continue
    if ((where && child.test(line)) || filing.test(line)) continue
    if (specialService.test(line) || (status.test(line) && !info)) guides.add('portal-status')
  }
  return guides
}

export function portalQuestion(q: string): Clarification | undefined {
  if (childContext(q) !== 'choose') return
  return {
    subject: 'child-office',
    prompt: '児童手当の電子申請は、どこに提出しますか？',
    detail: '郵送の受付日や、申請済みの確認方法は自治体により異なります。住所や受付番号の入力は不要です。',
    options: [
      { label: '文京区', hint: '窓口・郵送と受付日', question: '文京区の児童手当の電子申請と郵送は？' },
      {
        label: '静岡市',
        hint: '電子申請済みの方と確認先',
        question: '静岡市で児童手当を電子申請するときの注意点は？',
      },
      { label: '世田谷区', hint: '急ぎの申請と窓口', question: '世田谷区で児童手当を電子申請したい' },
      {
        label: 'それ以外・まだ分からない',
        hint: '共通の注意と提出先への確認',
        question: '児童手当の電子申請について共通の注意点を知りたい',
      },
    ],
  }
}
