// A short FAQ can lose the subject supplied by its heading. Ask for a
// vehicle before choosing any of its rules. Never use the source or a
// neighbouring question as evidence for the selected vehicle.
import type { TrafficAnswer } from '../consult/traffic-guides.ts'
import type { Clarification, VehicleIcon } from '../consult/clarify.ts'
const ticket = /青(?:切符|キップ|きっぷ)|交通反則(?:通告制度|切符|告知書)|反則金/
const action =
  /交通違反|交通(?:の)?取[り]?締|検挙(?:の)?対象|悪質[・でな、]?危険な違反|交通ルール違反|(?:交通|道路)(?:の)?違反/
const ticketScope =
  /どんな(?:人|とき|違反|場合)|対象|誰|だれ|年齢|何歳|歳未満|導入|どうなる|どのよう|どうなり|いつから|何年|開始|何月|何日から|始ま|施行|変わ|直ちに|すぐに|指導警告|赤切符|取[り]?締|悪質|検挙|切られ|発行|出され|渡される|とは|って何|ってなに/
const ageOnly = /(?:何[歳才]|年齢|何年生|高校生|小学生|中学生|未成年|生年月日|[0-9]+[歳才](?!未満|以下))/
const device = /スマホ|スマートフォン|携帯電話|カーナビ|スマフォ|ナビ画面/
const screen = /注視|見続け|何秒|[0-9一二三]秒|脇見/
const headphones = /イヤホン|イヤフォン|ヘッドホン|ヘッドフォン|耳栓|骨伝導/
const helmet = /ヘルメット|乗車用ヘルメット/
const pavement = /(?<!横断)歩道(?:通行|を(?:通|走)|で(?:走|運転)|の通行|走行|に乗り上げ)/
const points =
  /免停|免許(?:証)?(?:停止|の?停止|の?取り?消|を停止|の?点数|への?影響|の?処分|に(?:も)?(?:影響|響|傷))|違反点|何点|点数|減点|行政処分/
const pay =
  /納付|支払い?|払(?:って|う|え|い|わ)|納め|振り込|手続き?|期限|何円|金額|いくら|料金|問い合わせ|反則通告書|出頭|通告センター|用紙|署名|押印|サイン|不服|未払い|紛失|破損|再発行|本人確認|身分証/
const unrelated =
  /助手席|同乗者が|同乗中|子(?:ども|供)のスマホ|スマホ依存|視聴時間|何分まで|英訳|和訳|作文|SNSの|門限|法律違反|未成年飲酒|就労|労働条件|年齢制限違反|著作権|条例違反|スポーツ|歩きスマホ|海外|国外|外国(?:の|で)|年収|所得税|会社の|上司|勤務|営業成績|職場|学校の規則|授業|校則|治療費|通院|手当|駐車違反|放置違反金|レッドカード|サッカー|電車の|乗車券|規約|配信|アプリ開発|翻訳|英語で|クイズ|小説|脚本|コント|ゲーム|デザイン|統計|件数|人数|割合|補助金|購入|買いたい|中古|機種変更|製品|修理|歴史|判例|避ける方法|盗難|紛失|拾っ|怪我|けが|事故を起こ|事故に遭|賠償|保険|道路工事|工事中|ストーカー|反則負け|競技|スポーツ|就業規則|労働|著作権|詐欺|支払督促|住民票|小切手|駐車場|教習所|免許更新|免許の更新/
export const foreignTraffic =
  /(?:海外|国外|外国|アメリカ|フランス|ドイツ|イギリス|英国|米国|韓国|中国|シンガポール|台湾)(?:の|で|における|では|を走|に行|旅行|滞在|国内)/
const old =
  /(?:19[0-9]{2}|20[01][0-9]|202[0-5])年|令和[元1-7一二三四五六七]年|(?:2026|令和[8八])年(?:0?[1-3]|[一二三])月|平成|改正前|施行前|以前の制度/
const pedal = /(?<!原動機付|原動機付け|動力付|ペダル付)自転車(?!以外)|チャリ|ロードバイク|ママチャリ/
const small = /特定小型(?:原動機付自転車|原付)/
const motor = /一般原付|一般原動機付自転車|自動二輪|オートバイ|原付バイク|二輪バイク/
const four =
  /普通乗用車|四輪車|普通自動車|自家用車|乗用車|軽自動車|マイカー|トラック|クルマ|自動車|(?:^|[。、])車で|車を運転|(?<!転)車の運転/
export const noBicycle =
  /(?<!原動機付)自転車(?:の運転|の話)?(?:で(?:は|も)な(?:い|く)|ではありませ|じゃな(?:い|く)|でな(?:く|い)|以外|は除く|を除[いく])/
const other =
  /歩行者|徒歩|歩く|歩いて|歩きスマホ|押し歩き|押して歩|車いす|車椅子|電動車|モペッ?ド|キックボード|原付|原動機|バイク|四輪|二輪|普通車|自動運転|車種|船舶|自転車以外/
const general =
  /(?:交通違反|違反した|違反をした).{0,12}(?:どうなる|どうなり|どんな処分|手続|流れ|何が起[きこ])|取[り]?締(?:り|まり)の考え方|悪質[・でな、]?危険な違反|検挙(?:の)?対象/
const young = /16歳未満|16才未満|15歳以下|[0-9]{1,2}歳(?:の子)?(?:が|の人が)(?:交通)?違反/
const personal =
  /渡された|もらっ|切られた|もらいました|交付された|警察から|届い|払え|出頭|取り消したい|納付書/
function category(q: string) {
  if (
    unrelated.test(q) ||
    old.test(q) ||
    /アメリカ|フランス|ドイツ|イギリス|英国|米国|韓国|中国で|シンガポール|台湾/.test(q)
  )
    return
  if (/飲酒|酒気帯び|喫煙|タバコ/.test(q) && !/交通|運転|乗車|走行|道路|青切符|赤切符/.test(q)) return
  if (
    /青(?:切符|きっぷ|キップ)(?:の仕組み|とは|って何)|交通反則(?:通告|告知)制度(?:の仕組み|の概要|とは)/.test(
      q,
    ) &&
    !/赤切符|警告|何歳|対象年齢|いつから/.test(q)
  )
    return
  if (
    /スマホ|スマートフォン|携帯電話|カーナビ/.test(q) &&
    /(?:固定し|ホルダー|固定画面|ナビを見|保持しただけ|持っただけ|見ながら運転)/.test(q) &&
    /交通|違反|運転|走行|青切符|反則金|道路交通法/.test(q) &&
    !/眼科|検査|自宅|勤務|仕事|授業|歩き|徒歩|校則|就業規則|許可を取|盗難|修理|費用|取り付け方|取付方法/.test(
      q,
    )
  )
    return 'screen'
  if (points.test(q) && !/いつから|対象者|赤(?:切符|きっぷ|キップ)|検挙の対象|制度の仕組み/.test(q)) return
  if ((personal.test(q) || pay.test(q)) && !/何秒|注視とは/.test(q)) return
  if (
    device.test(q) &&
    screen.test(q) &&
    /注視|運転|走行|青(?:切符|キップ|きっぷ)|反則金|交通(?:違反|ルール)|ながら|道路交通法/.test(q) &&
    !/眼科|検査|視力|子供の視聴|自宅|授業|テレビ|動画編集|仕事中|ゲーム|勉強|室内/.test(q)
  )
    return 'screen'
  if (
    ticket.test(q) &&
    /(?:青(?:切符|キップ|きっぷ)|反則金)(?:って|は|の|が|を)?(?:年齢|対象年齢|何[歳才])|(?:何[歳才]|対象年齢).{0,7}(?:青(?:切符|キップ|きっぷ)|反則金)/.test(
      q,
    )
  )
    return 'ticket'
  if (headphones.test(q) && (ticket.test(q) || action.test(q))) return 'audio'
  if (helmet.test(q) && ticket.test(q)) return 'helmet'
  if (pavement.test(q) && ticket.test(q)) return 'path'
  if (
    young.test(q) &&
    /(?:交通)?違反|青(?:切符|キップ|きっぷ)|反則/.test(q) &&
    !/違反(?:点|金の支払)|違反ではない|未成年者|条例|労基法/.test(q)
  )
    return 'young'
  if (/(?:取[り]?締|検挙|違反行為|交通違反)/.test(q) && general.test(q)) return 'enforcement'
  if (ticket.test(q) && ticketScope.test(q)) return 'ticket'
}

export function missingVehicle(q: string) {
  if (
    (pedal.test(q) && !noBicycle.test(q)) ||
    motor.test(q) ||
    four.test(q) ||
    small.test(q) ||
    other.test(q.replace(noBicycle, '')) ||
    /(?<!交通)反則金(?:の)?(?:納付|支払)|乗用|歩道橋|路面電車|列車|乗客|運転者講習|何歳で免許|本人確認|踏切|危険行為を|進路変更|アメリカ|フランス|中国で|条例違反|校内|規則違反|労基|法令違反|選挙|後部座席/.test(
      q,
    )
  )
    return
  return category(q)
}

export function askVehicle(q: string, text: string): Clarification | undefined {
  const about = missingVehicle(q)
  if (!about) return
  const choices: [string, string, VehicleIcon][] = [
    ['自転車', 'ペダル式', 'cycle'],
    ['普通乗用車', '四輪の自動車', 'car'],
    ['自動二輪車', '普通・大型二輪', 'motor'],
    ['一般原付', '原付バイクなど', 'moped'],
    ['特定小型原付', '区分を確認済み', 'scooter'],
  ]
  const options = choices.filter(
    ([, , icon]) => (about !== 'helmet' || icon !== 'car') && (!noBicycle.test(q) || icon !== 'cycle'),
  )
  return {
    subject: 'road',
    prompt: 'どの乗り物についての質問ですか？',
    detail:
      about === 'screen'
        ? '画面を見たときの状況を確認します。秒数だけで違反かは決まりません。'
        : about === 'helmet'
          ? '着用に関する義務は車両の種類で変わります。'
          : about === 'path'
            ? '歩道を通る条件や、歩行者への注意点を分けて確認します。'
            : '取締りの対象や手続は車種によって変わります。選ぶと、元の質問の続きから確認できます。',
    options: options.map(([label, hint, vehicle]) => ({
      vehicle,
      label,
      hint,
      question: label + 'の運転について。' + text,
    })),
  }
}

// Licence consequences and a specific action are not a request to screen
// the rider's age. Preserve an independent request for both.
export function omitAgeTest(q: string) {
  if (foreignTraffic.test(q) && !/日本(?:で|国内|では|に戻|の制度)/.test(q)) return true
  if (!ticket.test(q) || ageOnly.test(q)) return false
  return points.test(q) || (!!category(q) && !/年齢は|歳のとき|年齢を|生年月日|対象年齢/.test(q))
}

// Only additional context that has a concrete public source. A violation
// report is not a finding of age, licence class or individual liability.
export function trafficAnswers(q: string) {
  const answers = new Set<TrafficAnswer>()
  const kind = category(q)
  if (!kind) return answers
  const ebike = small.test(q)
  const powered = !ebike && motor.test(q)
  const car = !ebike && !powered && four.test(q)
  const cycle =
    pedal.test(q) &&
    !noBicycle.test(q) &&
    !/原動機付(?:け)?自転車|電動バイク|モペッ?ド|フル電動|自転車ではな/.test(q)
  if ((cycle && (ebike || powered || car)) || (!cycle && !ebike && !powered && !car)) return answers
  if (
    kind === 'screen' &&
    (!cycle ||
      /何秒|[0-9一二三]秒|注視(?:って|の意味|とは|の基準)|どの(?:程度|くらい)|どれ(?:くらい|だけ)/.test(q))
  ) {
    answers.add('screen-time')
  }
  if (kind === 'audio' && !cycle) answers.add('vehicle-audio')
  if (kind === 'path' && (car || powered)) answers.add('vehicle-path')
  if (kind === 'helmet') {
    if (cycle) answers.add('cycle-head')
    else if (powered) answers.add('motor-head')
  }
  if (kind === 'young' || kind === 'ticket' || kind === 'enforcement') {
    if (cycle) {
      const enforcement =
        kind === 'enforcement' || /取[り]?締|検挙|直ちに|すぐに|警告|赤(?:切符|きっぷ|キップ)|悪質/.test(q)
      if (enforcement) answers.add('cycle-police')
      if (
        kind === 'young' ||
        /いつから|導入|開始|始ま|施行|対象者|どんな人|誰が|だれが/.test(q) ||
        (!enforcement && !ageOnly.test(q))
      )
        answers.add('cycle-ticket')
    } else answers.add('vehicle-ticket')
  }
  if (kind === 'path' && cycle) answers.add('cycle-police')
  return answers
}
