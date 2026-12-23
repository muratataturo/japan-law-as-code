import { mynaIntent, consentMismatch } from '../router/myna.ts'
import { licenceSteps, otherApplicant, renewalStep } from './licence-steps.ts'
import { mergerOnly } from '../router/licence.ts'
import { definingBicycles } from '../router/mobility.ts'
import type { Guidance } from './guides.ts'
import type { RoadGuideKey } from './road-guides.ts'

const procedure =
  /交通反則(?:通告|告知)制度(?:の流れ|の手順|の内容|の説明)|交通反則(?:通告|告知)制度(?:は|って|を教|の概要|の仕組|とは|の意味|について|について知|で何)?(?:どう|なに|何|どんな|説明|解説|教え|[?。!]|$)|交通反則(?:通告|告知)制度(?:の仕組み|の概要|とは)|青(?:切符|きっぷ|キップ)(?:の仕組み|とは|って何)/
const signed = /署名|押印|指印|サイン|はんこ|ハンコ|判子|拇印/
export function ticketProcess(q: string) {
  if (/赤(?:切符|きっぷ|キップ)|裁判の判決|駐車違反金|放置違反金|民事訴訟/.test(q)) return false
  if (procedure.test(q)) return true
  const parts = q.split(/[。!?;]|別件|ところで/)
  const ticket = /交通反則(?:通告|告知|切符)|青(?:切符|きっぷ|キップ)|反則金/
  return parts.some(
    (part, i) =>
      signed.test(part) &&
      !/契約|借用書|確定申告|領収|同意書|保険金|無断|偽造|電子署名|婚姻|印鑑証明/.test(part) &&
      (ticket.test(part) ||
        (ticket.test(parts[i - 1] ?? '') &&
          /^(?:それで|また|あと|それと|なお|この|その)?(?:切符|きっぷ|用紙|書類|署名|押印|供述書|サイン|指印|はんこ|ハンコ|拇印)/.test(
            part,
          ))),
  )
}
export const signalCycle =
  /(?:交通信号|信号機|信号の(?:時間|周期|サイクル)|青信号|赤信号).{0,27}(?:周期|サイクル|(?:時間|長さ).{0,7}(?:いつも同じ|その都度|決まる|一定|変わる)|何(?:分|秒)(?:おき|ごと|毎|間隔|で|くらい|ぐらい)|時間.{0,10}(?:決め|どう決ま|変え|いつも同じ|調整)|間隔で|交通量で変)|(?:何分|何秒|どんな間隔).{0,15}信号(?:機|の色|が変)/
export const publicDitch =
  /(?:道[路端]|[市県町村国]道|歩道|車道|路肩|公道|通学路|道沿い).{0,15}(?:側溝|排水溝|排水路|溝[蓋ぶふ]|グレーチング)|(?:側溝|溝蓋|溝ぶた|側溝蓋|側溝のふた)/
export const ticketWindows = [
  { type: '仮納付', from: '告知の翌日から', days: 7 },
  { type: '本納付', from: '通告の翌日から', days: 10 },
] as const
export const ticketText = ticketWindows
  .map(({ type, from, days }) => type + 'は原則、' + from + days + '日以内です。')
  .join('')
export const roadViews = {
  ...licenceSteps,
  'lic-merge': {
    id: 'lic-address',
    title: '市町村合併で表示だけが変わった場合',
    answer:
      '群馬県警は、本籍や住所の表示が合併によって変わっただけなら、免許更新などの機会に変更できると案内しています。通常は合併の証明書や住民票の写しは不要です。\n地番の変更や丁目への細分がある地区では、合併市町村の証明書、本籍記載の住民票の写しなどが必要です。',
    limit:
      '群馬県の手続例です。実際に引っ越した場合は原則として速やかな届出が必要です。ほかの地域やマイナ免許証の取扱いは住所地の警察で確認してください。',
    refs: ['traffic.94.1'],
    sources: ['licMerge', 'licAddress'],
  },
  'myna-setup': {
    id: 'lic-address',
    title: 'まず住所地の免許センター、試験場や一部の警察署で手続します',
    answer:
      'マイナ免許証だけを持つ人が対象です。利用規約を確認し、住所・氏名・生年月日から提供する項目を選び、カード用の署名用電子証明書を提出して同意内容を確認します。',
    limit:
      'マイナポータル連携済みなら、そこからも申し込めます。既に変わった項目の届出や本籍のオンライン変更は別途確認してください。',
    refs: ['traffic.95_5.2', 'traffic.95_5.3'],
    sources: ['mynaConsent', 'mynaLink'],
  },
  'myna-copy': {
    id: 'myna-app',
    title: '読み取った免許情報は画像に保存し、パソコンで印刷できます',
    answer:
      'スクリーンショットでも保存できます。パソコンではプリンターを接続して印字できます。氏名や顔写真などが含まれるので保管・共有先に注意してください。',
    limit:
      '画像や印刷物だけでは運転時の携帯義務を果たせません。警察庁の案内では銀行の口座開設等の法定の本人確認書類にも該当しません。その他の本人確認には提出先の案内を確認してください。',
    refs: ['traffic.95.1', 'traffic.95_2.7'],
    sources: ['mynaApp'],
  },
  'myna-function': {
    id: 'myna-app',
    title: '読み取りはオフラインでも可能です',
    answer:
      '説明書やよくある質問をアプリから見るには通信が必要です。通知をオンにすると、有効期間の末日が近づいたことを知らせます。2・4・6か月前から複数の時期を選べます。',
    limit: '通知はオフにもできます。通知の有無にかかわらず、必ず免許の有効期間を確認してください。',
    refs: ['traffic.95_2.2'],
    sources: ['mynaApp'],
  },
  'myna-revise': {
    id: 'lic-address',
    title: '提供に同意していない項目は自動では変わりません',
    answer:
      '住所だけを選んだ人が改姓したら氏名を、氏名だけを選んだ人が転居したら住所を、速やかに警察に届け出ます。住所地の免許センター、試験場や一部の警察署で手続できます。',
    limit:
      'マイナポータル連携後、今後提供する項目を増やすには、項目を選び直して同意し、署名用電子証明書を提出してください。',
    refs: ['traffic.94.1', 'traffic.95_5.3'],
    sources: ['mynaConsent'],
  },
  'road-marking': {
    id: 'road-signal',
    title: '横断歩道の線や速度規制の要望は警察へ',
    answer:
      '横断歩道の標示が薄い、速度を規制してほしいといった要望は警察に相談できます。警察庁の「標識BOX」で、現地を担当する窓口を確認してください。道路名や交差点の名前、進行方向、見えにくい場所などを伝えます。',
    limit:
      '個別の補修時期や規制の可否は判断できません。信号機は「信号機BOX」、案内標識や舗装の相談は道路管理者が窓口です。意見箱は緊急通報には使えません。',
    refs: ['traffic.4.1', 'traffic.2.1'],
    sources: ['roadSignRules', 'roadRules', 'roadSign', 'roadSignal'],
  },
  'seasonal-care': {
    id: 'road-maintenance',
    title: '除雪や清掃、草刈りは、路線と状況を道路管理者へ',
    answer:
      '国が管理する国道は国道事務所、市町村道は市町村に相談してください。除雪、排水用の側溝の清掃、草刈りなどについて、作業が必要な箇所ごとに道路名と目印、通行への影響を伝えます。',
    limit:
      '対象箇所の確認や作業の分担、時期は現地で確認します。私有地の手入れは別です。路面の陥没や倒木など道路の異状は安全な場所から #9910 へ。',
    refs: ['roadlaw.42.1'],
    sources: ['roadSnow', 'roadDitches', 'roadCare', 'roadConsult', 'roadReport'],
  },
  'bicycle-definition': {
    id: 'bike-vehicle',
    title: '自転車はペダルやハンドクランクを人力で動かす二輪以上の車です',
    answer:
      '道路交通法上の自転車は軽車両です。一輪車は車輪の数が足りず、モーターだけで走る電動キックボードもこの定義には入りません。人力を補う電動アシスト式は、補助の割合などの基準を満たせば自転車に含まれます。',
    limit:
      '法律上の「身体障害者用の車」に当たる車いす、小児用の車、歩行補助車等、レール上を走る車などは除外されます。移動用小型車や遠隔操作できる動力車も別の扱いです。電動車いすなど個々の製品は用途や構造を確認してください。「普通自転車」にはさらに大きさなどの条件があります。',
    refs: ['traffic.2.1', 'trafficRules.1_3.1'],
    sources: ['bikeRules', 'cycleHandbook', 'assistType'],
  },
  'ticket-overview': {
    id: 'road-payment',
    title: '青切符の供述書欄への署名・押印は任意です',
    answer:
      '交通反則切符の供述書欄への署名・押印（指印）は強制されません。反則金を納めるかどうかは別の問題です。対象の反則行為で所定の納付をすると、その件では起訴や家庭裁判所の審判の対象になりません。' +
      ticketText,
    limit:
      '仮納付の後に同じ内容で通告された場合、仮納付分は納付済みとして扱われます。納付しなければ原則として刑事手続に進みます。用紙の種類と記載期限を確かめ、現場で警察官に現金を渡さないでください。赤切符やほかの書類への署名は対象外です。',
    refs: ['traffic.126.1', 'traffic.128.1', 'traffic.128.2', 'traffic.129.1', 'traffic.129.3'],
    sources: ['roadTicket', 'bikeSystem', 'bikeFraud'],
  },
  'signal-time': {
    id: 'road-control',
    title: '信号が切り替わる間隔は交差点によって異なります',
    answer:
      '全国一律に何分ごととは言えません。例えば神奈川県警の交通管制では、感知器などで把握した交通量に応じて、青にする時間の長さやタイミングを調整します。',
    limit:
      '特定の交差点の秒数や次に変わる時刻は分かりません。信号機への要望は、交差点の場所と時間帯を添えて警察へ伝えてください。',
    refs: ['traffic.4.1'],
    sources: ['roadClock', 'roadSignal'],
  },
  'drainage-cleaning': {
    id: 'road-maintenance',
    title: '公道の側溝なら、場所と詰まり方を道路管理者へ',
    answer:
      '道路の排水用の側溝であれば、路線名、近くの建物、土砂などの詰まり方を伝え、清掃を相談してください。国が管理する国道は国道事務所、市町村道は市町村が窓口です。道路の種類が分からないときは、現地の市区町村で担当を確認してください。',
    limit:
      '清掃の分担や対応時期は現地で確認します。宅地内の排水設備、農業用水路などは管理者が異なる場合があります。路面の陥没やふたの破損など通行に危険があるときは、安全な場所から #9910 へ。',
    refs: ['roadlaw.42.1'],
    sources: ['roadDitches', 'roadClean', 'roadConsult', 'roadReport'],
  },
  'winter-service': {
    id: 'road-maintenance',
    title: '道路の除雪は、路線と場所を道路管理者へ',
    answer:
      '国が管理する国道は国道事務所、市町村道は市町村の道路担当に、路線名、目印、積雪の状態を伝えてください。国が管理する国道には安全な通行を確保するための除雪の出動基準があります。',
    limit:
      '地域・路線ごとの除雪の順番や時刻、現在の通行可否は判定できません。大雪などで通行止めになる場合があります。自宅の敷地の雪かきはこの案内の対象外です。',
    refs: ['roadlaw.42.1'],
    sources: ['roadSnow', 'roadConsult', 'roadInfo'],
  },
  plants: {
    id: 'road-maintenance',
    title: '道路にはみ出した枝や雑草は、場所と通行への影響を伝えます',
    answer:
      '公道の草刈りや植栽の手入れは、路線名、場所の目印、歩道がふさがっているなどの状況を道路管理者に伝えて相談してください。道路の種類が不明なら、現地の市区町村で担当を確認できます。',
    limit:
      '民地から伸びた樹木など、所有者の確認が必要な場合があります。自分で切ってよいかは判断しません。倒木など道路の異状は、安全な場所から #9910 へ。',
    refs: ['roadlaw.42.1'],
    sources: ['roadDitches', 'roadCare', 'roadConsult', 'roadReport'],
  },
} satisfies Record<string, Guidance & { id: RoadGuideKey }>
export function selectRoadView(id: RoadGuideKey, q: string): keyof typeof roadViews | undefined {
  const specific = otherApplicant(q) ?? renewalStep(q)
  if (specific && licenceSteps[specific].id === id) return specific
  if (id === 'lic-address') {
    if (mergerOnly(q)) return 'lic-merge'
    if (consentMismatch(q)) return 'myna-revise'
    if (mynaIntent(q).setup) return 'myna-setup'
  }
  if (id === 'myna-app') {
    if (/保存|印刷|スクショ|スクリーンショット|本人確認|印字/.test(q)) return 'myna-copy'
    if (/通知|オフライン|圏外|お知らせ|ネットがなく/.test(q)) return 'myna-function'
  }
  if (id === 'bike-vehicle' && definingBicycles(q)) return 'bicycle-definition'
  if (id === 'road-payment' && ticketProcess(q)) return 'ticket-overview'
  if (
    id === 'road-signal' &&
    !/信号機|青信号/.test(q) &&
    /横断歩道|規制標示|速度制限|速度規制|制限速度|最高速度/.test(q)
  )
    return 'road-marking'
  if (id === 'road-control' && signalCycle.test(q)) return 'signal-time'
  if (id !== 'road-maintenance') return
  const kinds = [
    publicDitch.test(q) && /清掃|掃除|詰ま|つま|泥|ごみ|ゴミ|落ち葉/.test(q) ? 'drainage-cleaning' : null,
    /除雪|雪かき|雪掻|排雪|雪を(?:どけ|除去|片付|取り?除)/.test(q) ? 'winter-service' : null,
    /はみ出|枝|雑草|草木|街路樹|伐採|木を|切って|草むしり|除草|草刈り?|草[をが]刈/.test(q) ? 'plants' : null,
  ] as const
  const matched = kinds.filter((x) => x !== null)
  return matched.length > 1 ? 'seasonal-care' : matched[0]
}
