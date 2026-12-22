import { choice, integer, result, review, rule, type StepFn } from '../engine.ts'

const area = '道路交通'
const unknown = '未確認・ほかの条件がある'
const book = (page: number, section: string) => ({
  title: '警察庁「自転車ルールブック」' + section,
  url: 'https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=' + page,
})
export const cycleSources = {
  size: book(14, '普通自転車の大きさ等'),
  check: book(25, '乗る前の点検'),
  path: book(38, '自転車道'),
  turn: book(44, '左折と二段階右折'),
  crossing: book(45, '自転車横断帯と横断歩道'),
  junction: book(46, '交差点での注意'),
  brake: book(48, 'ブレーキの不良'),
  light: book(50, '無灯火の禁止'),
  rear: {
    title: '警察庁「交通の方法に関する教則」自転車に乗る前に',
    url: 'https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=21',
  },
}

function hold(step: StepFn, message: string, ref: string, ...others: string[]) {
  step('確認が必要な理由', message, ref, ...others)
  return review(message)
}

const fit = rule({
  id: 'cyclefit',
  area,
  name: '普通自転車の大きさ・構造・けん引',
  question: '幅60cmで長さ190cmの自転車は普通自転車？',
  primary: 'traffic.63_3.1',
  reading: [cycleSources.size],
  scope:
    '道路交通法上の自転車に該当しているものが前提です。モペットや電動アシストの出力特性は判定できません。実寸を整数cmで入力できる場合に限り、端数は丸めないでください。',
  fields: {
    longCm: integer('車体の長さ', 'cm', 1, 9999),
    wideCm: integer('車体の幅', 'cm', 1, 9999),
    structure: choice(
      '構造とけん引',
      {
        standard: 'すべて満たし、ほかの車両をけん引しない',
        body: '構造の条件を1つ以上満たさない',
        tow: 'ほかの車両をけん引する',
        review: unknown,
      },
      '4輪以下で側車なし。乗車装置は運転者1人分と幼児用座席のみ。走行中にブレーキを容易に操作でき、歩行者に危害を及ぼすおそれのある鋭利な突出部がないことが条件です。幼児用座席はなくても構いません。',
    ),
  },
  inputRefs: () => ['traffic.63_3.1', 'trafficRules.9_2_2.1'],
  run({ longCm, wideCm, structure }, step) {
    const size = longCm <= 190 && wideCm <= 60
    step(
      '車体の上限',
      '長さ' +
        longCm +
        'cm・幅' +
        wideCm +
        'cm。長さ190cm以下、幅60cm以下という条件を' +
        (size ? '満たします。' : '満たしません。'),
      'trafficRules.9_2_2.1',
    )
    if (size && structure === 'review')
      return hold(
        step,
        '構造の条件とほかの車両をけん引していないことを確認します。',
        'traffic.63_3.1',
        'trafficRules.9_2_2.1',
      )
    const ordinary = size && structure === 'standard'
    step(
      '普通自転車の区分',
      !size
        ? '寸法だけで普通自転車の基準から外れます。'
        : structure === 'tow'
          ? '他の車両をけん引しているため除かれます。'
          : structure === 'body'
            ? '車体の構造が基準に適合しません。'
            : '構造の基準を満たし、他の車両をけん引していません。',
      'traffic.63_3.1',
      'trafficRules.9_2_2.1',
    )
    return result(
      'calculated',
      ordinary ? '普通自転車に当たります' : '普通自転車の条件から外れます',
      ordinary
        ? '歩道の通行には標識、年齢など別の条件があります。'
        : '普通自転車の特例は使えません。自転車一般に対する規制は別に確認してください。',
      { ordinary: +ordinary },
    )
  },
})

const brakes = rule({
  id: 'cyclebrake',
  area,
  name: '自転車のブレーキの基準',
  question: '自転車の前輪だけにブレーキがあれば基準を満たす？',
  primary: 'traffic.63_9.1',
  reading: [cycleSources.brake, cycleSources.check],
  scope:
    '道路で使用する自転車の制動装置の基準を確認します。交通の危険を生じさせるおそれの有無や、処罰の成否は判定できません。故障が疑われる場合は乗らずに整備を依頼してください。',
  fields: {
    braking: choice('ブレーキが効く車輪', {
      both: '前輪と後輪の両方',
      front: '前輪だけ',
      rear: '後輪だけ',
      none: '両方とも効かない・装置がない',
      review: unknown,
    }),
    performance: choice(
      '規定の条件での制動性能',
      {
        within: '操作開始から3m以内で円滑に停止できる',
        far: '停止まで3mを超える',
        uneven: '円滑に停止できない',
        review: '規定の条件では未確認',
      },
      '乾燥した平たんな舗装路で、制動を始める時速が10kmのときの性能です。仕様や点検記録で確認し、危険な走行試験はしないでください。',
    ),
  },
  inputRefs: () => ['traffic.63_9.1', 'trafficRules.9_3.1'],
  run({ braking, performance }, step) {
    const badWheels = braking === 'front' || braking === 'rear' || braking === 'none'
    const badStop = performance === 'far' || performance === 'uneven'
    step(
      '前後輪の制動',
      badWheels
        ? '前車輪と後車輪の両方を制動する条件を満たしません。'
        : braking === 'both'
          ? '前後輪の両方を制動できます。'
          : '前後輪の制動は未確認です。',
      'trafficRules.9_3.1',
    )
    step(
      '停止性能',
      '乾燥した平たんな舗装路で初速10km/hから操作開始後3m以内に円滑に停止する性能が必要です。' +
        (badStop
          ? 'この条件を満たしません。'
          : performance === 'within'
            ? 'この条件を満たします。'
            : 'この条件は未確認です。'),
      'trafficRules.9_3.1',
    )
    if (!badWheels && !badStop && (braking === 'review' || performance === 'review'))
      return hold(
        step,
        '基準を満たすか確認できません。故障が疑われるときは乗らず、整備店に相談してください。',
        'traffic.63_9.1',
        'trafficRules.9_3.1',
      )
    const meets = !badWheels && !badStop
    step(
      '運転の禁止',
      '基準に適合する制動装置がないため交通の危険を生じさせるおそれがある自転車は運転できません。',
      'traffic.63_9.1',
    )
    return result(
      'calculated',
      meets ? 'ブレーキの2つの基準を満たします' : '制動装置の基準を満たしません',
      meets
        ? 'ほかの装備や実際の整備状態も確認してください。'
        : '運転を控え、整備を依頼してください。基準不適合と交通の危険のおそれを分けて確認します。',
      { meets: +meets },
    )
  },
})

const lighting = rule({
  id: 'cyclelamp',
  area,
  name: '自転車の夜間と昼間の点灯義務',
  question: '昼間でも暗いトンネルで自転車のライトをつける？',
  primary: 'traffic.52.1',
  reading: [cycleSources.light],
  scope:
    '一般の道路で自転車に乗って通行する場合です。高速自動車国道・自動車専用道路、停車・駐車、灯火の種類・性能や地域の上乗せ規定は対象外です。',
  fields: {
    phase: choice('日没と日出のどちら側か', {
      night: '夜間（日没時から日出時まで）',
      day: '日中（夜間以外）',
      review: unknown,
    }),
    sight: choice(
      '場所の暗さと見通し',
      {
        open: 'トンネル以外で、暗く視界50m以下という条件に当たらない',
        poor: 'トンネル・濃霧などで暗く、視界が50m以下',
        lit: 'トンネル内の照明で前方50mまではっきり見え、暗い場所に当たらない',
        tunnel: '上記の照明のないトンネルで、視界は50mを超える',
        review: unknown,
      },
      '照明の例外はトンネルに限ります。街灯が多い道路と区別します。昼間でも暗く視界がちょうど50mなら「50m以下」です。',
    ),
  },
  inputRefs: () => ['traffic.52.1', 'trafficOrder.18.1', 'trafficOrder.19.1'],
  run({ phase, sight }, step) {
    if (sight === 'review' || (phase === 'review' && sight !== 'poor' && sight !== 'lit'))
      return hold(
        step,
        '日没・日出と道路の暗さ、トンネルの照明状況を確認してください。暗いときは早めに点灯してください。',
        'traffic.52.1',
        'trafficOrder.18.1',
        'trafficOrder.19.1',
      )
    const required = sight === 'poor' || (phase === 'night' && sight !== 'lit')
    step(
      '点灯すべき場所',
      sight === 'poor'
        ? '暗く視界50m以下のため、昼間でも夜間と同じく点灯します。'
        : sight === 'lit'
          ? '一般道路で前方50mまで明瞭に見える照明のあるトンネルです。夜間の通行時の例外と、昼間の暗い場所の条件を確認しました。'
          : phase === 'night'
            ? '日没から日出までの通行なので、明るい市街地でも原則点灯します。'
            : '日中で、視界50m以下の暗い場所には該当しません。',
      'traffic.52.1',
      'trafficOrder.18.1',
      'trafficOrder.19.1',
    )
    step(
      '必要な灯火',
      '自転車などの軽車両は、都道府県公安委員会が定める灯火が対象です。',
      'trafficOrder.18.1',
    )
    return result(
      'calculated',
      required ? '走行中は点灯が必要です' : 'この通行条件での点灯義務は生じません',
      required
        ? '前照灯など地域の規則で必要な灯火をつけます。後方の反射器材も確認してください。'
        : '安全のため見えにくいときは点灯してください。夜間の反射器材の義務は別に確認します。',
      { required: +required },
    )
  },
})

const reflector = rule({
  id: 'cyclerear',
  area,
  name: '自転車の後方反射器材と尾灯',
  question: '自転車の尾灯をつけない場合、夜は後ろに反射器が必要？',
  primary: 'traffic.63_9.2',
  reading: [cycleSources.rear, cycleSources.check],
  scope:
    '道路交通法63条の9第2項の反射器材についての確認です。前照灯や、地域の公安委員会規則で必要となる尾灯等の義務は別です。点滅灯や反射テープの適合性は推定しません。',
  fields: {
    rearUse: choice(
      '夜間等の走行と尾灯',
      {
        on: '夜間等で、法令に従った尾灯を点灯中',
        off: '夜間等で、尾灯をつけていない',
        day: '昼間で、夜間と同じ点灯条件に当たらない',
        review: unknown,
      },
      '夜間等には、一般道でトンネルや濃霧などのため暗く視界50m以下の場合も含みます。尾灯が付いているだけでは点灯中になりません。',
    ),
    reflector: choice(
      '後方反射器材',
      {
        red: '赤色で反射光の確認基準を満たす',
        orange: '橙色で反射光の確認基準を満たす',
        other: '反射光が赤・橙以外',
        weak: '反射光の確認基準を満たさない',
        absent: '反射器材がない',
        review: unknown,
      },
      '取り付けた状態で夜間に後方100mから所定の前照灯を当て、照射位置から反射光を容易に確認できることが必要です。色だけでは判断できません。',
    ),
  },
  inputRefs: () => [
    'traffic.63_9.2',
    'trafficRules.9_4.1',
    'traffic.52.1',
    'trafficOrder.19.1',
    'trafficOrder.18.1',
  ],
  run({ rearUse, reflector }, step) {
    if (rearUse === 'review')
      return hold(
        step,
        '夜間等に当たるか、法令に従った尾灯をつけているかを確認します。',
        'traffic.63_9.2',
        'traffic.52.1',
        'trafficOrder.19.1',
      )
    const required = rearUse === 'off'
    step(
      '後方の反射器材',
      rearUse === 'on'
        ? '法令に従った尾灯をつけている場合は、反射器材の例外です。'
        : rearUse === 'day'
          ? '夜間等の条件に該当しません。'
          : '尾灯点灯の例外を使えないので、基準に合う反射器材が必要です。',
      'traffic.63_9.2',
      'traffic.52.1',
      'trafficOrder.19.1',
    )
    if (required && reflector === 'review')
      return hold(
        step,
        '赤色・橙色の別と後方100mからの反射性能を確認するまで適合性は分かりません。',
        'trafficRules.9_4.1',
      )
    const banned = required && reflector !== 'red' && reflector !== 'orange'
    if (required)
      step(
        '反射光の基準',
        '反射光は橙色か赤色で、夜間に後方100mから所定の前照灯で照らした際、照射位置から容易に確認できる必要があります。' +
          (banned ? '指定された条件では基準を満たしません。' : '指定された条件では基準を満たします。'),
        'trafficRules.9_4.1',
      )
    step(
      '地域の灯火規則',
      '前照灯・尾灯などの点灯義務は走行場所の公安委員会規則を確認します。',
      'trafficOrder.18.1',
    )
    return result(
      'calculated',
      banned
        ? 'この装備では夜間等の運転は禁止です'
        : required
          ? '後方反射器材の基準を満たします'
          : 'この条項では反射器材は必須ではありません',
      banned ? '乗らずに整備してください。' : '前照灯や地域で必要な尾灯の点灯義務は別にあります。',
      { required: +required, banned: +banned },
    )
  },
})

const path = rule({
  id: 'cyclepath',
  area,
  name: '普通自転車と自転車道の通行義務',
  question: '普通自転車は自転車道があれば必ずそこを走る？',
  primary: 'traffic.63_3.1',
  reading: [cycleSources.path, cycleSources.size],
  scope:
    '普通自転車が走る場所の原則を確認します。普通自転車専用通行帯、自転車歩行者道、矢羽根型の路面表示は自転車道と分けて確認します。',
  fields: {
    way: choice(
      '通行しようとしている道路の区分',
      {
        path: '普通自転車で、自転車道のある道路',
        none: '普通自転車で、自転車道はない',
        lane: '自転車道はなく、普通自転車専用通行帯がある',
        review: '区分が不明・普通自転車か不明など',
      },
      '自転車道は、縁石や柵などで区画して設けられた車道の部分です。青い舗装や自転車のマークだけでは区別できません。',
    ),
    reason: choice('自転車道から外れる事情', {
      normal: 'ほかの車道を横断せず、やむを得ない事情もない',
      cross: '自転車道以外の車道を横断する',
      necessary: '道路の状況などからやむを得ないと確認済み',
      review: unknown,
    }),
  },
  inputRefs: () => ['traffic.63_3.1', 'traffic.2.1', 'trafficRules.9_2_2.1'],
  run({ way, reason }, step) {
    if (way === 'review')
      return hold(
        step,
        '普通自転車に当たるか、縁石や柵等で区画された自転車道かを確認します。',
        'traffic.63_3.1',
        'traffic.2.1',
        'trafficRules.9_2_2.1',
      )
    step(
      '区画の種類',
      way === 'path'
        ? '自転車道があり、普通自転車で通行します。'
        : way === 'lane'
          ? '普通自転車専用通行帯は自転車道とは別の区分です。'
          : '自転車道のない道路です。',
      'traffic.2.1',
      'traffic.63_3.1',
    )
    if (way === 'path' && reason === 'review')
      return hold(
        step,
        '他の車道を横断する場合か、道路の状況などによりやむを得ない場合かを確認します。',
        'traffic.63_3.1',
      )
    const required = way === 'path' && reason === 'normal'
    const detail =
      way !== 'path'
        ? '自転車道を通る義務の前提を満たしません。'
        : required
          ? 'どちらの例外にも該当しないため、自転車道を通ります。'
          : reason === 'cross'
            ? '自転車道以外の車道を横断する場合は例外です。'
            : '道路の状況その他の事情によりやむを得ない場合は例外です。'
    step('通行義務と例外', detail, 'traffic.63_3.1')
    return result(
      'calculated',
      required
        ? '自転車道を通る必要があります'
        : way === 'path'
          ? '自転車道の通行義務には例外があります'
          : '自転車道の通行義務は生じません',
      detail + ' 通行帯の指定や歩道を走れる条件は別に確認してください。',
      { required: +required },
    )
  },
})

const crossing = rule({
  id: 'cyclecross',
  area,
  name: '自転車横断帯と乗ったままの横断',
  question: '自転車横断帯のない横断歩道を自転車に乗ったまま渡れる？',
  primary: 'traffic.63_6.1',
  reading: [cycleSources.crossing],
  scope:
    '自転車に乗って道路を横断する場合の経路と、他の交通を妨げるおそれを確認します。信号、通行禁止、交差点への進入禁止標示や現場の指示は別に確認してください。',
  fields: {
    band: choice(
      '横断する場所と自転車横断帯',
      {
        near: '交差点以外で、付近に自転車横断帯あり',
        junction: '交差点またはその付近に自転車横断帯あり',
        zebra: '付近に自転車横断帯はなく、横断歩道を渡る',
        review: 'ほかの場所・付近の横断帯は未確認',
      },
      '横断歩道と、自転車の横断用に標識・標示で示された自転車横断帯は別のものです。',
    ),
    interference: choice('乗車したまま横断するときの影響', {
      pedestrian: '歩行者の正常な通行を妨げるおそれがある',
      vehicle: 'ほかの車両等の正常な通行を妨げるおそれがある',
      clear: 'どちらの通行も妨げるおそれがない',
      review: unknown,
    }),
  },
  inputRefs: () => ['traffic.63_6.1', 'traffic.63_7.1', 'traffic.25_2.1', 'traffic.7.1'],
  run({ band, interference }, step) {
    if (band === 'review')
      return hold(
        step,
        '交差点や付近の自転車横断帯の有無を確認してください。歩行者やほかの車両等の正常な交通を妨げるおそれがあれば、乗ったまま横断できません。',
        'traffic.63_6.1',
        'traffic.63_7.1',
        'traffic.25_2.1',
      )
    const designated = band !== 'zebra'
    step(
      '横断する経路',
      designated
        ? '自転車で横断するときは、付近の自転車横断帯を使います。'
        : '付近に自転車横断帯はなく、横断歩道を渡る場面です。',
      'traffic.63_6.1',
      ...(band === 'junction' ? ['traffic.63_7.1'] : []),
    )
    if (interference === 'review')
      return hold(
        step,
        '歩行者やほかの車両の正常な交通を妨げるおそれがないか、安全な場所で止まって確認してください。',
        'traffic.25_2.1',
      )
    const blocked = interference !== 'clear'
    step(
      '通行への影響',
      blocked
        ? '歩行者や他の車両等の正常な交通を妨害するおそれがあるため、車両として横断できません。'
        : 'この入力では、正常な交通を妨げるおそれによる横断禁止には当たりません。',
      'traffic.25_2.1',
    )
    step(
      'ほかの条件',
      '信号や警察官等の指示に従います。横断帯を使う場合でも、安全に横断できるとは限りません。',
      'traffic.7.1',
    )
    return result(
      'calculated',
      blocked
        ? '乗ったまま横断してはいけません'
        : designated
          ? '自転車横断帯を使って横断します'
          : '乗車だけを理由に横断が禁止される場面ではありません',
      blocked
        ? '止まって安全を確認します。歩行者を妨げるおそれがあるときは降りて押してください。'
        : '横断する前に信号、ほかの規制と周囲の安全を確認してください。',
      { designated: +designated, blocked: +blocked },
    )
  },
})

const turn = rule({
  id: 'cycleturn',
  area,
  name: '自転車の左折・二段階右折',
  question: '信号のない交差点で自転車はどう右折する？',
  primary: 'traffic.34.3',
  reading: [cycleSources.turn, cycleSources.junction, cycleSources.crossing],
  scope:
    '自転車で車道を通行し、通常の交差点で左折・右折する方法の確認です。環状交差点、斜め横断、進入禁止標示や警察官等による個別の指示、歩道からの横断は対象外です。',
  fields: {
    direction: choice('車道を走る自転車の進路', { right: '右折する', left: '左折する', review: unknown }),
    corner: choice(
      '交差点の信号と自転車横断帯',
      {
        open: '信号なし・交差点と付近に自転車横断帯なし',
        signal: '信号あり・交差点と付近に自転車横断帯なし',
        band: '交差点または付近に自転車横断帯あり',
        review: unknown,
      },
      '横断歩道と自転車横断帯を区別し、信号や現場の指示を優先してください。',
    ),
  },
  inputRefs: () => [
    'traffic.34.3',
    'traffic.34.1',
    'traffic.63_7.1',
    'traffic.36.4',
    'traffic.7.1',
    'traffic.2.1',
  ],
  run({ direction, corner }, step) {
    if (corner === 'review' || direction === 'review')
      return hold(
        step,
        '車道からの進行方向、自転車横断帯、信号の有無を確認してください。',
        'traffic.34.3',
        'traffic.34.1',
        'traffic.63_7.1',
      )
    const band = corner === 'band'
    const right = direction === 'right' && !band
    const detail = band
      ? '交差点かその付近にある自転車横断帯を進みます。'
      : right
        ? '手前からできる限り道路の左側端に寄り、交差点の側端に沿って徐行します。対向車線側へ斜めに横切りません。'
        : '手前からできる限り道路の左側端に寄り、できる限り左側端に沿って徐行します。'
    step('進み方', detail, band ? 'traffic.63_7.1' : right ? 'traffic.34.3' : 'traffic.34.1', 'traffic.2.1')
    const stop = right && corner === 'signal'
    if (corner !== 'open')
      step(
        '対面する信号',
        stop ? '直進して向きを変え、次に対面する信号が進行を許すまで待ちます。' : '対面する信号に従います。',
        'traffic.7.1',
        'trafficOrder.2.1',
      )
    step(
      '交差点の安全',
      '交差道路を通る車、対向する右折車や横断する歩行者に特に注意し、できる限り安全な速度と方法で進みます。',
      'traffic.36.4',
    )
    return result(
      'calculated',
      band ? '自転車横断帯を進みます' : right ? '左に寄って二段階で右折します' : '左側端に沿って徐行します',
      detail + (stop ? ' 次に向いた先の信号も確認してください。' : ' ほかの規制や安全も確認してください。'),
      { band: +band, twoStage: +right, signalAgain: +stop },
    )
  },
})
export const cycleRules = [fit, brakes, lighting, reflector, path, crossing, turn]
