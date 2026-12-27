import { choice, conditionalRule, integer, invalid, result, review, rule, type StepFn } from '../engine.ts'
import { handbook } from './manoeuvres.ts'

const area = '道路交通'
const other = 'ほかの状況・分からない'
const care = 'traffic.70.1',
  gap = 'traffic.26.1',
  give = 'traffic.27.1',
  move = 'traffic.27.2',
  tram = 'traffic.31.1',
  bus = 'traffic.31_2.1',
  cut = 'traffic.32.1',
  definition = 'traffic.2.1'
const common = '自分が普通乗用車を運転する場合です。'
const protect = '歩行者や他の車両を確認し、危険を避けられる速度と方法で運転してください。'
export const spacingSources = {
  distance: handbook(50, '停止距離と安全な車間距離'),
  motorway: handbook(73, '高速道路での車間距離'),
  tram: handbook(46, '停留所で止まっている路面電車'),
  bus: handbook(45, '路線バスなどの優先'),
  queue: handbook(55, '追い越されるとき・割込みなど'),
  time: {
    title: '神奈川県警察「高速安全走行のポイント」十分な車間距離をとる',
    url: 'https://www.police.pref.kanagawa.jp/kotsu/jiko_boshi/kosoku/mes87006.html',
  },
  danger: {
    title: '警察庁「危険！あおり運転はやめましょう」被害を受けたとき',
    url: 'https://www.npa.go.jp/bureau/traffic/anzen/aori.html',
  },
}
function safe(step: StepFn) {
  step('残る安全運転の義務', protect, care)
}
function duty(step: StepFn) {
  step(
    '車間距離についての義務',
    '同じ進路の車両等のすぐ後ろでは、直前の車両等が急停止しても追突を避けられるだけの距離が必要です。法26条に一律のメートル数や秒数はありません。',
    gap,
  )
}
const follow = rule({
  id: 'followgap',
  area,
  name: '前車との車間距離を保つ義務',
  question: '前の車が遅くても車間距離はどれくらい必要？',
  primary: gap,
  reading: [spacingSources.distance, spacingSources.motorway],
  scope:
    common + '前車との位置関係から法26条の義務を確認します。速度や実測値だけで違反や事故責任は決めません。',
  fields: {
    gapPath: choice(
      '前車との位置関係',
      { direct: '同じ進路ですぐ後ろを走る', another: '別の進路を走る', other },
      '同じ車線かだけで決めず、前の車が走る進路の直後にいるかを確認します。',
    ),
  },
  inputRefs: () => [gap, care],
  run({ gapPath: p }, step) {
    duty(step)
    if (p === 'other')
      return review('どの車のすぐ後ろを同じ進路で走るかを確認します。距離を十分にとってください。')
    safe(step)
    return p === 'direct'
      ? result(
          'calculated',
          '前車が急停止しても追突を避けられる距離を保ちます',
          '遅い前車を急がせるために間隔を詰めないでください。速度、路面、タイヤや積載状況に合わせ、十分な余裕をとります。',
          { applies: 1 },
        )
      : result(
          'calculated',
          '別の進路では法26条の「同一の進路の直後」に当たりません',
          '十分な間隔と安全の確認は必要です。進路変更で同じ進路の直後になれば車間距離の義務も生じます。',
          { applies: 0 },
        )
  },
})
const highway = conditionalRule({
  id: 'highgap',
  area,
  name: '高速道路の車間距離の目安',
  question: '高速道路を時速80キロで走るとき、車間距離は何メートル？',
  primary: gap,
  reading: [spacingSources.motorway, spacingSources.distance, spacingSources.time],
  scope:
    common +
    '高速道路で同じ進路を進む前車の直後を想定します。警察庁の教則73ページに挙がる2速度での学習用の概算です。最低距離や安全性、速度の適法性は判定しません。',
  fields: {
    gapSpeed: integer(
      '自分の走行速度',
      'km/h',
      1,
      300,
      '標識の制限速度と区別します。教則の例は80km/hと100km/hです。',
    ),
    gapSurface: choice('路面の状態', { dry: '乾いている', rain: '雨でぬれている', other }),
    gapTyres: choice(
      'タイヤの状態',
      { new: '新しい', worn: 'すり減っている', other },
      '路面の状態と分けて答えてください。',
    ),
  },
  inactive: ({ gapSpeed: v, gapSurface: s }) =>
    v !== undefined && v !== 80 && v !== 100 ? ['gapSurface', 'gapTyres'] : s === 'other' ? ['gapTyres'] : [],
  inputRefs: () => [gap, care],
  run({ gapSpeed: v, gapSurface: s, gapTyres: t }, step) {
    const supported = v === 80 || v === 100
    if (!v || (!supported && (s || t)) || (s === 'other' && t))
      return invalid('この速度・路面の組合せでは使わない条件を外してください。', 'gapSpeed')
    duty(step)
    step(
      '教則に掲載された速度',
      '高速道路での目安を調べます。警察庁の教則73ページにある時速80kmと100kmの例を使います。実際の入力は時速' +
        v +
        'kmです。',
      gap,
      care,
    )
    if (!supported)
      return review(
        'この速度に教則の2例を比例させません。前車が急に止まっても追突せずに済むよう、状況に応じて車間距離を十分にとります。',
      )
    const dry = s === 'dry' && t === 'new',
      wet = s === 'rain' && t === 'worn'
    step(
      '路面とタイヤを別々に確認',
      dry
        ? '乾いた路面と新しいタイヤの例です。'
        : wet
          ? '雨でぬれた路面とすり減ったタイヤの例です。'
          : '乾燥・新品、雨でぬれた路面・摩耗のどちらの例にも条件がそろっていません。',
      gap,
      care,
    )
    if (!dry && !wet)
      return review(
        'この組合せに教則73ページの数値を直接は当てはめません。雨天やタイヤの摩耗などでは速度を控え、車間距離をさらに広くとってください。',
      )
    const basis = v === 80 ? 80 : 100
    const approx = wet ? basis * 2 : basis
    step(
      '教則の数値との対応',
      wet
        ? '教則の乾燥・新品の例の約' +
            basis +
            'mに対し、約2倍程度が必要になることがあります。' +
            basis +
            ' × 2 = ' +
            approx +
            'mです。'
        : '乾いた路面でタイヤが新しいとき、時速' + v + 'kmでは約' + approx + 'mが教則の目安です。',
      gap,
    )
    safe(step)
    return result(
      'calculated',
      wet ? '約' + approx + 'mが必要になることがあります' : '教則の目安は約' + approx + 'mです',
      '高速道路での一例です。法定の下限でも、安全を保証する値でもありません。視界や天候、道路、車の状態に応じて速度を落とし、十分な間隔をとってください。',
      { approx, basis },
    )
  },
})
const platform = conditionalRule({
  id: 'tramstop',
  area,
  name: '停車中の路面電車の後ろでの停止と徐行',
  question: '停車中の路面電車に追いついたら後ろで止まる？',
  primary: tram,
  reading: [spacingSources.tram],
  scope:
    common +
    '乗客の乗り降りのために停車中の路面電車に追い付いた場面で、左側を通るときの法31条を確認します。進行中の追越しや軌道敷への進入は別です。',
  fields: {
    tramStop: choice('路面電車が止まっている理由', {
      passengers: '乗客の乗り降りのため',
      signal: '赤信号や渋滞など',
      other,
    }),
    tramZone: choice(
      '乗り降りする人のための安全地帯',
      { yes: 'ある', no: 'ない', other },
      '乗客の安全のための島や、道路標識等で示された安全地帯です。停留所があるだけでは決まりません。',
    ),
    tramPeople: choice(
      '今、乗り降りする人',
      { yes: 'いる', no: 'いない', other },
      '降りた人の横断にも注意してください。',
    ),
    tramGap: integer(
      '路面電車の左側に保てる間隔',
      'cm',
      0,
      10000,
      '車体との間に保てる横の間隔です。1.5mは150cmです。',
    ),
  },
  inactive: ({ tramStop: a, tramZone: z, tramPeople: p }) =>
    a && a !== 'passengers'
      ? ['tramZone', 'tramPeople', 'tramGap']
      : z && z !== 'no'
        ? ['tramPeople', 'tramGap']
        : p && p !== 'no'
          ? ['tramGap']
          : [],
  inputRefs: () => [tram, definition, care],
  run({ tramStop: a, tramZone: z, tramPeople: p, tramGap: d }, step) {
    if (
      !a ||
      (a !== 'passengers' && (z || p || d !== undefined)) ||
      (z !== 'no' && (p || d !== undefined)) ||
      (p !== 'no' && d !== undefined)
    )
      return invalid('選んだ停車理由・安全地帯・乗客に関係しない回答を外してください。', 'tramStop')
    step(
      '乗客の乗降のための停車',
      '乗客の乗降のため停車中の路面電車に追い付いたときは、その後方での停止が原則です。',
      tram,
    )
    if (a !== 'passengers')
      return review(
        '乗り降りのため停車しているか確認してください。信号待ちや渋滞による停止には、この例外を使いません。',
      )
    step(
      '安全地帯',
      '乗り降りする人のための安全地帯があれば、左側を徐行して通過できる例外です。単に停留所であることとは異なります。',
      tram,
      definition,
    )
    if (z === 'other')
      return review(
        '安全地帯の有無が分からないので、徐行通過の例外を適用しません。後方で停止して確認してください。',
      )
    if (z === 'no') {
      step(
        '乗降する人',
        '安全地帯がなければ、乗降する人がいないことと、左側で1.5m以上の間隔を保てることの両方が必要です。',
        tram,
      )
      if (p === 'other') return review('乗降する人がいないと確認できません。後方で停止して確認してください。')
      if (p === 'no')
        step('左側の間隔', '1.5mは150cmです。入力は' + d + 'cmで、150cmちょうども含めます。', tram)
    }
    const slow = z === 'yes' || (p === 'no' && d! >= 150)
    if (slow)
      step(
        '徐行の意味',
        '徐行は、直ちに停止できる速度で進むことです。一律の時速で決まりません。',
        definition,
        tram,
      )
    safe(step)
    return slow
      ? result(
          'calculated',
          '左側を徐行して通過できる場合です',
          (z === 'yes'
            ? '乗客のための安全地帯があります。'
            : '乗降する人がいなくて、左に1.5m以上の間隔を保てます。') +
            '歩行者の横断を妨げず、危険があるときは停止してください。',
          { action: 'slow' },
        )
      : result(
          'calculated',
          '路面電車の後方で停止します',
          '乗り降りが終わり、降りた人が自車の前方で路面電車の左側を横断中でも、横断しようとしている状態でもないことを確かめてください。',
          { action: 'stop' },
        )
  },
})
const departure = conditionalRule({
  id: 'busstart',
  area,
  name: '停留所から発進する路線バスなどの保護',
  question: 'バス停から出る路線バスに必ず譲る？',
  primary: bus,
  reading: [spacingSources.bus],
  scope:
    common +
    '停留所で乗降のため停車していた乗合自動車の後方で、発進の進路変更を妨げてはいけない場合を確認します。バス専用・優先通行帯の規制は含めません。',
  fields: {
    busPosition: choice(
      '自分とバスの状況',
      {
        behind: '乗降のため停留所に止まっていた乗合自動車の後ろ',
        another: '観光バス、停留所以外、後ろにいないなど',
        other,
      },
      'ここでの乗合自動車は法27条1項の路線定期運行や特定旅客自動車運送事業用の自動車です。不明なときは分からないを選びます。',
    ),
    busSignal: choice('バスが発進し進路を変えるための合図', {
      light: '方向指示器',
      hand: '手',
      none: 'ない',
      other,
    }),
    busAbrupt: choice(
      '進路変更を妨げないために必要な操作',
      {
        normal: '速度や方向を急に変えなくて済む',
        brake: '急に速度を変える必要がある',
        steer: '急に方向を変える必要がある',
        other,
      },
      'その場面で必要な操作です。実際に急ブレーキを踏んだかだけでは判断しません。',
    ),
  },
  inactive: ({ busPosition: p, busSignal: s }) =>
    p && p !== 'behind'
      ? ['busSignal', 'busAbrupt']
      : s && s !== 'light' && s !== 'hand'
        ? ['busAbrupt']
        : [],
  inputRefs: () => [bus, give, care],
  run({ busPosition: p, busSignal: s, busAbrupt: a }, step) {
    if (!p || (p !== 'behind' && (s || a)) || (s !== 'light' && s !== 'hand' && a))
      return invalid('乗合自動車の条件と合図を確認し、不要な回答を外してください。', 'busPosition')
    step(
      '乗合自動車の後方か',
      '法27条1項の乗合自動車が停留所で乗降のため停車し、発進する際の後方の車を対象とします。',
      bus,
      give,
    )
    if (p !== 'behind')
      return review(
        '停留所での乗降、乗合自動車の種類、後方にいるかを確認します。ここでは発進を妨げてよいとは判断しません。',
      )
    step('発進のための進路変更の合図', '方向指示器だけでなく手による合図も含まれます。', bus)
    if (s === 'other') return review('発進のため進路を変える合図があったか確認してください。')
    safe(step)
    if (s === 'none')
      return result(
        'calculated',
        '法31条の2の発進の合図を欠く場合です',
        '合図がない場合でも、無理に前に出ず、バスや周囲の人の動きを十分に確認してください。',
        { departure: 'signal' },
      )
    step(
      '急な操作の必要性',
      '進路変更を妨げないため、速度または方向を急に変えなければならない場合を除きます。',
      bus,
    )
    if (a === 'other') return review('後方の自車に急な速度変更や方向変更が必要だったかを確かめます。')
    return a === 'normal'
      ? result(
          'calculated',
          'バスの進路変更を妨げてはいけません',
          '合図を確認し、安全な間隔をとって発進を妨げないようにしてください。',
          { departure: 'yield' },
        )
      : result(
          'calculated',
          '法31条の2の急な操作が必要な場合の例外です',
          'バスより先に進めるという意味ではありません。衝突を避け、安全を優先してください。',
          { departure: 'abrupt' },
        )
  },
})
const queue = conditionalRule({
  id: 'passcut',
  area,
  name: '停止する車列への割込みと横切り',
  question: '信号待ちの列の横を通って前に割り込むのは？',
  primary: cut,
  reading: [spacingSources.queue],
  scope:
    common +
    '自車が追い付いた車両等の側方を通過する場合の法32条です。すべての渋滞や合流、前方に出ないすり抜けの可否は判定しません。',
  fields: {
    queueCause: choice(
      '列の先の車両等が停止する理由',
      { law: '赤信号や踏切など法令の規定', police: '警察官の命令', danger: '危険を防ぐため', other },
      '単なる混雑と、法令や警察官の命令、危険回避による停止を分けます。',
    ),
    queueState: choice('追い付いた車両等の状態', {
      front: 'その理由で停止中か、停止しようと徐行中',
      line: 'それに続いて停止または徐行中',
      other,
    }),
    queueMove: choice('横を通過した後の動き', {
      insert: 'その車両等の前に割り込む',
      across: 'その車両等の前を横切る',
      side: '横に並ぶだけ',
      other,
    }),
  },
  inactive: ({ queueCause: c, queueState: s }) =>
    c === 'other' ? ['queueState', 'queueMove'] : s === 'other' ? ['queueMove'] : [],
  inputRefs: () => [cut, definition, care],
  run({ queueCause: c, queueState: s, queueMove: a }, step) {
    if (!c || (c === 'other' && (s || a)) || (s === 'other' && a))
      return invalid('停止の理由や車列の状態から不要になった入力を外してください。', 'queueCause')
    step(
      '停止の理由',
      '法令、警察官の命令、危険防止のために停止する場合です。渋滞という言葉だけでは決めません。',
      cut,
    )
    if (c === 'other')
      return review('列の先の車両等がどんな理由で止まるか確認してください。無理な割込みは避けてください。')
    step(
      '停止と徐行、後続の車列',
      '停止中・停止しようと徐行中の車両等と、これらに続いて停止中・徐行中の車両等が対象です。徐行とは直ちに停止できる速度です。',
      cut,
      definition,
    )
    if (s === 'other') return review('どの車に追い付き、その車と前の列がどんな状態かを確認します。')
    safe(step)
    if (a === 'other') return review('横を通過したあと、どこに進むか確認してください。')
    step('前に割り込む動きと前を横切る動き', '横を通って前に割り込むことも、前を横切ることも禁止です。', cut)
    return a === 'side'
      ? result(
          'calculated',
          '横に並ぶだけなら法32条の前方への動きに当たりません',
          'すり抜けを許可する判定ではありません。停止線や横断歩道、間隔などを別に確認してください。',
          { cut: 'side' },
        )
      : result(
          'unmet',
          a === 'insert' ? '横を通って前に割り込んではいけません' : '横を通って前を横切ってはいけません',
          '列の先頭だけでなく、続いて停止・徐行している車両等の前でも同じです。',
          { cut: a! },
        )
  },
})
const speedBasis = {
  rearMaximum: choice(
    '後ろから追い付いた車の法定最高速度',
    { higher: '自分の車より高い', same: '自分の車と同じか低い', other },
    '法22条1項に基づき政令で定める最高速度です。実際の速度差や、標識の数字だけでは決めません。',
  ),
  rearSlower: choice(
    '自分がこのあと続ける速度',
    { yes: '追い付いた車より遅い速度を続ける', no: '遅い速度を続けるつもりはない', other },
    '今度は実際に進む速度を比べます。速度を上げるよう勧めるものではありません。',
  ),
}
function relation(step: StepFn, max: string | undefined, slower: string | undefined, ref: string) {
  step(
    '追い付いた車の最高速度',
    '法27条の最高速度は法22条1項に基づき政令で定める最高速度です。後ろの車が実際に速いことや道路標識の数字とは区別します。',
    ref,
    'traffic.22.1',
  )
  if (max === 'higher') return true
  step(
    '同じか低い場合も含まれるか',
    '最高速度が同じか低い場合でも、その車より遅い速度で引き続き進むときは対象です。',
    ref,
  )
  if (slower === 'yes') return true
  if (max === 'same' && slower === 'no') return false
  return undefined
}
const uncertain =
  '両車の法定最高速度と、追い付いた車より自分が遅い速度を続けるかを確認します。無理な加速や進路変更はしないでください。'
const gain = conditionalRule({
  id: 'passgain',
  area,
  name: '追い付かれた側の加速の禁止',
  question: '後ろから追い付かれたときに速度を上げてもいい？',
  primary: give,
  reading: [spacingSources.queue],
  scope:
    common +
    '他の車に追い付かれたときの法27条1項の加速の禁止です。乗合自動車やトロリーバスを運転している場合は含みません。',
  fields: speedBasis,
  inactive: ({ rearMaximum: m }) => (m === 'higher' ? ['rearSlower'] : []),
  inputRefs: () => [give, 'traffic.22.1', care],
  run({ rearMaximum: m, rearSlower: s }, step) {
    if (!m || (m === 'higher' && s))
      return invalid(
        '法定最高速度が高い車に追い付かれた場合に使わない速度の回答を外してください。',
        'rearMaximum',
      )
    const applies = relation(step, m, s, give)
    if (applies === undefined) return review(uncertain)
    safe(step)
    if (applies)
      step(
        'いつまで速度を上げないか',
        '追い付いた車が追越しを終わるまでです。車両通行帯の有無や横の余地とは別に決まります。',
        give,
      )
    return applies
      ? result(
          'unmet',
          '追い付いた車が追越しを終えるまで速度を上げてはいけません',
          '進路を譲るために左側端へ寄る条件は別に確認します。',
          { banAccel: 1 },
        )
      : result(
          'calculated',
          '法27条1項の加速禁止の条件には当たりません',
          '加速の許可ではありません。速度制限を守り、危険な加速や追越しの妨害をしないでください。',
          { banAccel: 0 },
        )
  },
})
const courtesy = conditionalRule({
  id: 'yieldpass',
  area,
  name: '追い付かれた側が左に寄って譲る条件',
  question: '後ろの車に追い付かれたら必ず左に寄って譲る？',
  primary: move,
  reading: [spacingSources.queue],
  scope: common + '他の車に追い付かれたときの法27条2項を確認します。緊急自動車やバスの特別な規定は別です。',
  fields: {
    yieldBands: choice(
      '自分が通る道路の車両通行帯',
      { present: '設けられている', absent: '設けられていない', other },
      '法2条の車両通行帯です。見た目の車線数だけでは判定しません。',
    ),
    yieldRoom: choice(
      '追い付いた車が通行するための余地',
      { room: '十分にある', tight: '十分にない', other },
      '自分と道路の中央の間で確認します。一方通行なら自分と道路の右側端の間です。',
    ),
    ...speedBasis,
  },
  inactive: ({ yieldBands: b, yieldRoom: r, rearMaximum: m }) =>
    b && b !== 'absent'
      ? ['yieldRoom', 'rearMaximum', 'rearSlower']
      : r && r !== 'tight'
        ? ['rearMaximum', 'rearSlower']
        : m === 'higher'
          ? ['rearSlower']
          : [],
  inputRefs: () => [move, give, definition, care],
  run({ yieldBands: b, yieldRoom: r, rearMaximum: m, rearSlower: s }, step) {
    if (!b || (b !== 'absent' && (r || m || s)) || (r !== 'tight' && (m || s)) || (m === 'higher' && s))
      return invalid('道路や速度の条件により不要になった回答を外してください。', 'yieldBands')
    step(
      '車両通行帯の有無',
      '車両通行帯の設けられた道路を通行するときは、法27条2項の対象外です。',
      move,
      definition,
    )
    const limited = (reason: string, why: string) => {
      step(
        '他の義務',
        '加速を禁止する条件は別です。通行帯の規定や安全運転の義務にも注意してください。',
        give,
        'traffic.20.1',
        care,
      )
      return result(
        'calculated',
        '法27条2項で左側端に寄る条件には当たりません',
        why + '追越しを妨げず、通行帯の規定なども確認してください。',
        { yield: reason },
      )
    }
    if (b === 'other')
      return review('車両通行帯が設けられているか確認します。無理に進路を変えないでください。')
    if (b === 'present') return limited('bands', '車両通行帯のある道路を走行しています。')
    step(
      '通行できる余地',
      '道路の中央まで、一方通行では右側端までで、追い付いた車が通る余地が十分かを調べます。',
      move,
    )
    if (r === 'other')
      return review('追い付いた車が通る余地が十分にあるか分からないので、左側端に寄る義務を保留します。')
    if (r === 'room') return limited('room', '通行できる十分な余地がある場合です。')
    const applies = relation(step, m, s, move)
    if (applies === undefined) return review(uncertain)
    if (!applies)
      return limited('speed', '法定最高速度が同じか低く、その車より遅い速度を続ける場合にも該当しません。')
    step(
      '左側端に寄って進路を譲る',
      '車両通行帯がなく通行の余地が足りない場合で、速度の条件も満たします。',
      move,
    )
    safe(step)
    return result(
      'calculated',
      'できる限り道路の左側端に寄って進路を譲ります',
      '左側の歩行者や自転車などの安全を優先し、危険な幅寄せや急な進路変更はしないでください。',
      { yield: 'left' },
    )
  },
})
export const spacingRules = [follow, highway, platform, departure, queue, gain, courtesy]
