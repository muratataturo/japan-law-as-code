import { choice, integer, result, review, rule, scope } from '../engine.ts'

const area = '道路交通'
const age = (label: string) => integer(label, '歳', 0, 125, 'その時点の満年齢を入力します。')
export const roadGuides = {
  seat: {
    title: '警察庁「子供を守るチャイルドシート」',
    url: 'https://www.npa.go.jp/bureau/traffic/anzen/childseat.html',
  },
  bicycle: {
    title: '警察庁「自転車は車のなかま」',
    url: 'https://www.npa.go.jp/bureau/traffic/bicycle/info.html',
  },
  ticket: {
    title: '警察庁「自転車の新しい制度」',
    url: 'https://www.npa.go.jp/bureau/traffic/bicycle/portal/system.html',
  },
  helmet: {
    title: '警察庁「自転車の交通ルール」',
    url: 'https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html',
  },
  license: {
    title: '警視庁「受験資格に係る年齢要件の引き下げ」',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/exam_age.html',
  },
  stop: {
    title: '大阪府警察「駐車の定義」',
    url: 'https://www.police.pref.osaka.lg.jp/kotsu/tyusya/21011.html',
  },
  parking: {
    title: '警察庁「交通の方法に関する教則」第5章 駐車と停車',
    url: 'https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58',
  },
}
const childSeat = rule({
  id: 'childseat',
  area,
  name: 'チャイルドシートの使用義務',
  question: '子どもを車に乗せるとき、チャイルドシートが必要？',
  primary: 'traffic.71_3.3',
  reading: [roadGuides.seat],
  scope:
    '自動車の運転者が子どもに使用させる義務を確認します。一般旅客の例外は、一般旅客自動車運送事業の車に旅客として乗る場合に限ります。',
  fields: {
    age: age('乗車する子どもの年齢'),
    ride: choice(
      '乗車の条件',
      {
        standard: '自家用車などで、免除の事情なし',
        passenger: '営業中のタクシー・路線バスなどに旅客として乗車',
        review: '病気・けが・車の構造・緊急搬送などの事情がある、または不明',
      },
      '身近な人による送迎は、タクシー等の旅客の例外には入りません。',
    ),
  },
  inputRefs: () => ['traffic.71_3.3', 'traffic.14.3', 'trafficOrder.26_3_2.3'],
  run({ age, ride }, step) {
    const infant = age < 6
    step('幼児に当たるか', `${age}歳は6歳${infant ? '未満' : '以上'}です。`, 'traffic.14.3', 'traffic.71_3.3')
    const safety = '6歳以上でも、シートベルトが体に合わない間は体格に合うチャイルドシートを使いましょう。'
    if (!infant)
      return result('calculated', '幼児を対象とする使用義務の年齢外です', safety, { required: 0, limit: 6 })
    if (ride === 'review') {
      step(
        '例外の確認',
        '病気、負傷、座席の構造、緊急搬送などにはそれぞれ条件があります。',
        'traffic.71_3.3',
        'trafficOrder.26_3_2.3',
      )
      return review('事情があるだけで免除とは決まりません。該当する条件を確認し、安全を確保してください。')
    }
    const passenger = ride === 'passenger'
    step(
      '一般旅客の例外',
      passenger ? '事業に使う車で、その事業の旅客を乗せる場合です。' : '免除の事情がないことを確認しました。',
      'trafficOrder.26_3_2.3',
      'traffic.71_3.3',
    )
    return result(
      'calculated',
      passenger ? '一般旅客の例外に当たります' : '運転者はチャイルドシートを使わせる義務があります',
      passenger
        ? '施行令の第6号による免除です。免除される場合も、安全のため体格に合う装置の使用を検討してください。'
        : '発育に応じた装置を座席に固定し、正しく着用させてください。' + safety,
      { required: passenger ? 0 : 1, limit: 6 },
    )
  },
})
const sidewalk = rule({
  id: 'sidewalk',
  area,
  name: '普通自転車の歩道通行',
  question: '自転車に乗ったまま歩道を通れる？',
  primary: 'traffic.63_4.1',
  reading: [roadGuides.bicycle],
  scope:
    'けん引していない普通自転車が、歩道を通れる例外に当たるかを確認します。道路の危険性や障害の認定は行いません。',
  fields: {
    age: age('自転車の運転者の年齢'),
    bicycle: choice(
      '自転車と警察官等の指示',
      {
        ordinary: '普通自転車で、歩道通行を禁じる指示なし',
        directed: '普通自転車で、警察官等から歩道通行を禁じられた',
        review: '普通自転車に当たらない、または不明',
      },
      '普通自転車には長さ190cm以下・幅60cm以下などの基準があります。けん引中は含みません。',
    ),
    ground: choice('標識や道路の状況など', {
      none: '通行可の標識等や特別な事情はない',
      sign: '普通自転車が通行できる標識・標示がある',
      disability: '府令で定める身体の障害に該当すると確認済み',
      necessary: '車道・交通の状況から安全上やむを得ないと確認済み',
      review: '状況や適用条件が分からない',
    }),
  },
  inputRefs: () => ['traffic.63_4.1', 'trafficOrder.26.1', 'traffic.63_3.1', 'trafficRules.9_2_2.1'],
  run({ age, bicycle, ground }, step) {
    step(
      '対象車両と指示',
      bicycle === 'ordinary'
        ? '普通自転車で、禁止の指示はありません。'
        : bicycle === 'directed'
          ? '警察官等の禁止の指示を優先します。'
          : 'この例外を使える車両か確認が必要です。',
      'traffic.63_3.1',
      'trafficRules.9_2_2.1',
      'traffic.63_4.1',
    )
    if (bicycle === 'review')
      return review('寸法や構造、けん引の有無を確認してください。普通自転車以外にはこの例外を使えません。')
    if (bicycle === 'directed')
      return result(
        'unmet',
        '指示により、この歩道は通れません',
        '年齢や通行可の標識等による例外があっても、禁止の指示に従ってください。',
        { allowed: 0 },
      )
    const byAge = age < 13 || age >= 70
    step(
      '年齢による例外',
      `${age}歳は13歳未満または70歳以上の条件に${byAge ? '当たります' : '当たりません'}。`,
      'traffic.14.3',
      'trafficOrder.26.1',
      'traffic.63_4.1',
    )
    if (!byAge && ground === 'review')
      return review(
        '通行可の標識等、身体の障害の基準、車道の安全のためやむを得ない状況かを確認してください。',
      )
    if (!byAge && ground === 'disability')
      step(
        '身体の障害の要件',
        '内閣府令の基準に該当することを前提にします。',
        'trafficRules.9_2_3.1',
        'trafficOrder.26.1',
      )
    const allowed = byAge || ground !== 'none'
    const why = byAge
      ? '年齢による例外です。'
      : ground === 'sign'
        ? '通行可の標識等があります。'
        : ground === 'necessary'
          ? '安全上やむを得ないと確認した場合です。'
          : ground === 'disability'
            ? '政令で定める運転者に該当します。'
            : '歩道を通れる例外に該当しません。'
    step('通行の条件', why, 'traffic.63_4.1', 'traffic.17.1')
    const caution =
      '歩行者優先です。原則、歩道の車道寄りか指定部分を徐行し、歩行者の通行を妨げるときは一時停止してください。'
    if (allowed) step('通行方法', caution, 'traffic.63_4.2')
    return result(
      allowed ? 'met' : 'unmet',
      allowed ? '普通自転車で歩道を通れる条件に当たります' : '乗ったまま歩道を通れる条件に当たりません',
      why + (allowed ? caution : '歩道と車道の区別がある道路では車道通行が原則です。'),
      { allowed: Number(allowed) },
    )
  },
})

const helmet = rule({
  id: 'helmet',
  area,
  name: '自転車のヘルメット',
  question: '自転車でヘルメットの着用に努めるのは誰？',
  primary: 'traffic.63_11.1',
  reading: [roadGuides.helmet],
  scope:
    '自転車の運転者本人、同乗者を乗せる運転者、運転する児童・幼児の保護責任者について、法律上の努力義務を区別します。',
  fields: {
    role: choice(
      '確認する立場',
      {
        driver: '自分で自転車を運転する',
        rider: '自転車を運転し、他の人を乗せる',
        guardian: '自転車を運転する児童・幼児の保護責任者',
      },
      '児童・幼児は13歳未満です。同乗の可否は別に確認してください。',
    ),
  },
  inputRefs: () => ['traffic.63_11.1', 'traffic.63_11.2', 'traffic.63_11.3', 'traffic.14.3'],
  run({ role }, step) {
    const ruleByRole = {
      driver: ['運転者が自分で着用するよう努めます。', 'traffic.63_11.1'],
      rider: ['運転者が同乗者に着用させるよう努めます。', 'traffic.63_11.2'],
      guardian: ['保護責任者が、運転する児童・幼児に着用させるよう努めます。', 'traffic.63_11.3'],
    } as const
    const [text, ref] = ruleByRole[role]
    step('立場ごとの努力義務', text, ref)
    if (role === 'guardian') step('児童・幼児の区分', '対象は13歳未満です。', 'traffic.14.3')
    if (role === 'rider') step('運転者自身も対象', '運転者自身も着用に努めます。', 'traffic.63_11.1')
    return result(
      'calculated',
      '自転車の乗車用ヘルメットは努力義務です',
      text + '安全のため、サイズの合うものを正しく着用しましょう。',
      { role, effort: 1 },
    )
  },
})
const ticket = rule({
  id: 'blueticket',
  area,
  name: '自転車の青切符の対象年齢',
  question: '自転車の交通反則通告制度は何歳から？',
  primary: 'traffic.125.2',
  reading: [roadGuides.ticket],
  scope:
    '2026年4月1日以後の自転車の運転者について、年齢条件だけを確認します。取締りの結果、個々の違反の種類・金額は判定しません。',
  fields: { age: age('行為時の運転者の年齢') },
  run({ age }, step) {
    const subject = age >= 16
    step(
      '年齢による除外',
      `行為時${age}歳なので、16歳未満の除外に${subject ? '当たりません' : '当たります'}。`,
      'traffic.125.2',
    )
    step(
      '年齢以外の条件',
      '反則行為の種類のほか、酒気帯び等や事故による除外、告知の要件は別に確認します。',
      'traffic.125.1',
      'traffic.125.2',
      'traffic.126.1',
    )
    return result(
      subject ? 'met' : 'unmet',
      subject ? '青切符の対象になり得る年齢です' : '16歳未満のため、青切符の対象年齢外です',
      subject
        ? '年齢条件だけでは青切符が交付されるとは決まりません。'
        : '年齢にかかわらず交通ルールは守る必要があります。',
      { minimum: 16, ageEligible: Number(subject) },
    )
  },
})
const license = rule({
  id: 'license',
  area,
  name: '普通免許の受験と取得年齢',
  question: '普通免許は何歳から受験できて、いつから交付を受けられる？',
  primary: 'traffic.96.1',
  reading: [roadGuides.license],
  scope:
    '2026年4月1日以後の普通免許・準中型免許（第一種）の本免許試験と取得の年齢だけを確認します。仮免許、適性、欠格事由、試験合格の有無は別です。',
  fields: {
    age: age('その日の満年齢'),
    months: integer(
      '直近の誕生日からの月数',
      'か月',
      0,
      11,
      '例として、17歳6か月のときは「6」です。日付の境界は免許窓口で確認してください。',
    ),
  },
  inputRefs: () => ['traffic.96.1', 'traffic.88.1'],
  run({ age, months }, step) {
    const total = age * 12 + months
    const exam = total >= 210
    const issue = total >= 216
    step('本免許試験', `${age}歳${months}か月は、17歳6か月${exam ? '以上' : '未満'}です。`, 'traffic.96.1')
    step(
      '免許取得',
      `取得の年齢条件は18歳以上です。${issue ? '満たしています。' : '受験できても、18歳になるまで取得できません。'}`,
      'traffic.88.1',
    )
    return result(
      'calculated',
      issue
        ? '受験と取得の年齢条件に達しています'
        : exam
          ? '受験の年齢には達しています。取得は18歳からです'
          : '受験は17歳6か月、取得は18歳からです',
      '年齢だけを比べた結果です。試験の合格と免許の交付は別です。',
      { examAge: Number(exam), issueAge: Number(issue) },
    )
  },
})

const stopType = rule({
  id: 'stoptype',
  area,
  name: '駐車と停車の区別',
  question: '人待ちや荷物の積み下ろしは、短時間でも駐車に当たる？',
  primary: 'traffic.2.1',
  reading: [roadGuides.stop],
  scope:
    '特定自動運行を除く車両の停止について、客待ち・荷待ち、乗降、積み下ろしの典型例を区別します。そこで停止してよいかは別の問題です。',
  fields: {
    purpose: choice('停止の目的と状況', {
      wait: '客待ち・荷待ちなどで継続して停止',
      boarding: '人が実際に乗り降りするためだけに停止',
      short: '荷物の積み下ろしだけで5分以内',
      long: '荷物の積み下ろしで5分を超え、継続して停止',
      review: 'そのほか・継続して停止したか不明',
    }),
    driver: choice('運転者の状態', {
      ready: '車を離れていない、または離れても直ちに運転できる',
      away: '車を離れて直ちに運転できない',
      review: '判断が難しい',
    }),
  },
  run({ purpose, driver }, step) {
    const continuous = purpose === 'wait' || purpose === 'long'
    const away = driver === 'away'
    const label = {
      wait: '客待ち・荷待ちなどによる継続した停止です。',
      boarding: '人の乗降のための停止です。',
      short: '積み下ろしのための5分以内の停止です。',
      long: '積み下ろしのための5分を超える継続した停止です。',
      review: '継続的な停止に当たるか未確認です。',
    }[purpose]
    step('継続した停止の条件', label, 'traffic.2.1')
    step(
      '車を離れた場合',
      away
        ? '車を離れ、直ちに運転できない状態だけでも駐車に当たります。'
        : driver === 'review'
          ? '直ちに運転できるか未確認です。'
          : '離れて直ちに運転できない状態ではありません。',
      'traffic.2.1',
    )
    if (!continuous && !away && (purpose === 'review' || driver === 'review'))
      return review('停止の目的、継続性、車を離れて直ちに運転できない状態だったかを確認してください。')
    const parked = continuous || away
    step('場所の規制は別途確認', '駐車と停車の両方が禁止される場所があります。', 'traffic.44.1')
    return result(
      'calculated',
      parked ? '駐車に当たります' : '停車に当たります',
      (parked
        ? away
          ? '車を離れて直ちに運転できない状態です。'
          : '継続して停止する駐車に当たります。'
        : '乗降または5分以内の積み下ろしで、駐車の条件に当たりません。') +
        '駐停車禁止の場所では短い停車にも制限があります。',
      { parked: Number(parked) },
    )
  },
})

const distance = integer(
  '基準となる位置からの距離',
  'cm',
  0,
  100_000,
  '最も近い端などから測ります。1mは100cm、5mは500cmです。',
)
const limitNote =
  'この場所との距離だけを比べています。ほかの禁止場所、標識、道路の余地なども必ず確認してください。'
const stopLimits = {
  intersection: 500,
  corner: 500,
  crossing: 500,
  cycle: 500,
  rail: 1000,
  zone: 1000,
  bus: 1000,
}
const stopAreas = {
  intersection: '交差点の側端',
  corner: '道路の曲がり角',
  crossing: '横断歩道の前後の側端',
  cycle: '自転車横断帯の前後の側端',
  rail: '踏切の前後の側端',
  zone: '安全地帯の左側の前後の側端',
  bus: '運行時間中のバス停等の標示柱・標示板',
}
const noStop = rule({
  id: 'nostop',
  area,
  name: '駐停車禁止の距離',
  question: '交差点や横断歩道、踏切、バス停から何メートルまで駐停車禁止？',
  primary: 'traffic.44.1',
  reading: [roadGuides.parking],
  scope:
    '一般車について選んだ端の外側の距離を判定します。バス停等はその系統の運行時間中に限ります。交差点内やトンネル内など距離によらず禁止される場所もあります。',
  fields: {
    place: choice('距離を測る位置', stopAreas),
    distance,
    applicability: scope(
      '車と現場の条件',
      '一般車で、禁止場所の外縁から測定。法令・指示・危険防止・特例なし',
      '緊急停止・標識の特例・バスの運行時間外や不明・測定場所が不明',
    ),
  },
  run({ place, distance, applicability }, step) {
    const limit = stopLimits[place]
    step(
      '場所ごとの距離',
      `${stopAreas[place]}から${limit / 100}m以内は、駐車と停車の両方が禁止される範囲です。`,
      'traffic.44.1',
    )
    if (applicability === 'review') {
      step(
        '特例や適用時間',
        '法令や指示、危険防止、運行時間、停留所の特例や標識等を確認してください。',
        'traffic.44.1',
        'traffic.44.2',
        'traffic.46.1',
      )
      return review(
        'この条件のままでは一律に判定できません。運行時間外のバス停には、運行時間中の距離制限は適用されません。',
      )
    }
    const prohibited = distance <= limit
    step('境界を含めて比較', `${distance}cm ${prohibited ? '≤' : '>'} ${limit}cm`, 'traffic.44.1')
    return result(
      'calculated',
      prohibited ? '駐車も停車も禁止される距離です' : '指定した位置からの駐停車禁止の距離を超えています',
      limitNote,
      { limitCm: limit, prohibited: Number(prohibited) },
    )
  },
})
const parkLimits = { entrance: 300, works: 500, hydrant: 500, tank: 500, alarm: 100 }
const parkAreas = {
  entrance: '駐車場・車庫などの道路に接する自動車用出入口',
  works: '道路工事中の区域の側端',
  hydrant: '消火栓・指定消防水利の標識・消防用防火水槽の吸水口等',
  tank: '消防用機械器具置場・消防用防火水槽の側端や道路に接する出入口',
  alarm: '火災報知機',
}
const noPark = rule({
  id: 'nopark',
  area,
  name: '駐車禁止の距離',
  question: '車庫の出入口や消火栓の近くは、何メートルまで駐車禁止？',
  primary: 'traffic.45.1',
  reading: [roadGuides.parking],
  scope:
    '駐車に当たる停止について、車庫、消防設備、工事区域などとの距離だけを判定します。駐停車禁止場所や道路の余地も別途確認してください。',
  fields: {
    place: choice('距離を測る位置', parkAreas),
    distance,
    applicability: scope(
      '現場の条件',
      '駐車に当たり、特別な許可・特例なし',
      '駐車か不明・警察署長の許可・標識の特例・測定場所が不明',
    ),
  },
  run({ place, distance, applicability }, step) {
    const limit = parkLimits[place]
    step(
      '場所ごとの距離',
      `${parkAreas[place]}から${limit / 100}m以内は、駐車が禁止される範囲です。`,
      'traffic.45.1',
    )
    if (applicability === 'review') {
      step(
        '適用の確認',
        '駐車の定義、警察署長の許可や標識等の内容を確認してください。',
        'traffic.2.1',
        'traffic.45.1',
        'traffic.46.1',
      )
      return review('停止の状況や特例を確認してから距離を比べてください。')
    }
    const prohibited = distance <= limit
    step('境界を含めて比較', `${distance}cm ${prohibited ? '≤' : '>'} ${limit}cm`, 'traffic.45.1')
    return result(
      'calculated',
      prohibited ? '駐車が禁止される距離です' : '指定した位置からの駐車禁止の距離を超えています',
      limitNote,
      { limitCm: limit, prohibited: Number(prohibited) },
    )
  },
})

const clearance = rule({
  id: 'clearance',
  area,
  name: '駐車時の右側の余地',
  question: '駐車した車の右側は何メートル空ける必要がある？',
  primary: 'traffic.45.2',
  reading: [roadGuides.parking],
  scope:
    '道路交通法47条2項・3項の方法で駐車するとき、標識で距離の指定がない場合の原則を判定します。道路全体の幅ではありません。',
  fields: {
    width: integer('駐車後に車の右側に残る道路の幅', 'cm', 0, 100_000, '3.5mは350cmです。'),
    applicability: scope(
      '駐車の状況',
      '標識の距離指定・指定区域・例外なし',
      '積み下ろし・救護・距離の指定・指定区域などがある、または不明',
    ),
  },
  run({ width, applicability }, step) {
    step(
      '適用される幅の確認',
      '標識の距離指定、積み下ろし時の運転者の状態、傷病者の救護、公安委員会の指定区域などを確認します。',
      'traffic.45.2',
      'traffic.45.3',
      'traffic.47.2',
      'traffic.47.3',
    )
    if (applicability === 'review')
      return review(
        '指定距離や、貨物の積み下ろし中に直ちに運転できる状態かなど、例外の要件を確認してください。',
      )
    const enough = width >= 350
    step('右側の余地', `${width}cm ${enough ? '≥' : '<'} 350cm（3.5m）`, 'traffic.45.2')
    return result(
      enough ? 'met' : 'unmet',
      enough ? '原則の3.5m以上を確保しています' : '右側の余地が3.5m未満なので駐車禁止です',
      'この条件を満たしても、ほかの駐停車規制を確認してください。',
      { minimumCm: 350, shortfallCm: Math.max(0, 350 - width) },
    )
  },
})
export const roadRules = [childSeat, sidewalk, helmet, ticket, license, stopType, noStop, noPark, clearance]
