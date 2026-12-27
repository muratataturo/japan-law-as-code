import type { Guidance } from './guides.ts'
import {
  indicator,
  handSignal,
  ordinarySignal,
  laneMark,
  timingOnly,
  manoeuvreRequests,
  shiftWord,
  turnWord,
  circleWord,
} from '../router/manoeuvres.ts'
import type { Clarification } from './clarify.ts'

export const movementGuides = {
  'road-signal-period': {
    title: '合図は動作が終わるまで続け、終わったらやめます',
    answer:
      '右左折や車線変更の前に合図を始めます。その動作が終わるまで続け、終われば消します。動作をしないのにその合図を出してはいけません。「3秒前」は進路変更の合図を始める時期で、3秒だけ点滅させる決まりではありません。',
    limit:
      '合図だけで優先権は生じません。進路を変える前に後ろと周りの安全を確かめます。環状交差点を出るときにも、出終わるまで合図を続けます。',
    refs: ['traffic.53.1', 'traffic.53.2', 'traffic.53.4', 'trafficOrder.21.1', 'traffic.70.1'],
    sources: ['driversSignal', 'driversChange'],
  },
  'road-signal-pair': {
    title: '同じ方向での進路変更は3秒前、通常の右左折は30m手前です',
    answer:
      '普通乗用車では、進路を変える合図はその動作の3秒前から。通常の交差点を曲がる合図は手前の側端から30m手前で、交差点以外の右左折や転回はその地点から30m手前で始めます。右折の準備で車線を移る場合は、2つの動作の時期をそれぞれ確認します。',
    limit:
      '時速36kmで一定なら3秒で30m進みます。速度によって換算値は変わりますが、合図の基準は変わりません。環状交差点を出る場合は別の時期です。',
    refs: ['traffic.53.1', 'traffic.53.2', 'trafficOrder.21.1', 'trafficOrder.21.2'],
    sources: ['driversSignal', 'driversChange'],
  },
  'road-lamp-actions': {
    title: '徐行・停止は制動灯、後退は後退灯などで知らせます',
    answer:
      '普通車で徐行や停止をしようとするときはブレーキ灯で、後退しようとするときは後退灯で合図できます。手の場合は車の外に腕を斜め下に伸ばし、後退なら手のひらを後ろに向けて腕を前後に動かします。',
    limit:
      '環状交差点でも同じ時期です。動作を終えるまで続けます。灯火の装備基準や故障時の走行可否は別に確認してください。',
    refs: ['traffic.53.1', 'traffic.53.2', 'traffic.53.4', 'trafficOrder.21.1', 'trafficOrder.21.2'],
    sources: ['driversSignal', 'driversChange'],
  },
  'road-yellow-centre': {
    title: '中央線と、同じ方向の車線を分ける線を区別します',
    answer:
      '追越しのため右側部分へのはみ出しを禁じる黄色の中央線が自分側にあるときは、追越しのために道路の右側にはみ出せません。同じ方向の車両通行帯の間の黄線は、進路変更禁止の標示を越えるかを確認します。',
    limit:
      '中央線の規制と追越し自体の禁止は別です。線の色だけで全ての横断や追越しの可否は決まりません。今の標識と標示、目的、対向車や場所ごとの規制を確認してください。',
    refs: ['traffic.17.4', 'traffic.17.5', 'traffic.26_2.3', 'traffic.70.1'],
    sources: ['driversCentre', 'driversChange'],
  },
  'road-access': {
    title: '駐車場などに出入りして歩道を横切る直前に、一時停止します',
    answer:
      '普通乗用車は原則として車道を走ります。道路に面した施設に出入りするため、やむを得ず歩道や路側帯を横切るときは、その直前で一時停止して歩行者を妨げないようにします。歩行者が見当たらないときも停止が必要です。',
    limit:
      '駐車場から出るときも、道路から敷地に入るときも同じです。単なる駐車場内の移動や歩道・路側帯がない出入口はこの規定だけで決めません。道路から右左折して入るときは寄る位置と徐行も確認します。',
    refs: ['traffic.17.1', 'traffic.17.2', 'traffic.25.1', 'traffic.25.2', 'traffic.25_2.1'],
    sources: ['driversWalk', 'driversOut'],
  },
  'road-turn-zone': {
    title: '交差点の手前30mというだけで、すべての車線変更が禁止されるわけではありません',
    answer:
      '通常の交差点と手前の側端から30m以内では、他の自動車を追い越すための進路変更や側方通過が禁止されます。自分が法令上の優先道路を通っている交差点は、この場所による追越し禁止から除かれます。',
    limit:
      '普通乗用車で別の自動車を追い越す場合の話です。追越し以外でも、みだりな変更、後続車への危険、進路変更禁止の標示、指定通行区分は別に確認します。横断歩道・自転車横断帯などには別の規制もあります。',
    refs: [
      'traffic.30.1',
      'traffic.26_2.1',
      'traffic.26_2.2',
      'traffic.26_2.3',
      'traffic.35.1',
      'traffic.38.3',
      'traffic.36.2',
    ],
    sources: ['driversOut', 'driversChange'],
  },
  'road-line-notice': {
    title: '注意喚起表示は、この先の進路変更禁止を知らせます',
    answer:
      '進路変更を禁止する黄色の線の手前に、規制が始まることを知らせる矢羽根型の表示が置かれる場合があります。予告を見た位置だけでは、進路を変える場所でどの標示が適用されるかを決められません。',
    limit:
      '慌てて車線を変えず、標識や道路標示と周囲を確認します。後続車に急な操作をさせるおそれがある進路変更はできません。',
    refs: ['traffic.26_2.2', 'traffic.26_2.3', 'traffic.70.1'],
    sources: ['driversAdvance', 'driversArrow', 'driversChange'],
  },
  'bike-hand-sign': {
    title: '自転車で左へは左腕を水平に、右へは右腕を水平に出す方法があります',
    answer:
      '通常の左折や左への進路変更は、左腕を左へ水平に伸ばすか、右腕を右へ出して肘を垂直に上へ曲げます。右への合図は左右を逆にします。通常の交差点での右左折は手前の側端から30m手前、同じ方向のまま進路を変えるときは3秒前に合図を始めます。',
    limit:
      '自転車の右折方法は自動車と異なります。合図をする場合のほかは両手でハンドルを握り、周囲の安全を確かめてください。環状交差点の出口や緊急時は別に確認します。',
    refs: ['traffic.34.3', 'traffic.53.1', 'traffic.53.4', 'trafficOrder.21.1', 'traffic.70.1'],
    sources: ['bikeSignals', 'driversSignal'],
  },
} satisfies Record<string, Guidance>
type Key = keyof typeof movementGuides
export function signalInformation(q: string) {
  const keys = new Set<Key>()
  const bike =
    /(?:自転車|チャリ|ロードバイク)/.test(q) &&
    !/原動機付|原付|事故|点数|反則金|罰金|損害賠償|海外|盗難|修理|車検|取付|取り付け|電動キック|バイクのウ[ィイ]ンカ/.test(
      q,
    )
  if (
    bike &&
    !circleWord.test(q) &&
    (handSignal.test(q) || /合図/.test(q)) &&
    (turnWord.test(q) || shiftWord.test(q) || /右に|左に|手信号|手の合図/.test(q)) &&
    !/後退|徐行|停止|警察官|合図する警官|誘導|集団|仲間に|手旗|工事現場/.test(q)
  )
    keys.add('bike-hand-sign')
  if (!ordinarySignal(q)) return keys
  if (
    /交差点/.test(q) &&
    /(?:車線|進路)(?:の|を)?(?:変更|変え)|レーンチェンジ/.test(q) &&
    /(?:30|三十)(?:m|メートル)|交差点(?:の)?(?:中|内|付近|直前|手前)/i.test(q) &&
    /禁止|違反|していい|してもいい|認め|可能|できる|できない/.test(q) &&
    !/何秒前|合図の時期/.test(q)
  )
    keys.add('road-turn-zone')
  if (
    /(?:駐車場|店舗|お?店|車庫|道路外|路外|敷地|ガソリンスタンド|コンビニ|スーパー|ガレージ|自宅)/.test(q) &&
    /(?<!横断)歩道(?!橋)|路側帯/.test(q) &&
    /横切|横断|一時停止|止ま|出入|出入り|徐行/.test(q) &&
    !/歩道がな|歩道のない|歩道も路側帯もな|自転車道|占用|許可|歩道切り?下げ|歩道工事|工事費|段差|スロープ|出入口の設置|駐車禁止|路上駐車|横断歩道/.test(
      q,
    )
  )
    keys.add('road-access')
  if (
    indicator.test(q) &&
    (timingOnly(q) ||
      /いつまで|いつ消|何回(?:点滅|出せ)|動作の後|終わったら|行為が終|出したまま|出しっぱなし|続ける|消すタイミング|合図をやめ/.test(
        q,
      ))
  )
    keys.add('road-signal-period')
  if (
    indicator.test(q) &&
    (/3秒.{0,20}30(?:メートル|m)|30(?:メートル|m).{0,20}3秒/i.test(q) ||
      (turnWord.test(q) && shiftWord.test(q) && /どっち|どちら|違い|使い分け/.test(q)))
  )
    keys.add('road-signal-pair')
  if (
    (indicator.test(q) || /制動灯|後退灯|ブレーキ灯/.test(q)) &&
    /(?:停止|徐行|止まる|停車)/.test(q) &&
    /(?:後退|バック)|徐行.{0,6}停止|停止.{0,6}徐行/.test(q)
  )
    keys.add('road-lamp-actions')
  if (
    (laneMark.test(q) || /黄色.{0,8}(?:中央線|センターライン)/.test(q)) &&
    /中央線|センターライン|追い?越|はみ出|対向車線/.test(q) &&
    !/縁石|路側帯|駐車禁止|駐停車/.test(q)
  )
    keys.add('road-yellow-centre')
  if (
    /矢羽根|注意喚起表示|注意喚起の表示|予告標示|予告表示/.test(q) &&
    /車線変更|進路変更|黄(?:色)?(?:の)?線/.test(q)
  )
    keys.add('road-line-notice')
  return keys
}

export function signalClarification(text: string, q: string): Clarification | undefined {
  if (!ordinarySignal(q) || (!indicator.test(q) && !laneMark.test(q) && !/駅前.{0,5}ロータリー/.test(q)))
    return
  if (
    manoeuvreRequests(q).size ||
    signalInformation(q).size ||
    /点滅速度|交差点の信号|点け方の修理|スポーツ|野球|合図でスタート|スマホ|手旗|モールス|灯油|パレード/.test(
      q,
    )
  )
    return
  const option = (label: string, hint: string, context: string) => ({
    symbol: 'car' as const,
    label,
    hint,
    question: context + '。' + text,
  })
  if (laneMark.test(q) && !/縁石|駐停車|駐車|歩道|路側帯|工事費|設置|標識の色|点字ブロック/.test(q))
    return {
      subject: 'road',
      prompt: '黄色い線はどこにありますか？',
      detail:
        '中央線と、同じ方向の車線の境界では、規制される動作が違います。標示の位置が不明な場合は、線の位置や標識を確認してください。',
      options: [
        option(
          '同じ向きの車線の間',
          '車線を移るときの規制と例外',
          '普通車で同じ方向の車線境界の黄色の実線を越えて車線変更していいですか',
        ),
        option(
          '対向車線との境',
          '追越しのため、中央線を越える場合',
          '普通車で対向車線との黄色い中央線を越えて追い越す場合',
        ),
        option(
          '禁止区間の手前の表示',
          '進路変更禁止の注意喚起表示',
          '進路変更禁止の注意喚起表示だけを見た場合',
        ),
      ],
    }
  if (/ロータリー/.test(q) && indicator.test(q) && !/環状交差点の標識(?:が|を)(?:ある|確認)/.test(q))
    return {
      subject: 'road',
      prompt: '環状交差点の標識がありますか？',
      detail:
        '駅前などのロータリーは、形だけで環状交差点と確定できません。標識や出たい出口を確認してください。',
      options: [
        option(
          '標識がある',
          '環状交差点での合図を確認',
          '普通車で環状交差点の標識があるラウンドアバウトの出口のウインカーについて',
        ),
        option(
          '指定はない通常の交差点',
          '曲がる位置と合図を確認',
          '普通車で通常の交差点を右左折する場合のウインカーについて',
        ),
      ],
    }
  if (
    !/ウ[ィイ]ンカ|う[ぃい]んかー|方向指示[器機]|車(?:の|で|を運転).{0,15}合図|運転.{0,6}合図/.test(q) ||
    /意味|故意|理由|なぜ|つけ忘れ|あげる|相手|前の車|後ろの車|進路の妨害|整備|故意|私有地|何色|点滅音|手でやる|安い|値段|売っ|購入|教習所/.test(
      q,
    )
  )
    return
  return {
    subject: 'road',
    prompt: 'どの動作の合図ですか？',
    detail: '普通乗用車での合図は、曲がる場合と車線を移る場合で基準が異なります。',
    options: [
      option('交差点で曲がる', '右折または左折の合図', '普通車で通常の交差点を右左折する場合の合図について'),
      option('車線を移る', '同じ方向に走りながら進路を変更', '普通車で車線変更する場合の合図について'),
      option('転回する', 'Uターンするとき', '普通車で転回する場合の合図について'),
      option('環状交差点を出る', '標識のあるラウンドアバウト', '普通車で環状交差点の出口の合図について'),
      option(
        '2つの基準を比べる',
        '進路変更と右左折の違い',
        '普通車で進路変更と右左折の合図で3秒と30mの違いを比べたい',
      ),
    ],
  }
}
