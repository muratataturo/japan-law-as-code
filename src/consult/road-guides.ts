import { onlyMotorLamps } from '../router/lighting.ts'
import { ticketRequests } from '../router/ticket.ts'
import { noBicycle, trafficAnswers } from '../router/traffic-inquiry.ts'
import { trafficAdvice } from './traffic-guides.ts'
import { firstActions, reportText } from '../rules/incident.ts'
import {
  incidentStatement,
  incidentInformation,
  certificateQuery,
  incidentNonQuestion,
} from '../router/incident.ts'
import { afterTransport } from './immediate.ts'
import { walkConduct, textOnlyRoadGuides } from '../router/road-scenes.ts'
import { signAdvice, signAnswers } from './named-subjects.ts'
import { outsideCyclePassing, unrelatedRoadUse, pushingRule } from '../router/road-duties.ts'
import { ticketProcess } from './road-views.ts'
import { fixtureCrash } from '../router/incident.ts'
import { adjustMynaAdvice, mynaAdvice } from './myna-guides.ts'
import { lectureGuides, lectureAdvice } from './lecture-guides.ts'
import { lectureContext, transferOnly, certificateOnly } from '../router/lecture.ts'
import { licenceAdvice, licenceGuides } from './licence-guides.ts'
import { renewalAdvice, renewalGuides } from './renewal-guides.ts'
import type { Guidance } from './guides.ts'
import { roadServiceAnswers, roadServices } from './road-services.ts'
import { mobilityGuides } from './mobility-guides.ts'
import { definingBicycles, mobilityAnswers, separateMotor } from '../router/mobility.ts'
import { phoneRequest } from '../router/phone-fine.ts'
import { offenceRequests } from '../router/offences.ts'
import { spacingGuides, spacingInformation } from './spacing-guides.ts'
import { passingGuides, passingInformation } from './passing-guides.ts'
import { movementGuides, signalInformation } from './manoeuvre-guides.ts'
import { manoeuvreRequests } from '../router/manoeuvres.ts'
import { cyclePractice } from './cycle-practice.ts'
import { practiceAnswers } from '../router/cycle-practice.ts'
import { bicycleGuides } from './bicycle-guides.ts'
import { humanSide } from '../router/traffic-explanation.ts'
import { trafficBackground, trafficExplanations } from './traffic-explanations.ts'
import { roadScope } from './plan/road-context.ts'

// Keep a short answer separate from a finding that a particular user broke
// the law. Full article references are resolved from the dated local text.
export const roadAdvice = {
  ...trafficAdvice,
  ...signAdvice,
  ...mynaAdvice,
  ...lectureAdvice,
  ...licenceAdvice,
  ...renewalAdvice,
  'incident-cost': {
    title: '交通事故証明書の交付手数料と支払い',
    answer:
      '交付手数料は1通1,000円です。ネット申請では払込手数料が1通143円加わり、合わせて1,143円です。金融機関によっては別途費用があります。',
    limit:
      'ネット申請の支払いは7日以内です。期限を過ぎると自動で取り消されます。ゆうちょ銀行・郵便局からの申込みには別途払込料金がかかります。交付機関の案内を申請時にも確認してください。',
    refs: ['safetyCenter.29.1', 'safetyCenterRules.10.1'],
    sources: ['incidentOffice'],
  },
  'incident-window': {
    title: '交通事故証明書を受け取る場所と時期',
    answer:
      '最寄りの自動車安全運転センター事務所で申請できます。本部では受け付けません。事故地と同じ都道府県の窓口に警察の資料が届いていれば原則その日に交付されます。',
    limit:
      '資料が未着の場合や他の都道府県で起きた事故の場合は後日郵送です。警察への届出が前提です。ネット申請は受取方法と条件が異なります。',
    refs: ['safetyCenter.29.1', 'safetyCenterRules.10.1'],
    sources: ['incidentOffice'],
  },
  'incident-post': {
    title: '交通事故証明書が届く時期と問い合わせ先',
    answer:
      'ネット申請では入金確認後に郵送され、届くまで10日ほどかかる場合があります。申請日からの日数ではありません。問い合わせ先は事故が起きた都道府県の自動車安全運転センター事務所です。',
    limit:
      '北海道は取扱警察署の方面を確認してください。窓口や郵便局での申請にはこの日数を当てはめません。この画面で個別の入金や配送状況は照会できません。',
    refs: ['safetyCenter.29.1', 'safetyCenterRules.10.1'],
    sources: ['incidentOffice'],
  },
  'road-accident': {
    title: '事故が起きたら、まず停止し、人の安全を確保します',
    answer: firstActions.map(([label, note]) => label + '　' + note).join('\n'),
    limit: '警察に伝えること\n' + reportText + '\n責任割合の判断は別です。',
    refs: ['traffic.72.1'],
    sources: ['roadAccident'],
  },
  'road-walk': {
    title: '歩く場合は、歩道があれば原則そこを使います',
    answer:
      '歩行者が通れる歩道や十分な幅の路側帯と車道が分かれていれば、原則として歩道等を通ります。道路を横断するときや工事で通れないときなどは例外です。',
    limit:
      '歩道等と車道が分かれていない道路では原則として右端に寄ります。右が危険な場合などは左端を通れます。行列など特別な場合の扱いは別です。',
    refs: ['traffic.10.1', 'traffic.10.2'],
    sources: ['walker'],
  },
  'road-damage': {
    title: '道路の穴や落下物の連絡先は #9910 です',
    answer:
      '道路の通行を妨げる倒木や枝も、無理に動かさず場所と状況を伝えてください。運転中は操作せず、安全な場所から道路緊急ダイヤルへ。全国共通で24時間、通話は無料です。道路名、進行方向、近くの建物や距離標など、場所が分かる情報を伝えてください。',
    limit: '道路の異状を知らせる窓口です。交通事故の連絡は110番、けが人がいる場合は119番にも連絡します。',
    refs: [],
    sources: ['roadReport', 'roadHoles', 'roadAccident', 'ikomaTree'],
  },
  ...roadServices,
  ...trafficBackground,
  ...mobilityGuides,
  ...cyclePractice,
  ...spacingGuides,
  ...passingGuides,
  ...movementGuides,
  ...bicycleGuides,
  'bike-lane': {
    title: '自転車は車道の左側が原則です',
    answer:
      '歩道と車道が分かれていれば、原則は車道です。車両通行帯がなければ道路の左端に寄り、あれば原則いちばん左の通行帯を走ります。普通自転車には歩道を使える例外があります。',
    limit:
      '自転車道のある道路では、普通自転車は原則その自転車道を使います。道路標識や進行方向、道路の構造も確認してください。歩道に出られる条件は別に確認できます。',
    refs: [
      'traffic.17.1',
      'traffic.17.4',
      'traffic.18.1',
      'traffic.20.1',
      'traffic.63_3.1',
      'traffic.63_4.1',
    ],
    sources: ['bikeRules'],
  },
  'bike-reverse': {
    title: '車道の右側を逆向きに走ると、交差点で見落とされやすくなります',
    answer:
      '自転車も車道では左側を通ります。車や自転車が出てくる交差点では、想定と逆から来る自転車が死角に入り、出会い頭の衝突につながります。',
    limit: '車道の通行方向の説明です。歩道を通行できる例外や一方通行の補助標識などは別に確認します。',
    refs: ['traffic.17.4', 'traffic.18.1'],
    sources: ['bikeRisk', 'bikeRules'],
  },
  'bike-strip': {
    title: '自転車が使えるのは左側の路側帯です',
    answer:
      '歩行者用など、軽車両の通行を禁じる標示がある路側帯は使えません。左側でも歩行者の通行を著しく妨げる場合は通れません。',
    limit: '通行できるときも、歩行者を妨げない速度と方法で進みます。歩道と路側帯は別の場所です。',
    refs: ['traffic.17_3.1', 'traffic.17_3.2'],
    sources: ['bikeRules'],
  },
  'bike-walk': {
    title: '歩道を通れる場合も、歩行者の通行を妨げるときは一時停止します',
    answer:
      '普通自転車は原則、歩道の中央より車道側を、すぐ止まれる速度で進みます。自転車が通る部分の指定があればそこを使います。',
    limit:
      '指定部分を使う、または使おうとする歩行者がいなければ、その歩道の状況に応じた安全な速度と方法で進めます。歩道通行自体が認められる条件も確認してください。',
    refs: ['traffic.63_4.1', 'traffic.63_4.2'],
    sources: ['bikeRules', 'bikeRisk'],
  },
  'bike-turn': {
    title: '自転車の右折は、交差点の左端から二段階で',
    answer:
      '自転車は前もってできる限り左端に寄り、交差点の端に沿って徐行します。信号がある場合はまず対面の信号に従って直進し、向きを変え、新しい進行方向の信号に従います。',
    limit:
      '自転車横断帯が交差点やその付近にある場合は、その横断帯を使う決まりがあります。現場の標識や通行の指示も優先してください。',
    refs: ['traffic.34.3', 'traffic.63_7.1', 'traffic.7.1'],
    sources: ['bikeBook'],
  },
  'bike-stop': {
    title: '自転車に乗っているときは「止まれ」の指定に従います',
    answer:
      '乗車中、交通整理のない交差点で一時停止の指定があれば、停止線の直前で完全に止まります。線がなければ交差点の直前です。徐行だけでは足りません。止まった後も交差する車両などの進行を妨げないようにします。',
    limit: pushingRule + '歩行者でも左右の安全を確認し、従うべき信号や警察官の指示を守ってください。',
    refs: ['traffic.43.1', 'traffic.2.3'],
    sources: ['bikeRisk', 'bikeRules', 'bikeTokyo'],
  },
  'road-crossing': {
    title: '横断しようとする歩行者がいれば手前で止まります',
    answer:
      '車や自転車で信号のない横断歩道へ近づくとき、渡る人がいないと明らかでなければ直前で止まれる速度で進みます。進路を横断中、または横断しようとする人がいれば、直前で一時停止し通行を妨げません。',
    limit:
      '停止線があればその直前です。横断歩道上やすぐ手前で停止中の車の横を通って前に出る場合も、前に出る前に一時停止します。ここでは横断が信号等で禁止されていない場面を扱います。',
    refs: ['traffic.38.1', 'traffic.38.2'],
    sources: ['roadCross'],
  },
  'bike-passing': {
    title: '自転車の横を通るときは、間隔に応じて安全な速度に',
    answer:
      '2026年4月以降、同じ向きに進む自転車の右側を車が通過し、間隔が十分でない場合は、間隔に応じた安全な速度で進む義務があります。自転車側もできる限り左端に寄ります。',
    limit:
      '歩道・自転車道を走る自転車と法律上の追越しはこの規定から除かれます。警察庁が示す約1m、取れない場合の時速20〜30km程度は目安です。この数値だけで通過できるとは判定できません。安全に通れなければ待ちます。',
    refs: ['traffic.18.3', 'traffic.18.4', 'traffic.70.1'],
    sources: ['bikeHelp', 'bikeBook'],
  },

  'bike-phone': {
    title: 'ハンドルに固定していても、走行中のスマホ画面の注視は禁止です',
    answer:
      '自転車を運転しながら画面を見続けたり、手で保持する必要がある機器で通話したりすることは原則禁止です。地図やメッセージは、安全な場所に停止してから確認してください。',
    limit:
      '固定した端末でも、注視によって実際に交通の危険を生じさせた場合は刑事手続の対象になり得ます。個別の違反認定や罰則は別です。',
    refs: ['traffic.71.1', 'traffic.70.1'],
    sources: ['bikeHelp', 'bikeBook'],
  },
  'bike-audio': {
    title: '運転に必要な音や声が聞こえない状態にしてはいけません',
    answer:
      '自転車でイヤホンを着けているという事実だけでは違反の有無は決まりません。片耳や骨伝導でも、安全に必要な車の音や警告が聞こえない状態での運転は避けてください。',
    limit:
      '聞こえ方と地域の公安委員会規則が関わります。危険が生じた場合などは取締りの対象になり得ます。機種だけで可否は決められません。',
    refs: ['traffic.71.1', 'traffic.70.1'],
    sources: ['bikeHelp', 'bikeBook', 'hearingRule'],
  },
  'bike-umbrella': {
    title: '自転車で傘を使うときの視界と操作、取締り',
    answer:
      '傘が視野を遮ったり操作を妨げたりする場合や、都道府県ごとの積載制限を超える場合は違反になり得ます。手で持たず固定器具を使うだけで許されるとはいえません。',
    limit:
      '自転車では原則として指導警告、危険性や迷惑性の高い悪質な違反では検挙される場合があります。地域の公安委員会規則も確認し、雨の日には両手で操作できる雨具を選んでください。',
    refs: ['traffic.57.2', 'traffic.70.1', 'traffic.71.1'],
    sources: ['bikeHelp', 'bikeBook', 'bikeResponse'],
  },
  'bike-load': {
    title: '荷物でハンドルやブレーキの操作を妨げないようにします',
    answer:
      'ハンドルに荷物を掛けたことだけで直ちに検挙されるとは限りません。ただし操作を誤って事故を起こすなど、取締りの対象になる場合があります。',
    limit: 'ハンドルには掛けず、安全に固定してください。積める大きさや重量には都道府県ごとの定めがあります。',
    refs: ['traffic.55.2', 'traffic.57.2', 'traffic.70.1'],
    sources: ['bikeHelp'],
  },
  'bike-capacity': {
    title: '自転車に同乗できる子の人数は地域と車体の条件で変わります',
    answer:
      'まず利用する都道府県の公安委員会規則と、座席や車体の表示を確認します。例えば東京都で16歳以上の運転者が就学前の子を幼児用座席に乗せる場合、通常は1人です。2人とも座席に乗せるには幼児2人同乗用自転車が必要です。',
    limit:
      '東京都の幼児用座席の例です。ほかの地域、背負う場合、タンデム車などにはこの人数をそのまま当てはめられません。子どもの年齢・体格に対応する製品かも確認してください。',
    refs: ['traffic.57.2'],
    sources: ['bikeTokyo', 'bikeBook'],
  },
  'bike-passenger': {
    title: '同乗できる人数と年齢は、地域の規則と自転車の種類で変わります',
    answer:
      '自転車の二人乗りは原則禁止です。例えば16歳以上の保護者が就学前の子を幼児用座席に乗せる場合に例外があります。小学生はこの例外には入りません。人数の上限は、都道府県と、幼児2人同乗用など車体や座席の仕様を確認してください。',
    limit:
      '都道府県の公安委員会規則で細部が異なります。警察庁は、幼児用座席に小学生を乗せたことだけでは通常、取締りを行わないと説明しています。通行を許可する意味はありません。',
    refs: ['traffic.57.2'],
    sources: ['bikeBook', 'bikeHelp'],
  },
  'bike-warning': {
    title: '指導警告は、違反や危険を知らせ再発を防ぐためのものです',
    answer:
      '警察庁は自転車の違反には原則として指導警告を行い、事故に結び付くような危険な違反は検挙の対象にすると説明しています。指導警告が複数回あったことだけで処分されるわけではありません。',
    limit:
      '反則金を伴う青切符や、危険行為を繰り返した人に対する運転者講習の制度とは別です。個別の取締りの有無を予測することはできません。',
    refs: [],
    sources: ['bikeHelp', 'bikeSystem'],
  },
  'bike-course': {
    title: '危険行為を繰り返すと自転車運転者講習を命じられる場合があります',
    answer:
      '14歳以上の人が対象となる危険行為で3年以内に2回以上検挙される、または事故を起こすなどしたときは、公安委員会が必要性を判断して講習を命じることがあります。',
    limit:
      '対象の危険行為に当たるか、記録の内容や時期を確認してください。単に指導警告を2回受けたというだけで講習が確定するわけではありません。',
    refs: ['traffic.108_3_5.2'],
    sources: ['bikeBook', 'bikeHelp'],
  },
  'bike-area': {
    title: '重点地区や路線は都道府県警察のサイトで確認できます',
    answer:
      '各警察署が指定した地区や路線が中心で、通勤・通学などで事故の多い朝夕に指導取締りが行われます。都道府県警のサイトで「自転車指導取締重点地区・路線」と地域名を探してください。',
    limit: '重点地区や朝夕に限らず、危険な違反がある場所や事故が多い場所などでも対応が行われます。',
    refs: [],
    sources: ['bikeHelp'],
  },
  'bike-identity': {
    title: '自転車での本人確認には免許証以外の身分証も使えます',
    answer:
      '警察庁の例では、学生証やマイナンバーカードなどで本人を確認します。身分証の持ち合わせがない場合は、申告した内容を家族への連絡などで確認することがあります。',
    limit:
      '自転車の交通違反で本人を確認する場面です。この画面に氏名・住所・証明書番号を入力する必要はありません。',
    refs: [],
    sources: ['bikeHelp'],
  },
  'road-payment': {
    title: '反則金は取締りの現場で警察官に払うものではありません',
    answer:
      '違反を認めるときは、青切符と一緒に渡された納付書を銀行や郵便局などの窓口へ持参し、原則として告知の翌日から7日以内に仮納付します。現場で現金を求められたら渡さず、不審な場合は110番へ。',
    limit:
      '仮納付せず後日正式な通告を受けた場合は、原則その翌日から10日以内の納付という別の段階です。手元の書面の種類と記載期限を確認してください。刑事罰の罰金とは区別します。',
    refs: ['traffic.126.1', 'traffic.128.1', 'traffic.129.1'],
    sources: ['bikeSystem', 'bikeFraud'],
  },
  'bike-points': {
    title: '自転車の違反で、自動車免許の違反点数は付きません',
    answer:
      'ただし、重大な事故や飲酒運転などで、自動車等を運転することが著しく危険と公安委員会が認めるときは、運転免許の停止処分が行われることがあります。',
    limit:
      '免許の点数と、自転車の反則金・刑事手続・運転者講習は別の制度です。原付やペダル付き電動バイクは対象外です。',
    refs: ['traffic.103.1'],
    sources: ['bikeHelp', 'bikeBook'],
  },
} satisfies Record<string, Guidance>
export type RoadGuideKey = keyof typeof roadAdvice

const duty =
  /必要|義務|どう|決まり|ルール|違反|すべき|いい|よい|しても|OK|ok|大丈夫|取[り]?締|だめ|ダメ|罰|禁止|できます|できる|危険|だいじょうぶ|可否|使える|対象|なぜ|教え|いけな|なければ|なります|しては|通れ|走れ|走り方|方法|してよ|問題/
const police = /取[り]?締|検挙|違反|切符|きっぷ|キップ|反則金|罰則|免停|警察/
// Scope devices to the activity being asked about. A commute or a purchase
// mentioned in a preamble does not establish where a device was used.
function usesWhileRiding(q: string) {
  const pieces = q.split(/[。!?;]|(?:一方|別件で|ところで)/)
  const relevant = pieces.filter((line) =>
    /スマホ|携帯電話|スマートフォン|イヤホン|イヤフォン|ヘッドホン|骨伝導|傘|かさ差し|ハンドル|画面を注視/.test(
      line,
    ),
  )
  return relevant.some((line) => {
    if (
      /修理|購入|広告|販売|代金|買[えっいうわ]|拾得|落とし|なくし|失くし|紛失|忘れ物|店内|授業|休憩|仕事中|勤務(?:先|中)|職場|会社(?:内|で)|オフィス|自宅|屋内|駅構内|部屋|学校で|教室/.test(
        line,
      ) &&
      !/走行中|運転中/.test(line)
    )
      return false
    return true
  })
}
const special =
  /事故の(?:責任|賠償)|過失割合|判例|修理|賃貸|レンタル|メーカー|補助金|修理代|通販|盗難|盗まれ|駐輪|置き場|自転車保険|盗難保険|免許の更新/
const ticket = /反則金|交通反則(?:通告|告知|切符)|青(?:切符|きっぷ|キップ)/
const pay =
  /支払|払[いうえわっ]|払い方|納付|納め|現金|現場で|その場で|振り込|振込|銀行|郵便局|期限|いつまで|詐欺|徴収/
const ticketQuestion =
  /違反点数|点数|点が|点を|点引|何点|免停|免許(?:証)?(?:の?停止|を停止|を取り消|にも?(?:影響|響|傷)|への影響|はどう|も影響)/
export function roadAnswers(q: string): Set<RoadGuideKey> {
  const result = new Set<RoadGuideKey>(licenceGuides(q))
  for (const key of renewalGuides(q)) {
    if (
      key === 'renew-expired' &&
      ['lic-record', 'lic-back', 'lic-provisional', 'lic-cause'].some((k) => result.has(k as RoadGuideKey))
    )
      continue
    result.add(key)
  }
  adjustMynaAdvice(q, result)
  if (lectureContext(q)) {
    for (const id of lectureGuides(q)) result.add(id)
    if (transferOnly(q)) result.delete('lic-address')
    if (certificateOnly(q)) result.delete('renew-expired')
    if (result.has('course-privacy') && !/持参|写真のサイズ|証明写真|更新用/.test(q))
      result.delete('renew-picture')
    if (/講習|受講/.test(q) && !/持参|持ち物|窓口(?:に|へ)|必要書類|更新に必要/.test(q))
      result.delete('renew-papers')
  }
  if (/海外|国外|外国の|米国|アメリカ|イギリス|フランス|ドイツ|韓国|中国で/.test(q)) return result
  const add = (id: RoadGuideKey) => result.add(id)
  const checks = ticketRequests(q)
  for (const id of trafficAnswers(q)) {
    if (
      checks.size &&
      (id === 'cycle-ticket' || id === 'vehicle-ticket') &&
      !/いつから|開始|導入|施行/.test(q)
    )
      continue
    add(id)
  }
  if (definingBicycles(q)) add('bike-vehicle')
  for (const id of mobilityAnswers(q)) add(id)
  signAnswers(q, add)
  if (!separateMotor(q) || /^(?:普通)?自転車(?:が|は|も|って).{0,18}(?:原動機付自転車|原付)/.test(q))
    practiceAnswers(q, add)
  for (const key of spacingInformation(q)) add(key)
  for (const key of passingInformation(q)) add(key)
  for (const key of signalInformation(q)) add(key)
  const moves = manoeuvreRequests(q)
  if (
    moves.has('sigturn') &&
    !moves.has('turnpath') &&
    !/通行方法|どこに寄|位置取り|どこを通|右折方法|優先/.test(q)
  )
    result.delete('car-corner')
  const scope = roadScope(q)
  for (const item of incidentInformation(q)) add(item)
  if (fixtureCrash(q)) add('road-accident')
  if (!incidentNonQuestion.test(q) && incidentStatement(q)) add('road-accident')
  const urgent =
    !afterTransport(q) &&
    !(certificateQuery(q) && !/救護|110番|119番|たった今|けが人|報告先/.test(q)) &&
    /救護|110番|119番|警察(?:に|へ|を)?(?:事故の?)?(?:呼|通報|連絡|報告|届け?出)|救急(?:車|搬送)|たった今|今(?!年|月|日|週|後|回|度|まで).{0,8}(?:事故|衝突)|けが人が(?:いる|いま)/.test(
      q,
    )
  const later =
    certificateQuery(q) ||
    /労災|保険(?:会社|金|者|手続|給付)|事故(?:の)?証明|病院の費用|健保|レセプト|通院費|後遺障害|照会|示談|損害賠償|過失割合|個人情報|保険組合|加害者に連絡|相手に連絡/.test(
      q,
    )
  if (
    !incidentNonQuestion.test(q) &&
    !/(?<!路面)電車(?:内|で|の|事故)|列車事故|事故報告書|医療事故|交通事故の統計/.test(q) &&
    /交通事故|当て逃げ|ひき逃げ|(?:車|チャリ|走行中|バイク|歩行者|歩道|道路).{0,20}(?:事故|接触(?:し|、|した|事故)|ぶつか|ぶつけ|衝突|はね[たら]|轢|ひかれ)/.test(
      q,
    ) &&
    (urgent ||
      (!later &&
        /直後|通報|連絡|届け?出|報告|警察(?:いる|要る|必要|に行く|を呼)|警察を?呼|救急|どうする|どうすれ|何をす|まず何|(?:事故|衝突|接触|ぶつか|ぶつけ).{0,120}(?:別れ|立ち去|走り去|現場を離れ|そのまま帰|謝(?:罪し|って).{0,15}(?:帰|立ち去)|そのまま行|けがはない|けががない|怪我はな|怪我がな|けがはなさ|けががなさ)|(?:事故(?:を?起こし|に[あ遭][っい])|ぶつけ|はね|轢[いき]|衝突し)(?:た|ました)[。!?]?$/.test(
          q,
        )))
  )
    add('road-accident')
  if (!fixtureCrash(q) || /管理者|修理の窓口|道路の連絡先|補修|担当部署/.test(q)) roadServiceAnswers(q, add)
  trafficExplanations(q, add)
  if (
    !scope.earlier &&
    ticket.test(q) &&
    (!offenceRequests(q).size ||
      /納付期限|いつまで|どこで|支払方法|払い方|その場|現金|振り込|詐欺|窓口|期限|手続|払わな|支払わな|納めな|払えな|払う場所/.test(
        q,
      )) &&
    (pay.test(q.replace(/納付の?対象/g, '')) || ticketProcess(q)) &&
    (!checks.size ||
      checks.has('ticketdays') ||
      /納付期限|いつまで|どこで|支払方法|払い方|その場|現金|振り込|詐欺|窓口/.test(q)) &&
    !/駐車違反金|放置違反金|税の|申告|医療|控除/.test(q)
  )
    add('road-payment')
  if (
    /横断歩道/.test(q) &&
    !unrelatedRoadUse.test(q) &&
    !/(?:信号(?:機)?(?:は|が)?赤|赤信号|歩行者信号|横断歩道(?:の|が|は)?(?:ない|なし)|自転車(?:が|に乗|の横断)|自転車で(?:道路|横断歩道)を渡)/.test(
      q,
    ) &&
    /止ま|停ま|徐行|一時停止|減速|歩行者優先|歩行者が|横断中|横断しよう/.test(q) &&
    !/駐停車|駐車|停車禁止|車を停め|停めても|信号(?:機)?が(?:赤|青)|過失割合/.test(q)
  )
    add('road-crossing')
  if (
    !scope.earlier &&
    !outsideCyclePassing.test(q) &&
    !unrelatedRoadUse.test(q) &&
    /側方通過|(?:自転車|チャリ).{0,14}(?:横|側方|右側|追い?抜|追い?越).{0,16}(?:間隔|メートル|距離|通過|減速|安全な速度)|(?:車|自動車).{0,13}自転車を?追い?抜/.test(
      q,
    ) &&
    !/歩行者の横|歩行者との間隔/.test(q)
  )
    add('bike-passing')
  if (
    !scope.riding &&
    (/徒歩|歩行者|歩いて|歩く(?:とき|場合|時)|歩く人/.test(q) || humanSide.test(q)) &&
    (!result.has('road-facing') || /歩道|路側帯/.test(q)) &&
    /(?<!横断)歩道(?!橋)|路側帯|道路の?(?:どちら|どっち|右|左)|通行位置/.test(q) &&
    !/自転車|バイク|車椅子|車いす|横断歩道|事故|賠償|通行止め|駐車|停車|危険箇所/.test(q)
  )
    add('road-walk')
  if (
    !scope.earlier &&
    !unrelatedRoadUse.test(q) &&
    /傘(?:を|の)?(?:差|さ)|かさ差し/.test(q) &&
    /運転|走行/.test(q) &&
    /視野|視界|安定/.test(q) &&
    /取り?締|違反|警告|危険|検挙/.test(q) &&
    !/自動車|原付|トラック|バイク|四輪|二輪車|オートバイ|特定小型|キックボード/.test(q)
  )
    add('bike-umbrella')
  if (!scope.riding || scope.earlier || separateMotor(q) || noBicycle.test(q)) return result
  const p = scope.purposes
  if (p.parking) add('bike-parking')
  if (special.test(q) && !p.parking) return result
  if (p.signal) add('bike-signal')
  const named = textOnlyRoadGuides(q)
  if (named.has('bike-path-definition')) add('bike-path-definition')
  if (named.has('bike-lane')) add('bike-lane')
  if (named.has('bike-reverse')) add('bike-reverse')
  if (p.sign) add('bike-signs')
  if (p.light && !result.has('bike-light-purpose') && !onlyMotorLamps(q)) add('bike-night')
  if (p.crossing) add('bike-crossing')
  const rule = duty.test(q) || /[?？]$/.test(q)
  const phoneFee = phoneRequest(q)
  const ticketIssue = ticket.test(q) || police.test(q)
  const device = usesWhileRiding(q)
  if (
    scope.route ||
    (p.general && !scope.assumed) ||
    (scope.path &&
      p.permissionQuestion &&
      !scope.assumed &&
      !/(?:歳|才)(?:未満|以上|以下)の(?:子|方|人)/.test(q) &&
      /車道.{0,16}(?:原則|通|走)|(?:原則|基本).{0,9}車道|(?:何|[0-9]+)(?:歳|才)(?:未満|以上|以下|まで|から)|年齢(?:制限|の条件)/.test(
        q,
      ))
  )
    add('bike-lane')
  else if (
    /(?:車道|道路).{0,28}(?:右[・、やと左\/]|左[・、やと右\/])(?:左|右|側)?.{0,8}(?:どっち|どちら|両方|どこ)(?:側|の側)?でも/.test(
      q,
    ) &&
    !/右折|左折|交差点|歩道|追い?越|並走/.test(q)
  )
    add('bike-reverse')
  else if (
    /逆走|右側通行|右側を?(?:走|通)|(?:車道|道路)の?右側/.test(q) &&
    !/歩道の右側|一方通行|右側を通過|側方通過/.test(q)
  ) {
    if (/車道/.test(q) && /違反|構わない|許され|走っても|通っても|通行でき/.test(q)) add('bike-lane')
    add('bike-reverse')
  } else if (/車道.{0,10}(?:どっち|どちら|左側|左端)|左側通行|通行位置|走る場所/.test(q)) add('bike-lane')
  if (/路側帯/.test(q) && !/駐車|停車|駐停車|自転車を押|手押し|押し歩|押して通|押して歩/.test(q))
    add('bike-strip')
  if (
    scope.path &&
    (!result.has('bike-meet') || /歩行者|徐行|速度|指定部分/.test(q)) &&
    (p.attention ||
      (walkConduct.test(q) &&
        !/同士|どうし/.test(q) &&
        /徐行|歩行者と(?:すれ違|ぶつか)|歩道の[左右]側端|歩道を自由に|通行指定部分/.test(q)) ||
      (scope.pedestrian &&
        !p.incidental &&
        (!/歩行者(?:が|は|も|の)?(?:いな|いませ|不在|ゼロ)/.test(q) || /徐行|速度|指定部分/.test(q)))) &&
    !unrelatedRoadUse.test(q) &&
    !/歩道橋|事故|賠償|違反点数|自転車(?:同士|どうし).{0,18}(?:行き違|すれ違)/.test(q)
  )
    add('bike-walk')
  if (
    /(?:二段階|2段階|交差点の?)?右折/.test(q) &&
    !/自動車の(?:二段階)?右折|(?<!自転)車の右折|右折車(?!線)|巻き込|自転車を押して|右折禁止|右折の合図|歩道での/.test(
      q,
    ) &&
    rule
  )
    add('bike-turn')
  if (
    /止まれ(?!る|れば|ます|ない|ません)|とまれ(?!る|れば|ます|ない|ません)|一時停止(?:線|標識|の標識|の指定)|停止線|一時停止/.test(
      q,
    ) &&
    !/横断歩道|踏切|歩行者|信号待ち|駐停車|点滅|赤信号|黄(?:色)?信号/.test(q) &&
    rule
  )
    add('bike-stop')
  if (
    device &&
    (!phoneFee || /注視|何秒|どれくらい|画面を見|固定|手に持っただけ/.test(q)) &&
    !/自転車(?:を|から|に)(?:押し|降りて|降りた|乗らず)|ながらスマホをしていな|反則金の?(?:支払|納付)期限|反則金(?:が|を)払えない/.test(
      q,
    ) &&
    /スマホ|スマートフォン|携帯電話|携帯で通話|画面を注視/.test(q) &&
    !/充電|盗難|失くし|紛失|落とし|なくし|スマホ(?:を|が)(?:壊|破損)|スマホで(?:探|予約|払|決済|検索)|保険に加入/.test(
      q,
    ) &&
    (/注視|通話|画面|地図|ナビ|取り?付け|操作|使用|見[るて]|ながら|固定/.test(q) || rule)
  )
    add('bike-phone')
  if (
    scope.path &&
    /徐行(?:しなければ|が必要|する義務|すべき)/.test(q) &&
    /徐行とは|徐行の意味|どの程度の速度/.test(q)
  )
    add('sign-slow')
  if (
    /(?:音楽|大音量|耳を[ふ塞]さ).{0,25}(?:聞こえな|聞き取れな)|(?:聞こえな|聞き取れな).{0,25}(?:音楽|大音量)/.test(
      q,
    ) &&
    /自転車を運転|自転車で走|走行中/.test(q) &&
    !/故障|修理|製品|購入/.test(q)
  )
    add('bike-audio')
  if (device && /イヤホン|イヤフォン|ヘッドホン|骨伝導/.test(q) && rule) add('bike-audio')
  if (device && /傘|かさ差し/.test(q) && !/傘立て|傘を拾|傘を買/.test(q) && rule) add('bike-umbrella')
  if (
    device &&
    /(?:ハンドル|Handle).{0,9}(?:荷物|かばん|バッグ|袋)|(?:荷物|バッグ|かばん|袋).{0,8}ハンドル/i.test(q) &&
    rule
  )
    add('bike-load')
  const capacity =
    /(?:幼児|子供|子ども|こども|園児|保育園|幼稚園)/.test(q) &&
    /何人|何名|(?:2|二)人(?:を|の子|同乗|(?:まで)?乗せ|とも)|2児|前後の?座席|幼児2人同乗用/.test(q)
  if (
    capacity &&
    /(?:東京都|東京(?:で|の|は|なら)|都内)/.test(q) &&
    !/東京(?:都)?以外|都外|東京都?(?:から|在住|ではなく)|他県/.test(q)
  )
    add('bike-capacity')
  else if (
    /(?:小学生|子[ど供]|幼児|園児|児童|赤ちゃん).{0,12}(?:同乗|乗せ|乗って|座ら|後ろ|2人乗り|二人乗り)|(?:座席|後ろ|シート|同乗).{0,10}(?:小学生|幼児|子供|子ども)|二人乗り|2人乗り|(?:荷台|後ろの台|リアキャリア|後部座席|後ろ)(?:に|へ)(?:も|は)?(?:人|乗客|大人|友人|友達|友だち|誰か|同乗者)(?:も|を)?乗せ|(?:人|乗客|友達|大人)を(?:自転車の)?荷台に乗せ/.test(
      q,
    ) &&
    !/(?:ヘルメット|歩道|チャイルドシート).{0,8}(?:必要|義務|通行|走れ|何歳)/.test(q) &&
    rule
  )
    add('bike-passenger')
  if (
    ticketIssue &&
    (!phoneFee || /免停|免許停止|運転免許|免許.*影響/.test(q)) &&
    ticketQuestion.test(q) &&
    !/違反点数の?一覧/.test(q)
  )
    add('bike-points')
  if (
    /本人確認|身分証|本人を?確認|身元|免許(?:証)?(?:を|が)?(?:持って(?:い)?な|ない|無い)/.test(q) &&
    police.test(q)
  )
    add('bike-identity')
  if (
    /重点(?:地区|地域|路線)|指導取締|取り?締まり?/.test(q) &&
    /重点|何時|どこ|どの辺|時間帯|路線|地区|場所|いつ/.test(q) &&
    !/支払|納付/.test(q)
  )
    add('bike-area')
  if (
    !/命令.{0,12}(?:従わ|無視|違反)|受けなかった|未受講|処罰/.test(q) &&
    /自転車運転者講習|講習(?:命令|を受け|の対象|の条件)|危険行為(?:を|が|の)?(?:繰り返|反復|2回|二回)/.test(q)
  )
    add('bike-course')
  if (
    /(?:自転車|チャリ)(?:の)?(?:利用者|運転者|に乗る人|の違反|違反)?(?:への?|に対する|の|も|を|は)取[り]?締(?:り|まり)?(?:は|って|の方針|のやり方|の方法|について)(?:$|[?。!]|どの|どう)|指導警告|警告(?:票|書|カード|を受け|が続|と青)|(?:違反(?:した|をした|をして|して|したら|すれば|だけで|すると)|違反(?:を|として|は)?(?:全部|必ず)).{0,22}(?:取り?締|検挙|警告|切符)|取り?締まり?の?(?:基準|対象|方針)/.test(
      q,
    ) &&
    !result.has('bike-area') &&
    !/(?:小|中|高)(?:学|校)生(?:で|に)?も(?:交通)?取(?:り)?締/.test(q) &&
    !result.has('bike-identity') &&
    !result.has('bike-points')
  )
    if (!result.has('cycle-police')) add('bike-warning')
  return result
}
