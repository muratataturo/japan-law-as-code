import { choice, integer, result, review, rule, type StepFn } from '../engine.ts'

const area = '道路交通'
const guide = (page: number, part: string) => ({
  title: '警察庁「交通の方法に関する教則」' + part,
  url: 'https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=' + page,
})
export const roadSources = {
  walk: guide(12, '歩行者の通る場所'),
  foot: guide(13, '横断の仕方'),
  bike: {
    title: '警察庁「自転車の交通ルール」',
    url: 'https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html',
  },
  passing: {
    title: '警察庁「自動車等が自転車等の右側を通過する場合の通行方法」',
    url: 'https://www.npa.go.jp/bureau/traffic/bicycle/202603.pdf#page=1',
  },
  overtake: guide(55, '追越しの方法'),
  cross: {
    title: '警察庁「横断歩道は歩行者優先です」',
    url: 'https://www.npa.go.jp/bureau/traffic/oudanhodou/info.html',
  },
  crosswalk: guide(47, '横断歩道と歩行者の保護'),
  intersection: guide(57, '交差点での注意'),
  slow: guide(51, '徐行しなければならない場合'),
  rail: guide(65, '踏切の通り方'),
  emergency: guide(45, '緊急自動車の優先'),
  horn: guide(53, '警音器の使い方'),
  bus: guide(48, '通学通園バスの側方を通過するとき'),
}
const other = 'ほかの条件がある・分からない'
const safety = '別の禁止や指示がないかも確かめ、安全に通行してください。'
const slowText = '徐行は直ちに停止できる速度です。'
function hold(step: StepFn, message: string, ref: string, ...refs: string[]) {
  step('判定を保留する理由', message, ref, ...refs)
  return review(message)
}

const walkedge = rule({
  id: 'walkedge',
  area,
  name: '歩行者が歩く側と場所',
  question: '歩道がない道は右と左のどちらを歩く？',
  primary: 'traffic.10.1',
  reading: [roadSources.walk],
  scope: '道路に沿って歩く一般の歩行者を対象とします。横断中や行列、個別の通行指示は含みません。',
  fields: {
    route: choice(
      '歩道・十分な幅の路側帯と車道の区別',
      {
        path: '区別があり、歩道や十分な幅の路側帯を通れる',
        marked: '歩道に普通自転車の通行指定部分がある',
        blocked: '区別はあるが、工事などやむを得ない事情で通れない',
        none: '区別なし。右端を通れる',
        danger: '区別なし。右端は危険、またはやむを得ない事情あり',
        review: other,
      },
      '歩行に十分な幅の路側帯があれば、歩道がなくても「区別あり」です。',
    ),
  },
  inputRefs: () => ['traffic.10.1', 'traffic.10.2', 'traffic.10.3'],
  run({ route }, step) {
    if (route === 'review')
      return hold(
        step,
        '十分な幅の路側帯の有無と、やむを得ない事情を確認します。',
        'traffic.10.1',
        'traffic.10.2',
      )
    const required = route === 'path' || route === 'marked'
    const separate = required || route === 'blocked'
    const right = route === 'none'
    const avoid = route === 'marked'
    const text = required
      ? '歩道または十分な幅の路側帯を通ります'
      : separate
        ? '歩道等を通る義務の例外です'
        : right
          ? '道路の右側端に寄って歩きます'
          : '道路の左側端に寄って歩くことができます'
    step('歩道等の区別と例外', text, separate ? 'traffic.10.2' : 'traffic.10.1')
    if (avoid) step('自転車の指定部分', '指定部分をできるだけ避ける努力義務があります。', 'traffic.10.3')
    return result(
      'calculated',
      text,
      avoid
        ? '普通自転車の指定部分はできるだけ避けてください。'
        : separate
          ? '歩道等と車道の区別のない道の右側通行とは条件が異なります。'
          : '右端が危険な場合などに限り、左端の通行が認められます。',
      { path: +required, right: +right, leftOption: +(route === 'danger'), avoid: +avoid },
    )
  },
})

const footcross = rule({
  id: 'footcross',
  area,
  name: '歩行者の横断場所と斜め横断',
  question: '歩いて道路を斜めに横断できる？近くの横断歩道を使う必要はある？',
  primary: 'traffic.12.1',
  reading: [roadSources.foot],
  scope:
    '一般の歩行者の横断場所・向きと車両等の直前直後を確認します。信号や警察官の指示も別に守る必要があります。',
  fields: {
    place: choice(
      '横断しようとする場所',
      {
        on: '横断歩道を使う',
        near: '近くに横断歩道があるが使わない',
        far: '近くに横断歩道はない',
        forbidden: '標識・標示で歩行者の横断が禁止された部分',
        review: other,
      },
      '横断禁止の指定があれば、その選択肢を選んでください。「付近」の距離を一律には決められません。',
    ),
    direction: choice('道路を渡る向き', {
      straight: '斜めではない',
      allowed: '標識・標示で斜め横断可とされた交差点',
      diagonal: '斜めに渡る。斜め横断可の指定なし',
      review: other,
    }),
    position: choice('車や路面電車との位置', {
      apart: '直前・直後ではない',
      signal: '直前・直後だが、信号や警察官等の手信号に従う',
      close: '直前・直後で、信号等に従う例外はない',
      review: other,
    }),
  },
  inputRefs: () => ['traffic.12.1', 'traffic.12.2', 'traffic.13.1', 'traffic.13.2'],
  run({ place, direction, position }, step) {
    if ([place, direction, position].includes('review'))
      return hold(
        step,
        '横断禁止の標識、横断歩道との位置、渡る向きと信号の指示を確認するまで横断を控えてください。',
        'traffic.12.1',
        'traffic.12.2',
        'traffic.13.1',
        'traffic.13.2',
      )
    const location = place === 'near' || place === 'forbidden'
    const slant = direction === 'diagonal'
    const close = position === 'close' && place !== 'on'
    step(
      '横断場所',
      place === 'forbidden'
        ? '横断禁止の指定があります。'
        : place === 'near'
          ? '付近の横断歩道を使う必要があります。'
          : '横断歩道の利用と横断禁止の条件を確認しました。',
      'traffic.12.1',
      'traffic.13.2',
    )
    step(
      '斜め横断',
      slant ? '指定の例外がない斜め横断です。' : '禁止される斜め横断には該当しません。',
      'traffic.12.2',
    )
    step(
      '直前・直後',
      close
        ? '車両等の直前直後で、横断歩道も信号等の例外もありません。'
        : '直前・直後の禁止の対象外、または例外です。',
      'traffic.13.1',
    )
    const restricted = location || slant || close
    return result(
      'calculated',
      restricted ? 'その渡り方はできません' : '確認した横断場所・方法の禁止には当たりません',
      restricted
        ? '場所・向き・車との位置のどの条件が問題か、下の根拠で確認してください。'
        : '信号を守り、左右の安全を確かめてから渡ってください。',
      { restricted: +restricted, location: +location, slant: +slant, close: +close },
    )
  },
})

const bikestrip = rule({
  id: 'bikestrip',
  area,
  name: '自転車で通れる路側帯',
  question: '自転車は右側の路側帯を走っていい？',
  primary: 'traffic.17_3.1',
  reading: [roadSources.bike],
  scope:
    '通常の自転車に乗って道路に沿って進む場合の路側帯を確認します。歩道、車道外側線だけの路肩、自転車道は対象外です。',
  fields: {
    strip: choice('進行方向から見た路側帯の位置・標示', {
      left: '左側。自転車の通行を禁止する標示なし',
      right: '右側の路側帯',
      closed: '歩行者用など、自転車の通行を禁止する標示あり',
      review: other,
    }),
    crowd: choice('歩行者の通行への影響', {
      clear: '著しく妨げる状況ではない',
      blocked: '著しく妨げることになる',
      review: other,
    }),
  },
  inputRefs: () => ['traffic.17_3.1', 'traffic.17_3.2', 'traffic.2.1'],
  run({ strip, crowd }, step) {
    if (strip === 'review' || (strip === 'left' && crowd === 'review'))
      return hold(
        step,
        '路側帯の区画、左右、標示と歩行者への影響を確かめてください。',
        'traffic.17_3.1',
        'traffic.2.1',
      )
    const allowed = strip === 'left' && crowd === 'clear'
    step(
      '左側の通行できる路側帯か',
      strip !== 'left'
        ? '右側または通行を禁止する標示があります。'
        : crowd === 'blocked'
          ? '歩行者の通行を著しく妨げます。'
          : '左側で、禁止標示も著しい妨げもありません。',
      'traffic.17_3.1',
      'traffic.2.1',
    )
    if (allowed) step('通行方法', '歩行者の通行を妨げない速度と方法が必要です。', 'traffic.17_3.2')
    return result(
      'calculated',
      allowed ? '歩行者に配慮して左側の路側帯を通行できます' : 'その路側帯を自転車で走ることはできません',
      allowed
        ? '著しい妨げがない場合も、実際の通行では歩行者を妨げない速度と方法を守ります。'
        : '歩道の通行可否は別の条件で確認します。',
      { allowed: +allowed },
    )
  },
})

const bikefoot = rule({
  id: 'bikefoot',
  area,
  name: '歩道を走る普通自転車の位置・徐行・停止',
  question: '自転車で歩道を走るとき、どこで徐行や一時停止をする？',
  primary: 'traffic.63_4.2',
  reading: [roadSources.bike],
  scope:
    '普通自転車で歩道を通れる条件を満たし、警察官等による通行禁止の指示がない場合に限ります。歩道に入れるかは別の判定です。',
  fields: {
    situation: choice(
      '普通自転車通行指定部分の有無と歩行者',
      {
        regular: '指定なし。歩行者の通行を妨げない',
        blocked: '指定なし。進むと歩行者の通行を妨げる',
        marked: '指定部分を通る・通ろうとする歩行者がいるが、妨げない',
        obstruct: '指定部分で歩行者の通行を妨げることになる',
        empty: '指定部分を通る・通ろうとする歩行者がいない',
        review: other,
      },
      '指定部分は歩道の中で標識・標示により指定された部分です。単に歩道に人がいないだけでは徐行の例外になりません。',
    ),
  },
  inputRefs: () => ['traffic.63_4.2', 'traffic.63_4.1', 'traffic.2.1'],
  run({ situation }, step) {
    if (situation === 'review')
      return hold(
        step,
        '通行指定部分の有無と歩行者の動きを確認してください。通行を妨げるときは一時停止です。',
        'traffic.63_4.2',
      )
    const marked = situation !== 'regular' && situation !== 'blocked'
    const stop = situation === 'blocked' || situation === 'obstruct'
    const slow = situation !== 'empty'
    const where = marked ? '普通自転車通行指定部分' : '歩道の中央から車道寄りの部分'
    step('通行位置', where + 'を通ります。', 'traffic.63_4.2')
    step(
      '速度と停止',
      stop
        ? '歩行者の通行を妨げるため一時停止します。'
        : slow
          ? '徐行の例外はありません。'
          : '指定部分を通る人も通ろうとする人もいないため、安全な速度と方法で進みます。',
      'traffic.63_4.2',
      'traffic.2.1',
    )
    return result(
      'calculated',
      stop
        ? '一時停止して歩行者の通行を妨げないようにします'
        : slow
          ? '歩道では徐行が必要です'
          : '指定部分では状況に応じた安全な速度と方法で進めます',
      where +
        'を' +
        (slow
          ? '徐行します。' + slowText
          : '通ります。歩行者が通ろうとすれば徐行し、妨げるときは一時停止します。'),
      { marked: +marked, slow: +slow, stop: +stop },
    )
  },
})

const bikepass = rule({
  id: 'bikepass',
  area,
  name: '車が自転車の右側を通るとき',
  question: '車で自転車の横を通るとき、間隔と速度に決まりはある？',
  primary: 'traffic.18.3',
  reading: [roadSources.passing, roadSources.overtake],
  scope:
    '普通車が、同じ方向に車道を走る自転車の右側を通るときの速度と通行方法です。歩道・自転車道、対向時、追越し自体の可否は含みません。',
  fields: {
    action: choice(
      '追越しに当たるかと、横の間隔',
      {
        short: '進路を変えずに通過。十分な間隔がない',
        wide: '進路を変えずに通過。十分な間隔がある',
        change: '追いつき、進路を変えて側方を通り前に出る（追越し）',
        review: other,
      },
      '車線をまたがなくても進路変更に当たることがあります。何メートルなら必ず十分とは決められません。',
    ),
  },
  inputRefs: () => ['traffic.18.3', 'traffic.18.4', 'traffic.2.1', 'traffic.28.4'],
  run({ action }, step) {
    if (action === 'review')
      return hold(
        step,
        '進路変更の有無と横の間隔を確認します。間隔の数値だけで安全とは判断できません。',
        'traffic.2.1',
        'traffic.18.3',
        'traffic.28.4',
      )
    const overtake = action === 'change'
    const adjust = action === 'short'
    step(
      '追越しとの区別',
      overtake
        ? '追いつき、進路を変えて前に出る追越しは、第18条第3項から除外されます。'
        : 'ここでは進路を変えずに右側を通ります。',
      'traffic.2.1',
      'traffic.18.3',
      'traffic.18.1',
    )
    if (overtake)
      step(
        '追越しの注意',
        '対向・後方・前車の前方の交通に十分注意し、速度や進路、道路の状況に応じてできる限り安全な速度と方法で進みます。',
        'traffic.28.4',
      )
    else
      step(
        '間隔に応じた義務',
        adjust
          ? '車は間隔に応じた安全な速度で進行し、自転車はできる限り左側端に寄ります。'
          : '十分な間隔があるという入力のため、第18条第3項・第4項の特別な条件には該当しません。',
        'traffic.18.3',
        'traffic.18.4',
      )
    step('安全運転', 'どの場合も周囲に危害を及ぼさない速度と方法で運転します。', 'traffic.70.1')
    return result(
      'calculated',
      overtake
        ? '追越しの注意義務を確認します'
        : adjust
          ? '車は間隔に応じた安全な速度で進みます'
          : '十分な間隔があっても安全運転が必要です',
      overtake
        ? '追越しが禁止されていないかも別に確認してください。'
        : (adjust ? '自転車もできる限り道路の左側端に寄ります。' : '') +
            '条文に一律の距離・時速の指定はありません。',
      { adjust: +adjust, left: +adjust, overtake: +overtake },
    )
  },
})

const crossyield = rule({
  id: 'crossyield',
  area,
  name: '横断歩道への接近と歩行者優先',
  question: '信号のない横断歩道で、人が渡ろうとしていたら停まる？',
  primary: 'traffic.38.1',
  reading: [roadSources.cross, roadSources.crosswalk],
  scope:
    '車両で信号・手信号のない横断歩道に接近し、進路の前方を横断する歩行者が対象の場合です。乗車中の自転車の横断は扱いません。',
  fields: {
    state: choice(
      '自車が通過する際の歩行者',
      {
        crossing: '横断歩道を渡っている',
        intent: '横断歩道を渡ろうとしている',
        hidden: '見通しが悪いなど、渡る人がいないとは言い切れない',
        clear: '渡る人がいないことが明らか',
        review: '信号のある場合・乗車中の自転車など対象が異なる',
      },
      '歩行者を確認できない場合と、いないことが明らかな場合を区別します。',
    ),
  },
  inputRefs: () => ['traffic.38.1'],
  run({ state }, step) {
    if (state === 'review')
      return hold(step, '信号の表示や自転車横断帯の有無など、対象と状況を確認します。', 'traffic.38.1')
    const ready = state !== 'clear'
    const stop = state === 'crossing' || state === 'intent'
    const where = '停止線があればその直前、なければ横断歩道の直前'
    step(
      '近づく速度',
      ready ? where + 'で停止できる速度で進みます。' : '渡る人がいないことが明らかな場合の例外です。',
      'traffic.38.1',
    )
    if (stop)
      step(
        '歩行者の優先',
        '横断中または横断しようとする歩行者がいるので、直前で一時停止し、通行を妨げてはいけません。',
        'traffic.38.1',
      )
    return result(
      'calculated',
      stop
        ? '一時停止し、歩行者の通行を妨げてはいけません'
        : ready
          ? '直前で停止できる速度で近づきます'
          : '第38条第1項の接近時の速度義務には例外が適用されます',
      stop
        ? where + 'で止まります。'
        : ready
          ? where + 'で止まれるようにし、横断中・横断しようとする人がいたら一時停止します。'
          : '前に停止している車がある場合などは別の一時停止義務も確認します。',
      { ready: +ready, stop: +stop, yield: +stop },
    )
  },
})

const crossblind = rule({
  id: 'crossblind',
  area,
  name: '横断歩道付近の停止車の脇を通るとき',
  question: '横断歩道の直前で停まっている車の横を通って前に出るときは？',
  primary: 'traffic.38.2',
  reading: [roadSources.crosswalk],
  scope:
    '横断歩道・自転車横断帯の上またはその手前の直前に停止中の別の車両等があり、その側方を通って前に出る場面です。走行車の追抜きは別の判定です。',
  fields: {
    signal: choice(
      '通過時の歩行者等の横断禁止',
      {
        open: '信号や警察官等の手信号で横断を禁止されていない（信号なしを含む）',
        closed: '信号や警察官等の手信号で横断を禁止されている',
        review: other,
      },
      '自分の信号の色だけで決めず、横断側の規制を確認します。',
    ),
  },
  inputRefs: () => ['traffic.38.2'],
  run({ signal }, step) {
    if (signal === 'review')
      return hold(
        step,
        '停止車の位置と歩行者等に対する信号・手信号を確認するまで、前に出ないでください。',
        'traffic.38.2',
      )
    const stop = signal === 'open'
    step(
      '信号等による例外',
      stop
        ? '横断禁止の例外がないため、停止車の前方に出る前に一時停止が必要です。'
        : '通過時に信号等で横断が禁止されている場合は、この項の対象から除かれます。',
      'traffic.38.2',
    )
    return result(
      'calculated',
      stop ? '停止車の前に出る前に一時停止します' : '第38条第2項の一時停止義務の対象外です',
      stop ? '人が見えない場合にも必要です。停止後も横断者の有無を確認してください。' : safety,
      { stop: +stop },
    )
  },
})

const crosspass = rule({
  id: 'crosspass',
  area,
  name: '横断歩道手前の追越し・追抜き',
  question: '横断歩道の手前30mで前の車を追い抜いていい？',
  primary: 'traffic.38.3',
  reading: [roadSources.crosswalk, roadSources.overtake],
  scope:
    '走行中の自動車・一般原付の側方を通って前に出る場面です。横断歩道・自転車横断帯とその手前だけを確認します。停止車、特定小型原付や自転車などの軽車両を抜く場合、通過後は対象外です。',
  fields: {
    distance: integer(
      '横断歩道等の手前の縁までの距離',
      'cm',
      0,
      100000,
      '横断歩道等の上は0。手前30mなら3,000cm。対象の動作をする場所から測ります。',
    ),
    action: choice('走行中の自動車・一般原付の前に出る方法', {
      change: '追いついて進路を変え、追い越す（そのための進路変更を含む）',
      straight: '進路を変えず追い抜く。横断側の信号等による禁止なし',
      closed: '進路を変えず追い抜く。通過時に信号・手信号等で歩行者等の横断禁止',
      review: other,
    }),
  },
  inputRefs: () => ['traffic.30.1', 'traffic.38.2', 'traffic.38.3', 'traffic.2.1'],
  run({ distance, action }, step) {
    if (action === 'review')
      return hold(
        step,
        '前車が走行中か、進路変更の有無、横断側の信号等を確認してください。',
        'traffic.30.1',
        'traffic.38.2',
        'traffic.38.3',
      )
    const within = distance <= 3000
    const overtake = action === 'change'
    const banned = within && action !== 'closed'
    step(
      '横断歩道等と手前30m以内',
      `${distance}cmは、手前30mちょうどを含む範囲${within ? '内' : '外'}です。`,
      'traffic.30.1',
      'traffic.38.3',
    )
    if (overtake)
      step(
        '追越し目的の進路変更・側方通過',
        '第30条第3号は横断側の信号による例外を設けていません。',
        'traffic.30.1',
        'traffic.2.1',
      )
    else
      step(
        '進路を変えない追抜き',
        action === 'closed'
          ? '信号等で横断が禁止され、第38条第3項の除外があります。'
          : '横断側の信号等の例外がなく、範囲内の追抜きも禁止です。',
        'traffic.38.2',
        'traffic.38.3',
      )
    return result(
      'calculated',
      banned
        ? overtake
          ? 'その場所で追越しのための進路変更・側方通過は禁止です'
          : 'その場所で走行車の側方を通って前に出てはいけません'
        : 'この横断歩道等を理由とする禁止の対象外です',
      banned
        ? '横断歩道等の上と、その手前の側端から30m以内が対象です。'
        : '一連の動作が禁止範囲にかからないか、他の標識や交差点などの制限も確認してください。',
      { banned: +banned, limit: 3000 },
    )
  },
})

const unmarked = rule({
  id: 'unmarked',
  area,
  name: '横断歩道のない交差点と歩行者',
  question: '横断歩道のない交差点で人が渡っていたら車はどうする？',
  primary: 'traffic.38_2.1',
  reading: [roadSources.crosswalk],
  scope:
    '横断歩道のない場所で、車両等が歩行者の横断に出会う場合の第38条の2の要件です。信号や警察官等の指示、安全運転義務は別に守ります。',
  fields: {
    scene: choice('横断歩道がない場所と歩行者の動き', {
      crossing: '交差点かその直近で歩行者が横断中',
      waiting: '交差点かその直近で、まだ横断を始めていない',
      away: '交差点でもその直近でもない',
      review: other,
    }),
  },
  inputRefs: () => ['traffic.38_2.1', 'traffic.70.1'],
  run({ scene }, step) {
    if (scene === 'review')
      return hold(
        step,
        '交差点との位置関係、横断歩道の有無、歩行者が横断中かを確認します。',
        'traffic.38_2.1',
      )
    const protect = scene === 'crossing'
    step(
      '交差点かその直近での横断',
      protect
        ? '横断中の歩行者の通行を妨げてはいけません。'
        : '交差点かその直近で、現に横断しているという要件がそろいません。',
      'traffic.38_2.1',
    )
    step('歩行者の安全', '周囲の状況に応じ、他人に危害を及ぼさない速度と方法が必要です。', 'traffic.70.1')
    return result(
      'calculated',
      protect ? '横断中の歩行者の通行を妨げてはいけません' : '第38条の2の要件はそろいません',
      protect
        ? '妨げないよう、必要に応じて停止します。'
        : '通行できるとの判断ではありません。歩行者の動きに注意し、必要に応じて減速・停止してください。',
      { protect: +protect },
    )
  },
})

const stopline = rule({
  id: 'stopline',
  area,
  name: '「止まれ」と一時停止の位置',
  question: '止まれの標識があって停止線がない交差点ではどこで止まる？',
  primary: 'traffic.43.1',
  reading: [roadSources.intersection],
  scope:
    '環状交差点を除き、車両等が交差点またはその手前の直近で「止まれ」の指定を受ける場合の停止位置と進行妨害です。信号・警察官等による交通整理、踏切や横断歩道での停止は別に確認します。',
  fields: {
    sign: choice(
      '交通整理と一時停止の指定・停止線',
      {
        line: '交通整理なし。「止まれ」の指定と停止線あり',
        none: '交通整理なし。「止まれ」の指定あり、停止線なし',
        undesignated: '交通整理なし。一時停止の指定なし',
        controlled: '信号や警察官等の交通整理あり',
        review: other,
      },
      '停止線の有無と、一時停止の指定の有無は別々に確認します。',
    ),
  },
  inputRefs: () => ['traffic.43.1', 'traffic.36.2'],
  run({ sign }, step) {
    if (sign === 'review')
      return hold(step, '交差点での交通整理、一時停止の指定と停止線を確認します。', 'traffic.43.1')
    const stop = sign === 'line' || sign === 'none'
    const line = sign === 'line'
    const text = stop
      ? line
        ? '停止線の直前で一時停止します'
        : '交差点の直前で一時停止します'
      : '第43条の一時停止の要件には当たりません'
    step('指定場所での停止', text, 'traffic.43.1')
    if (stop)
      step('停止した後', '交差道路を通る車両等の進行を妨害してはいけません。', 'traffic.43.1', 'traffic.36.2')
    return result(
      'calculated',
      text,
      stop
        ? '交差道路の車両等の進行を妨げず、安全を確かめて進みます。'
        : sign === 'controlled'
          ? '交通整理に従い、他の停止義務がないか確認してください。'
          : 'その他の停止・徐行・進行妨害の禁止は別に確認してください。',
      { stop: +stop, line: +line },
    )
  },
})

const slowzone = rule({
  id: 'slowzone',
  area,
  name: '徐行の標識・交差点・曲がり角と坂',
  question: '見通しの悪い交差点では優先道路でも徐行が必要？',
  primary: 'traffic.42.1',
  reading: [roadSources.slow],
  scope:
    '車両等が道路交通法第42条で徐行すべき場所を確認します。複数に該当する場合は指定、曲がり角・坂、交差点の順に選びます。他の徐行義務は別です。',
  fields: {
    location: choice(
      '徐行の指定と場所',
      {
        sign: '標識・標示で徐行の指定がある',
        corner: '道路の曲がり角付近',
        crest: '上り坂の頂上付近',
        downhill: '勾配の急な下り坂',
        blind: '左右の見通しがきかない交差点。交通整理なし、自分は優先道路でない',
        priority: '同じ見通しの悪い交差点。自分が優先道路を通行中',
        controlled: '同じ見通しの悪い交差点。交通整理あり',
        elsewhere: '以上のどれにも当たらない',
        review: other,
      },
      '交差点に入るときと、交差点内の見通しのきかない部分を通るときを含みます。道幅だけでは優先道路になりません。',
    ),
  },
  inputRefs: () => ['traffic.42.1', 'traffic.2.1', 'traffic.36.2', 'traffic.36.3'],
  run({ location }, step) {
    if (location === 'review')
      return hold(
        step,
        '徐行の指定、道路の形、交通整理の有無と優先道路の指定・表示を確認します。',
        'traffic.42.1',
        'traffic.36.2',
      )
    const slow = ['sign', 'corner', 'crest', 'downhill', 'blind'].includes(location)
    const excluded = location === 'controlled' || location === 'priority'
    step(
      '徐行の場所',
      slow
        ? '指定または第42条各号の場所に該当します。'
        : excluded
          ? '見通しのきかない交差点について、交通整理または優先道路の例外があります。'
          : '入力の範囲では第42条に挙がる場所には当たりません。',
      'traffic.42.1',
      'traffic.36.2',
    )
    if (slow) step('徐行の意味', slowText + '一律の時速ではありません。', 'traffic.2.1')
    else
      step(
        '他の条件',
        '交差道路が優先道路または明らかに広い場合など、交差点の別の徐行義務にも注意します。',
        'traffic.36.3',
      )
    return result(
      'calculated',
      slow ? '第42条により徐行が必要です' : '第42条に挙がる徐行義務の対象外です',
      slow
        ? slowText + '一時停止の指定があれば停止も必要です。'
        : '別の徐行・停止の義務や歩行者の安全にも注意してください。',
      { slow: +slow },
    )
  },
})

const railstop = rule({
  id: 'railstop',
  area,
  name: '踏切前の停止と進入禁止',
  question: '踏切に信号がある場合も一時停止が必要？',
  primary: 'traffic.33.1',
  reading: [roadSources.rail],
  scope:
    '車両等が踏切に入る前の確認です。進行を許す信号に従える場合と、警報・遮断・前方の詰まりを区別します。踏切内の故障時は扱いません。',
  fields: {
    condition: choice('踏切と前方の状況', {
      alarm: '警報中、遮断機が閉じかけている、または閉じている',
      jam: '警報・遮断はないが、前車の状況で踏切内に止まるおそれがある',
      clear: '警報・遮断がなく、前方に出られる',
      review: other,
    }),
    signal: choice(
      '踏切の通行を直接規制する信号',
      {
        none: '信号機なし',
        go: '進行を許す信号に従う',
        red: '停止を示す信号',
        review: other,
      },
      '踏切の先にある交差点の信号や、踏切の警報機とは区別します。',
    ),
  },
  inputRefs: () => ['traffic.33.1', 'traffic.33.2', 'traffic.50.2', 'traffic.7.1'],
  run({ condition, signal }, step) {
    if (
      (condition === 'review' && signal !== 'red') ||
      (signal === 'review' && condition !== 'alarm' && condition !== 'jam')
    )
      return hold(
        step,
        '前方が空いているか、警報・遮断・踏切の信号を確認できるまで入らないでください。',
        'traffic.33.1',
        'traffic.33.2',
        'traffic.50.2',
      )
    const banned = condition !== 'clear' || signal === 'red'
    const stop = banned || signal !== 'go'
    const where = '停止線があればその直前、なければ踏切の直前'
    step(
      '警報と遮断機',
      condition === 'review'
        ? '警報・遮断や前方の状況は未確認です。停止信号があるため進めません。'
        : condition === 'alarm'
          ? '警報中・遮断中・閉じ始めは進入禁止です。'
          : '警報・遮断なし。',
      'traffic.33.2',
    )
    if (condition === 'jam' || condition === 'clear')
      step(
        '前方の空き',
        condition === 'jam' ? '踏切内で止まるおそれがあるため進入禁止です。' : '前方に出られるとの入力です。',
        'traffic.50.2',
      )
    step(
      '信号と安全確認',
      signal === 'review'
        ? '踏切の信号は未確認です。進入禁止の条件があるため、信号にかかわらず手前で待ちます。'
        : signal === 'go'
          ? '踏切の信号に従うと停止の例外があります。警報・遮断や前方の詰まりによる進入禁止は別です。'
          : signal === 'red'
            ? '停止の信号です。進行を許す信号の例外を使えません。'
            : where + 'で停止し、安全を確認します。',
      'traffic.33.1',
      'traffic.7.1',
    )
    return result(
      'calculated',
      banned
        ? '踏切に入ってはいけません'
        : stop
          ? '停止して安全を確認します'
          : '踏切の信号に従い、直前の停止を省ける場合です',
      banned
        ? '踏切の手前で待ち、警報・遮断・前方の空きと信号を再確認します。'
        : stop
          ? where + 'で止まり、安全を確認してから進みます。'
          : '警報や遮断がなく、踏切を抜けられることと安全を確かめてください。',
      { banned: +banned, stop: +stop },
    )
  },
})

const emergency = rule({
  id: 'emergency',
  area,
  name: '緊急自動車に進路を譲る方法',
  question: '救急車が近づいたら一方通行でも左に寄って止まる？',
  primary: 'traffic.40.1',
  reading: [roadSources.emergency],
  scope:
    '普通車等を運転中、緊急用務で法定の方法により走行中の緊急自動車が接近した場合です。路面電車、緊急自動車自身や、緊急走行でない回送は含みません。',
  fields: {
    place: choice('接近された場所', {
      junction: '交差点またはその付近',
      elsewhere: 'それ以外の場所',
      review: other,
    }),
    way: choice('一方通行と進路への影響', {
      both: '一方通行ではない',
      left: '一方通行で、左に寄っても妨げない',
      right: '一方通行で、左に寄ると緊急自動車を妨げる',
      review: other,
    }),
  },
  inputRefs: () => ['traffic.40.1', 'traffic.40.2', 'traffic.39.1', 'trafficOrder.13.1', 'trafficOrder.14.1'],
  run({ place, way }, step) {
    if (place === 'review' || way === 'review')
      return hold(
        step,
        '周囲の安全を確かめ、交差点との位置、一方通行か、左に寄ると緊急自動車の妨げになるかを確認してください。',
        'traffic.40.1',
        'traffic.40.2',
      )
    const stop = place === 'junction'
    const right = way === 'right'
    const side = right ? '右側' : '左側'
    step(
      '寄る側',
      right ? '一方通行で左に寄ると妨げになるため、右側に寄ります。' : '左側に寄ります。',
      'traffic.40.1',
    )
    step(
      '交差点との位置',
      stop ? '交差点を避けて一時停止します。' : '交差点やその付近以外では進路を譲ります。',
      stop ? 'traffic.40.1' : 'traffic.40.2',
    )
    return result(
      'calculated',
      stop ? '交差点を避け、' + side + 'に寄って一時停止します' : side + 'に寄って進路を譲ります',
      stop
        ? '周囲の安全を確かめ、交差点内をふさがないようにします。'
        : 'この場所では一律の一時停止ではなく、進路を譲る義務があります。必要に応じて止まってください。',
      { right: +right, stop: +stop },
    )
  },
})

const horn = rule({
  id: 'horn',
  area,
  name: 'クラクション・自転車のベルの使用',
  question: '歩行者にどいてもらうために自転車のベルを鳴らしていい？',
  primary: 'traffic.54.1',
  reading: [roadSources.horn],
  scope:
    '車や自転車の運転者が警音器を使う場合です。指定場所、指定区間内の見通しのきかない場所、その他の法令上の義務を先に確認します。',
  fields: {
    use: choice(
      '警音器を使う場所・理由',
      {
        point: '見通しのきかない交差点・曲がり角・上り坂の頂上で「警笛鳴らせ」の指定あり',
        zone: '「警笛区間」内の見通しのきかない交差点・曲がり角・上り坂の頂上',
        duty: 'その他の法令で鳴らす義務がある',
        danger: '鳴らす義務はないが、危険防止のためやむを得ない',
        courtesy: '義務も危険防止の必要もない（催促、あいさつなど）',
        review: other,
      },
      '交差点では左右の見通しを確認します。警笛区間の全区間で鳴らし続ける指定ではありません。',
    ),
  },
  inputRefs: () => ['traffic.54.1', 'traffic.54.2'],
  run({ use }, step) {
    if (use === 'review')
      return hold(
        step,
        '標識や見通し、他の法令上の義務、危険防止のためにやむを得ないかを確認してください。',
        'traffic.54.1',
        'traffic.54.2',
      )
    const mandatory = use === 'point' || use === 'zone' || use === 'duty'
    const banned = use === 'courtesy'
    step(
      '鳴らす義務',
      use === 'duty'
        ? '別の法令により義務があるという入力です。'
        : mandatory
          ? '見通しのきかない指定場所、または指定区間内の対象地点です。'
          : '鳴らす義務がある場合に当たりません。',
      'traffic.54.1',
      'traffic.54.2',
    )
    if (!mandatory)
      step(
        '危険防止の例外',
        banned ? '単なる催促などは例外に当たりません。' : '危険防止のためやむを得ない場合は禁止の例外です。',
        'traffic.54.2',
      )
    return result(
      'calculated',
      mandatory
        ? '警音器を鳴らす義務があります'
        : banned
          ? '警音器を鳴らしてはいけません'
          : '危険防止のためやむを得ない場合の例外です',
      mandatory
        ? '指定された地点・条件に従ってください。'
        : '単に道を空けてもらう目的では鳴らせません。減速や停止で安全を確保してください。',
      { mandatory: +mandatory, banned: +banned },
    )
  },
})

const jamblock = rule({
  id: 'jamblock',
  area,
  name: '渋滞時の交差点・横断歩道等への進入',
  question: '青信号でも先が渋滞している交差点に入っていい？',
  primary: 'traffic.50.1',
  reading: [roadSources.intersection],
  scope:
    '進路前方の車両等の状況により停止する場合の進入禁止です。交差点の中に法定の停止線があるときは、その線を越えた部分で判定します。',
  fields: {
    scene: choice(
      '前方の車の状況と入ろうとする場所',
      {
        junction: '交通整理のある交差点内で停止することになり、交差交通を妨げるおそれあり',
        free: '交通整理のある交差点で、交差交通を妨げるおそれなし',
        crossing: '横断歩道・自転車横断帯の上で止まるおそれあり',
        rail: '踏切内で止まるおそれあり',
        marked: '停止禁止部分の道路標示の中で止まるおそれあり',
        clear: 'これらの場所で止まるおそれなし',
        review: other,
      },
      '交差点で通行を妨げなくても、横断歩道などで止まるおそれがある場合はその場所を選びます。',
    ),
  },
  inputRefs: () => ['traffic.50.1', 'traffic.50.2'],
  run({ scene }, step) {
    if (scene === 'review')
      return hold(
        step,
        '交差点の交通整理、交差方向の通行への影響や、その先の空きを確かめてください。',
        'traffic.50.1',
        'traffic.50.2',
      )
    const junction = scene === 'junction'
    const section = ['crossing', 'rail', 'marked'].includes(scene)
    step(
      '交差方向の通行',
      junction
        ? '交差点に入ると停止して交差方向の通行を妨げるおそれがあります。'
        : '交差点内で停止して交差方向を妨げるおそれは入力されていません。',
      'traffic.50.1',
    )
    step(
      '特定の場所で止まるおそれ',
      section
        ? '横断歩道等・踏切・標示内は、その中で止まるおそれで進入禁止になります。'
        : '横断歩道等・踏切・標示内で停止するおそれは入力されていません。',
      'traffic.50.2',
    )
    return result(
      'calculated',
      junction || section
        ? 'たとえ青信号でも進入してはいけません'
        : '入力の範囲では第50条の進入禁止に当たりません',
      junction || section ? '先に抜けられる空きができるまで手前で待ちます。' : safety,
      { banned: +(junction || section) },
    )
  },
})

const schoolbus = rule({
  id: 'schoolbus',
  area,
  name: '通学通園バスのそばを通るとき',
  question: '子どもが乗り降りしている通園バスの横を通るときは徐行する？',
  primary: 'traffic.71.1',
  reading: [roadSources.bus],
  scope:
    '運転中、児童や幼児等の送迎車両の側方を通る場面です。法定表示・乗降目的・非常点滅表示灯を確認します。追越し自体の可否やバスの発進は別です。',
  fields: {
    bus: choice('バスの表示と停車状況', {
      boarding: '法定表示の通学通園バスが児童等の乗降で停車し、非常点滅表示灯を点灯',
      other: '通学通園バスだが、児童等の乗降のための停車ではない',
      route: '通学通園専用ではない一般の路線バス',
      uncertain: '乗降のため停車しているが、法定表示や非常点滅表示灯が不明・見えない',
      review: other,
    }),
  },
  inputRefs: () => ['traffic.71.1', 'trafficOrder.26_3.1', 'trafficOrder.26_3.2', 'traffic.2.1'],
  run({ bus }, step) {
    if (bus === 'review' || bus === 'uncertain')
      return hold(
        step,
        'バスの表示と点灯、停車の目的を確かめます。子どもの飛び出しに備え、減速して安全を確かめてください。',
        'traffic.71.1',
        'trafficOrder.26_3.1',
        'trafficOrder.26_3.2',
      )
    const slow = bus === 'boarding'
    step(
      'バスと停車の確認',
      slow
        ? '法定の表示があり、乗降のための停車時に非常点滅表示灯をつけています。'
        : bus === 'route'
          ? '通学通園専用の車ではありません。'
          : '児童等の乗降目的の停車ではありません。',
      'trafficOrder.26_3.1',
      'trafficOrder.26_3.2',
    )
    step(
      '側方通過時の義務',
      slow
        ? '道路交通法第71条第2号の3により徐行して安全を確認します。' + slowText
        : '第71条第2号の3の対象ではありません。',
      'traffic.71.1',
      'traffic.2.1',
    )
    return result(
      'calculated',
      slow ? '徐行して安全を確認します' : '通学通園バスの特則には当たりません',
      '子どもや歩行者の動きに注意し、他の徐行・停止義務を確認してください。',
      { slow: +slow, check: +slow },
    )
  },
})

const junction = rule({
  id: 'junction',
  area,
  name: '信号のない交差点の優先関係',
  question: '信号も止まれもない交差点では左から来る車が優先？',
  primary: 'traffic.36.1',
  reading: [roadSources.intersection],
  scope:
    '信号や警察官等の交通整理・一時停止の指定がない通常の交差点で、直進する普通車同士の関係です。環状交差点・路面電車・右左折や対向車は除きます。',
  fields: {
    road: choice(
      '優先道路と交差道路の幅',
      {
        priority: '自分が優先道路を走行中',
        other: '相手が優先道路を走行中',
        wider: 'どちらも優先道路でなく、交差道路が明らかに広い',
        equal: 'どちらも優先道路でなく、道幅も同程度',
        own: 'どちらも優先道路でなく、自分の道が明らかに広い',
        review: other,
      },
      '優先道路は標識等で指定された道路や、交差点内まで規制の中央線・車両通行帯がある道路です。幅だけで決めません。',
    ),
    side: choice('交差道路の車が来る方向', {
      left: '自分から見て左方',
      right: '自分から見て右方',
      review: other,
    }),
  },
  inputRefs: () => ['traffic.36.1', 'traffic.36.2', 'traffic.36.3', 'traffic.36.4'],
  run({ road, side }, step) {
    if (road === 'review' || side === 'review' || road === 'own')
      return hold(
        step,
        road === 'own'
          ? '自分の道が明らかに広いだけで進行を断定せず、相手側の義務や優先道路の表示、見通しを確認します。'
          : '優先道路の指定、幅の明らかな違い、左右の位置などを確認してください。',
        'traffic.36.1',
        'traffic.36.2',
        'traffic.36.3',
        'traffic.36.4',
      )
    const slow = road === 'other' || road === 'wider'
    const left = road === 'equal' && side === 'left'
    const protect = slow || left
    step(
      '優先道路と幅',
      slow
        ? '交差道路が優先道路または明らかに広いので、徐行して交差方向の車の進行を妨害してはいけません。'
        : road === 'priority'
          ? '自分の道路が優先道路という入力です。'
          : 'どちらも優先道路でなく幅も同程度です。',
      'traffic.36.2',
      'traffic.36.3',
    )
    if (road === 'equal')
      step(
        '左方からの車',
        left
          ? '左方から来る車の進行を妨害してはいけません。'
          : '指定した車は右方から来るため、左方の車には当たりません。',
        'traffic.36.1',
      )
    step(
      '安全確認',
      '交差する車両、右折車、横断者などに特に注意し、できる限り安全な速度と方法で進みます。',
      'traffic.36.4',
    )
    return result(
      'calculated',
      slow
        ? '徐行し、交差道路の車の進行を妨げないでください'
        : left
          ? '左方から来る車の進行を妨げてはいけません'
          : '指定の相手への進行妨害禁止はこの条件では生じません',
      protect
        ? '交差点で十分に安全を確かめ、必要なら停止します。'
        : '先に進んでよいとの判定ではありません。見通しによる徐行なども確認してください。',
      { slow: +slow, protect: +protect },
    )
  },
})

export const roadDutyRules = [
  walkedge,
  footcross,
  bikestrip,
  bikefoot,
  bikepass,
  crossyield,
  crossblind,
  crosspass,
  unmarked,
  stopline,
  slowzone,
  railstop,
  emergency,
  horn,
  jamblock,
  schoolbus,
  junction,
]
