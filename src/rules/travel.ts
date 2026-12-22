import { choice, result, review, rule, type StepFn } from '../engine.ts'

const area = '道路交通'
const undecided = 'このほかの条件がある・分からない'
const safe = 'ほかの標識・指示や道路の状況に従い、安全を確認してください。'
const text = (page: number, title: string) => ({
  title: '警察庁「交通の方法に関する教則」' + title,
  url: 'https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=' + page,
})
export const travelSources = {
  lights: text(93, '信号の意味（点灯・矢印）'),
  flash: text(94, '信号の意味（点滅・停止位置）'),
  speed: {
    title: '警察庁「生活道路における自動車の法定速度」',
    url: 'https://www.npa.go.jp/bureau/traffic/seikatsudouro/seikatsudoro.html',
  },
  main: text(72, '高速道路の走り方'),
  seat: {
    title: '警察庁「全ての座席でシートベルトを着用しましょう」',
    url: 'https://www.npa.go.jp/bureau/traffic/anzen/seatbelt.html',
  },
  phone: {
    title: '警察庁「運転中のスマートフォン・携帯電話等使用」',
    url: 'https://www.npa.go.jp/bureau/traffic/keitai/info.html',
  },
  sober: {
    title: '警察庁「飲酒運転を絶対にしない、させない」',
    url: 'https://www.npa.go.jp/bureau/traffic/insyu/info.html',
  },
  brake: text(51, 'ブレーキの掛け方'),
  two: text(25, '自転車等の走り方'),
}
function hold(step: StepFn, reason: string, ref: string, ...refs: string[]) {
  step('保留する理由', reason, ref, ...refs)
  return review(reason)
}

const lights = rule({
  id: 'lightphase',
  area,
  name: '信号の色・点滅と進行の条件',
  question: '赤の点滅で自転車は一時停止？',
  primary: 'traffic.7.1',
  reading: [travelSources.lights, travelSources.flash],
  scope:
    '従う信号が分かっていて、停止位置を越える前の直進または横断を始める場面。警察官の指示、右左折、横断途中、踏切や交通の詰まりは別に確認します。',
  fields: {
    traveler: choice('進み方', {
      car: '自動車で直進',
      cycle: '自転車で車道を直進（車両用信号に従う）',
      walk: '歩行者として横断を始める',
      crossing: '普通自転車で横断歩道を直進（人の形の信号に従う）',
      review: undecided,
    }),
    lamp: choice(
      '従う信号の表示',
      {
        red: '赤の点灯（進める矢印なし）',
        blinkRed: '赤の点滅',
        amber: '黄の点灯（車両は安全に停止できる）',
        near: '黄に変わった時に停止位置に近く安全に止まれない',
        blinkAmber: '黄の点滅',
        green: '青の点灯',
        ahead: '赤か黄と同時に、直進方向の青矢印',
        walkRed: '人の形の赤',
        walkBlink: '人の形の青の点滅',
        walkGreen: '人の形の青の点灯',
        review: '警察官の指示・別の矢印・表示不明など',
      },
      '警察官の手信号などがある場合や、どの信号に従うか不明な場合は最後の項目を選んでください。',
    ),
  },
  inputRefs: () => ['traffic.7.1', 'trafficOrder.2.1', 'trafficOrder.2.4', 'trafficOrder.2.5'],
  run({ traveler, lamp }, step) {
    const pedestrian = traveler === 'walk'
    const crossing = traveler === 'crossing'
    const human = lamp === 'walkRed' || lamp === 'walkGreen' || lamp === 'walkBlink'
    const approach = pedestrian || crossing
    if (
      traveler === 'review' ||
      lamp === 'review' ||
      (human && !approach) ||
      (crossing && !human) ||
      (pedestrian && (lamp === 'near' || lamp === 'ahead'))
    )
      return hold(
        step,
        'その人や車両が従うべき信号・方向、専用表示や警察官の指示を確認してください。',
        'traffic.7.1',
        'trafficOrder.2.1',
        'trafficOrder.2.3',
        'trafficOrder.2.4',
        'trafficOrder.2.5',
      )
    step(
      'どの信号を見るか',
      approach
        ? '横断を始める前の対面信号を確認します。'
        : '停止位置の手前で、直進に適用される対面信号を確認します。',
      'traffic.7.1',
      'trafficOrder.2.1',
      ...(crossing ? ['trafficOrder.2.4', 'trafficOrder.2.5'] : []),
    )
    const pause = lamp === 'blinkRed' && !pedestrian
    const caution = lamp === 'blinkAmber' || (pedestrian && lamp === 'blinkRed')
    const block = lamp === 'red' || lamp === 'walkRed' || lamp === 'walkBlink' || lamp === 'amber'
    const headline = pause
      ? '停止位置で一時停止が必要です'
      : caution
        ? '他の交通に注意して進めます'
        : block
          ? approach
            ? '横断を始めてはいけません'
            : '停止位置を越えて進んではいけません'
          : lamp === 'near'
            ? '安全に止まれない場合の例外に該当します'
            : lamp === 'ahead'
              ? '青矢印の方向へ直進できます'
              : approach
                ? '信号上は横断を始められます'
                : '信号上は直進できます'
    const detail = pause
      ? '停止線があればその直前です。線のない交差点では原則その直前です。徐行だけでは足りません。'
      : caution
        ? '黄の点滅と、歩行者に対する赤の点滅では、周囲の交通に注意が必要です。'
        : lamp === 'near'
          ? '黄に変わった瞬間に、停止位置に近すぎて安全に停止できない場合に限ります。加速して通過するための例外ではありません。'
          : lamp === 'amber' || lamp === 'walkBlink'
            ? pedestrian
              ? 'すでに横断中の歩行者は、速やかに渡り終えるか、横断をやめて引き返します。'
              : '青の点滅や黄の点灯を、急いで進む合図と考えないでください。'
            : lamp === 'ahead'
              ? '赤や黄の点灯中でも、車両は点灯した青矢印の方向に進めます。'
              : '赤は停止、青でも他の交通への注意が必要です。'
    step('信号の意味', headline + ' ' + detail, 'trafficOrder.2.1', ...(crossing ? ['trafficOrder.2.4'] : []))
    return result('calculated', headline, detail + safe, {
      blocked: Number(block),
      pause: Number(pause),
      caution: Number(caution),
    })
  },
})

const speeds = rule({
  id: 'speedlimit',
  area,
  name: '普通乗用車の最高速度',
  question: '生活道路の制限速度は30キロ？',
  primary: 'traffic.22.1',
  reading: [travelSources.speed, travelSources.main],
  scope:
    '2026年9月1日以降の四輪の普通乗用車。けん引・緊急走行・他の車種は対象外です。指定のない道路は構造等から判定し、違反の認定や安全な実走速度の推定はしません。',
  fields: {
    zone: choice(
      '普通乗用車を運転する道路',
      {
        local: '一般道で中央線・車両通行帯も往復の分離もない',
        line: '一般道で中央線または車両通行帯あり',
        divider: '一般道で法令所定の分離帯・柵などにより往復分離',
        motor: '自動車専用道路（高速自動車国道の本線等を除く）',
        motorway: '高速自動車国道の往復分離された本線・接続する加減速車線',
        twoWay: '高速自動車国道の対面通行の本線（構造上の往復分離なし）',
        unknown: '四輪の普通乗用車だが道路の区分が不明',
        review: '普通乗用車以外・けん引・緊急走行・ほかの条件',
      },
      '一般道の選択肢では自動車専用道路・高速自動車国道を除きます。外側線や路側帯の線だけでは中央線になりません。',
    ),
    posted: choice(
      'この車に適用される最高速度の標識・標示',
      {
        none: '指定がないことを確認済み',
        k20: '20 km/h',
        k30: '30 km/h',
        k40: '40 km/h',
        k50: '50 km/h',
        k60: '60 km/h',
        k70: '70 km/h',
        k80: '80 km/h',
        k90: '90 km/h',
        k100: '100 km/h',
        k110: '110 km/h',
        k120: '120 km/h',
        review: 'ほかの数値・適用区間や指定の有無が不明',
      },
      '実際の走行速度ではありません。区域や時間帯、自分の車線に有効な指定か確認してください。',
    ),
  },
  inputRefs: () => ['traffic.22.1', 'trafficOrder.11.1', 'trafficOrder.27.1', 'trafficOrder.27_2.1'],
  run({ zone, posted }, step) {
    if (zone === 'review')
      return hold(
        step,
        'この判定は四輪の普通乗用車の通常走行に限ります。車種やけん引の有無を確認してください。',
        'traffic.22.1',
        'trafficOrder.11.1',
        'trafficOrder.12.1',
        'trafficOrder.27.1',
      )
    if (posted === 'review')
      return hold(
        step,
        'まず該当する標識・標示の指定速度を確認してください。車種や日時で指定が変わる場合もあります。',
        'traffic.22.1',
      )
    const specified = posted !== 'none'
    step(
      '速度の指定が優先',
      specified ? '適用される指定速度を使います。' : '指定がないので、道路の区分で定まる法定速度を使います。',
      'traffic.22.1',
    )
    if (!specified && zone === 'unknown')
      return hold(
        step,
        '中央線・車両通行帯や往復の分離、自動車専用道路・高速自動車国道の区別を確認してください。道幅だけでは決まりません。',
        'trafficOrder.11.1',
        'trafficOrder.27.1',
        'trafficOrder.27_2.1',
      )
    const kph = specified ? Number(posted.slice(1)) : zone === 'local' ? 30 : zone === 'motorway' ? 100 : 60
    const reason = specified
      ? '標識・標示がこの時間、この車両と進行方向に有効であることが前提です。'
      : zone === 'local'
        ? '一般道路で施行令第11条第1号のいずれにも該当しないため、2026年9月1日から30 km/hです。'
        : zone === 'motorway'
          ? '往復分離された高速自動車国道の本線等を非けん引の普通乗用車で走る場合です。'
          : zone === 'twoWay'
            ? '高速自動車国道でも、往復が構造上分離されていない対面通行の本線には一般道路の規定が適用されます。'
            : '施行令第11条第1号に該当する一般道路です。'
    const refs = specified
      ? []
      : zone === 'twoWay'
        ? ['trafficOrder.11.1', 'trafficOrder.27_2.1']
        : zone === 'motorway'
          ? ['trafficOrder.27.1', 'trafficOrder.27_2.1']
          : ['trafficOrder.11.1']
    step('最高速度は時速' + kph + 'キロ', reason, 'traffic.22.1', ...refs)
    step(
      '安全な速度',
      '上限内でも、道路や交通の状況に応じて危険のない速度に落とす義務があります。',
      'traffic.70.1',
    )
    return result(
      'calculated',
      '最高速度は ' + kph + ' km/h です',
      reason + ' 上限まで出してよいとは限りません。',
      { kph, posted: Number(specified) },
    )
  },
})
const belt = rule({
  id: 'seatbelt',
  area,
  name: 'シートベルトの着用義務と例外',
  question: '一般道の後部座席もシートベルトが必要？',
  primary: 'traffic.71_3.1',
  reading: [travelSources.seat],
  scope:
    '座席ベルトの備付義務がある普通乗用車。幼児のチャイルドシート、タクシーなどの業務上の例外、点数・罰則は別に確認します。',
  fields: {
    seat: choice('確認する座席', { driver: '運転席', front: '助手席', rear: '後部座席', review: undecided }),
    beltCase: choice(
      '着用についての事情',
      {
        normal: '例外なし（通常の運転）',
        backing: '車を後退させているとき（他の例外なし）',
        ill: '疾病により装着が療養上適当でない',
        health: '負傷・障害・妊娠により装着が療養上または健康保持上適当でない',
        pregnancy: '妊娠中だが装着に支障なし・ほかの例外なし',
        review: '幼児・特殊な業務・体格・装着の適否が不明など',
      },
      '妊娠や病名だけでは決まりません。健康上の適否は医師などに確認してください。',
    ),
  },
  inputRefs: () => ['traffic.71_3.1', 'traffic.71_3.2', 'trafficOrder.26_3_2.1', 'trafficOrder.26_3_2.2'],
  run({ seat, beltCase }, step) {
    if (seat === 'review' || beltCase === 'review')
      return hold(
        step,
        '座席・年齢・装着の適否や例外の要件を確認してください。幼児用補助装置は別の規定です。',
        'traffic.71_3.1',
        'traffic.71_3.2',
        'traffic.71_3.3',
        'trafficOrder.26_3_2.1',
        'trafficOrder.26_3_2.2',
      )
    const driver = seat === 'driver'
    const law = driver ? 'traffic.71_3.1' : 'traffic.71_3.2'
    const order = driver ? 'trafficOrder.26_3_2.1' : 'trafficOrder.26_3_2.2'
    step(
      '運転者の義務',
      driver
        ? '運転者は自らベルトを装着します。'
        : '助手席も後部座席も、運転者には同乗者にベルトを装着させる義務があります。',
      law,
    )
    const exempt = beltCase === 'ill' || beltCase === 'health' || (driver && beltCase === 'backing')
    const reason =
      beltCase === 'backing'
        ? '後退させるための例外は運転者本人に限られ、同乗者には及びません。'
        : beltCase === 'pregnancy'
          ? '妊娠中というだけでは着用義務の例外になりません。'
          : exempt
            ? '装着が療養上または健康保持上適当でないという確認が前提です。該当性をここで診断することはできません。'
            : '一般道と高速道路で着用義務は共通です。'
    step(
      '例外への該当',
      reason,
      law,
      order,
      ...(beltCase === 'backing' && !driver ? ['trafficOrder.26_3_2.1'] : []),
    )
    return result(
      'calculated',
      exempt
        ? '確認した事情では着用義務の例外です'
        : driver
          ? '運転者本人の着用が必要です'
          : '運転者は同乗者に着用させる必要があります',
      reason,
      { required: Number(!exempt), own: Number(driver) },
    )
  },
})

const phone = rule({
  id: 'drivephone',
  area,
  name: '運転中の通話と画面の注視',
  question: '自動車や自転車の運転中にスマホを手で持って通話できる？',
  primary: 'traffic.71.1',
  reading: [travelSources.phone],
  scope:
    '自動車・原付・自転車の運転者について道路交通法第71条第5号の5を確認します。手で保持する必要のある無線通話装置や通常のスマホ等が対象です。法定の安全装置、地域の規則や罰則は別です。',
  fields: {
    moving: choice(
      '乗り物と動き',
      {
        car: '自動車で走行中',
        moped: '原付で走行中',
        cycle: '自転車で走行中',
        stopped: '自動車・原付・自転車が完全に停止中',
        review: undecided,
      },
      '徐行や、渋滞で少しずつ進んでいるときは走行中です。',
    ),
    phoneUse: choice(
      '通話や画面の見方',
      {
        call: '携帯電話を手で持って通話（緊急の例外なし）',
        screen: 'スマホ等の画面を注視（固定した端末も含む）',
        emergency: '傷病者の救護・公共の安全のため、走行中に緊急やむを得ず手持ち通話',
        carry: '手に持っただけで通話も画面の注視もない',
        review: '短い視線・ハンズフリー・操作だけ・機器や事情が不明など',
      },
      '見た秒数だけで「注視」かは確定できません。通話の緊急例外と画面の注視は区別します。',
    ),
  },
  inputRefs: () => ['traffic.71.1', 'traffic.70.1'],
  run({ moving, phoneUse }, step) {
    if (moving === 'review' || phoneUse === 'review')
      return hold(
        step,
        '乗り物と完全停止の有無、通話方法、画面への視線や地域の規則を確認してください。走行中は操作せず、安全な場所に止まってください。',
        'traffic.71.1',
        'traffic.70.1',
      )
    const stopped = moving === 'stopped'
    step(
      '完全に停止中か',
      stopped
        ? 'この号は停止しているときを除きます。停止位置の適否は別です。'
        : '走行中は自転車や原付にも適用されます。',
      'traffic.71.1',
    )
    const banned = !stopped && (phoneUse === 'call' || phoneUse === 'screen')
    const detail = stopped
      ? '完全に停止している間に限ります。停止場所や安全、再発進時の注意は別に必要です。'
      : phoneUse === 'emergency'
        ? '救護や公共の安全のため緊急やむを得ない通話に限る例外です。画面の注視まで認める規定ではありません。'
        : phoneUse === 'screen'
          ? '固定した画面でも注視は禁止です。秒数だけで線引きする規定ではありません。'
          : phoneUse === 'call'
            ? '手で保持して使う携帯電話による通常の通話は禁止です。'
            : '通話も画面の注視もない前提です。端末を持った運転が安全であることを意味しません。'
    step('第71条第5号の5の範囲', detail, 'traffic.71.1')
    step(
      '安全の確保',
      '他人に危害を及ぼさないよう確実に操作し、周囲に注意する義務があります。',
      'traffic.70.1',
    )
    return result(
      'calculated',
      banned ? 'この使い方は走行中に禁止されています' : 'この号の禁止には該当しない場合です',
      detail + ' 使用は安全な場所に駐車してからにしてください。',
      { banned: Number(banned) },
    )
  },
})

const alcohol = rule({
  id: 'drivealcohol',
  area,
  name: '飲酒運転と車・酒の提供、同乗',
  question: '飲酒した人に車を貸したり送ってもらったりしていい？',
  primary: 'traffic.65.1',
  reading: [travelSources.sober],
  scope:
    '道路での車両等の運転と、その周りの行為の禁止を確認します。酒気が残るか、何時間で運転できるか、刑罰や行政処分は判定しません。',
  fields: {
    scene: choice('確認する行為と状況', {
      drive: '酒気を帯びて車を運転する',
      cycle: '酒気を帯びて自転車に乗って運転する',
      lend: '酒気を帯び、飲酒運転するおそれのある人に車両を貸す',
      serve: '飲酒運転するおそれのある人に酒を出す・勧める',
      ride: '運転者の酒気を知り、自分を送るよう依頼してその人が飲酒運転する自家用車に同乗',
      morning: '翌朝・仮眠後などで酒気が残るか不明',
      review: undecided,
    }),
  },
  inputRefs: () => ['traffic.65.1', 'traffic.65.2', 'traffic.65.3', 'traffic.65.4'],
  run({ scene }, step) {
    const caution = '酒気が残る可能性があれば運転せず、代行や公共交通機関などを利用してください。'
    step(
      '運転の禁止',
      '酒気を帯びて車両等を運転することは禁止です。自転車も含まれます。',
      'traffic.65.1',
      'traffic.2.1',
    )
    if (scene === 'morning')
      return hold(
        step,
        '睡眠時間・経過時間や自覚症状だけでは、酒気が抜けたとは判断できません。' + caution,
        'traffic.65.1',
      )
    if (scene === 'review')
      return hold(
        step,
        '運転の状況、酒気の認識、車両の種類、送迎を依頼したかなどで条件が変わります。' + caution,
        'traffic.65.1',
        'traffic.65.2',
        'traffic.65.3',
        'traffic.65.4',
      )
    const paragraph = scene === 'lend' ? 2 : scene === 'serve' ? 3 : scene === 'ride' ? 4 : 1
    const action =
      scene === 'lend'
        ? 'その人に車両を提供すること'
        : scene === 'serve'
          ? '酒を提供したり飲酒を勧めたりすること'
          : scene === 'ride'
            ? '酒気を知って送迎を求め、その車に同乗すること'
            : '酒気を帯びて運転すること'
    step(
      '確認した行為',
      action + 'は禁止です。罰則の要件と運転の禁止は区別します。',
      'traffic.65.' + paragraph,
    )
    return result('calculated', action + 'は禁止です', caution, { banned: 1, paragraph })
  },
})
const brake = rule({
  id: 'hardbrake',
  area,
  name: '急ブレーキの禁止と危険回避',
  question: '危険を避けるため急ブレーキをかけたら違反になる？',
  primary: 'traffic.24.1',
  reading: [travelSources.brake],
  scope:
    '車両等の急な停止・急激な減速について、第24条の禁止だけを確認します。実際の危険や回避方法の適否、過失割合は判定しません。',
  fields: {
    decel: choice('ブレーキによる減速', {
      stop: '急に停止させる',
      slow: '速度を急激に減らす',
      ordinary: '急停止・急減速にならない',
      review: undecided,
    }),
    necessity: choice('危険を防ぐ必要性', {
      unavoidable: '危険を防ぐためやむを得ない',
      avoidable: '危険を防ぐためやむを得ない事情はない',
      review: 'ほかの方法で避けられたか不明',
    }),
  },
  inputRefs: () => ['traffic.24.1', 'traffic.70.1'],
  run({ decel, necessity }, step) {
    if (decel === 'review' || (decel !== 'ordinary' && necessity === 'review'))
      return hold(
        step,
        '急停止・急減速に当たるか、危険を防ぐためやむを得なかったかを個別に確認してください。路面が凍結しているだけでは決まりません。',
        'traffic.24.1',
        'traffic.70.1',
      )
    const sudden = decel !== 'ordinary'
    const banned = sudden && necessity === 'avoidable'
    step(
      '急停止または急減速',
      sudden ? '第24条の急ブレーキに当たる前提です。' : '急停止にも急減速にもならない前提です。',
      'traffic.24.1',
    )
    const detail = !sudden
      ? '第24条の急ブレーキに該当しない場合です。'
      : banned
        ? '危険を防ぐためやむを得ない場合以外、急ブレーキは禁止です。'
        : '危険を防ぐためにどうしても必要な場合に限り例外です。危険を感じたことだけでは決まりません。'
    step('危険防止の例外', detail, 'traffic.24.1', 'traffic.70.1')
    return result(
      'calculated',
      banned ? '第24条で禁止される急ブレーキです' : '第24条の禁止には該当しない場合です',
      detail + ' 路面や交通に応じて安全な速度で運転してください。',
      { banned: Number(banned) },
    )
  },
})

const parallel = rule({
  id: 'sidebyside',
  area,
  name: '自転車で横に並んで走る条件',
  question: '自転車で友だちと2台並んで走れる？',
  primary: 'traffic.19.1',
  reading: [travelSources.two],
  scope:
    '道路で自転車同士が横に並んで走る場合の並進禁止と例外です。追越しの一瞬や押し歩き、走行場所の可否は別に確認します。',
  fields: {
    formation: choice(
      '横に並ぶ自転車の台数と種類',
      {
        pair: '2台とも普通自転車',
        many: '3台以上の自転車',
        different: '2台で普通自転車以外を含む',
        unknown: '2台だが普通自転車かは分からない',
        review: undecided,
      },
      '普通自転車は車体の大きさや構造等に要件があります。台数は並んで走る自分の自転車も含めます。',
    ),
    permission: choice('並進できる旨の道路標識・標示', {
      yes: '並進可の指定あり',
      no: '指定なしを確認済み',
      review: '標識などを未確認',
    }),
  },
  inputRefs: () => ['traffic.19.1', 'traffic.63_5.1', 'traffic.63_3.1'],
  run({ formation, permission }, step) {
    if (formation === 'review')
      return hold(
        step,
        '並んで走る自転車の種類・台数・通行状況を確認してください。',
        'traffic.19.1',
        'traffic.63_5.1',
      )
    const tooMany = formation === 'many'
    const mixed = formation === 'different'
    const disallowed = tooMany || mixed || permission === 'no'
    step('軽車両の原則', '自転車は軽車両で、並進は原則禁止です。', 'traffic.2.1', 'traffic.19.1')
    if (!disallowed && (formation === 'unknown' || permission === 'review'))
      return hold(
        step,
        '2台とも普通自転車か、並進可の標識・標示があるかを確認するまで、並んで走らないでください。',
        'traffic.63_5.1',
        'traffic.63_3.1',
      )
    const detail = tooMany
      ? '並進可の区間でも3台以上の並進はできません。'
      : mixed
        ? '例外は普通自転車同士に限られます。'
        : permission === 'no'
          ? '並進可の指定がなければ、2台とも普通自転車でも例外は適用されません。'
          : '並進可の指定がある道路で普通自転車2台が並ぶ場合です。'
    step('普通自転車の例外', detail, 'traffic.63_5.1', 'traffic.63_3.1')
    return result(
      'calculated',
      disallowed ? 'この条件では並進できません' : 'この条件では2台での並進が認められます',
      detail + safe,
      { banned: Number(disallowed) },
    )
  },
})

export const travelRules = [lights, speeds, belt, phone, alcohol, brake, parallel]
